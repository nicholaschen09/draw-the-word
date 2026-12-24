// The gallery: every drawing, newest first, each with its word and when it was drawn.
// Search narrows it to a word. ?d=<id> opens one drawing.
import { demo, watchDrawings } from "./api.js"
import { createViewer } from "./viewer.js"
import { $, tile } from "./ui.js"

const params = new URLSearchParams(location.search)
const state = {
  drawings: [],
  loaded: false,
  query: params.get("q") || "",
  shown: [],               // the drawings on screen, in order, for the viewer's arrows
  pending: params.get("d"), // a drawing to open once the list arrives
}

const viewer = createViewer({ onClose: () => { render(); syncUrl() } })

/* ---------- controls ---------- */
$("search").value = state.query
$("search").addEventListener("input", e => { state.query = e.target.value; render(); syncUrl() })

$("out").addEventListener("click", e => {
  const t = e.target.closest(".tile")
  if (t) viewer.open(state.shown, t.dataset.id)
})

$("retry").addEventListener("click", () => location.reload())

function syncUrl() {
  if (viewer.isOpen) return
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
  state.shown = q ? state.drawings.filter(d => d.word.includes(q)) : state.drawings
  status(!state.drawings.length ? `No drawings yet.${demo ? " (Demo mode: only drawings from this browser.)" : ""}`
    : !state.shown.length ? `Nothing matches “${state.query.trim()}”.`
    : "")
  $("out").replaceChildren(...state.shown.map(d => tile(d)))
}

/* ---------- data ---------- */
watchDrawings(list => {
  state.drawings = list
  state.loaded = true
  $("retry").hidden = true
  if (!viewer.isOpen) render()
  if (state.pending) {
    const id = state.pending
    state.pending = null
    if (!viewer.open(state.drawings, id)) status("That drawing isn't here anymore.")
  }
}, err => {
  console.error(err)
  if (state.loaded) return
  status("Couldn't load the drawings.")
  $("retry").hidden = false
})
