// Cleaning up text from a URL or the database before it's shown or stored.
// Shared by the browser and the API.

// A word: lowercase letters, digits, spaces, apostrophes and hyphens, at most 32 characters.
export const tidy = w => String(w || "").toLowerCase().replace(/[^\p{L}\p{N} '-]/gu, "").trim().slice(0, 32)

// A signature: no control characters, at most 24 characters.
export const tidyName = n => String(n || "").replace(/[\p{C}<>]/gu, "").replace(/\s+/g, " ").trim().slice(0, 24)
