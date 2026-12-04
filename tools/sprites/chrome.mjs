// Runs code in a headless Chrome through its DevTools protocol, over a pipe (no open ports, no
// dependencies)
import { spawn } from 'node:child_process'
import fs from 'node:fs'

const CHROME =
  process.env.CHROME ||
  [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
  ].find((file) => fs.existsSync(file))

export const launch = async (profileDir) => {
  if (!CHROME) throw Error('Chrome was not found, set CHROME to its path')
  const proc = spawn(
    CHROME,
    [
      '--headless=new',
      '--remote-debugging-pipe',
      `--user-data-dir=${profileDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] }
  )
  const pending = new Map()
  let id = 0
  let received = Buffer.alloc(0)
  proc.stdio[4].on('data', (chunk) => {
    received = Buffer.concat([received, chunk])
    let end
    while ((end = received.indexOf(0)) >= 0) {
      const message = JSON.parse(received.subarray(0, end).toString())
      received = received.subarray(end + 1)
      const waiting = pending.get(message.id)
      if (!waiting) continue
      pending.delete(message.id)
      if (message.error) waiting.reject(Error(message.error.message))
      else waiting.resolve(message.result)
    }
  })
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      pending.set(++id, { resolve, reject })
      proc.stdio[3].write(
        JSON.stringify({ id, method, params, sessionId }) + '\0'
      )
    })

  const { targetInfos } = await send('Target.getTargets')
  const { sessionId } = await send('Target.attachToTarget', {
    targetId: targetInfos.find((t) => t.type === 'page').targetId,
    flatten: true,
  })
  return {
    evaluate: async (expression) => {
      const { result, exceptionDetails: error } = await send(
        'Runtime.evaluate',
        { expression, awaitPromise: true, returnByValue: true },
        sessionId
      )
      if (error) throw Error(error.exception?.description || error.text)
      return result.value
    },
    close: () => send('Browser.close').catch(() => proc.kill()),
  }
}
