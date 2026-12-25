import { screen as words } from '../../../data/journey'
import { clamp } from './math'

// The big screen at the desk: a question goes to the MCP tool, which searches a log and answers.
const [W, H] = [1024, 576]
const MONO = '"JetBrains Mono", monospace'

export function createScreen() {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d')

  const text = (t, x, y, size, fill, { weight = 700, font = 'Inter, sans-serif' } = {}) => {
    g.font = `${weight} ${size}px ${font}`
    g.fillStyle = fill
    g.fillText(t, x, y)
  }
  const panel = (x, y, w, h, fill, stroke) => {
    g.beginPath()
    g.roundRect(x, y, w, h, 16)
    g.fillStyle = fill
    g.fill()
    if (stroke) {
      g.strokeStyle = stroke
      g.lineWidth = 3
      g.stroke()
    }
  }

  function log(t) {
    const shown = (from, length = 0.4) => clamp((t - from) / length)
    text(words.title, 48, 78, 40, '#ffffff', { weight: 800 })
    g.globalAlpha = shown(0.3)
    panel(48, 116, 928, 76, '#12303a')
    text(words.ask, 76, 165, 32, '#e4f4f1', { weight: 600 })

    // The call is written out letter by letter
    g.globalAlpha = shown(1)
    panel(48, 216, 928, 312, '#030a0c', '#1f5a55')
    text(words.call.slice(0, Math.floor(shown(1.2, 1.1) * words.call.length)), 76, 278, 31, '#5eead4', { font: MONO, weight: 500 })
    words.found.forEach((line, i) => {
      g.globalAlpha = shown(2.6 + i * 0.35)
      text(line, 76, 350 + i * 52, 31, i ? '#ffffff' : '#ff9d8a', { font: MONO, weight: 500 })
    })
    g.globalAlpha = shown(3.4)
    text(words.summary, 76, 488, 27, '#8fd9cc', { font: MONO, weight: 500 })
  }

  // The question that leads to the hill, over the first light of a new day
  function question(alpha) {
    g.globalAlpha = alpha
    const dawn = g.createLinearGradient(0, 0, 0, H)
    dawn.addColorStop(0, '#0f2438')
    dawn.addColorStop(0.62, '#7d4a3c')
    dawn.addColorStop(1, '#f0a469')
    g.fillStyle = dawn
    g.fillRect(0, 0, W, H)
    g.textAlign = 'center'
    words.question.forEach((line, i) => text(line, W / 2, 262 + i * 80, 64, '#ffffff', { weight: 800 }))
    g.textAlign = 'left'
  }

  // t: seconds since the walker sat down · ask: 0 to 1, how far the question has faded in
  function draw(t, ask = 0) {
    g.globalAlpha = 1
    g.fillStyle = '#07161a'
    g.fillRect(0, 0, W, H)
    // The log clears first, so the two texts never overlap
    if (ask < 0.5) {
      log(t)
      g.globalAlpha = ask * 2
      g.fillStyle = '#07161a'
      g.fillRect(0, 0, W, H)
    } else question(ask * 2 - 1)
    g.globalAlpha = 1
  }
  draw(0)
  return { canvas, draw, length: 3.9 }
}
