import { colour, ease, unit } from './math'

// Where things are along the road, in metres.
export const STOPS = [0, 18, 40, 62, 80, 102, 119]
export const DESK = STOPS[5]
export const END = STOPS.at(-1)
// The road stops at the desk. The hill starts here, and the way there leads through the screen.
export const HILL = 107
// Height of the path at a point along the road
export const groundAt = (x) => 3.3 * ease((x - HILL + 1) / 22)
export const HURDLES = [33, 36.6, 44]
export const YEARS_AT = [9, 28, 51, 73]
export const LAMPS = [51.6, 71, 77, 86.4, 96.6]

// The day passes on the way: sunrise at the start, sunset after Quest, night at the desk.
const sky = (top, low, sun, power, dir, ambientTop, ambientLow, fog, night = 0) => ({
  top: colour(top),
  low: colour(low),
  sun: colour(sun).map((v) => v * power),
  sunDir: unit(dir),
  ambientTop: colour(ambientTop),
  ambientLow: colour(ambientLow),
  fog,
  night,
})
export const SKY = [
  [0, sky('#0b1c2b', '#9a5c40', '#ffb070', 1.9, [0.86, 0.16, -0.36], '#5f7c93', '#4a3b38', 0.0125, 0.25)],
  [14, sky('#12303f', '#a67a58', '#ffd2a0', 2.3, [0.45, 0.5, 0.62], '#6f8fa3', '#50473f', 0.0105)],
  [40, sky('#153644', '#977f62', '#ffe0b4', 2.5, [-0.12, 0.66, 0.66], '#7793a1', '#574e41', 0.0105)],
  [58, sky('#12253a', '#9c6246', '#ffb478', 2.3, [-0.62, 0.34, 0.6], '#6d86a3', '#574a48', 0.0115, 0.15)],
  [73, sky('#0c1629', '#7a4243', '#ff8a5c', 1.0, [-0.85, 0.04, 0.4], '#4a5f80', '#3a3440', 0.0125, 0.8)],
  // The sun is below the horizon here, so it can hand over to the moon unseen.
  [78, sky('#0a1526', '#53445a', '#000000', 0, [-0.88, -0.2, 0.4], '#3d5474', '#2b2b38', 0.013, 1)],
  [78.01, sky('#0a1526', '#53445a', '#000000', 0, [0.8, -0.2, -0.45], '#3d5474', '#2b2b38', 0.013, 1)],
  [92, sky('#070f1b', '#1d3a48', '#9cc4dc', 0.35, [0.8, 0.3, -0.45], '#31485f', '#1c232c', 0.0135, 1)],
  [DESK, sky('#060c16', '#16303c', '#9cc4dc', 0.45, [0.78, 0.42, -0.4], '#2c4257', '#1a2028', 0.0135, 1)],
  // A new day on the hill: the sun comes up while the walker climbs
  [HILL - 1, sky('#13263c', '#a55a3c', '#ff9a5a', 1.2, [0.69, 0.025, -0.72], '#566a86', '#473a42', 0.0055, 0.3)],
  [END, sky('#1c4560', '#c98055', '#ffc48a', 2.2, [0.69, 0.1, -0.72], '#7a92a8', '#5c4e48', 0.0046)],
]

// How the camera follows. `turn` 0 looks from the side, above 0 from behind the walker, below 0 from the front.
// `ahead` is how far in front of the walker the camera looks.
const shot = (turn, height, distance, aim, ahead = 0) => ({ turn, height, distance, aim, ahead })
export const CAMERA = [
  [0, shot(0.95, 0.16, 6.4, 1.25)],
  [8, shot(0.6, 0.12, 8.5, 1.7)],
  [16, shot(0.2, 0.07, 13, 2.9)],
  [22, shot(-0.3, 0.07, 11, 2.3)],
  [31, shot(-0.72, 0.1, 8, 1.5)],
  [40, shot(-0.12, 0.08, 9.5, 2.0)],
  [47, shot(0.45, 0.14, 8.5, 1.7)],
  [56, shot(0.38, 0.1, 9, 1.9)],
  [62, shot(-0.16, 0.06, 10, 2.2)],
  [69, shot(0.2, 0.08, 9.5, 2.0)],
  [80, shot(0.4, 0.03, 12, 2.8, -0.9)],
  [87, shot(0.05, 0.04, 11, 2.6)],
  [96, shot(0.6, 0.12, 8, 1.6)],
  [DESK, shot(1.1, 0.16, 7.4, 1.35, 1.5)],
  [HILL, shot(1.05, 0.1, 7.5, 1.5)],
  [112, shot(0.8, 0.12, 10, 1.7)],
  [END, shot(0.45, 0.15, 14.6, 1.5)],
]
// A phone held upright shows less to the sides, so some stops need more distance or another angle.
const onPhone = {
  0: shot(0.95, 0.14, 8.2, 1.95),
  16: shot(0.1, 0.07, 14.5, 2.9),
  22: shot(-0.25, 0.07, 12.5, 2.4),
  40: shot(0.34, 0.08, 11, 2.45),
  80: shot(0.3, 0.03, 13, 2.8),
  [DESK]: shot(1.42, 0.12, 11.6, 2.1, 1.7),
  [END]: shot(0.75, 0.21, 18.5, 3.2, 0.6),
}
export const PHONE_CAMERA = CAMERA.map(([at, wide]) => [at, onPhone[at] ?? wide])
