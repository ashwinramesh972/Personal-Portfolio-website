// Numbers, colours and 4x4 matrices (column by column, the way WebGL reads them).
// Units are metres. x runs along the road, y is up, z is to the walker's right.

export const TAU = Math.PI * 2
export const lerp = (a, b, t) => a + (b - a) * t
export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v))
export const ease = (t) => {
  const v = clamp(t)
  return v * v * (3 - 2 * v)
}
export const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t))

// The same number always gives the same "random" value, so the scenery never changes.
export const random = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}

// '#rrggbb' to the linear colour values that light calculations need.
export const colour = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2)

// Reads a value from a list of [position, value] pairs, blending between neighbours.
export function along(keys, s, blend) {
  if (s <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    const [from, a] = keys[i - 1]
    const [to, b] = keys[i]
    if (s < to) return blend(a, b, ease((s - from) / (to - from)))
  }
  return keys.at(-1)[1]
}

export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const times = (a, n) => [a[0] * n, a[1] * n, a[2] * n]
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const unit = (a) => times(a, 1 / (Math.hypot(...a) || 1))

export const identity = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1])

export function multiply(a, b) {
  const out = new Float32Array(16)
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]
    }
  }
  return out
}

// Move to x, y, z, then turn: `yaw` around the vertical, `pitch` forward and back, `roll` sideways.
// A limb hanging down swings forward with a positive pitch.
export function place(x, y, z, { yaw = 0, pitch = 0, roll = 0, size = 1 } = {}) {
  const [cy, sy, cp, sp, cr, sr] = [Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch), Math.cos(roll), Math.sin(roll)]
  const turn = (vx, vy, vz) => [(cy * vx + sy * vz) * size, vy * size, (cy * vz - sy * vx) * size, 0]
  return new Float32Array([...turn(cp, sp, 0), ...turn(-sp * cr, cp * cr, sr), ...turn(sp * sr, -cp * sr, cr), x, y, z, 1])
}

export const movePoint = (m, [x, y, z]) => [
  m[0] * x + m[4] * y + m[8] * z + m[12],
  m[1] * x + m[5] * y + m[9] * z + m[13],
  m[2] * x + m[6] * y + m[10] * z + m[14],
]
export const turnNormal = (m, [x, y, z]) =>
  unit([m[0] * x + m[4] * y + m[8] * z, m[1] * x + m[5] * y + m[9] * z, m[2] * x + m[6] * y + m[10] * z])

export function lookAt(eye, target) {
  const forward = unit(sub(target, eye))
  const right = unit(cross(forward, [0, 1, 0]))
  const up = cross(right, forward)
  const matrix = new Float32Array([
    right[0], up[0], -forward[0], 0, right[1], up[1], -forward[1], 0, right[2], up[2], -forward[2], 0,
    -dot(right, eye), -dot(up, eye), dot(forward, eye), 1,
  ])
  return { matrix, forward, right, up }
}

// `shift` moves the whole picture on screen, which leaves room for the words.
export function perspective(tan, aspect, near, far, shift) {
  return new Float32Array([
    1 / (tan * aspect), 0, 0, 0, 0, 1 / tan, 0, 0,
    -shift[0], -shift[1], (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0,
  ])
}

export const orthographic = (half, near, far) =>
  new Float32Array([1 / half, 0, 0, 0, 0, 1 / half, 0, 0, 0, 0, 2 / (near - far), 0, 0, 0, (far + near) / (near - far), 1])
