// Creates the drawings table on the linked Neon branch: npm run migrate
import { readFile } from "node:fs/promises"
import pg from "pg"

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
if (!url) throw new Error("DATABASE_URL is missing: run `neon env pull` first")
const client = new pg.Client({ connectionString: url })
await client.connect()
await client.query(await readFile(new URL("../api/schema.sql", import.meta.url), "utf8"))
const { rows } = await client.query("select count(*)::int as n from drawings")
console.log(`drawings table ready (${rows[0].n} rows)`)
await client.end()
