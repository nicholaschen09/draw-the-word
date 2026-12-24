// The gallery: every drawing, newest first, each with its word and when it was drawn.
// Search narrows it to a word.
import { demo, watchDrawings } from "./api.js"
import { $, plural, tile } from "./ui.js"

const state = {
  drawings: [],
  loaded: false,
  query: new URLSearchParams(location.search).get("q") || "",
}

/* ---------- controls ---------- */
$("search").value = state.query
$("search").addEventListener("input", e => { state.query = e.target.value; render(); syncUrl() })
$("retry").addEventListener("click", () => location.reload())

function syncUrl() {
  const q = state.query.trim()
  history.replaceState(null, "", q ? `?q=${encodeURIComponent(q)}` : location.pathname)
}

/* ---------- what's on screen ---------- */
// Only says something when there's nothing to show.
function status(text) {
  $("status").classList.remove("loading")
  $("status").textContent = text
  $("status").hidden = !text
}

function render() {
  if (!state.loaded) return
  const q = state.query.trim().toLowerCase()
  const shown = q ? state.drawings.filter(d => d.word.includes(q)) : state.drawings
  status(!state.drawings.length ? `No drawings yet.${demo ? " (Demo mode: only drawings from this browser.)" : ""}`
    : !shown.length ? `Nothing matches “${state.query.trim()}”.`
    : "")
  $("stats").textContent = `So far: ${plural(state.drawings.length, "drawing")}.`
  $("stats").hidden = !state.drawings.length
  $("out").replaceChildren(...shown.map(tile))
}

/* ---------- data ---------- */
watchDrawings(list => {
  state.drawings = list
  state.loaded = true
  $("retry").hidden = true
  render()
}, err => {
  console.error(err)
  if (state.loaded) return
  status("Couldn't load the drawings.")
  $("retry").hidden = false
})
