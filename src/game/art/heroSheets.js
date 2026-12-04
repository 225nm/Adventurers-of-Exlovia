// How the heroes' sprite sheets are laid out (public/assets/heroes). Plain data, shared by the game
// and by the tool that renders the sheets from 3D models (tools/sprites)

export const HEROES = ['warrior', 'mage', 'ranger']

// Battle frames, in the order they sit on the sheet
const BATTLE_FRAMES = [
  ...['idle0', 'idle1', 'idle2', 'idle3', 'idle4', 'idle5'],
  ...['windup', 'strike', 'follow', 'gather', 'release', 'hit'],
]
const STEPS = 8
const DIRECTIONS = ['side', 'down', 'up']

// w and h are a frame's size in screen pixels. ground is how far above a frame's bottom the feet
// stand, body is the part of the frame the game treats as the sprite (swords and capes reach
// outside it), and left is how far the figure stands left of the frame's middle, in layout units
export const BATTLE_SHEET = {
  w: 414,
  h: 387,
  columns: 4,
  frames: BATTLE_FRAMES,
  ground: 2.6,
  left: 5.5,
  body: { w: 34, h: 66 },
}
// Each direction has a standing frame followed by the steps of the walk
export const MAP_SHEET = {
  w: 117,
  h: 117,
  columns: STEPS + 1,
  steps: STEPS,
  directions: DIRECTIONS,
  ground: 1.8,
  body: { w: 16, h: 22 },
}
