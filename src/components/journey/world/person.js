import { clamp, colour, ease, lerp, multiply, place, random, TAU } from './math'
import { Shape } from './shape'

// A person about 1.75 m tall, built from separate parts that turn at the joints.
const LEG = 0.44 // thigh and shin
const HIP_SIDE = 0.095
const SHOULDER_SIDE = 0.2
const SKIN = colour('#c68e69')
const HAIR = colour('#1d1512')
const WHITE = [1, 1, 1]

// Length of two steps in metres, walking and running.
export const strideOf = (run) => lerp(1.4, 2.7, run)

// `detail` below 1 gives a lighter copy for people in the background.
export function personShapes(detail = 1) {
  const part = (build) => {
    const s = new Shape(detail)
    build(s)
    return s
  }
  return {
    // White parts take their colour from the outfit.
    hips: part((s) => s.round([[-0.12, 0, 0], [-0.1, 0.08, 0.11], [-0.02, 0.112, 0.155], [0.07, 0.105, 0.148], [0.1, 0, 0]], 14, WHITE)),
    chest: part((s) => {
      s.round([[0, 0, 0], [0.005, 0.108, 0.152], [0.14, 0.102, 0.148], [0.32, 0.124, 0.19], [0.43, 0.108, 0.186], [0.485, 0.075, 0.13], [0.52, 0.05, 0.06], [0.525, 0, 0]], 16, WHITE)
    }),
    upperArm: part((s) => s.limb(0.055, 0.043, 0.27, WHITE)),
    lowerArm: part((s) => {
      s.limb(0.04, 0.03, 0.24, SKIN)
      s.ball(0.005, -0.29, 0, 0.034, 0.05, 0.026, SKIN)
    }),
    thigh: part((s) => s.limb(0.082, 0.06, LEG, WHITE)),
    shin: part((s) => s.limb(0.059, 0.046, LEG, WHITE)),
    shoe: part((s) => {
      s.box(0.055, -0.085, 0, 0.27, 0.03, 0.1, colour('#f5f5f4'), { edge: 0.012 })
      s.ball(0.11, -0.05, 0, 0.09, 0.045, 0.05, WHITE)
      s.ball(0.0, -0.03, 0, 0.085, 0.065, 0.05, WHITE)
    }),
    head: part((s) => {
      s.tube(0, -0.06, 0, 0.05, 0.047, 0.13, colour('#b57f5c'), { sides: 12 })
      s.ball(0.012, 0.155, 0, 0.1, 0.13, 0.09, SKIN, { rows: 10, sides: 16 })
      s.ball(0.112, 0.143, 0, 0.022, 0.026, 0.015, SKIN)
      for (const side of [-1, 1]) {
        s.ball(0.0, 0.15, side * 0.09, 0.022, 0.032, 0.013, SKIN)
        s.ball(0.1, 0.172, side * 0.036, 0.013, 0.014, 0.012, colour('#120d0b'))
        s.box(0.101, 0.194, side * 0.037, 0.018, 0.009, 0.036, HAIR, { edge: 0.002 })
      }
      // Short beard, then hair
      s.ball(0.026, 0.092, 0, 0.09, 0.075, 0.08, HAIR, { rows: 9, sides: 14 })
      s.ball(0.101, 0.115, 0, 0.018, 0.01, 0.034, HAIR)
      s.ball(-0.022, 0.205, 0, 0.108, 0.098, 0.1, HAIR, { rows: 9, sides: 16 })
      s.ball(0.05, 0.265, 0, 0.062, 0.034, 0.075, HAIR)
    }),
    pack: part((s) => {
      const teal = colour('#0f8579')
      s.box(-0.175, 0.06, 0, 0.17, 0.4, 0.28, teal, { edge: 0.05 })
      s.box(-0.275, 0.09, 0, 0.07, 0.2, 0.22, colour('#0b665d'), { edge: 0.03 })
      for (const side of [-1, 1]) {
        s.box(0.108, 0.2, side * 0.1, 0.022, 0.26, 0.045, colour('#0b665d'), { edge: 0.01 })
        s.box(0.0, 0.455, side * 0.1, 0.22, 0.04, 0.045, colour('#0b665d'), { edge: 0.01 })
      }
    }),
  }
}

// Where the ankle is during one step, compared with the hip. The heel lands first and the toes leave last.
const TOE = 0.16 // from ankle to toe tip
const LIFTED = 0.72 // how far the heel is turned up when the toes leave
const overToes = (turn) => ({ x: TOE - TOE * Math.cos(turn) + 0.085 * Math.sin(turn), y: TOE * Math.sin(turn) + 0.085 * Math.cos(turn) })

function step(phase, stand, stride, run) {
  const onGround = stand * stride
  // A walker lands with the foot closer to the body than where it leaves the ground
  const front = onGround / 2 - 0.06 * (1 - run)
  if (phase < stand) {
    const u = phase / stand
    const heel = LIFTED * ease((u - 0.5) / 0.5)
    const toe = 0.28 * (1 - ease(u / 0.18))
    const over = overToes(heel)
    return { x: front - onGround * u + over.x, y: over.y + toe * 0.03, tilt: toe - heel }
  }
  const u = (phase - stand) / (1 - stand)
  const over = overToes(LIFTED)
  return {
    x: lerp(front - onGround + over.x, front, ease(u)) - run * 0.1 * Math.sin(u * Math.PI),
    y: lerp(over.y, 0.093, u) + Math.sin(Math.PI * u ** lerp(1, 0.75, run)) * lerp(0.02, 0.32, run),
    tilt: lerp(-LIFTED, 0.28, ease(u * 1.15)),
  }
}

// Turns a moment of movement into a list of parts with their positions.
// move: 0 stands, 1 moves · run: 0 walks, 1 runs · jump and sit: 0 to 1 · look: head turn to the right
// slope: how steep the ground is, above 0 uphill
export function posePerson(outfit, { phase = 0, move = 0, run = 0, jump = 0, sit = 0, look = 0, slope = 0, time = 0, still = false }) {
  const stand = lerp(0.6, 0.36, run)
  const stride = strideOf(run)
  const legs = [0, 1].map((i) => {
    const p = (((phase + i * 0.5) % 1) + 1) % 1
    const s = step(p, stand, stride, run)
    const rest = { x: i ? -0.03 : 0.04, y: 0.085, tilt: 0 }
    const foot = { x: lerp(rest.x, s.x, move), y: lerp(rest.y, s.y, move), tilt: s.tilt * move }
    if (jump) {
      const front = p < 0.5
      foot.x = lerp(foot.x, front ? 0.52 : -0.42, jump)
      foot.y = lerp(foot.y, front ? 0.62 : 0.44, jump)
      foot.tilt = lerp(foot.tilt, front ? 0.2 : -1.2, jump)
    }
    if (sit) {
      foot.x = lerp(foot.x, 0.5 - i * 0.07, sit)
      foot.y = lerp(foot.y, 0.085, sit)
      foot.tilt *= 1 - sit
    }
    foot.y += slope * foot.x
    foot.tilt += Math.atan(slope)
    return foot
  })

  // The body is lowest as a foot lands and highest as it passes over the standing leg.
  const walking = 0.918 - 0.035 * Math.cos(phase * 2 * TAU)
  const running = 0.885 - 0.04 * Math.cos((phase - stand / 2) * 2 * TAU)
  const breath = still ? 0 : Math.sin(time * 1.7) * 0.004 * (1 - move)
  const moving = lerp(0.96, lerp(walking, running, run), move)
  const hip = lerp(lerp(moving, 0.93, jump), 0.53, sit)

  const swing = Math.cos(phase * TAU) * move * (1 - jump)
  const sway = Math.sin((phase - 0.05) * TAU) * 0.022 * move * (1 - run)
  const lean = lerp(0.035, 0.2, run) * move + jump * 0.22 + sit * 0.1
  const typing = still ? 0 : sit * Math.sin(time * 13) * 0.02

  const parts = []
  const put = (name, matrix, tint) => parts.push({ name, matrix, tint })
  const body = place(0, hip, sway)
  const pelvis = multiply(body, place(0, 0, 0, { yaw: swing * lerp(0.13, 0.2, run), pitch: -lean * 0.4 }))
  put('hips', pelvis, outfit.legs)

  legs.forEach((foot, i) => {
    const side = i ? -1 : 1
    const hipX = side * swing * 0.012
    const dx = foot.x - hipX
    const dy = hip - foot.y
    const dist = Math.min(Math.hypot(dx, dy), 2 * LEG - 0.002)
    const aim = Math.atan2(dx, dy)
    const knee = Math.acos(clamp(dist / (2 * LEG), -1, 1))
    const thigh = multiply(body, place(hipX, 0, side * HIP_SIDE, { pitch: aim + knee, roll: -side * 0.02 - sit * side * 0.08 }))
    const shin = multiply(thigh, place(0, -LEG, 0, { pitch: -2 * knee }))
    put('thigh', thigh, outfit.legs)
    put('shin', shin, outfit.legs)
    put('shoe', multiply(shin, place(0, -LEG, 0, { pitch: foot.tilt - (aim - knee) })), outfit.shoes)
  })

  const chest = multiply(body, place(0, 0.06, 0, { yaw: -swing * lerp(0.13, 0.3, run), pitch: -lean, size: 1 + breath }))
  put('chest', chest, outfit.shirt)
  if (outfit.pack > 0.02) put('pack', multiply(chest, place(0, 0, 0, { size: outfit.pack })), WHITE)

  ;[0, 1].forEach((i) => {
    const side = i ? -1 : 1
    const beat = -Math.cos((phase + i * 0.5) * TAU) * move
    let up = beat * lerp(0.4, 0.85, run) + 0.03
    let bend = lerp(0.16 + move * 0.16 + beat * 0.12, 1.6, run)
    up = lerp(up, i ? 1.0 : -0.7, jump)
    up = lerp(up, 0.62, sit)
    bend = lerp(bend, 1.02 + typing * side, sit)
    const arm = multiply(chest, place(0, 0.435, side * SHOULDER_SIDE, { pitch: up + lean, roll: -side * lerp(0.1, 0.16, run), yaw: sit * side * 0.22 }))
    put('upperArm', arm, outfit.shirt)
    put('lowerArm', multiply(arm, place(0, -0.27, 0, { pitch: bend })), WHITE)
  })

  put('head', multiply(chest, place(0.01, 0.56, 0, { yaw: swing * 0.1 - look, pitch: lean * 0.75 - sit * 0.06 })), WHITE)
  return parts
}

const outfit = (shirt, legs, shoes, pack) => ({ shirt: colour(shirt), legs: colour(legs), shoes: colour(shoes), pack })
export const OUTFITS = {
  student: outfit('#eceae4', '#3d5872', '#d9dde0', 1),
  cadet: outfit('#727f49', '#434c33', '#3a3630', 0),
  trainee: outfit('#7fa9df', '#3c4658', '#c9ced6', 1),
  developer: outfit('#2dc9b4', '#44566b', '#e8eaec', 1),
  atHome: outfit('#2dc9b4', '#44566b', '#e8eaec', 0),
}
export const mixOutfit = (a, b, t) => ({
  shirt: a.shirt.map((v, i) => lerp(v, b.shirt[i], t)),
  legs: a.legs.map((v, i) => lerp(v, b.legs[i], t)),
  shoes: a.shoes.map((v, i) => lerp(v, b.shoes[i], t)),
  pack: lerp(a.pack, b.pack, t),
})

const SHIRTS = ['#d8a25c', '#b9615a', '#7c9fc2', '#d5d0c4', '#8a7fb0', '#6f9c82']
// A still person for the background, copied straight into the scenery.
export function stampPerson(shape, shapes, matrix, seed, pose) {
  const look = outfit(SHIRTS[seed % SHIRTS.length], random(seed) > 0.5 ? '#3a4454' : '#4d4338', '#2c2b2d', 0)
  for (const { name, matrix: m, tint } of posePerson(look, { still: true, ...pose })) shape.stamp(shapes[name], multiply(matrix, m), tint)
}
