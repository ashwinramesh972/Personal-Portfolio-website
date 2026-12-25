import { clamp, ease } from './math'
import { strideOf } from './person'
import { DESK, END, groundAt, HILL, HURDLES } from './route'

const TOP_SPEED = 5.6 // metres per second, a fast run
const TOO_FAR = 16 // further than this and the picture cuts there instead
const AIR = 1.25 // a jump starts and lands this far from a hurdle
const LIFT = 0.5
const DIVE = 2.1 // seconds the camera takes to fly into the screen
export const LEAVE = 0.8 // scrolling this far past the desk starts the flight

// Moves the walker towards a point on the road at speeds a person can manage.
export function createWalker() {
  const w = {
    s: 0, speed: 0, phase: 0.1, yaw: 0,
    sit: 0, sat: 0, // sitting down (0 to 1), and seconds spent seated
    dive: 0, // 0 at the desk, 1 inside the screen
    arrived: 0, // seconds since reaching the end
    fade: 0, dawn: false, cutting: false,
  }

  const hurdleAt = (s) => HURDLES.find((h) => Math.abs(s - h) < AIR)

  function land(s) {
    w.s = s
    w.speed = 0
    w.yaw = 0
    w.dive = 0
    w.sit = s === DESK ? 1 : 0
    w.cutting = false
  }

  function step(target, dt, still) {
    // The road and the hill are two places with nothing between them.
    const toHill = target > DESK + LEAVE
    const onHill = w.s >= HILL
    let goal = toHill ? Math.max(target, HILL) : Math.min(target, DESK)

    if (still) {
      land(goal)
      w.fade = 0
      w.sat = 99
      w.arrived = 99
      return
    }
    // Nobody hangs in the air: land on the far side when the goal is above a hurdle.
    const over = hurdleAt(goal)
    if (over) goal = over + (goal >= w.s ? AIR : -AIR)

    // Coming from nearby, the way to the hill leads through the screen on the desk.
    const through = toHill && !onHill && w.s > DESK - TOO_FAR && !w.cutting
    if (through) goal = DESK
    if (Math.abs(goal - w.s) > TOO_FAR || (onHill && !toHill)) w.cutting = true

    if (w.cutting) {
      w.dawn = false
      w.fade = Math.min(1, w.fade + dt * 5)
      if (w.fade === 1) {
        const near = goal - Math.sign(goal - w.s) * 2.4
        land(toHill ? clamp(near, HILL, END) : clamp(near, 0, DESK))
      }
    } else if (through && w.sit === 1) {
      w.dawn = true
      w.dive = Math.min(1, w.dive + dt / DIVE)
      w.fade = clamp((w.dive - 0.78) / 0.22)
      if (w.dive === 1) land(HILL)
    } else {
      w.dive = Math.max(0, w.dive - dt * 1.4)
      w.fade = Math.max(0, w.fade - dt * (w.dawn ? 1.1 : 3))
    }

    // Stand up before walking away from the desk
    const gap = goal - w.s
    const seated = Math.abs(w.s - DESK) < 0.05 && gap > -0.05
    w.sit = clamp(w.sit + (seated ? dt : -dt) * 1.5)
    w.sat = w.sit === 1 ? w.sat + dt : 0
    w.arrived = w.s > END - 0.4 ? w.arrived + dt : 0

    let want = clamp(gap * 2.3, -TOP_SPEED, TOP_SPEED) * (w.sit > 0 && !seated ? 0 : 1)
    if (hurdleAt(w.s)) want = Math.sign(want || w.speed || 1) * Math.max(3.8, Math.abs(want))
    w.speed += (want - w.speed) * (1 - Math.exp(-dt * 10))
    if (Math.abs(gap) < 0.01 && Math.abs(w.speed) < 0.05) {
      w.s = goal
      w.speed = 0
    } else {
      const [from, to] = w.s >= HILL ? [HILL, END] : [0, DESK]
      w.s = clamp(w.s + w.speed * dt, from, to)
    }

    const facing = w.speed < -0.2 ? Math.PI : 0
    w.yaw += (facing - w.yaw) * (1 - Math.exp(-dt * 9))
  }

  // What the body does, worked out from the movement.
  function pose(dt, time, still) {
    const pace = Math.abs(w.speed)
    const move = ease(pace / 0.9)
    const run = ease((pace - 1.9) / 2.3)
    w.phase = (w.phase + (pace * dt) / strideOf(run)) % 1
    const over = still ? undefined : hurdleAt(w.s)
    const jump = over === undefined ? 0 : 1 - ((w.s - over) / AIR) ** 2
    const onHill = w.s >= HILL
    const slope = onHill ? (groundAt(w.s + 0.2) - groundAt(w.s - 0.2)) / 0.4 : 0
    return {
      phase: w.phase, move, run, jump: ease(jump), lift: jump * LIFT, sit: ease(w.sit), time, still,
      height: onHill ? groundAt(w.s) : 0,
      slope: slope * Math.cos(w.yaw),
    }
  }
  return { state: w, step, pose }
}
