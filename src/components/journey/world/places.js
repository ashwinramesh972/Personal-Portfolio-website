import { signs as words } from '../../../data/journey'
import { colour, place, random, TAU } from './math'
import { stampPerson } from './person'
import { DESK, HURDLES, LAMPS, YEARS_AT } from './route'
import { GLOW, Shape } from './shape'

const TEAL = colour('#5eead4')
const WARM = colour('#ffcf8a')
const shapeOf = (build) => {
  const s = new Shape()
  build(s)
  return s
}
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i))

// ---------- Ground, road and what grows beside it ----------

const FROM = -60
const TO = DESK + 90

export const ground = () =>
  shapeOf((s) => {
    const flat = (x0, x1, z0, z1, y, col, glow = 0) =>
      s.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], col, { inside: [x0, -9, z0], glow, uv: glow ? [[0, x0], [0, x1], [0, x1], [0, x0]] : undefined })
    flat(FROM - 200, TO + 200, -260, 60, 0, colour('#2f3f37'))
    flat(FROM, TO, -2.3, 2.3, 0.01, colour('#33393f'))
    // Kerb stones on both sides
    for (const z of [-2.4, 2.4]) s.box((FROM + TO) / 2, 0, z, TO - FROM, 0.09, 0.2, colour('#77807f'), { edge: 0.02 })
    // The same line that runs down the home page. It lights up behind the walker.
    flat(FROM, DESK + 0.6, -0.05, 0.05, 0.02, TEAL, GLOW.line)
  })

export const plants = () =>
  shapeOf((s) => {
    const greens = ['#3f5a3f', '#4c6a45', '#58734a', '#36503d'].map(colour)
    repeat(900, (i) => {
      const side = random(i) > 0.3 ? -1 : 1
      const x = -14 + random(i + 0.3) * (DESK + 26)
      const z = side * (2.8 + random(i + 0.6) ** 2 * (side > 0 ? 2.4 : 12))
      // No grass inside buildings or on the training ground's sand
      if ((x > 51 && x < 70 && z < -2.4) || (x > 97 && Math.abs(z) < 5) || (x > 8 && x < 28 && z < -9)) return
      const h = 0.12 + random(i + 0.9) * 0.3
      const col = greens[i % 4]
      repeat(3, (b) => {
        const a = random(i * 3 + b) * TAU
        const [dx, dz] = [Math.cos(a) * 0.035, Math.sin(a) * 0.035]
        s.tri([x - dx, 0, z - dz], [x + dx, 0, z + dz], [x + (random(i * 5 + b) - 0.5) * 0.3, h, z + (random(i * 7 + b) - 0.5) * 0.3], col, { inside: [x, -2, z] })
      })
    })
  })

// A coconut palm, about 7 m tall. The world draws it many times.
export const palm = () =>
  shapeOf((s) => {
    const bark = colour('#6d5a48')
    const bend = (h) => 0.013 * h * h
    repeat(9, (i) => {
      const y = i * 0.78
      s.within(place(bend(y), y, 0, { pitch: -0.026 * y }), () => s.tube(0, 0, 0, 0.17 - i * 0.008, 0.145 - i * 0.008, 0.8, bark, { sides: 7 }))
    })
    const [tx, ty] = [bend(7), 7]
    repeat(4, (i) => s.ball(tx + Math.cos(i * 1.6) * 0.2, ty - 0.2, Math.sin(i * 1.6) * 0.2, 0.13, 0.15, 0.13, colour('#7a5a35'), { rows: 4, sides: 6 }))
    repeat(13, (i) => {
      const yaw = (i / 13) * TAU + random(i) * 0.3
      const lift = 0.75 - (i % 3) * 0.42
      const col = colour(['#3d6b46', '#4d7d4c', '#335c40'][i % 3])
      s.within(place(tx, ty, 0, { yaw }), () => {
        const spine = repeat(8, (k) => {
          const u = k / 7
          return [u * 2.9, lift * u * 1.9 - u * u * 2.5, 0]
        })
        for (let k = 1; k < 8; k++) {
          const [a, b] = [spine[k - 1], spine[k]]
          const wide = (n) => 0.46 * Math.sin(Math.PI * (0.12 + (n / 7) * 0.88)) + 0.02
          for (const side of [-1, 1]) {
            s.quad(a, b, [b[0] + 0.12, b[1] - wide(k) * 0.55, side * wide(k)], [a[0] + 0.12, a[1] - wide(k - 1) * 0.55, side * wide(k - 1)], col, { inside: [a[0], a[1] - 4, 0] })
          }
        }
      })
    })
  })

export const palmSpots = () =>
  repeat(46, (i) => {
    const x = -16 + i * 3 + random(i) * 2.4
    const deep = 9 + random(i + 40) * 34
    return { x, z: -deep, yaw: random(i + 80) * TAU, size: 0.85 + random(i + 120) * 0.5 }
  }).filter(({ x, z }) => !((x > 4 && x < 32 && z > -32) || (x > 32 && x < 50 && z > -17) || (x > 51 && x < 74 && z > -24) || (x > 73 && x < 94 && z > -22)))

// Hills on the horizon and, later on, a town in front of them.
export const horizon = () =>
  shapeOf((s) => {
    for (const [z, height, col, seed] of [[-170, 30, '#3a5160', 1], [-115, 17, '#33493f', 5]]) {
      const top = (x) => height * (0.5 + 0.28 * Math.sin(x / 31 + seed) + 0.16 * Math.sin(x / 13 + seed * 2) + 0.06 * Math.sin(x / 5.2))
      for (let x = FROM - 160; x < TO + 160; x += 7) {
        s.quad([x, 0, z], [x + 7, 0, z], [x + 7, top(x + 7), z - 12], [x, top(x), z - 12], colour(col), { inside: [x, -5, z - 60] })
      }
    }
    repeat(40, (i) => {
      const [x, z] = [48 + i * 2.5 + random(i) * 2, -30 - random(i + 9) * 46]
      // Low roofs in the middle keep the sunrise and the client towers clear
      const tall = i > 7 && i < 24 ? 4 : 15
      const [w, h] = [5 + random(i + 3) * 5, 5 + random(i + 6) * tall]
      s.box(x, 0, z, w, h, 6, colour(i % 2 ? '#3b4857' : '#45505d'), { edge: 0 })
      for (let c = 0; c < Math.floor(w / 1.6); c++) {
        for (let r = 0; r < Math.floor(h / 2.6); r++) {
          if (random(i * 60 + c * 9 + r) < 0.55) continue
          const [l, b, f] = [x - w / 2 + 0.6 + c * 1.6, 1.2 + r * 2.6, z + 3.02]
          s.quad([l, b, f], [l + 0.7, b, f], [l + 0.7, b + 1, f], [l, b + 1, f], WARM, { glow: 0.55 })
        }
      }
    })
  })

export const years = (signs) =>
  shapeOf((s) => YEARS_AT.forEach((x, i) => signs.flat(s, words.years[i], x, 1.25, 1.5, colour('#dfe8e6'))))

export const lampPost = () =>
  shapeOf((s) => {
    const metal = colour('#3a464c')
    s.tube(0, 0, 0, 0.11, 0.09, 0.3, metal)
    s.tube(0, 0.3, 0, 0.05, 0.04, 4.1, metal)
    s.box(0, 4.36, 0.45, 0.06, 0.06, 1.0, metal, { edge: 0.01 })
    s.box(0, 4.28, 0.88, 0.2, 0.08, 0.42, colour('#ffdca0'), { edge: 0.02, glow: 0.98 })
  })
export const lampSpots = LAMPS.map((x) => ({ x, z: -3 }))
// The bulb hangs over the road.
export const BULB = [0, 4.2, 0.88]

// ---------- Kannur University ----------

function windowAt(s, x, y, z, w, h, lit = GLOW.window) {
  s.box(x, y - 0.12, z, w + 0.3, 0.12, 0.3, colour('#b9b2a2'), { edge: 0.02 })
  s.box(x, y, z - 0.04, w, h, 0.1, lit ? WARM : colour('#26333b'), { edge: 0, glow: lit })
  s.box(x, y, z + 0.02, 0.06, h, 0.08, colour('#dcd6c8'), { edge: 0 })
  s.box(x, y + h * 0.6, z + 0.02, w, 0.06, 0.08, colour('#dcd6c8'), { edge: 0 })
}

export const university = (people) =>
  shapeOf((s) => {
    const [wall, stone, roof] = ['#c9bda6', '#e0d8c8', '#8f4f3c'].map(colour)
    const x = 18
    const front = -13
    for (const side of [-1, 1]) {
      const wx = x + side * 9.6
      s.box(wx, 0, front - 5.5, 9, 7.4, 9, wall, { edge: 0.05 })
      s.box(wx, 3.6, front - 5.5, 9.2, 0.22, 9.2, stone)
      s.box(wx, 7.4, front - 5.5, 9.7, 0.3, 9.7, stone)
      // Sloping clay-tile roof
      s.within(place(wx, 7.7, front - 5.5, { yaw: Math.PI / 2 }), () => s.roof(0, 0, 0, 9.6, 2.2, 9.6, roof, { overhang: 0.1 }))
      repeat(4, (c) => repeat(2, (r) => windowAt(s, wx - 3.2 + c * 2.13, 1 + r * 3.7, front - 1, 1.05, 1.8, random(c * 3 + r + side) > 0.35 ? GLOW.window : 0)))
    }
    // Middle block with the entrance
    s.box(x, 0, front - 6, 10.6, 9, 10, colour('#d2c7b1'), { edge: 0.05 })
    repeat(5, (i) => s.box(x, i * 0.16, front + 2.2 - i * 0.18, 10.8 - i * 0.3, 0.16, 4.4 - i * 0.36, stone, { edge: 0.02 }))
    s.box(x, 0.8, front - 0.95, 1.9, 2.7, 0.12, colour('#5b3c2a'))
    s.box(x, 0.8, front - 0.87, 0.05, 2.7, 0.05, colour('#2f1f16'), { edge: 0 })
    s.box(x, 3.6, front - 0.9, 2.2, 0.7, 0.1, WARM, { edge: 0, glow: GLOW.window })
    for (const wx of [-3.4, 3.4]) windowAt(s, x + wx, 1.7, front - 0.95, 1.3, 2.4)
    repeat(6, (i) => {
      const cx = x - 4.6 + i * 1.84
      s.box(cx, 0.8, front + 1.7, 0.78, 0.22, 0.78, stone, { edge: 0.02 })
      s.tube(cx, 1.02, front + 1.7, 0.3, 0.25, 5, stone, { sides: 14 })
      s.box(cx, 6.02, front + 1.7, 0.74, 0.24, 0.74, stone, { edge: 0.03 })
    })
    s.box(x, 6.26, front + 0.6, 10.7, 1.15, 3, stone, { edge: 0.04 })
    s.box(x, 7.41, front + 0.6, 11.1, 0.16, 3.4, stone, { edge: 0.03 })
    s.roof(x, 7.57, front + 0.6, 11.1, 2.1, 3.3, colour('#d6ccb9'))
    // Path from the road, low hedges and students
    s.quad([x - 1.7, 0.015, -2.5], [x + 1.7, 0.015, -2.5], [x + 1.7, 0.015, front + 4.4], [x - 1.7, 0.015, front + 4.4], colour('#8d877a'), { inside: [x, -5, -6] })
    for (const side of [-1, 1]) repeat(5, (i) => s.ball(x + side * 2.3, 0.28, -3.6 - i * 1.15, 0.6, 0.42, 0.62, colour(i % 2 ? '#42623f' : '#4b6d45'), { rows: 5, sides: 8 }))
    const group = (gx, gz, yaws, seed) => yaws.forEach((yaw, i) => stampPerson(s, people, place(gx + i * 0.95, 0, gz + (i % 2) * 0.55, { yaw }), seed + i, { look: (i % 2 ? 0.3 : -0.3) }))
    group(11.2, -6.4, [-0.6, -2.4, 2.2], 2)
    group(25.6, -8, [-0.4, 2.9], 5)
    s.within(place(21.4, 0.8, front + 2.6), () => stampPerson(s, people, place(0, 0, 0, { yaw: -1.9 }), 8, {}))
  })

export const universitySign = (signs) => shapeOf((s) => signs.upright(s, words.university, 18, 6.25, -10.86, 1.15, colour('#4a2f22')))

// Pendulum wave, a classic physics demonstration: eleven strings of slightly different length.
export const PENDULUMS = { x: 23.6, z: -3.5, gap: 0.32, count: 11, top: 2.5 }
export const pendulumFrame = () =>
  shapeOf((s) => {
    const wood = colour('#7d5f41')
    const { x, z, gap, count, top } = PENDULUMS
    const long = (count + 1) * gap
    for (const end of [z + gap, z + gap - long]) {
      for (const side of [-1, 1]) s.within(place(x + side * 0.62, 0, end, { pitch: side * 0.235 }), () => s.box(0, 0, 0, 0.09, top + 0.1, 0.09, wood))
      s.box(x, 0.5, end, 1.1, 0.07, 0.07, wood)
    }
    s.box(x, top, z + gap - long / 2, 0.12, 0.12, long + 0.2, wood)
  })
export const pendulum = (length) =>
  shapeOf((s) => {
    s.tube(0, -length, 0, 0.006, 0.006, length, colour('#d8d8d2'), { sides: 4 })
    s.ball(0, -length, 0, 0.1, 0.1, 0.1, TEAL, { rows: 8, sides: 12 })
  })

// ---------- Training ground ----------

export const training = (people) =>
  shapeOf((s) => {
    const [wood, dark, rope, sand] = ['#8b6b48', '#6a5038', '#d6c08f', '#8d7c5c'].map(colour)
    s.quad([31.5, 0.012, -2.5], [50, 0.012, -2.5], [50, 0.012, -15], [31.5, 0.012, -15], sand, { inside: [40, -5, -8] })
    // Climbing wall
    repeat(9, (r) => repeat(6, (c) => s.box(34.2 + c * 0.75, r * 0.36, -7, 0.73, 0.34, 0.22, (r + c) % 3 ? wood : dark, { edge: 0.02 })))
    for (const bx of [33.7, 38.1]) s.within(place(bx, 0, -8.1, { roll: -0.3 }), () => s.box(0, 0, 0, 0.14, 3.5, 0.14, dark))
    for (const rx of [35.1, 36.9]) s.tube(rx, 0.3, -6.82, 0.025, 0.025, 2.95, rope, { sides: 6 })
    // Pull-up bars, with someone on the middle one
    repeat(3, (i) => {
      const [bx, h] = [40.6 + i * 1.6, 2 + i * 0.22]
      for (const side of [-0.7, 0.7]) s.tube(bx + side, 0, -6.2, 0.05, 0.05, h, colour('#5d6a6e'), { sides: 8 })
      s.within(place(bx - 0.7, h - 0.03, -6.2, { pitch: -Math.PI / 2 }), () => s.tube(0, 0, 0, 0.028, 0.028, 1.4, colour('#aeb9bb'), { sides: 8 }))
    })
    // Tents and sandbags
    for (const [tx, tz] of [[33.8, -12.4], [47.6, -11.6]]) {
      s.within(place(tx, 0, tz, { yaw: 0.25 }), () => {
        s.roof(0, 0, 0, 3.4, 2.3, 3.6, colour('#66703f'))
        s.tri([-0.6, 0.02, 1.83], [0.6, 0.02, 1.83], [0, 1.75, 1.83], colour('#20241a'))
      })
    }
    repeat(3, (r) => repeat(5 - r, (c) => s.ball(44.6 + c * 0.62 + r * 0.31, 0.15 + r * 0.24, -4.4, 0.36, 0.15, 0.2, colour(c % 2 ? '#a3906a' : '#94825e'), { rows: 5, sides: 8 })))
    // The flag's base
    s.box(43.6, 0, -10, 1.8, 0.3, 1.8, colour('#b9b2a2'))
    s.box(43.6, 0.3, -10, 1.1, 0.3, 1.1, colour('#cfc8b8'))
    s.tube(43.6, 0.6, -10, 0.07, 0.05, 7.7, colour('#e5e5df'), { sides: 10 })
    s.ball(43.6, 8.35, -10, 0.12, 0.12, 0.12, colour('#d8b25a'))
    repeat(4, (i) => stampPerson(s, people, place(45.8 + i * 1.05, 0, -8.6, { yaw: -Math.PI / 2 }), 20 + i, {}))
  })

export const hurdles = () =>
  shapeOf((s) => {
    for (const x of HURDLES) {
      for (const z of [-0.6, 0.6]) {
        s.box(x, 0, z, 0.06, 0.62, 0.06, colour('#dcdcd6'), { edge: 0.01 })
        s.box(x - 0.22, 0, z, 0.55, 0.05, 0.07, colour('#9aa3a5'), { edge: 0.01 })
      }
      repeat(6, (i) => s.box(x, 0.55, -0.55 + i * 0.22, 0.05, 0.14, 0.22, colour(i % 2 ? '#e8e6df' : '#c5523c'), { edge: 0 }))
    }
  })

// The Indian flag, 2.7 by 1.8 m, cut into strips so it can wave.
export const FLAG = { x: 43.66, y: 6.4, z: -10 }
export const flag = () =>
  shapeOf((s) => {
    const steps = 18
    const [w, h] = [2.7, 1.8]
    ;['#138808', '#ffffff', '#ff9933'].forEach((hex, band) => {
      for (let i = 0; i < steps; i++) {
        const [a, b] = [(i / steps) * w, ((i + 1) / steps) * w]
        const [low, high] = [(band * h) / 3, ((band + 1) * h) / 3]
        s.quad([a, low, 0], [b, low, 0], [b, high, 0], [a, high, 0], colour(hex))
      }
    })
    const navy = colour('#000080')
    const point = (a, r) => [w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 0.012]
    repeat(24, (i) => {
      const [a, b] = [(i / 24) * TAU, ((i + 1) / 24) * TAU]
      s.quad(point(a, 0.23), point(b, 0.23), point(b, 0.265), point(a, 0.265), navy)
      s.tri(point(a - 0.12, 0.03), point(a + 0.12, 0.03), point(a, 0.24), navy)
    })
  })

// ---------- Quest ----------

export const quest = (people) =>
  shapeOf((s) => {
    const [wall, trim, floor] = ['#4b5a6e', '#2e3947', '#6e5a46'].map(colour)
    const [x, front, w] = [60.6, -6.4, 17]
    // Two office floors above an open, glass-fronted room
    s.box(x, 3.7, front - 5, w, 7.4, 10, wall, { edge: 0.06 })
    s.box(x, 11.1, front - 5, w + 0.4, 0.4, 10.4, trim)
    repeat(2, (r) => repeat(7, (c) => s.box(x - 6.9 + c * 2.3, 4.95 + r * 3.1, front + 0.01, 1.75, 1.75, 0.08, WARM, { edge: 0, glow: random(c + r * 9) > 0.3 ? GLOW.window : 0.25 })))
    s.box(x, 3.3, front + 0.25, w + 0.2, 1.55, 0.5, trim, { edge: 0.04 })
    // The room
    s.box(x, 0, front - 4, w, 0.14, 8, floor, { edge: 0 })
    s.box(x, 0.14, front - 7.6, w, 3.3, 0.2, colour('#d9b98c'), { edge: 0, glow: 0.42 })
    for (const side of [-1, 1]) s.box(x + side * (w / 2 - 0.15), 0, front - 4, 0.3, 3.72, 8, wall, { edge: 0 })
    repeat(5, (i) => s.box(x - 6.4 + i * 3.2, 3.24, front - 2.6, 1.5, 0.07, 0.4, WARM, { edge: 0, glow: 0.98 }))
    // Five desks for a team of five
    repeat(5, (i) => {
      const dx = x - 6.3 + i * 3.1
      const z = front - 2.2 - (i % 2) * 1.5
      s.box(dx + 0.75, 0.84, z, 0.75, 0.05, 1.5, colour('#b58c5e'), { edge: 0.01 })
      for (const lz of [-0.7, 0.7]) for (const lx of [0.45, 1.07]) s.box(dx + lx, 0.14, z + lz, 0.05, 0.7, 0.05, trim, { edge: 0 })
      s.box(dx + 0.95, 1.0, z, 0.05, 0.42, 0.72, colour('#1b232c'), { edge: 0.01 })
      s.box(dx + 0.92, 1.02, z, 0.02, 0.37, 0.66, TEAL, { edge: 0, glow: 0.75 })
      s.box(dx + 0.95, 0.89, z, 0.12, 0.12, 0.12, trim, { edge: 0 })
      s.box(dx - 0.05, 0.52, z, 0.46, 0.07, 0.46, trim, { edge: 0.02 })
      s.box(dx - 0.3, 0.6, z, 0.06, 0.55, 0.42, trim, { edge: 0.02 })
      s.tube(dx - 0.05, 0.14, z, 0.03, 0.03, 0.4, trim, { sides: 6 })
      stampPerson(s, people, place(dx, 0.14, z), 30 + i, { sit: 1 })
    })
    // Window frames
    repeat(9, (i) => s.box(x - w / 2 + 0.15 + (i * (w - 0.3)) / 8, 0, front + 0.02, 0.09, 3.4, 0.09, trim, { edge: 0 }))
    s.box(x, 0, front + 0.02, w, 0.18, 0.14, trim, { edge: 0.01 })
    s.quad([x - w / 2, 0.015, -2.5], [x + w / 2, 0.015, -2.5], [x + w / 2, 0.015, front], [x - w / 2, 0.015, front], colour('#666d70'), { inside: [x, -5, -4] })
    for (const px of [-7.6, 7.6]) {
      s.box(x + px, 0, front + 1.3, 0.8, 0.55, 0.8, colour('#8a9092'), { edge: 0.04 })
      s.ball(x + px, 0.95, front + 1.3, 0.5, 0.55, 0.5, colour('#4b6d45'), { rows: 6, sides: 9 })
    }
  })
export const questSign = (signs) =>
  shapeOf((s) => {
    signs.upright(s, words.quest[0], 61, 3.66, -5.87, 1.45, colour('#ffe2b8'), 0.95)
    signs.upright(s, words.quest[1], 61, 3.29, -5.87, 0.68, colour('#ffe2b8'), 0.95)
  })

// ---------- EchoApps360: one tower of servers per client ----------

export const TOWERS = [
  { x: 78.6, z: -9.5, w: 4, h: 8.2 },
  { x: 83.4, z: -10.5, w: 4.2, h: 10 },
  { x: 88.2, z: -9.5, w: 4, h: 9 },
  { x: 92.9, z: -10.5, w: 4, h: 7.4 },
]
export const tower = ({ w, h }, n) =>
  shapeOf((s) => {
    const [body, rack, slot] = ['#33475a', '#1d2a35', '#141d25'].map(colour)
    s.box(0, 0, 0, w, h, 4, body, { edge: 0.08 })
    s.box(0, h, 0, w - 0.6, 0.25, 3.4, rack)
    s.box(0, h - 1.55, 2.02, w - 0.4, 1.15, 0.1, rack, { edge: 0.02 })
    const rows = Math.floor((h - 2.4) / 0.62)
    repeat(rows, (r) => {
      const y = h - 2.3 - r * 0.62
      s.box(0, y, 2.03, w - 0.4, 0.5, 0.12, slot, { edge: 0.02 })
      repeat(5, (c) => {
        const l = -w / 2 + 0.5 + c * 0.24
        const on = random(r * 7 + c + n * 31)
        s.quad([l, y + 0.18, 2.1], [l + 0.13, y + 0.18, 2.1], [l + 0.13, y + 0.31, 2.1], [l, y + 0.31, 2.1], on > 0.82 ? WARM : TEAL, { glow: GLOW.led(r * 13 + c + n * 57) })
      })
      const load = (w - 2.5) * (0.3 + 0.7 * random(r + n * 5))
      s.quad([-w / 2 + 1.95, y + 0.21, 2.1], [-w / 2 + 1.95 + load, y + 0.21, 2.1], [-w / 2 + 1.95 + load, y + 0.28, 2.1], [-w / 2 + 1.95, y + 0.28, 2.1], colour('#9fd9d0'), { glow: 0.6 })
    })
  })
export const towerSign = (signs, { w, h }, n) =>
  shapeOf((s) => {
    const fit = Math.min(1.2, (w - 0.5) / (words.clients[n].length * 0.42))
    signs.upright(s, words.clients[n], 0, h - 0.97 - fit / 2, 2.09, fit, TEAL, 0.98)
  })
// A small lit block: one request on its way from the road to a tower.
export const packet = () => shapeOf((s) => s.box(0, -0.09, 0, 0.18, 0.18, 0.18, TEAL, { edge: 0.03, glow: 0.98 }))
export const cables = () =>
  shapeOf((s) => {
    for (const t of TOWERS) {
      s.quad([t.x - 0.04, 0.02, -2.5], [t.x + 0.04, 0.02, -2.5], [t.x + 0.04, 0.02, t.z + 2], [t.x - 0.04, 0.02, t.z + 2], TEAL, { inside: [t.x, -4, -5], glow: 0.35 })
    }
  })

// ---------- The desk at the end ----------

export const SCREEN = { x: DESK + 4.8, y: 1.0, w: 5.7, h: 3.2 }
export const desk = () =>
  shapeOf((s) => {
    const [wood, metal] = ['#a97f55', '#39454c'].map(colour)
    const d = DESK + 0.72
    s.quad([DESK - 3.4, 0.022, -4.4], [DESK + 6.4, 0.022, -4.4], [DESK + 6.4, 0.022, 4.4], [DESK - 3.4, 0.022, 4.4], colour('#3b3a41'), { inside: [DESK, -5, 0] })
    // Rug
    s.quad([DESK - 1.1, 0.028, -1.6], [DESK + 1.9, 0.028, -1.6], [DESK + 1.9, 0.028, 1.6], [DESK - 1.1, 0.028, 1.6], colour('#1f5a55'), { inside: [DESK, -5, 0] })
    s.box(d, 0.72, 0, 0.8, 0.05, 1.9, wood, { edge: 0.012 })
    for (const z of [-0.85, 0.85]) {
      for (const x of [-0.33, 0.33]) s.box(d + x, 0, z, 0.06, 0.72, 0.06, metal, { edge: 0.01 })
      s.box(d, 0.05, z, 0.7, 0.05, 0.06, metal, { edge: 0.01 })
    }
    // Laptop
    s.box(d - 0.1, 0.77, 0, 0.26, 0.018, 0.38, colour('#b8c2c6'), { edge: 0.005 })
    s.within(place(d + 0.03, 0.785, 0, { pitch: -0.24 }), () => {
      s.box(0, 0, 0, 0.012, 0.26, 0.38, colour('#b8c2c6'), { edge: 0.003 })
      s.quad([-0.008, 0.012, -0.18], [-0.008, 0.012, 0.18], [-0.008, 0.25, 0.18], [-0.008, 0.25, -0.18], TEAL, { glow: 0.8, inside: [1, 0.1, 0] })
    })
    // Mug, notebook, lamp and a plant
    s.tube(d - 0.12, 0.77, 0.42, 0.04, 0.045, 0.1, colour('#e6e2da'), { sides: 12 })
    s.box(d - 0.05, 0.77, -0.5, 0.2, 0.025, 0.28, colour('#c5523c'), { edge: 0.005 })
    s.tube(d + 0.2, 0.77, -0.75, 0.08, 0.08, 0.02, metal)
    s.tube(d + 0.2, 0.78, -0.75, 0.012, 0.012, 0.44, metal, { sides: 6 })
    s.tube(d + 0.12, 1.14, -0.72, 0.1, 0.045, 0.13, colour('#ffcf8a'), { sides: 14, glow: 0.98 })
    s.tube(DESK + 2.3, 0, -2.9, 0.24, 0.32, 0.5, colour('#c9b79a'), { sides: 14 })
    repeat(11, (i) => s.within(place(DESK + 2.3, 0.45, -2.9, { yaw: i * 2.4 }), () => {
      const [r, h] = [0.4 + random(i) * 0.3, 0.8 + random(i + 5) * 0.6]
      s.tri([0, 0, -0.03], [0, 0, 0.03], [r * 0.6, h, 0.13], colour('#4f7d55'), { inside: [0, -3, 0] })
      s.tri([r * 0.6, h, 0.13], [r * 0.5, h * 0.8, -0.13], [r, h * 0.92, 0], colour('#5a8b5e'), { inside: [0, -3, 0] })
    }))
    // Frame of the big screen
    const { x, y, w, h } = SCREEN
    s.box(x + 0.12, y - 0.1, 0, 0.16, h + 0.2, w + 0.2, colour('#151c22'), { edge: 0.03 })
    for (const z of [-1.9, 1.9]) s.box(x + 0.16, 0, z, 0.12, y, 0.16, metal)
    s.box(x + 0.16, 0, 0, 0.6, 0.06, 4.4, metal)
  })
export const bigScreen = () =>
  shapeOf((s) => {
    const { x, y, w, h } = SCREEN
    // Seen from the desk, looking along the road, the walker's left (-z) is the left side of the picture.
    s.sign([[x, y, -w / 2], [x, y, w / 2], [x, y + h, w / 2], [x, y + h, -w / 2]], [0, 0, 1, 1], [1, 1, 1])
  })

// An office chair on wheels: it rolls under the walker when he sits down.
export const chair = () =>
  shapeOf((s) => {
    const [cloth, metal] = ['#2f4149', '#78858a'].map(colour)
    s.box(0, 0.38, 0, 0.5, 0.08, 0.5, cloth, { edge: 0.03 })
    s.within(place(-0.27, 0.5, 0, { pitch: 0.12 }), () => s.box(0, 0, 0, 0.07, 0.56, 0.46, cloth, { edge: 0.03 }))
    s.box(-0.27, 0.36, 0, 0.05, 0.22, 0.08, metal, { edge: 0.01 })
    s.tube(0, 0.08, 0, 0.03, 0.03, 0.32, metal)
    repeat(5, (i) => s.within(place(0, 0, 0, { yaw: (i / 5) * TAU }), () => {
      s.box(0.15, 0.06, 0, 0.3, 0.035, 0.05, metal, { edge: 0.01 })
      s.ball(0.29, 0.035, 0, 0.035, 0.035, 0.03, colour('#1a2226'), { rows: 5, sides: 7 })
    }))
  })
