// Turns an untrusted request body into a drawing we are willing to store.
import { isWord } from "../js/words.js"
import { tidy, tidyName } from "../js/text.js"
import { problem } from "../js/strokes.js"

export type NewDrawing = { word: string; strokes: string; name: string }
type Result = { ok: true; drawing: NewDrawing } | { ok: false; error: string }

export function parseDrawing(body: unknown): Result {
  if (!body || typeof body !== "object") return { ok: false, error: "expected a JSON object" }
  const { word, s, name } = body as Record<string, unknown>
  const w = tidy(word)
  if (!isWord(w)) return { ok: false, error: "unknown word" }
  const why = problem(s)
  if (why) return { ok: false, error: why }
  return { ok: true, drawing: { word: w, strokes: s as string, name: tidyName(name) } }
}

// ?after=<id>: a positive integer id, or 0 for "from the start".
export function parseAfter(value: string | undefined): number {
  const n = Number(value)
  return Number.isSafeInteger(n) && n > 0 ? n : 0
}
