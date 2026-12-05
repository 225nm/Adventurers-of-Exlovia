import { TonePainting, RAMPS } from './tones'

// Crossed logs in a ring of stones, the flames are particles (see scenes/camp.js)
export const campfireSprite = () => {
  const p = new TonePainting(52, 26)
  const { wood, grey } = RAMPS
  const stone = (x, y, r, light) =>
    p.limb(grey, `${x - 1},${y} ${x + 1},${y}`, [r, r], { light })
  ;[
    [13, 11, 2.6],
    [20, 9, 2.4],
    [27, 8.6, 2.4],
    [34, 9.4, 2.4],
    [40, 11.6, 2.6],
  ].forEach(([x, y, r]) => stone(x, y, r, 0.36))
  p.limb(wood, '14,17 37,9', [2.6, 2.2], { light: 0.4 })
  p.limb(wood, '39,17 16,9', [2.6, 2.2], { light: 0.5 })
  p.limb(wood, '26,19 27,8', [2.6, 2], { light: 0.46 })
  ;[
    [9, 15, 3],
    [14, 19, 3.2],
    [23, 20.4, 3.2],
    [32, 20.2, 3.2],
    [40, 18.6, 3.2],
    [44, 14.8, 3],
  ].forEach(([x, y, r]) => stone(x, y, r, 0.52))
  return p.sprite(26)
}
