// Drawing on screen: painting strokes, replaying them, small SVG pictures, and the sketchpad.
import { SIZE, decode, points } from "./strokes.js"

export const INK = "#000"

// Paint strokes onto a canvas. `upto` limits how many points are drawn (for replay).
export function paint(canvas, strokes, { weight = 13, upto = Infinity } = {}) {
  const ctx = canvas.getContext("2d")
  const k = canvas.width / SIZE
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = INK
  ctx.lineWidth = weight * k
  ctx.lineCap = ctx.lineJoin = "round"
  let left = upto
  for (const s of strokes) {
    if (left <= 0) break
    const n = Math.min(s.length / 2, left)
    left -= n
    ctx.beginPath()
    ctx.moveTo(s[0] * k, s[1] * k)
    if (n === 1) ctx.lineTo(s[0] * k + 0.1, s[1] * k)
    for (let i = 1; i < n; i++) ctx.lineTo(s[i * 2] * k, s[i * 2 + 1] * k)
    ctx.stroke()
  }
}

// Replay a drawing point by point. Returns a function that stops it.
export function replay(canvas, strokes, ms = 2600) {
  const total = points(strokes)
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !total) {
    paint(canvas, strokes)
    return () => {}
  }
  const t0 = performance.now()
  let raf
  const step = now => {
    const f = Math.min(1, (now - t0) / Math.min(ms, 400 + total * 6))
    paint(canvas, strokes, { upto: Math.ceil(f * total) })
    if (f < 1) raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
  return () => cancelAnimationFrame(raf)
}

// A small, crisp picture of a drawing for grids.
export function svg(text, weight = 22) {
  const d = decode(text).map(s => {
    let p = `M${s[0]} ${s[1]}`
    if (s.length === 2) p += "l.1 0"
    for (let i = 2; i < s.length; i += 2) p += `L${s[i]} ${s[i + 1]}`
    return p
  }).join("")
  return `<svg viewBox="0 0 ${SIZE} ${SIZE}" aria-hidden="true"><path d="${d}" fill="none" stroke="${INK}" stroke-width="${weight}" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}

// Keep a canvas's pixels matched to its size on screen; calls redraw after each change.
export function fitCanvas(canvas, redraw) {
  const fit = () => {
    const px = Math.round(canvas.getBoundingClientRect().width * Math.min(devicePixelRatio || 1, 2))
    if (px && px !== canvas.width) { canvas.width = canvas.height = px; redraw() }
  }
  new ResizeObserver(fit).observe(canvas)
  fit()
}

// Turn a canvas into a sketchpad. onChange runs after every stroke, undo and clear.
export function sketchpad(canvas, onChange = () => {}) {
  let strokes = [], cur = null, locked = false
  const redraw = () => paint(canvas, strokes)
  const at = e => {
    const b = canvas.getBoundingClientRect()
    const c = v => Math.round(Math.max(0, Math.min(1, v)) * SIZE)
    return [c((e.clientX - b.left) / b.width), c((e.clientY - b.top) / b.height)]
  }
  canvas.addEventListener("pointerdown", e => {
    if (locked || e.button > 0) return
    e.preventDefault()
    canvas.setPointerCapture(e.pointerId)
    cur = at(e)
    strokes.push(cur)
    redraw()
  })
  canvas.addEventListener("pointermove", e => {
    if (!cur) return
    const [x, y] = at(e), n = cur.length
    if (Math.hypot(x - cur[n - 2], y - cur[n - 1]) < 4 || n > 2400) return
    cur.push(x, y)
    redraw()
  })
  const end = () => { if (cur) { cur = null; onChange() } }
  canvas.addEventListener("pointerup", end)
  canvas.addEventListener("pointercancel", end)
  fitCanvas(canvas, redraw)
  return {
    get strokes() { return strokes },
    set locked(v) { locked = v },
    undo() { strokes.pop(); redraw(); onChange() },
    clear() { strokes = []; redraw(); onChange() },
  }
}
