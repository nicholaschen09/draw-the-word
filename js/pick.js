// Choosing what to draw: any word from the list, at random.
import { WORDS, isWord } from "./words.js"
import { tidy } from "./text.js"

// A random word, never the one you just had (so skipping always changes it).
export function chooseWord({ avoid = "" } = {}) {
  const pool = WORDS.filter(w => w !== avoid)
  return pool[Math.floor(Math.random() * pool.length)]
}

// A word asked for in the address (?w=pencil), if it's one of ours.
export function wordFromUrl() {
  const w = tidy(new URLSearchParams(location.search).get("w"))
  return isWord(w) ? w : ""
}
