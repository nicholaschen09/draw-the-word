// Every query the API makes. One pool per isolate, kept small.
import { Pool } from "pg"
import { attachDatabasePool } from "@neon/functions"
import type { NewDrawing } from "./validate.ts"

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 })
attachDatabasePool(pool)

export const PAGE = 2000

export type Drawing = { id: string; word: string; s: string; name: string; at: number }

const columns = `id::text, word, strokes as s, name, (extract(epoch from created_at) * 1000)::float8 as at`

// The newest visible drawings, or only those newer than `after` (for polling).
export async function listDrawings(after: number): Promise<Drawing[]> {
  const { rows } = after
    ? await pool.query(`select ${columns} from drawings where not hidden and id > $1 order by id desc limit ${PAGE}`, [after])
    : await pool.query(`select ${columns} from drawings where not hidden order by id desc limit ${PAGE}`)
  return rows
}

export async function addDrawing(d: NewDrawing): Promise<Drawing> {
  const { rows } = await pool.query(
    `insert into drawings (word, strokes, name) values ($1, $2, $3) returning ${columns}`,
    [d.word, d.strokes, d.name],
  )
  return rows[0]
}
