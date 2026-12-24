// The draw page: get a word, draw it, send it.
import { addDrawing, demo, watchDrawings } from "./api.js"
import { sketchpad } from "./ink.js"
import { encode, problem } from "./strokes.js"
import { chooseWord, countByWord, rememberMine, wordFromUrl } from "./pick.js"
import { $, sentence } from "./ui.js"

const state = { word: "", counts: new Map(), sent: null }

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
  $("after").hidden = true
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
  $("again").focus()
})

/* ---------- what's on screen ---------- */
function note(text, bad = false) {
  $("note").textContent = sentence(text)
  $("note").classList.toggle("bad", bad)
}

/* ---------- data ---------- */
function onData(list) {
  state.counts = countByWord(list)
  if (!state.word) setWord(wordFromUrl() || chooseWord(state.counts))
}

function onError(err) {
  console.error(err)
  if (state.word) return
  setWord(wordFromUrl() || chooseWord(state.counts))
  note("Can't reach the gallery right now, but you can still draw.", true)
}

watchDrawings(onData, onError)
