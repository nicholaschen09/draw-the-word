// The full-screen viewer: one drawing at a time, replayed stroke by stroke,
// with arrows (and arrow keys) to step through the list it was opened from.
import { decode } from "./strokes.js"
import { fitCanvas, paint, replay } from "./ink.js"
import { $, byline } from "./ui.js"

export function createViewer({ onClose = () => {} } = {}) {
  const box = $("viewer"), canvas = $("play").querySelector("canvas")
  let list = [], index = 0, stop = () => {}

  const current = () => list[index]
  const link = d => new URL(`gallery.html?d=${encodeURIComponent(d.id)}`, location.href).href

  function show(i, animate = true) {
    index = (i + list.length) % list.length
    const d = current()
    stop()
    stop = animate ? replay(canvas, decode(d.s)) : (paint(canvas, decode(d.s)), () => {})
    $("position").textContent = list.length > 1 ? `${index + 1} / ${list.length}` : ""
    $("prev").hidden = $("next").hidden = list.length < 2
    $("vWord").textContent = d.word
    $("byline").textContent = byline(d)
    $("drawIt").href = `./?w=${encodeURIComponent(d.word)}`
    $("feedback").textContent = ""
    history.replaceState(null, "", `?d=${encodeURIComponent(d.id)}`)
  }

  fitCanvas(canvas, () => list.length && paint(canvas, decode(current().s)))

  $("prev").addEventListener("click", () => show(index - 1))
  $("next").addEventListener("click", () => show(index + 1))
  $("play").addEventListener("click", () => show(index))
  $("replay").addEventListener("click", () => show(index))
  $("close").addEventListener("click", () => box.close())
  $("copy").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(link(current()))
      $("feedback").textContent = "link copied"
    } catch {
      $("feedback").textContent = link(current())
    }
  })
  box.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") show(index - 1)
    if (e.key === "ArrowRight") show(index + 1)
  })
  box.addEventListener("close", () => { stop(); onClose() })

  return {
    open(drawings, id) {
      list = drawings
      const i = list.findIndex(d => d.id === id)
      if (i < 0) return false
      if (!box.open) box.showModal()
      show(i)
      return true
    },
    get isOpen() { return box.open },
  }
}
