// Small pieces the pages share: element lookup, words for numbers and dates, gallery tiles.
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

// One drawing in the gallery: the picture, then its word and when it was drawn.
export function tile(d) {
  const el = document.createElement("figure")
  el.className = "tile"
  el.innerHTML = `${svg(d.s)}<figcaption><span class="word"></span><span class="when"></span></figcaption>`
  el.querySelector(".word").textContent = d.word
  el.querySelector(".when").textContent = ago(d.at)
  return el
}
