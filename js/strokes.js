// The drawing format, shared by the browser and the API (no DOM here).
// A drawing is a list of strokes; each stroke is a flat list x,y,x,y… on a 1000×1000 sheet.
// Stored as text: numbers joined by commas, strokes joined by semicolons.

export const SIZE = 1000
export const MIN_POINTS = 8       // fewer than this is a stray tap, not a drawing
export const MAX_POINTS = 6000
export const MAX_TEXT = 60000     // characters, matches the database check

export const encode = strokes => strokes.map(s => s.join(",")).join(";")

export const decode = text => String(text || "").split(";").filter(Boolean)
  .map(s => s.split(",").map(Number).filter(Number.isFinite))
  .filter(s => s.length >= 2)

export const points = strokes => strokes.reduce((n, s) => n + Math.floor(s.length / 2), 0)

// Why a drawing can't be saved, or "" if it can.
export function problem(text) {
  if (typeof text !== "string" || !/^[0-9,;]+$/.test(text)) return "that isn't a drawing"
  if (text.length > MAX_TEXT) return "that drawing is too big"
  const strokes = decode(text)
  const n = points(strokes)
  if (n < MIN_POINTS) return "draw a little more first"
  if (n > MAX_POINTS) return "that drawing is too big"
  if (strokes.some(s => s.length % 2 || s.some(v => v < 0 || v > SIZE))) return "that isn't a drawing"
  return ""
}
