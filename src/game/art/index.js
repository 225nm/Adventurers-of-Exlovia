import { createTiles } from './tiles'
import { createLogo } from './logo'

// The map's blank tiles and the title logo
export const Art = {
  createAll: function (scene) {
    createTiles(scene)
    createLogo(scene)
  },
}
