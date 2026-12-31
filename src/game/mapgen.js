import { seededRandom } from './art/world'

// Generates the map of an area: where the trees stand, where the party arrives and the stairs lead on,
// and places for chests, foes and shrines. The same seed always gives the same map, so a saved run can be continued.
// Open ground is always at least two tiles wide and all of it can be reached

export const TILE = 16
const OPEN = -1
// what woods can be made of, by tile index as in art/world.js: 2 pine, 4 round, 5 dark
const WOODS = [
  [2, 2, 2, 4, 5],
  [5, 5, 5, 2, 4],
  [2, 2, 5, 5, 4],
  [2, 4, 5],
]

// Each layout digs the open ground out of a wood. grid[y][x] is true where there are trees
const LAYOUTS = {
  // open land with groves here and there
  meadow: (grid, random) => {
    dig(grid, () => true)
    const groves = Math.round((grid.length * grid[0].length) / 62)
    for (let i = 0; i < groves; i++) {
      const [x, y] = somewhere(grid, random)
      circle(grid, x, y, 0.8 + random() * 2.1, true)
    }
  },
  // round clearings in a wood, joined by winding paths
  glades: (grid, random) => {
    const rooms = []
    for (let tries = 0; tries < 60 && rooms.length < 9; tries++) {
      const [x, y] = somewhere(grid, random, 4)
      if (rooms.some((r) => Math.hypot(r.x - x, r.y - y) < 8)) continue
      rooms.push({ x, y, size: 2.4 + random() * 2 })
    }
    rooms.forEach((room, i) => {
      circle(grid, room.x, room.y, room.size, false)
      if (i) path(grid, random, room, nearest(room, rooms.slice(0, i)))
    })
    // some more paths, so there is often another way around
    for (let i = 0; i < 3; i++) {
      const [a, b] = [pick(rooms, random), pick(rooms, random)]
      if (a !== b) path(grid, random, a, b)
    }
  },
  // a tangled wood that has grown any way it liked
  thicket: (grid, random) => {
    dig(grid, () => random() > 0.43)
    for (let i = 0; i < 4; i++) {
      const before = grid.map((row) => [...row])
      dig(grid, (x, y) => treesAround(before, x, y) < 5)
    }
  },
  // narrow trails that cross each other
  trails: (grid, random) => {
    const step = 6
    const across = Math.floor((grid[0].length - 4) / step)
    const down = Math.floor((grid.length - 4) / step)
    const at = (i) => ({
      x: 4 + (i % across) * step,
      y: 4 + Math.floor(i / across) * step,
    })
    const seen = [0]
    const open = [0]
    while (open.length) {
      const i = open[open.length - 1]
      const next = [
        i % across ? i - 1 : -1,
        i % across < across - 1 ? i + 1 : -1,
        i - across,
        i + across < across * down ? i + across : -1,
      ].filter((n) => n >= 0 && !seen.includes(n))
      if (!next.length) {
        open.pop()
        continue
      }
      const n = pick(next, random)
      seen.push(n)
      open.push(n)
      path(grid, random, at(i), at(n), 1.1)
      if (random() < 0.35) circle(grid, at(n).x, at(n).y, 2.3, false)
    }
    for (let i = 0; i < 4; i++) {
      const n = Math.floor(random() * (across * down - 1))
      if ((n + 1) % across) path(grid, random, at(n), at(n + 1), 1.1)
    }
  },
}
export const LAYOUT_NAMES = Object.keys(LAYOUTS)

const pick = (list, random) => list[Math.floor(random() * list.length)]
const inside = (grid, x, y, edge = 2) =>
  y >= edge && x >= edge && y < grid.length - edge && x < grid[0].length - edge
const somewhere = (grid, random, edge = 2) => [
  edge + Math.floor(random() * (grid[0].length - edge * 2)),
  edge + Math.floor(random() * (grid.length - edge * 2)),
]
const nearest = (from, list) =>
  [...list].sort(
    (a, b) =>
      Math.hypot(a.x - from.x, a.y - from.y) -
      Math.hypot(b.x - from.x, b.y - from.y)
  )[0]

// Opens the tiles the test is true for, and closes the others
const dig = (grid, test) =>
  grid.forEach((row, y) =>
    row.forEach((_, x) => {
      row[x] = !inside(grid, x, y) || !test(x, y)
    })
  )
const circle = (grid, cx, cy, radius, trees) =>
  grid.forEach((row, y) =>
    row.forEach((_, x) => {
      if (inside(grid, x, y) && Math.hypot(x - cx, y - cy) <= radius) {
        row[x] = trees
      }
    })
  )
// Walks from a to b, straying a little, and opens the ground along the way
const path = (grid, random, a, b, radius = 1.2) => {
  let { x, y } = a
  for (let i = 0; i < 200 && Math.hypot(b.x - x, b.y - y) > 1; i++) {
    const angle = Math.atan2(b.y - y, b.x - x) + (random() - 0.5) * 1.7
    x += Math.cos(angle)
    y += Math.sin(angle)
    circle(grid, x, y, radius, false)
  }
}
const treesAround = (grid, x, y) => {
  let count = 0
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (!grid[y + dy] || grid[y + dy][x + dx] !== false) count++
    }
  }
  return count
}

// Keeps only the largest stretch of ground the party can walk, and closes gaps narrower than two
// tiles. Returns its tiles as [x, y]
const keepLargest = (grid) => {
  const wide = (x, y) =>
    [0, 1].every((dy) => [0, 1].every((dx) => !grid[y + dy]?.[x + dx])) &&
    inside(grid, x, y) &&
    inside(grid, x + 1, y + 1)
  const seen = new Set()
  let best = []
  grid.forEach((row, y) =>
    row.forEach((_, x) => {
      if (seen.has(`${x},${y}`) || !wide(x, y)) return
      const area = [[x, y]]
      seen.add(`${x},${y}`)
      for (let i = 0; i < area.length; i++) {
        const [ax, ay] = area[i]
        ;[
          [ax + 1, ay],
          [ax - 1, ay],
          [ax, ay + 1],
          [ax, ay - 1],
        ].forEach(([nx, ny]) => {
          if (seen.has(`${nx},${ny}`) || !wide(nx, ny)) return
          seen.add(`${nx},${ny}`)
          area.push([nx, ny])
        })
      }
      if (area.length > best.length) best = area
    })
  )
  grid.forEach((row) => row.fill(true))
  best.forEach(([x, y]) => {
    grid[y][x] = grid[y][x + 1] = grid[y + 1][x] = grid[y + 1][x + 1] = false
  })
  return grid.flatMap((row, y) =>
    row.map((tree, x) => !tree && [x, y]).filter(Boolean)
  )
}

// How many steps every open tile is from one of them
const distances = (grid, [sx, sy]) => {
  const steps = { [`${sx},${sy}`]: 0 }
  const queue = [[sx, sy]]
  for (let i = 0; i < queue.length; i++) {
    const [x, y] = queue[i]
    ;[
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ].forEach(([nx, ny]) => {
      if (grid[ny][nx] || steps[`${nx},${ny}`] !== undefined) return
      steps[`${nx},${ny}`] = steps[`${x},${y}`] + 1
      queue.push([nx, ny])
    })
  }
  return steps
}

// area: { seed, layout, chests, foes, shrines, events }, the last four are how many of each. Returns
// { tiles, start, stairs, chests, foes, shrines, events }, with places as { x, y } in the middle of a tile
export const generateMap = (area) => {
  const random = seededRandom(area.seed)
  let grid, open
  do {
    const width = 30 + Math.floor(random() * 9)
    const height = 24 + Math.floor(random() * 9)
    grid = [...Array(height)].map(() => Array(width).fill(true))
    LAYOUTS[area.layout](grid, random)
    open = keepLargest(grid)
  } while (open.length < 260)

  // tiles with nothing but open ground around them, so nothing placed there blocks the way
  const roomy = open.filter(([x, y]) => treesAround(grid, x, y) === 0)
  const far = (steps) =>
    [...roomy].sort((a, b) => steps[`${b}`] - steps[`${a}`])[0]
  const start = far(distances(grid, pick(roomy, random)))
  const steps = distances(grid, start)
  const stairs = far(steps)

  const taken = [start, stairs]
  const gap = ([ax, ay], [bx, by]) => Math.hypot(ax - bx, ay - by)
  // a free place away from the others, and further still from where the party arrives
  const place = (spots, apart, fromStart) => {
    let spot
    for (let tries = 0; tries < 80; tries++) {
      spot = pick(spots, random)
      const closeness = 1 - tries / 80
      if (
        taken.every((t) => gap(t, spot) >= apart * closeness) &&
        gap(start, spot) >= fromStart * Math.max(0.6, closeness)
      ) {
        break
      }
    }
    taken.push(spot)
    return spot
  }
  const many = (count, ...how) =>
    [...Array(count)].map(() => point(place(...how)))
  const point = ([x, y]) => ({ x: x * TILE + 8, y: y * TILE + 8 })

  const shrines = many(area.shrines, roomy, 8, 7)
  const chests = many(area.chests, open, 6, 6)
  const foes = many(area.foes, open, 4, 9)

  const wood = pick(WOODS, random)
  const tiles = grid.map((row) =>
    row.map((tree) => (tree ? pick(wood, random) : OPEN))
  )
  // placed last, so the rest of a map stays as it was before areas had them
  const events = many(area.events || 0, roomy, 8, 7)
  return {
    tiles,
    start: point(start),
    stairs: point(stairs),
    shrines,
    chests,
    foes,
    events,
  }
}
