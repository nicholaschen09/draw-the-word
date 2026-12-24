// Choosing what to draw next: words with the fewest drawings come up most often,
// so the collection fills evenly. Words you've drawn already are skipped while others remain.
import { WORDS, isWord, tidy } from "./words.js"

const MINE = "draw-the-word:mine"

export const myWords = () => { try { return new Set(JSON.parse(localStorage.getItem(MINE)) || []) } catch { return new Set() } }
export function rememberMine(word) {
  const mine = myWords().add(word)
  localStorage.setItem(MINE, JSON.stringify([...mine]))
}

export function countByWord(drawings) {
  const counts = new Map(WORDS.map(w => [w, 0]))
  for (const d of drawings) counts.set(d.word, (counts.get(d.word) || 0) + 1)
  return counts
}

export function chooseWord(counts, { avoid = "" } = {}) {
  const mine = myWords()
  let pool = WORDS.filter(w => w !== avoid && !mine.has(w))
  if (!pool.length) pool = WORDS.filter(w => w !== avoid)
  const weights = pool.map(w => 1 / (1 + (counts.get(w) || 0)) ** 2)
  let r = Math.random() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < pool.length; i++) if ((r -= weights[i]) <= 0) return pool[i]
  return pool[pool.length - 1]
}

// A word asked for in the address (?w=pencil), if it's one of ours.
export function wordFromUrl() {
  const w = tidy(new URLSearchParams(location.search).get("w"))
  return isWord(w) ? w : ""
}
