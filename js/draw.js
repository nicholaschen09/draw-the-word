// The draw page: get a word, draw it, sign it, send it, then see how others drew it.
import { addDrawing, demo, watchDrawings } from "./api.js"
import { sketchpad } from "./ink.js"
import { encode, problem } from "./strokes.js"
import { chooseWord, countByWord, rememberMine, wordFromUrl } from "./pick.js"
import { $, ago, mountAbout, plural, sentence, tile } from "./ui.js"

const state = { word: "", drawings: [], counts: new Map(), loaded: false, sent: null }

/* ---------- the sketchpad ---------- */
const pad = sketchpad($("pad"), () => {
  const empty = !pad.strokes.length
  $("undo").disabled = $("clear").disabled = $("send").disabled = empty
  if (!empty) note("")
})
$("undo").addEventListener("click", () => pad.undo())
$("clear").addEventListener("click", () => pad.clear())
addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !state.sent) {
    e.preventDefault()
    pad.undo()
  }
})

/* ---------- choosing a word ---------- */
function setWord(word) {
  state.word = word
  state.sent = null
  pad.locked = false
  pad.clear()
  $("word").textContent = word
  $("paper").classList.remove("done")
  $("tools").hidden = $("sign").hidden = false
  $("after").hidden = $("others").hidden = true
  $("stamp").textContent = ""
  $("skip").disabled = false
  $("seeWord").href = `gallery.html?q=${encodeURIComponent(word)}`
  $("studio").classList.remove("starting")
  document.title = `${sentence(word)} · Draw the Word`
  note("")
}

const nextWord = () => setWord(chooseWord(state.counts, { avoid: state.word }))
$("skip").addEventListener("click", nextWord)
$("again").addEventListener("click", () => { nextWord(); $("word").focus() })

/* ---------- sending ---------- */
$("sign").addEventListener("submit", async e => {
  e.preventDefault()
  const s = encode(pad.strokes)
  const why = problem(s)
  if (why) return note(why, true)

  $("send").disabled = pad.locked = true
  $("stamp").textContent = "Saving…"
  try {
    state.sent = await addDrawing({ word: state.word, s })
  } catch (err) {
    $("send").disabled = pad.locked = false
    $("stamp").textContent = ""
    return note(`Couldn't save it: ${err.message}. Try again?`, true)
  }
  rememberMine(state.word)
  $("paper").classList.add("done")
  $("tools").hidden = $("sign").hidden = true
  $("after").hidden = false
  $("stamp").textContent = "Saved"
  note(demo ? "Saved in this browser (demo mode)." : "Thank you! It's in the gallery now.")
  renderOthers()
  $("again").focus()
})

/* ---------- what's on screen ---------- */
function note(text, bad = false) {
  $("note").textContent = sentence(text)
  $("note").classList.toggle("bad", bad)
}


// After you send yours: everyone's drawings of the same word, yours first.
function renderOthers() {
  if (!state.sent) return
  const mine = state.sent.id
  const same = state.drawings.filter(d => d.word === state.word)
  const list = [same.find(d => d.id === mine) || state.sent, ...same.filter(d => d.id !== mine)]
  $("othersTitle").textContent = `Everyone's “${state.word}”`
  $("othersNote").textContent = list.length > 1 ? plural(list.length, "drawing") : "You're the first. More will show up here."
  $("othersGrid").replaceChildren(...list.slice(0, 60).map(d => tile(d, {
    title: d.id === mine ? "Yours" : ago(d.at),
    note: "",
    href: `gallery.html?d=${encodeURIComponent(d.id)}`,
    fresh: d.id === mine,
  })))
  $("others").hidden = false
}

/* ---------- data ---------- */
function onData(list) {
  state.drawings = list
  state.counts = countByWord(list)
  state.loaded = true
  if (!state.word) setWord(wordFromUrl() || chooseWord(state.counts))
  renderOthers()
}

function onError(err) {
  console.error(err)
  if (state.word) return
  setWord(wordFromUrl() || chooseWord(state.counts))
  note("Can't reach the gallery right now, but you can still draw.", true)
}

watchDrawings(onData, onError)

/* ---------- about ---------- */
const about = mountAbout({
  demo,
  stats: () => state.loaded && { drawings: state.drawings.length, words: [...state.counts.values()].filter(Boolean).length },
  onStart: () => $("pad").focus(),
})
if (about.firstVisit) about.open()
