import { createWorld } from './world'
import { createLogo } from './logo'

// Tiles and the title logo are drawn in code at boot, like the pixel art (see pixel/index.js)
export const Art = {
  createAll: function (scene) {
    createWorld(scene)
    createLogo(scene)
  },
}
