import { signs as words } from '../../../data/journey'
import { add, along, clamp, colour, ease, identity, lerp, lookAt, mix, multiply, orthographic, perspective, place, times, unit } from './math'
import { mixOutfit, OUTFITS, personShapes, posePerson } from './person'
import * as future from './future'
import * as places from './places'
import { createRenderer } from './renderer'
import { CAMERA, DESK, END, groundAt, HILL, LAMPS, PHONE_CAMERA, SKY, STOPS } from './route'
import { createScreen } from './screen'
import { createSigns } from './signs'
import { createWalker } from './walker'

const mixAll = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, Array.isArray(a[k]) ? mix(a[k], b[k], t) : lerp(a[k], b[k], t)]))
const CLOTHES = [
  [24, OUTFITS.student], [30, OUTFITS.cadet], [47, OUTFITS.cadet], [53, OUTFITS.trainee],
  [67, OUTFITS.trainee], [73, OUTFITS.developer], [DESK - 6, OUTFITS.developer], [DESK - 2.5, OUTFITS.atHome],
]
const LAMP_LIGHT = colour('#ffc98a')
const SCREEN_LIGHT = colour('#6fe6d6')
const SEEN = [-42, 92] // how far behind and ahead of the walker things are drawn

// Builds the whole world on a canvas. Returns null when the browser has no WebGL 2.
export function createWorld(canvas) {
  const gpu = createRenderer(canvas)
  if (!gpu) return null

  const signs = createSigns([words.university, ...words.quest, ...words.clients, ...words.years, words.now, words.future])
  const signPicture = gpu.picture(signs.canvas)
  const screen = createScreen()
  const screenPicture = gpu.picture(screen.canvas)

  const people = personShapes(0.5)
  const body = Object.fromEntries(Object.entries(personShapes()).map(([name, shape]) => [name, gpu.mesh(shape)]))

  // Things that never move. `near` is where they light up; `from` and `to` say when they can be seen.
  const fixed = []
  const add3d = (shape, options = {}) => fixed.push({ mesh: gpu.mesh(shape), matrix: options.matrix ?? identity(), from: -1e3, to: 1e3, ...options })
  add3d(places.ground(), { shadow: false })
  add3d(places.plants(), { shadow: false })
  add3d(places.horizon(), { shadow: false, lights: 'night' })
  add3d(places.years(signs), { sign: true, shadow: false })
  add3d(places.university(people), { from: 4, to: 32, lights: 10 })
  add3d(places.universitySign(signs), { from: 4, to: 32, sign: true, shadow: false })
  add3d(places.pendulumFrame(), { from: 22, to: 25 })
  add3d(places.training(people), { from: 31, to: 50 })
  add3d(places.hurdles(), { from: 31, to: 46 })
  add3d(places.quest(people), { from: 53, to: 71, lights: 54 })
  add3d(places.questSign(signs), { from: 53, to: 71, lights: 54, sign: true, shadow: false })
  add3d(places.cables(), { from: 73, to: 94, lights: 73, shadow: false })
  add3d(places.desk(), { from: 98, to: 110, lights: 95 })

  // The hill is a world of its own, drawn instead of the road.
  const onHill = [
    { mesh: gpu.mesh(future.hill()) },
    { mesh: gpu.mesh(future.line()), shadow: false },
    { mesh: gpu.mesh(future.bench(people)) },
    { mesh: gpu.mesh(future.stones()) },
    { mesh: gpu.mesh(future.stoneSigns(signs)), sign: true, shadow: false },
  ].map((item) => ({ ...item, matrix: identity() }))
  const homes = Array.from({ length: future.GROUP_COUNT }, (_, n) => gpu.mesh(future.homes(n)))

  const palm = gpu.mesh(places.palm())
  const palms = places.palmSpots()
  const post = gpu.mesh(places.lampPost())
  const lamps = places.lampSpots.map((spot) => ({ ...spot, matrix: place(spot.x, 0, spot.z) }))
  const { count, gap, top } = places.PENDULUMS
  // Periods chosen so that all strings meet again every 30 seconds
  const pendulums = Array.from({ length: count }, (_, i) => {
    const speed = (Math.PI * 2 * (15 + i)) / 30
    const length = 9.81 / speed ** 2 * 1.6
    return { speed, z: places.PENDULUMS.z - i * gap, mesh: gpu.mesh(places.pendulum(length)) }
  })
  const flag = gpu.mesh(places.flag())
  const towers = places.TOWERS.map((spot, n) => ({ ...spot, mesh: gpu.mesh(places.tower(spot, n)), sign: gpu.mesh(places.towerSign(signs, spot, n)) }))
  const packet = gpu.mesh(places.packet())
  const chair = gpu.mesh(places.chair())
  const bigScreen = gpu.mesh(places.bigScreen())

  const walker = createWalker()
  const pointer = { x: 0, y: 0, atX: 0, atY: 0 }
  let time = 0
  let drawnScreen = -1

  const visible = (s, from, to) => to > s + SEEN[0] && from < s + SEEN[1]

  const addPerson = (items, clothes, pose, root, extra) => {
    for (const part of posePerson(clothes, pose)) {
      items.push({ mesh: body[part.name], matrix: multiply(root, part.matrix), tint: part.tint, ...extra })
    }
  }

  // How far the light has run along the line. On the hill it goes on without the walker.
  const FLOW = 21
  const walkedTo = (s, still) => (still && s >= HILL ? 1e3 : s + Math.max(0, walker.state.arrived - 0.7) * FLOW)

  function collectHill(s, still) {
    const items = [...onHill]
    const walked = walkedTo(s, still)
    homes.forEach((mesh, n) => items.push({ mesh, matrix: identity(), near: ease((walked - future.REACHES[n]) / 14), shadow: false }))
    future.SELVES.forEach(({ x, clothes }, i) => {
      const slope = (groundAt(x + 0.2) - groundAt(x - 0.2)) / 0.4
      // They look at him while he walks past, then up the path
      const look = still ? 0 : clamp((x - s) * 0.5, 0, 1) * 0.9
      addPerson(items, OUTFITS[clothes], { slope, look, time: time + i * 1.3, still }, place(x, groundAt(x), future.SELF_SIDE))
    })
    const lit = still ? 1 : ease((walked - future.FUTURE_X + 1.5) / 6)
    addPerson(items, OUTFITS.atHome, { time, still }, place(future.FUTURE_X, groundAt(future.FUTURE_X) + 0.05, 0), {
      light: 0.25 + lit * 0.75, shadow: false,
    })
    return items
  }

  function collect(s, light, still) {
    if (s >= HILL) return collectHill(s, still)
    const items = []
    const near = (x, over = 6) => ease((s - x) / over)
    // Lit windows are pale by day and bright at night
    const windows = lerp(0.4, 1, light.night)
    for (const item of fixed) {
      if (!visible(s, item.from, item.to)) continue
      items.push({ ...item, near: item.lights === 'night' ? light.night : item.lights === undefined ? 0 : near(item.lights) * windows })
    }
    for (const p of palms) {
      if (!visible(s, p.x, p.x)) continue
      const sway = still ? 0 : Math.sin(time * 0.9 + p.x) * 0.012
      items.push({ mesh: palm, matrix: place(p.x, 0, p.z, { yaw: p.yaw, pitch: sway, size: p.size }), shadow: p.z > -16 })
    }
    for (const l of lamps) if (visible(s, l.x, l.x)) items.push({ mesh: post, matrix: l.matrix, near: light.night })

    if (visible(s, 23, 25)) {
      const swing = still ? 0.5 : near(12, 4) * 0.42
      for (const p of pendulums) {
        const angle = still ? Math.sin(p.speed * 4) * 0.35 : Math.cos(p.speed * time) * swing
        items.push({ mesh: p.mesh, matrix: place(places.PENDULUMS.x, top, p.z, { pitch: angle }) })
      }
    }
    if (visible(s, 43, 47)) items.push({ mesh: flag, matrix: place(places.FLAG.x, places.FLAG.y, places.FLAG.z), wave: still ? 0.35 : 1 })

    towers.forEach((t, n) => {
      if (!visible(s, t.x, t.x)) return
      // Each tower grows out of the ground as the walker gets there
      const up = near(66 + n * 2.2, 6)
      if (up === 0) return
      const matrix = place(t.x, (up - 1) * (t.h + 0.3), t.z)
      const lit = near(70 + n * 2.2, 5)
      items.push({ mesh: t.mesh, matrix, near: lit }, { mesh: t.sign, matrix, near: lit, sign: true, shadow: false })
      if (lit < 1 || still) return
      for (let k = 0; k < 2; k++) {
        const u = (time * 0.32 + n * 0.37 + k * 0.5) % 1
        // Along the ground, then up the front of the tower
        const flat = Math.min(1, u * 1.7)
        items.push({ mesh: packet, matrix: place(t.x, 0.16 + Math.max(0, u - 0.59) * 2.44 * (t.h - 2.2), lerp(-2.5, t.z + 2.2, flat)), near: 1, shadow: false })
      }
    })
    return items
  }

  function lightAt(s) {
    const light = along(SKY, s, mixAll)
    light.sunDir = unit(light.sunDir)
    light.stars = light.night
    light.moon = s > 78 && s < HILL ? 1 : 0
    const bulbs = LAMPS.map((x) => ({ at: add([x, 0, -3], places.BULB), power: light.night * 7, tint: LAMP_LIGHT }))
    bulbs.sort((a, b) => Math.abs(a.at[0] - s) - Math.abs(b.at[0] - s))
    const lit = s < HILL ? ease((s - (DESK - 8)) / 6) : 0
    const all = lit > 0
      ? [
          { at: [DESK + 0.84, 1.25, -0.72], power: lit * 1.5, tint: LAMP_LIGHT },
          { at: [DESK + 3.4, 2.6, 0], power: lit * 5, tint: SCREEN_LIGHT },
          ...bulbs,
        ]
      : [...bulbs]
    // The figure of light brightens the ground around it
    if (s >= HILL) all.unshift({ at: [future.FUTURE_X, groundAt(future.FUTURE_X) + 1.2, 0.3], power: 1.6, tint: SCREEN_LIGHT })
    const four = all.slice(0, 4)
    return { ...light, lamps: new Float32Array(four.flatMap((l) => [...l.at, l.power])), lampColours: new Float32Array(four.flatMap((l) => l.tint)) }
  }

  function viewAt(s, light, ground) {
    const { width, height } = canvas
    const aspect = width / height
    const tall = clamp((1.15 - aspect) / 0.6) // 1 on a phone held upright
    const shot = mixAll(along(CAMERA, s, mixAll), along(PHONE_CAMERA, s, mixAll), tall)
    const tan = lerp(0.36, 0.5, tall)
    // Wide screens keep the words on the left, phones keep them at the top.
    // Flying into the screen, the camera leaves the walker and ends up in front of it.
    const dive = walker.state.dive ** 2.2
    const shift = [lerp(clamp((aspect - 1) * 0.5, 0, 0.2), 0, tall), lerp(-0.2, -0.33, tall)].map((v) => v * (1 - dive))
    const turn = shot.turn + pointer.atX * 0.09
    const rise = Math.max(0.02, shot.height + pointer.atY * 0.04)
    const away = shot.distance * lerp(1, 0.94, tall)
    const standing = [s + 0.1 + shot.ahead, ground + shot.aim, 0]
    const behind = add(standing, [-Math.sin(turn) * Math.cos(rise) * away, Math.sin(rise) * away, Math.cos(turn) * Math.cos(rise) * away])
    const middleOfScreen = [places.SCREEN.x, places.SCREEN.y + places.SCREEN.h / 2, 0]
    const target = mix(standing, middleOfScreen, ease(walker.state.dive * 1.6))
    const eye = mix(behind, add(middleOfScreen, [-2.4, 0, 0]), dive)
    const look = lookAt(eye, target)
    const matrix = multiply(perspective(tan, aspect, 0.3, 420, shift), look.matrix)

    // The shadow picture covers a square around the walker, seen from the sun.
    const middle = [s + 1, ground + 2, s < HILL ? -5 : -2]
    const sun = lookAt(add(middle, times(light.sunDir, 60)), middle)
    const half = 17
    const shadowMatrix = multiply(orthographic(half, 5, 130), sun.matrix)
    return { ...look, matrix, eye, lens: [tan * aspect, tan, shift[0], shift[1]], shadowMatrix }
  }

  return {
    state: walker.state,
    point(x, y) {
      pointer.x = x
      pointer.y = y
    },
    resize(width, height, ratio) {
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
    },
    // goal: metres along the road · still: no movement at all, be there at once
    frame(goal, dt, { still = false } = {}) {
      time += dt
      walker.step(goal, dt, still)
      const { s, yaw } = walker.state
      const pose = walker.pose(dt, time, still)
      pointer.atX += (pointer.x - pointer.atX) * (1 - Math.exp(-dt * 4))
      pointer.atY += (pointer.y - pointer.atY) * (1 - Math.exp(-dt * 4))

      const light = lightAt(s)
      const view = viewAt(s, light, pose.height)
      const items = collect(s, light, still)

      // Look at the place while standing in front of it
      const beside = Math.min(...STOPS.slice(1, 5).map((x) => Math.abs(x - s)))
      const look = -0.75 * (1 - pose.move) * ease((3 - beside) / 2)
      addPerson(items, along(CLOTHES, s, mixOutfit), { ...pose, look }, place(s, pose.height + pose.lift, 0, { yaw }))

      if (s < HILL && visible(s, 98, 110)) {
        items.push({ mesh: chair, matrix: place(DESK - 0.04, 0, lerp(1.05, 0, ease(pose.sit * 1.7))) })
        items.push({ mesh: bigScreen, matrix: identity(), screen: true, near: lerp(0.35, 1, ease((s - (DESK - 9)) / 7)), shadow: false })
        const t = still ? screen.length : Math.min(walker.state.sat, screen.length)
        const ask = clamp(walker.state.dive * 5)
        if (t + ask !== drawnScreen) {
          screen.draw(t, ask)
          screenPicture.update()
          drawnScreen = t + ask
        }
      }
      gpu.draw(items, { ...view, time: still ? 0 : time, walked: walkedTo(s, still), shadows: true }, light, signPicture, screenPicture)
      return items.length
    },
    destroy: gpu.destroy,
  }
}
