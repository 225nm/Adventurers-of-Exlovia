// The tilemap (map.json) marks where the grass and trees are, in a 2x3 sheet of 16px tiles: 1 and 3
// grass, 2 pine, 4 round tree, 5 dark tree, 6 bush. The tiles themselves are never shown, they only
// block the way (see art/environment for what is), so the sheet is a blank texture of the right size
export const createTiles = (scene) => {
  if (!scene.textures.exists('tiles'))
    scene.textures.createCanvas('tiles', 32, 48)
}
