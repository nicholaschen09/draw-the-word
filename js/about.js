// The about page: plain text, plus a live count of the collection.
import { demo, watchDrawings } from "./api.js"
import { $, plural } from "./ui.js"

const stop = watchDrawings(list => {
  $("stats").textContent = `So far: ${plural(list.length, "drawing")}.`
    + (demo ? " Demo mode: drawings stay in this browser." : "")
  stop()
}, () => {})
