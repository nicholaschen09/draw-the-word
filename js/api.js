// Where drawings live: the Neon API when js/config.js names one, otherwise a demo
// store in this browser's localStorage. Both give drawings the same shape:
// { id, word, s, name, at }.
import { API_URL, POLL_MS } from "./config.js"
import { tidy, tidyName } from "./words.js"

export const demo = !API_URL
const base = API_URL.replace(/\/+$/, "")

const clean = d => ({
  id: String(d.id),
  word: tidy(d.word),
  s: typeof d.s === "string" ? d.s : "",
  name: tidyName(d.name),
  at: Number(d.at) || Date.now(),
})

/* ---------- network ---------- */
async function request(path, options) {
  const res = await fetch(base + path, options)
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error || `the server said ${res.status}`)
  return body
}

/* ---------- demo store ---------- */
const KEY = "draw-the-word:demo"
const readDemo = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
const saveDemo = d => {
  const all = readDemo()
  const drawing = { ...d, id: String(Date.now()), at: Date.now() }
  localStorage.setItem(KEY, JSON.stringify([...all, drawing]))
  return drawing
}

/* ---------- api ---------- */
export async function addDrawing({ word, s, name }) {
  const draft = { word: tidy(word), s, name: tidyName(name) }
  const saved = demo
    ? saveDemo(draft)
    : (await request("/drawings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      })).drawing
  const drawing = clean(saved)
  watchers.forEach(w => w.add([drawing]))
  return drawing
}

// Calls onData(list) with every drawing, newest first, now and whenever new ones arrive.
// Returns a function that stops watching.
const watchers = new Set()
export function watchDrawings(onData, onError = console.error) {
  const byId = new Map()
  let newest = 0, timer = 0, stopped = false

  const watcher = {
    add(list) {
      let changed = false
      for (const raw of list) {
        const d = clean(raw)
        if (!d.word || !d.s || byId.has(d.id)) continue
        byId.set(d.id, d)
        newest = Math.max(newest, Number(d.id) || 0)
        changed = true
      }
      if (changed) onData([...byId.values()].sort((a, b) => b.at - a.at || b.id - a.id))
      return changed
    },
  }

  async function load() {
    if (stopped) return
    try {
      const list = demo ? readDemo() : (await request(`/drawings${newest ? `?after=${newest}` : ""}`)).drawings
      if (!watcher.add(list) && !byId.size) onData([])
    } catch (err) {
      onError(err)
    }
    if (!demo && !stopped) timer = setTimeout(load, document.hidden ? POLL_MS * 6 : POLL_MS)
  }

  const onStorage = e => { if (e.key === KEY) watcher.add(readDemo()) }
  if (demo) addEventListener("storage", onStorage)
  watchers.add(watcher)
  queueMicrotask(load) // always after this returns, so callers can hold the stop function

  return () => {
    stopped = true
    clearTimeout(timer)
    watchers.delete(watcher)
    removeEventListener("storage", onStorage)
  }
}
