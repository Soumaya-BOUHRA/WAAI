import app from '../server/src/app.js'

// Vercel runs this Express app as a single Node.js function.
// All /api/* requests are rewritten to this entry by vercel.json.
export default app
