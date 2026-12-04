// Renders the hero models to the sprite sheets the game loads (public/assets/heroes).
//   node tools/sprites/render.mjs                     every sheet
//   node tools/sprites/render.mjs warrior             one hero's sheets
//   node tools/sprites/render.mjs warrior out.png 900 [pose] [head]   one large picture to look at
// Needs Google Chrome (set CHROME to its path if it isn't found), which runs the shaders
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from './chrome.mjs'
import { battlePose, mapPose } from './poses.mjs'
import {
  HEROES,
  BATTLE_SHEET,
  MAP_SHEET,
} from '../../src/game/art/heroSheets.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const read = (f) => fs.readFileSync(path.join(here, f), 'utf8')

// runs in the browser: compiles a model's shader, kept for all its frames
const setup = (src) => {
  const gl = document.createElement('canvas').getContext('webgl2', {
    preserveDrawingBuffer: true,
    premultipliedAlpha: false,
    antialias: false,
  })
  const compile = (type, code) => {
    const s = gl.createShader(type)
    gl.shaderSource(s, code)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s))
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(
    prog,
    compile(
      gl.VERTEX_SHADER,
      '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}'
    )
  )
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, src))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(prog) || 'link failed')
  gl.useProgram(prog)
  window.sheet = null
  window.model = { gl, u: (n) => gl.getUniformLocation(prog, n) }
}

// runs in the browser: draws one frame onto the sheet. f: { J, yaw, w, h, x, y, view, ss, line }
const frame = (f) => {
  const { gl, u } = window.model
  const w = f.w * f.ss
  const h = f.h * f.ss
  gl.canvas.width = w
  gl.canvas.height = h
  const pass = (n) => {
    gl.uniform2f(u('uRes'), w, h)
    gl.uniform4f(u('uView'), f.view[0], f.view[1], f.view[2], f.yaw)
    gl.uniform1f(u('uPitch'), f.pitch)
    gl.uniform1i(u('uPass'), n)
    gl.uniform3fv(u('J'), new Float32Array(f.J.flat()))
    gl.viewport(0, 0, w, h)
    gl.enable(gl.SCISSOR_TEST)
    for (let y = 0; y < h; y += 256)
      for (let x = 0; x < w; x += 256) {
        gl.scissor(x, y, 256, 256)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        gl.finish()
      }
    const px = new Uint8Array(w * h * 4)
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px)
    return px
  }
  const col = pass(0)
  const id = pass(1)
  const out = new Uint8ClampedArray(w * h * 4)
  const z = (i) =>
    id[i * 4 + 3] ? ((id[i * 4] + id[i * 4 + 1] / 255) / 255) * 4 : 9
  // ink lines: all round the figure, and thinner where one part ends in front of another
  const outer = f.line * f.ss
  const inner = outer * 0.62
  const R = Math.ceil(outer)
  const ink = [26, 20, 40]
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const j = ((h - 1 - y) * w + x) * 4
      const solid = id[i * 4 + 3]
      const zi = z(i)
      let line = 0
      for (let dy = -R; dy <= R; dy++)
        for (let dx = -R; dx <= R; dx++) {
          const r = Math.hypot(dx, dy)
          const X = x + dx
          const Y = y + dy
          if (r > outer || X < 0 || Y < 0 || X >= w || Y >= h) continue
          const k = Y * w + X
          if (!id[k * 4 + 3]) continue
          if (!solid) line = 1
          else if (r <= inner) {
            const dz = zi - z(k)
            if (dz > 0.035)
              line = Math.max(line, Math.min(1, (dz - 0.035) / 0.05) * 0.8)
            else if (id[k * 4 + 2] !== id[i * 4 + 2] && dz > 0.004)
              line = Math.max(line, 0.35)
          }
        }
      if (solid) {
        for (let c = 0; c < 3; c++)
          out[j + c] =
            col[i * 4 + c] * (1 - line) +
            (ink[c] * 0.75 + col[i * 4 + c] * 0.12) * line
        out[j + 3] = 255
      } else if (line) {
        for (let c = 0; c < 3; c++) out[j + c] = ink[c]
        out[j + 3] = 255
      }
    }
  const big = new OffscreenCanvas(w, h)
  big.getContext('2d').putImageData(new ImageData(out, w, h), 0, 0)
  if (!window.sheet) window.sheet = new OffscreenCanvas(f.sheetW, f.sheetH)
  const g = window.sheet.getContext('2d')
  g.imageSmoothingQuality = 'high'
  g.drawImage(big, f.x, f.y, f.w, f.h)
}

// runs in the browser: the finished sheet as base64
const finish = async () => {
  const blob = await window.sheet.convertToBlob()
  window.sheet = null
  return new Promise((done) => {
    const r = new FileReader()
    r.onload = () => done(r.result.split(',')[1])
    r.readAsDataURL(blob)
  })
}

const browser = await launch(path.join(os.tmpdir(), 'exlovia-sprites'))
const call = (fn, arg) =>
  browser.evaluate(`(${fn})(${JSON.stringify(arg) ?? ''})`)
const compile = (hero) =>
  call(
    setup,
    ['common.glsl', `${hero}.glsl`, 'shade.glsl'].map(read).join('\n')
  )
const save = async (file) =>
  fs.writeFileSync(file, Buffer.from(await call(finish), 'base64'))

// world units per layout unit in battles, and how the cameras look at the heroes
const BATTLE_UNIT = 4.5 / 165
const BATTLE_YAW = -0.8
const MAP_YAW = { side: -1.1, down: -0.35, up: -2.75 }

// all the battle frames; big renders them larger, for the title and for looking at
const battleFrame = (hero, name, w, h, rest) => ({
  J: battlePose(hero, name),
  yaw: BATTLE_YAW,
  pitch: 0.12,
  w,
  h,
  view: [
    0.15,
    (BATTLE_SHEET.h / 4.5 / 2 - BATTLE_SHEET.ground) * BATTLE_UNIT,
    (BATTLE_SHEET.h / 4.5) * BATTLE_UNIT,
  ],
  ss: 3,
  ...rest,
})

const battleSheet = async (hero, file) => {
  const { w, h, columns, frames } = BATTLE_SHEET
  const sheetW = w * columns
  const sheetH = h * Math.ceil(frames.length / columns)
  for (const [i, name] of frames.entries()) {
    const x = (i % columns) * w
    const y = Math.floor(i / columns) * h
    await call(
      frame,
      battleFrame(hero, name, w, h, { x, y, sheetW, sheetH, line: 1.3 })
    )
  }
  await save(file)
}

const mapSheet = async (hero, file) => {
  const { w, h, columns, steps, directions } = MAP_SHEET
  const sheetW = w * columns
  const sheetH = h * directions.length
  for (const [row, direction] of directions.entries())
    for (let i = 0; i <= steps; i++)
      await call(frame, {
        J: mapPose(hero, i ? i - 1 : null, steps),
        yaw: MAP_YAW[direction],
        pitch: 0.24,
        w,
        h,
        x: i * w,
        y: row * h,
        sheetW,
        sheetH,
        view: [0, 1.0, 2.25],
        ss: 5,
        line: 0.9,
      })
  await save(file)
}

const titlePicture = async (hero, file) => {
  const w = BATTLE_SHEET.w * 1.5
  const h = Math.round(BATTLE_SHEET.h * 1.5)
  await call(
    frame,
    battleFrame(hero, 'idle0', w, h, {
      x: 0,
      y: 0,
      sheetW: w,
      sheetH: h,
      line: 1.6,
    })
  )
  await save(file)
}

try {
  const [only, out, height, pose = 'idle0', part] = process.argv.slice(2)
  if (out) {
    const h = +height || 900
    const w = Math.round((h * BATTLE_SHEET.w) / BATTLE_SHEET.h)
    await compile(only)
    await call(
      frame,
      battleFrame(only, pose, w, h, {
        x: 0,
        y: 0,
        sheetW: w,
        sheetH: h,
        ss: 2,
        line: h / 500,
        // the head up close
        ...(part === 'head' && { view: [0.06, 1.66, 0.72], line: h / 400 }),
      })
    )
    await save(out)
  } else {
    const dir = path.join(here, '../../public/assets/heroes')
    fs.mkdirSync(dir, { recursive: true })
    for (const hero of only ? [only] : HEROES) {
      await compile(hero)
      await battleSheet(hero, path.join(dir, `${hero}-battle.png`))
      await mapSheet(hero, path.join(dir, `${hero}-map.png`))
      if (hero !== 'ranger')
        await titlePicture(hero, path.join(dir, `${hero}-title.png`))
      console.log(hero, 'done')
    }
  }
} catch (e) {
  console.log(String(e.message).slice(0, 2000))
  process.exitCode = 1
}
await browser.close()
