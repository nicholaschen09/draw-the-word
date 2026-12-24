// Where the API lives. On localhost the site talks to `neon dev` (http://localhost:8787);
// anywhere else it uses DEPLOYED_URL: paste the Function's URL there after `npm run deploy`
// (`neon functions get drawings` → invocation_url). With no URL the site runs in demo mode,
// where drawings are kept only in this browser.
const DEPLOYED_URL = "https://br-lingering-queen-bo0yrk98-drawings.compute.c-11.us-east-2.aws.neon.tech/"
const LOCAL_URL = "http://localhost:8787"

const local = ["localhost", "127.0.0.1"].includes(location.hostname)
export const API_URL = local ? LOCAL_URL : DEPLOYED_URL

// How often open pages look for new drawings, in milliseconds.
export const POLL_MS = 10000
