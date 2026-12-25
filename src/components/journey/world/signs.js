// All words in the 3D world share one picture, so the graphics card only loads one.
const SIZE = 64
const ROW = 88
const PAD = 26

export function createSigns(words) {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 512
  const g = canvas.getContext('2d')
  g.font = `800 ${SIZE}px Inter, sans-serif`
  g.textBaseline = 'middle'
  g.fillStyle = '#fff'
  const spots = {}
  let [x, y] = [0, 0] // the wide padding keeps neighbours out of each other's edges
  for (const word of words) {
    const w = Math.ceil(g.measureText(word).width) + PAD * 2
    if (x + w > canvas.width) [x, y] = [0, y + ROW]
    g.fillText(word, x + PAD, y + ROW / 2)
    spots[word] = { uv: [x / canvas.width, y / canvas.height, (x + w) / canvas.width, (y + ROW) / canvas.height], ratio: w / ROW }
    x += w
  }

  // Upright, facing the road. `height` is the height of the whole strip, letters fill about half of it.
  const upright = (shape, word, x, y, z, height, col, glow = 0) => {
    const { uv, ratio } = spots[word]
    const w = (height * ratio) / 2
    shape.sign([[x - w, y, z], [x + w, y, z], [x + w, y + height, z], [x - w, y + height, z]], uv, col, { glow })
  }
  // Painted on the ground.
  const flat = (shape, word, x, z, height, col) => {
    const { uv, ratio } = spots[word]
    const w = (height * ratio) / 2
    shape.sign([[x - w, 0.03, z + height / 2], [x + w, 0.03, z + height / 2], [x + w, 0.03, z - height / 2], [x - w, 0.03, z - height / 2]], uv, col)
  }
  return { canvas, upright, flat }
}
