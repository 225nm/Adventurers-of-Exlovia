import { hdCanvas } from './hd'

// Small round badges for attack kinds and statuses, shown beside gauges in battle. They are drawn in
// a 10x10 space and shown SIZE layout units wide. Texture keys are icon-<name>
const SIZE = 6

// [badge color, glyph color, glyph]. Glyphs are closed shapes ('x,y x,y') or lines ('~x,y x,y')
const ARROW_UP = '5,2 8,5.4 6.1,5.4 6.1,8 3.9,8 3.9,5.4 2,5.4'
const ARROW_DOWN = '5,8 8,4.6 6.1,4.6 6.1,2 3.9,2 3.9,4.6 2,4.6'
const SHIELD = '5,1.8 8,2.8 7.6,6 5,8.4 2.4,6 2,2.8'
const BOLT = '5.9,1.4 2.8,5.6 4.7,5.6 4,8.6 7.3,4.3 5.3,4.3'
const ICONS = {
  blade: [
    '#4a5670',
    '#f0f6ff',
    [
      '7.9,2.1 7.6,3.8 4.2,7.1 2.9,5.8 6.2,2.4',
      '~2.4,5.4 4.6,7.6',
      '~3.3,6.7 2.2,7.8',
    ],
  ],
  arrow: [
    '#6a4a26',
    '#ffe6b0',
    ['8,2 7.6,5 5,2.4', '~2.2,7.8 6.6,3.4', '~2.2,5.9 4.1,5.9 4.1,7.8'],
  ],
  fire: [
    '#a82a10',
    '#ffd060',
    ['5.2,1.4 7.6,4.6 7.4,7 5,8.6 2.6,7 2.6,4.8 3.8,5.2'],
  ],
  ice: ['#1e62b0', '#e8faff', ['~5,1.6 5,8.4', '~2,3.3 8,6.7', '~2,6.7 8,3.3']],
  lightning: ['#8a6a08', '#fff6a0', [BOLT]],
  light: [
    '#b08a30',
    '#fffbe0',
    ['5,1.2 5.9,4.1 8.8,5 5.9,5.9 5,8.8 4.1,5.9 1.2,5 4.1,4.1'],
  ],
  dark: [
    '#3a1a5e',
    '#d8a8ff',
    ['6.4,1.8 4.6,3.2 4.4,5.8 6,7.6 8,7.8 5.4,8.8 2.6,7.4 1.9,4.6 3.4,2.2'],
  ],
  unknown: [
    '#2c3350',
    '#8e9ac4',
    ['~3.6,3.6 4.2,2.5 5.8,2.5 6.5,3.7 5,5.1 5,6', '~5,7.5 5,7.7'],
  ],
  guard: ['#24407e', '#bcdcff', [SHIELD]],
  poison: ['#4a1f70', '#c88cff', ['5,1.6 7.6,5.6 7,7.6 5,8.5 3,7.6 2.4,5.6']],
  burn: [
    '#a82a10',
    '#ffd060',
    ['5.2,1.4 7.6,4.6 7.4,7 5,8.6 2.6,7 2.6,4.8 3.8,5.2'],
  ],
  chill: [
    '#1e62b0',
    '#e8faff',
    ['~5,1.6 5,8.4', '~2,3.3 8,6.7', '~2,6.7 8,3.3'],
  ],
  stun: ['#8a6a08', '#fff6a0', [BOLT]],
  weaken: ['#7a1c2a', '#ffb0a0', [ARROW_DOWN]],
  expose: [
    '#7a1c2a',
    '#ffb0a0',
    [
      '4.4,1.9 2,2.8 2.4,6 4.2,7.7 3.6,5.4 4.9,4.4',
      '5.8,1.9 8,2.8 7.6,6 5.4,8 5.2,6 6.2,4.6',
    ],
  ],
  stagger: [
    '#b08a30',
    '#fffbe0',
    ['5,1.2 6,3.8 8.8,4 6.6,5.7 7.4,8.4 5,6.9 2.6,8.4 3.4,5.7 1.2,4 4,3.8'],
  ],
  burst: [
    '#c87a08',
    '#fff6c0',
    ['5,1.2 6,3.8 8.8,4 6.6,5.7 7.4,8.4 5,6.9 2.6,8.4 3.4,5.7 1.2,4 4,3.8'],
  ],
  power: ['#1e6a34', '#c0ffb0', [ARROW_UP]],
  protect: ['#1e6a34', '#c0ffb0', [SHIELD]],
  haste: ['#1e6a34', '#c0ffb0', ['2,2.4 5,5 2,7.6', '5.2,2.4 8.2,5 5.2,7.6']],
  regen: [
    '#1e6a34',
    '#c0ffb0',
    ['4,2 6,2 6,4 8,4 8,6 6,6 6,8 4,8 4,6 2,6 2,4 4,4'],
  ],
  renew: [
    '#1e6a34',
    '#e0ffb8',
    ['~3,7.6 3.6,5 5.4,3.4 7.6,2.6', '5,3.6 7.6,2.6 7,5.2 5.4,5.6'],
  ],
  bloom: [
    '#7a2a5a',
    '#ffe0f0',
    ['5,1.8 6,4 8.2,4.2 6.6,5.8 7,8 5,6.9 3,8 3.4,5.8 1.8,4.2 4,4'],
  ],
  stoneskin: ['#5a4430', '#f0dcb4', [SHIELD]],
  provoke: [
    '#a82a10',
    '#fff0d0',
    ['4.1,1.8 5.9,1.8 5.5,6 4.5,6', '4.2,7 5.8,7 5.8,8.4 4.2,8.4'],
  ],
  defend: ['#24407e', '#bcdcff', [SHIELD]],
  cover: ['#5a4a1e', '#fff0c0', [SHIELD, '~5,3.4 5,6.8']],
  curse: [
    '#3a1a5e',
    '#e0b8ff',
    ['~5,5.2 6,4.6 6.1,5.9 4.6,6.6 3.4,5 4.4,3.1 6.8,3 8,5.3 6.8,7.7 4,8'],
  ],
  silence: ['#4a5670', '#f0f6ff', ['~3.2,3.2 6.8,6.8', '~6.8,3.2 3.2,6.8']],
  shield: ['#1e5a78', '#d8f4ff', [SHIELD]],
  grace: [
    '#1e6a34',
    '#fffbe0',
    ['5,1.2 5.9,4.1 8.8,5 5.9,5.9 5,8.8 4.1,5.9 1.2,5 4.1,4.1'],
  ],
  // what foes are about to do, beside the attack kinds and statuses (see intents.js)
  summon: [
    '#7a4a10',
    '#ffe6b0',
    ['2,4 4.6,4 7.4,2 7.4,8 4.6,6 2,6', '~8.6,3.6 8.6,6.4'],
  ],
  steal: [
    '#6a4a12',
    '#ffdc70',
    ['4,2 6,2 5.6,3.4 7.8,6 7,8.2 3,8.2 2.2,6 4.4,3.4'],
  ],
  flee: ['#4a5670', '#f0f6ff', ['2,2.4 5,5 2,7.6', '5.2,2.4 8.2,5 5.2,7.6']],
  rage: [
    '#c01818',
    '#ffe27a',
    [
      '2,3 4.6,4.4 4.4,5.8 2.4,5',
      '8,3 5.4,4.4 5.6,5.8 7.6,5',
      '~3.4,7.8 5,7 6.6,7.8',
    ],
  ],
  charge: [
    '#c01818',
    '#ffffff',
    ['4.1,1.8 5.9,1.8 5.5,6 4.5,6', '4.2,7 5.8,7 5.8,8.4 4.2,8.4'],
  ],
}

const draw =
  ([badge, glyph, shapes]) =>
  (ctx) => {
    ctx.scale(SIZE / 10, SIZE / 10)
    ctx.beginPath()
    ctx.arc(5, 5, 4.8, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(4, 6, 20, 0.9)'
    ctx.fill()
    ctx.beginPath()
    ctx.arc(5, 5, 4.2, 0, Math.PI * 2)
    ctx.fillStyle = badge
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'
    ctx.lineWidth = 0.35
    ctx.stroke()
    // glyphs are drawn a little smaller, inside the badge
    ctx.translate(5, 5)
    ctx.scale(0.84, 0.84)
    ctx.translate(-5, -5)
    ctx.fillStyle = ctx.strokeStyle = glyph
    ctx.lineWidth = 1.1
    ctx.lineCap = ctx.lineJoin = 'round'
    shapes.forEach((shape) => {
      const line = shape[0] === '~'
      ctx.beginPath()
      shape
        .slice(line ? 1 : 0)
        .split(' ')
        .forEach((point) => ctx.lineTo(...point.split(',').map(Number)))
      if (line) ctx.stroke()
      else ctx.fill()
    })
  }

export const Icons = {
  SIZE,
  createTextures: function (scene) {
    Object.entries(ICONS).forEach(([name, icon]) =>
      hdCanvas(scene, `icon-${name}`, SIZE, SIZE, draw(icon))
    )
  },
  // the icons of everything that currently affects a unit
  ofUnit: function (unit) {
    const statuses = Object.keys(unit.statuses || {})
    return unit.charging ? ['charge', ...statuses] : statuses
  },
}
