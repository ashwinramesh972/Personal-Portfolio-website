import { signs as words } from '../../../data/journey'
import { clamp, colour, ease, lerp, place, random, TAU } from './math'
import { stampPerson } from './person'
import { END, groundAt, HILL } from './route'
import { GLOW, Shape } from './shape'

// The last place: a hill at sunrise. Earlier selves stand along the path, the person to become
// waits at the top, and the line runs on from there into the valley, where it lights up homes.

const TEAL = colour('#5eead4')
const WARM = colour('#ffcf8a')
const VALLEY = -10
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i))
const shapeOf = (build) => {
  const s = new Shape()
  build(s)
  return s
}

export const SELVES = [
  { x: END - 6.3, clothes: 'student', year: words.years[0] },
  { x: END - 4.2, clothes: 'cadet', year: words.years[1] },
  { x: END - 2.1, clothes: 'trainee', year: words.years[2] },
]
export const SELF_SIDE = -1.05 // they stand on the far side of the path
export const FUTURE_X = END + 5.6

// Height of the land: a ridge with the path on top, falling away to the valley.
function land(x, z) {
  const edge = lerp(5, 13, ease((x - END - 1) / 7))
  const down = Math.max(ease((-z - edge) / 27), ease((x - 137) / 26))
  const near = Math.max(0, z - 4) ** 1.25 * 0.13
  const bumps = clamp((Math.abs(z) - 3) / 5) * 0.28 * (Math.sin(x * 0.7 + z * 0.4) + Math.sin(z * 0.9 - x * 0.3))
  return lerp(groundAt(x), VALLEY, down) - near + bumps * (1 - down * 0.6)
}

export const hill = () =>
  shapeOf((s) => {
    const greens = ['#46603f', '#4d6843', '#3f5839'].map(colour)
    const lines = (from, to, step) => repeat(Math.round((to - from) / step) + 1, (i) => from + i * step)
    const across = lines(HILL - 40, 176, 2.4)
    const deep = [...lines(-46, -14, 2.6), ...lines(-11.6, 11.6, 1.45), 14, 18, 24, 32]
    for (let i = 1; i < across.length; i++) {
      for (let j = 1; j < deep.length; j++) {
        const [x0, x1, z0, z1] = [across[i - 1], across[i], deep[j - 1], deep[j]]
        const at = (x, z) => [x, land(x, z), z]
        s.quad(at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1), greens[Math.floor(random(i * 71 + j) * 3)], { inside: [x0, -60, z0] })
      }
    }
    s.quad([-60, VALLEY - 0.3, -260], [800, VALLEY - 0.3, -260], [800, VALLEY - 0.3, -40], [-60, VALLEY - 0.3, -40], colour('#48603f'), { inside: [100, -90, -90] })
    // Fields
    repeat(26, (i) => {
      const [x, z] = [66 + random(i) * 150, -52 - random(i + 60) * 110]
      const [w, d] = [8 + random(i + 7) * 14, 6 + random(i + 8) * 9]
      s.quad([x, VALLEY - 0.2, z], [x + w, VALLEY - 0.2, z], [x + w, VALLEY - 0.2, z + d], [x, VALLEY - 0.2, z + d], colour(['#5b7347', '#6d7a48', '#3f5a3f'][i % 3]), { inside: [x, -90, z] })
    })
    // Mountains behind the valley
    for (const [z, height, col, seed] of [[-235, 46, '#4c5f72', 2], [-180, 22, '#40564f', 6]]) {
      const top = (x) => VALLEY + height * (0.5 + 0.28 * Math.sin(x / 37 + seed) + 0.17 * Math.sin(x / 15 + seed * 2) + 0.05 * Math.sin(x / 6))
      for (let x = -40; x < 700; x += 8) {
        s.quad([x, VALLEY, z], [x + 8, VALLEY, z], [x + 8, top(x + 8), z - 14], [x, top(x), z - 14], colour(col), { inside: [x, -20, z - 70] })
      }
    }
    // The path
    for (let x = HILL - 12; x < FUTURE_X + 3; x += 0.8) {
      const at = (px, z) => [px, groundAt(px) + 0.03, z]
      s.quad(at(x, -1.7), at(x + 0.8, -1.7), at(x + 0.8, 1.5), at(x, 1.5), colour('#8a7a63'), { inside: [x, -50, 0] })
    }
    repeat(520, (i) => {
      const x = HILL - 8 + random(i + 0.2) * 34
      const z = (random(i) > 0.4 ? -1 : 1) * (2 + random(i + 0.5) * 6)
      const [y, h] = [land(x, z), 0.14 + random(i + 0.8) * 0.3]
      repeat(3, (b) => {
        const a = random(i * 3 + b) * TAU
        const [dx, dz] = [Math.cos(a) * 0.035, Math.sin(a) * 0.035]
        s.tri([x - dx, y, z - dz], [x + dx, y, z + dz], [x + (random(i * 5 + b) - 0.5) * 0.3, y + h, z + (random(i * 7 + b) - 0.5) * 0.3], greens[i % 3], { inside: [x, -20, z] })
      })
    })
  })

// Two people on a bench, watching the sunrise. They can take it easy now.
export const bench = (people) =>
  shapeOf((s) => {
    const [x, z] = [END + 2.7, -2.9]
    s.within(place(x, land(x, z), z, { yaw: 1.05 }), () => {
      const wood = colour('#8b6b48')
      s.box(-0.02, 0.4, 0, 0.46, 0.06, 1.7, wood)
      s.within(place(-0.26, 0.5, 0, { pitch: 0.16 }), () => s.box(0, 0, 0, 0.05, 0.42, 1.7, wood))
      for (const side of [-0.7, 0.7]) s.box(0, 0, side, 0.4, 0.4, 0.07, colour('#4d5960'))
      stampPerson(s, people, place(0, 0, -0.38), 3, { sit: 1, look: 0.35 })
      stampPerson(s, people, place(0, 0, 0.38), 1, { sit: 1, look: -0.35 })
    })
  })

// Stones with the year of each person on the path
const STONES = [...SELVES.map(({ x, year }) => [x - 0.85, year, 0.72]), [END - 0.8, words.now, 0.72], [FUTURE_X - 1.25, words.future, 1.25]]
const STONE_Z = -2.1
export const stones = () =>
  shapeOf((s) => {
    for (const [x, , w] of STONES) s.box(x, land(x, STONE_Z) - 0.15, STONE_Z, w, 0.62, 0.16, colour('#59646a'), { edge: 0.05 })
  })
export const stoneSigns = (signs) =>
  shapeOf((s) => {
    for (const [x, word] of STONES) signs.upright(s, word, x, land(x, STONE_Z) + 0.02, STONE_Z + 0.09, 0.42, colour('#e8f3f0'))
  })

// ---------- The line that carries the work to people ----------

const GROUPS = [[96, -78], [121, -66], [146, -84], [171, -70], [198, -96]]
const JOIN = [128, -46]

// Draws a ribbon over the land and returns its length so far.
function ribbon(s, points, from, wide) {
  let run = from
  const ends = []
  for (let i = 1; i < points.length; i++) {
    const [[ax, az], [bx, bz]] = [points[i - 1], points[i]]
    const long = Math.hypot(bx - ax, bz - az)
    const steps = Math.ceil(long / 1.6)
    for (let k = 0; k < steps; k++) {
      const p = [k / steps, (k + 1) / steps].map((u) => [lerp(ax, bx, u), lerp(az, bz, u), run + long * u])
      const side = [(-(bz - az) / long) * 0.5, ((bx - ax) / long) * 0.5]
      const corner = ([x, z, d], sign) => {
        const w = wide(d) * sign
        return [x + side[0] * w, Math.max(land(x, z), VALLEY - 0.3) + 0.07 + clamp((d - FUTURE_X) / 60) * 0.3, z + side[1] * w]
      }
      s.quad(corner(p[0], -1), corner(p[1], -1), corner(p[1], 1), corner(p[0], 1), TEAL, {
        glow: GLOW.line, inside: [ax, -90, az], uv: [[0, p[0][2]], [0, p[1][2]], [0, p[1][2]], [0, p[0][2]]],
      })
    }
    run += long
    ends.push(run)
  }
  return ends.at(-1)
}

const wide = (d) => 0.1 + clamp((d - FUTURE_X) / 45) * 0.75
const bends = [[FUTURE_X, 0], [FUTURE_X + 2.4, -4], [FUTURE_X + 3.2, -12], [FUTURE_X + 2, -26], JOIN]
const length = (points) => points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0)
const joinAt = FUTURE_X + length(bends)
// How far along the line each group of homes is
export const REACHES = GROUPS.map((g) => joinAt + length([JOIN, g]))

export const line = () =>
  shapeOf((s) => {
    ribbon(s, [[HILL - 12, 0], [FUTURE_X, 0]], HILL - 12, wide)
    ribbon(s, bends, FUTURE_X, wide)
    for (const g of GROUPS) ribbon(s, [JOIN, g], joinAt, wide)
  })

export const homes = (n) =>
  shapeOf((s) => {
    const [gx, gz] = GROUPS[n]
    repeat(11, (i) => {
      const a = random(i + n * 20) * TAU
      const r = 3 + Math.sqrt(random(i + n * 20 + 5)) * 13
      const [x, z] = [gx + Math.cos(a) * r * 1.35, gz + Math.sin(a) * r * 0.8]
      const [w, h] = [3.4 + random(i + n) * 2.4, 2.6 + (i % 4 === 0 ? 2.6 : 0)]
      s.within(place(x, VALLEY - 0.3, z, { yaw: (random(i + n * 9) - 0.5) * 0.8 }), () => {
        s.box(0, 0, 0, w, h, 3.4, colour(['#cfc4ad', '#bcb3a4', '#c9b79a'][i % 3]), { edge: 0 })
        s.roof(0, h, 0, w + 0.7, 1.4, 4.1, colour(i % 2 ? '#8f4f3c' : '#7d5142'))
        for (let c = 0; c < Math.floor(w / 1.5); c++) {
          for (let f = 0; f < h / 2.7; f++) s.box(-w / 2 + 1 + c * 1.5, 0.9 + f * 2.5, 1.71, 0.95, 1.15, 0.06, WARM, { edge: 0, glow: 0.98 })
        }
      })
    })
  })
export const GROUP_COUNT = GROUPS.length
