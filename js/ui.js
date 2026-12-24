// Small pieces both pages share: element lookup, words for numbers and dates, tiles, the about box.
import { svg } from "./ink.js"
import { WORDS } from "./words.js"

export const $ = id => document.getElementById(id)

export const plural = (n, one, many = one + "s") => `${n.toLocaleString()} ${n === 1 ? one : many}`

// "draw a little more first" → "Draw a little more first"
export const sentence = text => text ? text[0].toUpperCase() + text.slice(1) : ""

export function ago(at) {
  const s = (Date.now() - at) / 1000
  const units = [["y", 31536000], ["mo", 2592000], ["w", 604800], ["d", 86400], ["h", 3600], ["m", 60]]
  for (const [unit, size] of units) if (s >= size) return `${Math.floor(s / size)}${unit} ago`
  return "just now"
}

// Names are no longer asked for, but older drawings may still carry one.
export const byline = d => d.name ? `${d.name} · ${ago(d.at)}` : ago(d.at)

// One drawing on a card. `title` is the bold caption, `note` the small one on the right.
export function tile(d, { title = d.word, note = ago(d.at), href, fresh = false } = {}) {
  const el = document.createElement(href ? "a" : "button")
  if (href) el.href = href
  else el.type = "button"
  el.className = "tile" + (fresh ? " fresh" : "")
  el.dataset.id = d.id
  el.setAttribute("aria-label", `${d.word}, ${byline(d)}`)
  el.innerHTML = `${svg(d.s)}<div class="caption"><b></b><span></span></div>`
  el.querySelector("b").textContent = title
  el.querySelector("span").textContent = note
  return el
}

// The about box: opens from any [data-about] button, and once on a first visit.
const SEEN = "draw-the-word:seen-about"
export function mountAbout({ stats = () => null, onStart, demo = false } = {}) {
  const box = document.createElement("dialog")
  box.id = "info"
  box.setAttribute("aria-labelledby", "infoTitle")
  box.innerHTML = `
    <form method="dialog"><button class="btn close" aria-label="Close">✕</button></form>
    <h1 id="infoTitle">Draw the Word</h1>
    <p>One word, drawn by everyone. See how lots of different people picture “pencil”, “lonely” or “monday”.</p>
    <ol>
      <li>Get a word.</li>
      <li>Draw it.</li>
      <li>See everyone else's.</li>
    </ol>
    <p class="small" id="infoStats"></p>
    <div class="actions">
      <button type="button" class="btn solid" id="infoStart">Start drawing</button>
      <a class="btn" href="gallery.html">Gallery</a>
    </div>
    <details><summary>Which word do I get?</summary>
      <p>One that has been drawn the least so far, so every word fills up. You can skip it.</p>
    </details>
    <details><summary>Can I take my drawing down?</summary>
      <p>Whoever runs this site can hide drawings. Send them your drawing's link (“Copy link” in the gallery).</p>
    </details>
    <p class="small">Inspired by <a href="https://hillaryyang.github.io/ashowofhands/">a show of hands</a>.${demo ? " Demo mode: drawings stay in this browser." : ""}</p>`
  document.body.append(box)

  const open = () => {
    const s = stats()
    $("infoStats").textContent = s ? `So far: ${plural(s.drawings, "drawing")} across ${s.words} of ${WORDS.length} words.` : ""
    box.showModal()
  }
  $("infoStart").addEventListener("click", () => { box.close(); onStart?.() })
  box.addEventListener("click", e => { if (e.target === box) box.close() }) // click outside
  box.addEventListener("close", () => localStorage.setItem(SEEN, "1"))
  document.querySelectorAll("[data-about]").forEach(b => b.addEventListener("click", open))
  return { open, firstVisit: !localStorage.getItem(SEEN) }
}
