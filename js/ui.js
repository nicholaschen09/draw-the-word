// Small pieces the pages share: element lookup, words for numbers and dates, tiles.
import { svg } from "./ink.js"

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
