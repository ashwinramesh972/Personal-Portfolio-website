import { add, cross, dot, identity, movePoint, multiply, random, sub, TAU, times, turnNormal, unit } from './math'

// Numbers stored per corner: position 3, normal 3, colour 3, glow 1, picture 2.
export const STRIDE = 12

// What the glow number of a surface means to the shader.
export const GLOW = {
  none: 0,
  // 0 to 1: shines once the walker is close.
  window: 0.8,
  // 2 to 3: a small light that blinks in its own rhythm.
  led: (seed) => 2 + random(seed) * 0.99,
  // 4: the line on the road. The second picture number holds its distance along the road.
  line: 4,
}
const PLAIN = [-1, 0]

// Collects triangles. Every method adds one simple solid; places are built out of these.
export class Shape {
  constructor(detail = 1) {
    this.data = []
    this.detail = detail
    this.at = identity()
  }

  // Everything drawn inside `build` is placed with this matrix.
  within(matrix, build) {
    const before = this.at
    this.at = multiply(before, matrix)
    build()
    this.at = before
    return this
  }

  corner(p, n, c, glow, uv) {
    const [x, y, z] = movePoint(this.at, p)
    const [nx, ny, nz] = turnNormal(this.at, n)
    this.data.push(x, y, z, nx, ny, nz, c[0], c[1], c[2], glow, uv[0], uv[1])
  }

  // `inside` is a point behind the surface, used to face the triangle outwards.
  tri(a, b, c, col, { inside, glow = 0, uv = [PLAIN, PLAIN, PLAIN], normals } = {}) {
    let n = unit(cross(sub(b, a), sub(c, a)))
    let order = [0, 1, 2]
    if (inside && dot(n, sub(a, inside)) < 0) {
      n = times(n, -1)
      order = [0, 2, 1]
    }
    const points = [a, b, c]
    for (const i of order) this.corner(points[i], normals ? normals[i] : n, col, glow, uv[i])
  }

  quad(a, b, c, d, col, { uv, normals, ...rest } = {}) {
    const pick = (list, ...i) => list && i.map((k) => list[k])
    this.tri(a, b, c, col, { ...rest, uv: pick(uv, 0, 1, 2), normals: pick(normals, 0, 1, 2) })
    this.tri(a, c, d, col, { ...rest, uv: pick(uv, 0, 2, 3), normals: pick(normals, 0, 2, 3) })
  }

  // A box standing on y, centred on x and z. The cut edges catch the light.
  box(x, y, z, w, h, d, col, { edge = 0.03, glow = 0 } = {}) {
    const half = [w / 2, h / 2, d / 2]
    const e = Math.min(edge, ...half.map((v) => v * 0.45))
    const mid = [x, y + h / 2, z]
    const opt = { inside: mid, glow }
    const signs = [-1, 1]
    const point = (full, signsOf) => add(mid, half.map((v, i) => signsOf[i] * (full.includes(i) ? v : v - e)))
    const spot = (axes) => (full, values) => {
      const s = [0, 0, 0]
      axes.forEach((axis, i) => (s[axis] = values[i]))
      return point(full, s)
    }
    for (const [a, b, c] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) {
      const p = spot([a, b, c])
      for (const s of signs) {
        this.quad(p([a], [s, -1, -1]), p([a], [s, 1, -1]), p([a], [s, 1, 1]), p([a], [s, -1, 1]), col, opt)
        if (!e) continue
        for (const t of signs) this.quad(p([a], [s, t, -1]), p([a], [s, t, 1]), p([b], [s, t, 1]), p([b], [s, t, -1]), col, opt)
      }
    }
    if (e) for (const i of signs) for (const j of signs) for (const k of signs) this.tri(point([0], [i, j, k]), point([1], [i, j, k]), point([2], [i, j, k]), col, opt)
  }

  // A smooth round body made of rings: [height, half depth (x), half width (z), offset x].
  round(rings, fullSides, col, { glow = 0, x = 0, y = 0, z = 0 } = {}) {
    const sides = Math.max(5, Math.round(fullSides * this.detail))
    const ring = ([h, rx, rz, ox = 0], j) => {
      const before = rings[Math.max(0, j - 1)]
      const after = rings[Math.min(rings.length - 1, j + 1)]
      const rise = after[0] - before[0] || 1e-4
      const slope = (before[1] + before[2] - after[1] - after[2]) / 2 / rise
      return Array.from({ length: sides + 1 }, (_, i) => {
        const a = (i / sides) * TAU
        return {
          p: [x + ox + Math.cos(a) * rx, y + h, z + Math.sin(a) * rz],
          n: unit([Math.cos(a) * (rz || 1), Math.max(-9, Math.min(9, slope)) * Math.max(rx, rz, 0.01), Math.sin(a) * (rx || 1)].map((v, k) => (k === 1 ? v : v || 0))),
        }
      })
    }
    const all = rings.map(ring)
    for (let j = 1; j < all.length; j++) {
      const inside = [x + (rings[j][3] ?? 0), y + (rings[j][0] + rings[j - 1][0]) / 2, z]
      for (let i = 0; i < sides; i++) {
        const [a, b, c, d] = [all[j - 1][i], all[j - 1][i + 1], all[j][i + 1], all[j][i]]
        const normals = [a.n, b.n, c.n, d.n]
        this.quad(a.p, b.p, c.p, d.p, col, { inside, glow, normals })
      }
    }
  }

  tube(x, y, z, bottom, top, h, col, { sides = 10, ...opt } = {}) {
    this.round([[0, 0, 0], [0.001, bottom, bottom], [h - 0.001, top, top], [h, 0, 0]], sides, col, { x, y, z, ...opt })
  }

  ball(x, y, z, rx, ry, rz, col, { rows: fullRows = 7, sides: fullSides = 12, ...opt } = {}) {
    const rows = Math.max(3, Math.round(fullRows * this.detail))
    const sides = Math.max(5, Math.round(fullSides * this.detail))
    const centre = [x, y, z]
    const at = (i, j) => {
      const [a, b] = [(i / sides) * TAU, (j / rows) * Math.PI]
      const d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]
      return { p: add(centre, [d[0] * rx, d[1] * ry, d[2] * rz]), n: unit([d[0] / rx, d[1] / ry, d[2] / rz]) }
    }
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < sides; i++) {
        const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
        this.quad(...q.map((v) => v.p), col, { inside: centre, normals: q.map((v) => v.n), ...opt })
      }
    }
  }

  // A limb hanging down from its joint, round at both ends.
  limb(top, bottom, length, col) {
    const cap = (r, sign) => [0.35, 0.7, 0.93].map((t) => [sign * Math.sqrt(1 - t * t) * r, t * r, t * r])
    const upper = cap(top, 1)
    const lower = cap(bottom, -1).reverse().map(([h, a, b]) => [h - length, a, b])
    this.round([[top, 0, 0], ...upper, [0, top, top], [-length, bottom, bottom], ...lower, [-length - bottom, 0, 0]].map((r) => [...r]), 10, col)
  }

  // A roof or tent: a triangle from -w/2 to w/2 along x, stretched over z.
  roof(x, y, z, w, h, d, col, { overhang = 0 } = {}) {
    const [l, r, f, b] = [x - w / 2, x + w / 2, z - d / 2 - overhang, z + d / 2 + overhang]
    const inside = [x, y + h * 0.3, z]
    this.tri([l, y, f], [r, y, f], [x, y + h, f], col, { inside })
    this.tri([l, y, b], [r, y, b], [x, y + h, b], col, { inside })
    this.quad([l, y, f], [x, y + h, f], [x, y + h, b], [l, y, b], col, { inside })
    this.quad([r, y, f], [x, y + h, f], [x, y + h, b], [r, y, b], col, { inside })
    this.quad([l, y, f], [r, y, f], [r, y, b], [l, y, b], col, { inside })
  }

  // A sign: a flat picture whose corners are left-bottom, right-bottom, right-top, left-top.
  sign(corners, [u0, v0, u1, v1], col, { glow = 0 } = {}) {
    this.quad(...corners, col, { glow, uv: [[u0, v1], [u1, v1], [u1, v0], [u0, v0]] })
  }

  // Copies another shape in, already placed.
  stamp(shape, matrix, tint = [1, 1, 1]) {
    const d = shape.data
    this.within(matrix, () => {
      for (let i = 0; i < d.length; i += STRIDE) {
        this.corner([d[i], d[i + 1], d[i + 2]], [d[i + 3], d[i + 4], d[i + 5]], [d[i + 6] * tint[0], d[i + 7] * tint[1], d[i + 8] * tint[2]], d[i + 9], [d[i + 10], d[i + 11]])
      }
    })
  }
}
