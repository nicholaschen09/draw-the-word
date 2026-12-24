// The prompts, shared by the browser and the API (the API only accepts these).
// Add, remove or reorder freely: drawings are stored by the word itself, so removing a
// word just stops it being handed out (its old drawings stay in the gallery).
export const WORDS = [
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

const known = new Set(WORDS)
export const isWord = w => known.has(w)

// Clean up a word from a URL or the database before showing it.
export const tidy = w => String(w || "").toLowerCase().replace(/[^\p{L}\p{N} '-]/gu, "").trim().slice(0, 32)

// Clean up a signature: no control characters, at most 24 characters.
export const tidyName = n => String(n || "").replace(/[\p{C}<>]/gu, "").replace(/\s+/g, " ").trim().slice(0, 24)
