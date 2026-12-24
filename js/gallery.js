// The gallery: every drawing, grouped by word or newest first, plus the words nobody
// has drawn yet. Search matches words. ?d=<id> opens one drawing.
import { demo, watchDrawings } from "./api.js"
import { WORDS } from "./words.js"
import { countByWord } from "./pick.js"
import { createViewer } from "./viewer.js"
import { $, ago, mountAbout, plural, tile } from "./ui.js"

const GROUP_PREVIEW = 12
const params = new URLSearchParams(location.search)
const state = {
  drawings: [],
  loaded: false,
  view: ["words", "newest", "missing"].includes(params.get("view")) ? params.get("view") : "words",
  query: params.get("q") || "",
  opened: new Set(), // words whose groups are shown in full
  shown: [],         // the drawings on screen, in order, for the viewer's arrows
  pending: params.get("d"),
}

const viewer = createViewer({ onClose: () => { render(); syncUrl() } })

/* ---------- controls ---------- */
$("search").value = state.query
$("search").addEventListener("input", e => { state.query = e.target.value; render(); syncUrl() })

document.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => {
  state.view = b.dataset.view
  render()
  syncUrl()
}))

$("out").addEventListener("click", e => {
  const more = e.target.closest("[data-more]")
  if (more) { state.opened.add(more.dataset.more); return render() }
  const t = e.target.closest(".tile")
  if (t) viewer.open(state.shown, t.dataset.id)
})

$("retry").addEventListener("click", () => location.reload())

function syncUrl() {
  if (viewer.isOpen) return
  const p = new URLSearchParams()
  if (state.view !== "words") p.set("view", state.view)
  if (state.query.trim()) p.set("q", state.query.trim())
  history.replaceState(null, "", p.size ? `?${p}` : location.pathname)
}

/* ---------- views ---------- */
const matches = (d, q) => !q || d.word.includes(q)

function renderWords(list) {
  const groups = new Map()
  for (const d of list) groups.set(d.word, [...(groups.get(d.word) || []), d])
  const ordered = [...groups].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
  state.shown = []
  return ordered.map(([word, items]) => {
    const visible = state.opened.has(word) || state.query ? items : items.slice(0, GROUP_PREVIEW)
    state.shown.push(...visible)
    const group = document.createElement("section")
    group.className = "group"
    group.innerHTML = `<h2><span></span><small>${plural(items.length, "drawing")}</small><a>Draw it</a></h2>`
    group.querySelector("h2 span").textContent = word
    group.querySelector("h2 a").href = `./?w=${encodeURIComponent(word)}`
    const grid = document.createElement("div")
    grid.className = "grid"
    grid.append(...visible.map(d => tile(d, { title: ago(d.at), note: "" })))
    group.append(grid)
    if (visible.length < items.length) {
      group.insertAdjacentHTML("beforeend", `<button type="button" class="btn more" data-more="">Show all ${items.length}</button>`)
      group.querySelector(".more").dataset.more = word
    }
    return group
  })
}

function renderNewest(list) {
  state.shown = list
  const grid = document.createElement("div")
  grid.className = "grid"
  grid.append(...list.map(d => tile(d)))
  return [grid]
}

function renderMissing(q) {
  const counts = countByWord(state.drawings)
  const words = WORDS.filter(w => !counts.get(w) && (!q || w.includes(q)))
  const box = document.createElement("div")
  box.className = "missing"
  for (const w of words) {
    const a = document.createElement("a")
    a.className = "btn"
    a.href = `./?w=${encodeURIComponent(w)}`
    a.textContent = w
    box.append(a)
  }
  return { nodes: [box], count: words.length }
}

function render() {
  document.querySelectorAll("[data-view]").forEach(b => b.setAttribute("aria-pressed", b.dataset.view === state.view))
  if (!state.loaded) return
  const q = state.query.trim().toLowerCase()
  let nodes, status

  if (state.view === "missing") {
    const r = renderMissing(q)
    nodes = r.nodes
    status = r.count ? `${plural(r.count, "word")} nobody has drawn yet. Be the first.` : "Every word has at least one drawing."
  } else {
    const list = state.drawings.filter(d => matches(d, q))
    nodes = state.view === "words" ? renderWords(list) : renderNewest(list)
    status = !state.drawings.length ? "No drawings yet. Draw the first one."
      : !list.length ? `Nothing matches “${state.query.trim()}”`
      : `${plural(list.length, "drawing")}${q ? "" : ` of ${plural(new Set(list.map(d => d.word)).size, "word")}`}`
  }
  $("status").classList.remove("loading")
  $("status").textContent = status + (demo ? " · Demo mode: only drawings from this browser" : "")
  $("out").replaceChildren(...nodes)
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
    if (!viewer.open(state.drawings, id)) $("status").textContent = "That drawing isn't here anymore."
  }
}, err => {
  console.error(err)
  if (state.loaded) return
  $("status").classList.remove("loading")
  $("status").textContent = "Couldn't load the drawings."
  $("retry").hidden = false
})

render()
mountAbout({
  demo,
  stats: () => state.loaded && { drawings: state.drawings.length, words: new Set(state.drawings.map(d => d.word)).size },
})
