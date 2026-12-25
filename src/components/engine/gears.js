// Geometry for the engine: a train of gears that really mesh. Neighbours touch at their
// pitch circles, turn in opposite directions and at speeds set by their tooth counts.

const MODULE = 9
const TOOTH = MODULE * 0.9
const TEETH = [16, 11, 19, 12, 20, 11, 16]
// Heights of the gear centres: a gentle zigzag.
const CENTRE_Y = [150, 96, 150, 92, 148, 96, 150]

export const VIEW = { width: 960, height: 250 }

function outline(teeth) {
  const r = (MODULE * teeth) / 2
  const pitch = (2 * Math.PI) / teeth
  const at = (radius, angle) => `${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`
  const points = []
  for (let k = 0; k < teeth; k++) {
    const a = k * pitch
    points.push(at(r - TOOTH, a - pitch * 0.3), at(r + TOOTH, a - pitch * 0.15))
    points.push(at(r + TOOTH, a + pitch * 0.15), at(r - TOOTH, a + pitch * 0.3))
  }
  return `M${points.join('L')}Z`
}

function buildTrain() {
  const gears = []
  TEETH.forEach((teeth, i) => {
    const r = (MODULE * teeth) / 2
    const y = CENTRE_Y[i]
    const last = gears[i - 1]
    if (!last) {
      gears.push({ x: r + TOOTH, y, r, teeth, start: 0, path: outline(teeth) })
      return
    }
    const x = last.x + Math.sqrt((last.r + r) ** 2 - (y - last.y) ** 2)
    // Turn this gear so that one of its gaps meets the neighbour's tooth.
    const direction = Math.atan2(y - last.y, x - last.x)
    const lastPitch = (2 * Math.PI) / last.teeth
    const pitch = (2 * Math.PI) / teeth
    const phase = (direction - last.start) / lastPitch
    gears.push({ x, y, r, teeth, start: direction + Math.PI - pitch * (0.5 - phase), path: outline(teeth) })
  })
  const end = gears.at(-1)
  const shift = (VIEW.width - (end.x + end.r + TOOTH)) / 2
  return gears.map((gear, i) => ({
    ...gear,
    x: gear.x + shift,
    // Turns of this gear for one turn of the first gear.
    ratio: (i % 2 ? -1 : 1) * (TEETH[0] / gear.teeth),
    // The large gears are the working stages, the small ones only pass the movement on.
    stage: i % 2 ? null : i / 2,
  }))
}

export const gears = buildTrain()
export const stageGears = gears.filter((gear) => gear.stage !== null)
