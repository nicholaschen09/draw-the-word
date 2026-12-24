# draw the word

Everyone gets a word (pencil, sad, monday…) and draws it. Every drawing goes into one
shared gallery, so you can see how many different people picture the same thing.
Inspired by [Community Sans](https://github.com/clementrog/community-sans), a font drawn by everyone; the site is set in it too.

## Run it locally

You need Node 20+, Python 3 and the Neon CLI (`npm i -g neon`, then `neon login`).

```sh
npm install
npm run migrate   # once: creates the drawings table
npm start         # API on :8787 (neon dev) + site on :8080
```

Open http://localhost:8080. On localhost the site talks to the local API automatically.

## Layout

```
index.html, gallery.html, about.html   the pages
css/base.css               shared look: font, buttons, header, tiles
css/draw.css, gallery.css, about.css  one file per page

js/words.js     the word list                          (shared with the API)
js/drawable-words.js  5,515 concrete words, from concreteness ratings (Brysbaert et al.)
js/text.js      text cleanup helpers                   (shared with the API)
js/strokes.js   drawing format + validation rules      (shared with the API)
js/config.js    which API to talk to
js/api.js       load/poll/save drawings (demo mode: localStorage)
js/ink.js       canvas painting, SVG thumbnails, the sketchpad
js/pick.js      picks a random word
js/ui.js        shared bits: tiles, dates, text helpers
js/draw.js      the draw page
js/about.js     the about page
js/gallery.js   the gallery page

api/index.ts    Neon Function (Hono): GET/POST /drawings
api/validate.ts checks untrusted input
api/db.ts       the SQL
api/schema.sql  the table
neon.ts         Neon config (declares the function)
```

## Put it online

1. `npm run deploy`, then `neon functions get drawings` and copy `invocation_url`.
2. Paste it into `DEPLOYED_URL` in `js/config.js`.
3. Host the static files anywhere (GitHub Pages works as is: `.nojekyll` is included).
4. Optional: set `ALLOWED_ORIGINS=https://you.github.io` in `.env.local` and deploy again,
   so only your site can call the API from a browser.

## Moderation

The API is public and anonymous (like a guestbook). It only accepts words on the list
and caps size, but anyone can post. To take a drawing down, in the Neon
SQL editor, find it (`select id, word, created_at from drawings order by id desc;`)
and hide it: `update drawings set hidden = true where id = 123;`. If spam becomes a problem, put a
rate limit in front of the API (see Neon's production-hardening docs).
