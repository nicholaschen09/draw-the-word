// The draw-the-word API: a public, anonymous guestbook of drawings.
//   GET  /drawings?after=<id>  newest first; with `after`, only newer ones
//   POST /drawings             { word, s, name } → the saved drawing
import { Hono } from "hono"
import { cors } from "hono/cors"
import { bodyLimit } from "hono/body-limit"
import { addDrawing, listDrawings } from "./db.ts"
import { parseAfter, parseDrawing } from "./validate.ts"

const origins = (process.env.ALLOWED_ORIGINS || "*").split(",").map(o => o.trim()).filter(Boolean)

const app = new Hono()

app.use("*", cors({
  origin: origins.includes("*") ? "*" : origins,
  allowMethods: ["GET", "POST", "OPTIONS"],
  allowHeaders: ["Content-Type"],
  maxAge: 86400,
}))

app.get("/", c => c.text("draw the word api"))

app.get("/drawings", async c => {
  const drawings = await listDrawings(parseAfter(c.req.query("after")))
  c.header("Cache-Control", "no-store")
  return c.json({ drawings })
})

app.post("/drawings",
  bodyLimit({ maxSize: 80 * 1024, onError: c => c.json({ error: "that drawing is too big" }, 413) }),
  async c => {
    const body = await c.req.json().catch(() => null)
    const parsed = parseDrawing(body)
    if (!parsed.ok) return c.json({ error: parsed.error }, 400)
    return c.json({ drawing: await addDrawing(parsed.drawing) }, 201)
  })

app.onError((err, c) => {
  console.error(err)
  return c.json({ error: "something went wrong" }, 500)
})

export default app
