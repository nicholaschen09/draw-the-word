// The prompts, shared by the browser and the API (the API only accepts these).
// The hand-picked words come first; DRAWABLE_WORDS adds thousands more (see drawable-words.js).
// Add or remove freely: drawings are stored by the word itself, so removing a word just
// stops it being handed out (its old drawings stay in the gallery). After changing the
// list, run `npm run deploy` too, or the live API will reject the new words.
import { DRAWABLE_WORDS } from "./drawable-words.js"

const PICKED = [
  // things
  "pencil", "umbrella", "bicycle", "teapot", "key", "lamp", "scissors", "ladder",
  "clock", "glasses", "backpack", "guitar", "candle", "chair", "envelope", "balloon",
  "camera", "toothbrush", "kite", "anchor", "sock", "spoon", "door", "boat",
  // feelings
  "sad", "happy", "angry", "sleepy", "nervous", "proud", "bored", "surprised",
  "lonely", "excited", "confused", "calm", "jealous", "shy",
  // animals
  "cat", "snail", "octopus", "owl", "giraffe", "fish", "penguin", "snake",
  "rabbit", "crab", "bee", "elephant", "frog", "whale",
  // places
  "beach", "city", "mountain", "island", "kitchen", "library", "desert", "forest",
  // actions
  "jumping", "sneezing", "dancing", "swimming", "falling", "waving", "reading", "running",
  // ideas
  "time", "music", "home", "luck", "silence", "friendship", "summer", "dream", "wind", "monday",
]

export const WORDS = [...new Set([...PICKED, ...DRAWABLE_WORDS])]

const known = new Set(WORDS)
export const isWord = w => known.has(w)
