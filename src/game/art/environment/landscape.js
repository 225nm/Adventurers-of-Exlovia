import { seeded } from './canvas'

// Plans a floor's landscape on the map's tile grid: cliffs along the north with a waterfall and its
// pool, a lake, the ruins of a temple, woods closing in at the edges and a path between them. The map
// file's trees stay where they are. Plain data, so it can be planned without the game running

// What a tile that blocks the way holds. 2, 4, 5 and 6 are the map file's trees
export const WATER = 1
export const STONE = 3
// trees planted along the edges
const EDGE_TREES = [4, 5]

// grid[y][x] holds 0 for open ground or one of the numbers above and is filled in. start is the tile
// the party arrives on
export const planLandscape = (floor, grid, start) => {
  const r = seeded(floor * 7907 + 5)
  const rows = grid.length
  const cols = grid[0].length
  const at = (x, y) => (grid[y] && x >= 0 && x < cols ? grid[y][x] : STONE)
  const isOpen = (x0, y0, w, h) => {
    for (let y = y0; y < y0 + h; y++)
      for (let x = x0; x < x0 + w; x++) if (at(x, y)) return false
    return true
  }
  const toStart = (x, y) => Math.hypot(x - start[0], y - start[1])
  // a spot for something w x h tiles big with open ground all around it, or null
  const findRoom = (w, h, away) => {
    for (let i = 0; i < 400; i++) {
      const x = 2 + Math.floor(r() * (cols - w - 4))
      const y = 3 + Math.floor(r() * (rows - h - 5))
      if (toStart(x + w / 2, y + h / 2) < away) continue
      if (isOpen(x - 1, y - 1, w + 2, h + 2)) return [x, y]
    }
    return null
  }

  // the cliffs: how many tiles deep they are in each column
  const cliff = []
  let depth = 2
  for (let x = 0; x < cols; x++) {
    if (x % 5 === 0) depth = r() < 0.4 ? 3 : 2
    cliff.push(isOpen(x - 1, 0, 3, depth + 2) ? depth : 2)
  }
  // the waterfall drops from a stretch of even cliff into a pool
  const fall = 10 + Math.floor(r() * 6)
  for (let x = fall - 3; x <= fall + 3; x++) cliff[x] = 2
  cliff.forEach((d, x) => {
    for (let y = 0; y < d; y++) if (!grid[y][x]) grid[y][x] = STONE
  })
  const pool = (cx, cy, rx, ry) => {
    for (let y = 2; y < rows; y++)
      for (let x = 0; x < cols; x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1 && !grid[y][x])
          grid[y][x] = WATER
  }
  pool(fall, 2.6, 2.6, 2)

  // a lake
  const lakeSize = [4 + Math.floor(r() * 3), 3 + Math.floor(r() * 2)]
  const lake = findRoom(...lakeSize, 7)
  if (lake) {
    pool(
      lake[0] + lakeSize[0] / 2 - 0.5,
      lake[1] + lakeSize[1] / 2 - 0.5,
      lakeSize[0] / 2,
      lakeSize[1] / 2
    )
  }

  // the ruins: a paved floor with pillars around it
  const size = [6, 5]
  const spot = findRoom(...size, 6)
  const ruins = spot && { x: spot[0], y: spot[1], w: size[0], h: size[1] }
  const pillars = []
  if (ruins) {
    for (const [px, py] of [
      [0, 0],
      [size[0] - 1, 0],
      [0, size[1] - 1],
      [size[0] - 1, size[1] - 1],
      [2, 0],
    ]) {
      if (r() < 0.15) continue
      pillars.push([ruins.x + px, ruins.y + py])
      grid[ruins.y + py][ruins.x + px] = STONE
    }
  }

  // woods closing in at the sides and the bottom
  for (let y = 2; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const edge = Math.min(x, cols - 1 - x, rows - 1 - y)
      if (edge > 1 || at(x, y) || toStart(x, y) < 3.5) continue
      if (r() < (edge ? 0.16 : 0.8))
        grid[y][x] = EDGE_TREES[Math.floor(x / 9 + y / 11) % 2]
    }
  }

  // which tiles can be walked to from the start
  const reach = grid.map((row) => row.map(() => false))
  const queue = [start]
  reach[start[1]][start[0]] = true
  while (queue.length) {
    const [x, y] = queue.pop()
    for (const [nx, ny] of [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ]) {
      if (at(nx, ny) || reach[ny][nx]) continue
      reach[ny][nx] = true
      queue.push([nx, ny])
    }
  }

  // the trodden path, from the start past the pool and the ruins to the far corner
  const stops = [[fall, 6], ruins && [ruins.x + 2, ruins.y + 2], [cols - 4, 22]]
  let from = start
  const path = []
  stops.filter(Boolean).forEach((goal) => {
    const to = nearest(reach, goal)
    const leg = findPath(grid, from, to, r)
    path.push(leg)
    from = to
  })

  // lampposts beside the path, with open ground all around them so they never close it off
  const lamps = []
  const trodden = (x, y) =>
    path.some((leg) => leg.some(([px, py]) => px === x && py === y))
  path.flat().forEach(([x, y]) => {
    for (const side of [-1, 1]) {
      const lx = x + side
      if (trodden(lx, y) || !isOpen(lx - 1, y - 1, 3, 3)) continue
      if (toStart(lx, y) < 2.5) continue
      if (lamps.some(([ax, ay]) => Math.hypot(ax - lx, ay - y) < 7)) continue
      lamps.push([lx, y])
      grid[y][lx] = STONE
      reach[y][lx] = false
    }
  })

  return { grid, cliff, fall, ruins, pillars, lamps, reach, path }
}

// The reachable tile closest to a goal
const nearest = (reach, [gx, gy]) => {
  let best = null
  let bestD = Infinity
  reach.forEach((row, y) =>
    row.forEach((ok, x) => {
      const d = Math.hypot(x - gx, y - gy)
      if (ok && d < bestD) {
        bestD = d
        best = [x, y]
      }
    })
  )
  return best
}

// The cheapest way between two tiles. Every tile costs something different, so paths wander, and
// they keep away from whatever blocks the way
const findPath = (grid, from, to, r) => {
  const rows = grid.length
  const cols = grid[0].length
  const cost = grid.map((row, y) =>
    row.map((tile, x) => {
      if (tile) return Infinity
      let near = 0
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++)
          if (!grid[y + j] || grid[y + j][x + i] !== 0) near++
      return 1 + r() * 2.4 + near * 1.2
    })
  )
  const best = grid.map((row) => row.map(() => Infinity))
  const back = grid.map((row) => row.map(() => null))
  best[from[1]][from[0]] = 0
  const open = [from]
  while (open.length) {
    open.sort((a, b) => best[b[1]][b[0]] - best[a[1]][a[0]])
    const [x, y] = open.pop()
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const nx = x + i
        const ny = y + j
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue
        const c = best[y][x] + cost[ny][nx] * Math.hypot(i, j)
        if (c >= best[ny][nx]) continue
        best[ny][nx] = c
        back[ny][nx] = [x, y]
        open.push([nx, ny])
      }
    }
  }
  const path = []
  for (let p = to; p; p = back[p[1]][p[0]]) path.unshift(p)
  return path
}
