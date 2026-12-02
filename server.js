const express = require('express')
const path = require('path')
const { crawlSite } = require('./crawl.js')

const app = express()
const PORT = process.env.PORT || 3000
const MAX_PAGES = 500 // safety cap so a huge site can't run forever
const DEFAULT_DEPTH = 2
const MAX_DEPTH = 5

app.use(express.static(path.join(__dirname, 'public')))

// The browser opens this endpoint with EventSource and gets live updates.
app.get('/api/crawl', async (req, res) => {
  let target
  try {
    target = new URL(req.query.url)
    if (!['http:', 'https:'].includes(target.protocol)) throw new Error('bad protocol')
  } catch {
    return res.status(400).json({ error: 'Enter a full URL starting with http:// or https://' })
  }

  const depth = Math.min(MAX_DEPTH, Math.max(1, parseInt(req.query.depth, 10) || DEFAULT_DEPTH))

  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  })
  res.flushHeaders()

  const pages = {}
  let closed = false
  res.on('close', () => { closed = true }) // user pressed Stop or closed the tab

  const send = (event, data) => {
    if (!closed) res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
  }

  const timer = setInterval(() => send('progress', pages), 300)
  const shouldStop = () => closed || Object.keys(pages).length >= MAX_PAGES

  try {
    await crawlSite(target.href, { maxDepth: depth, maxPages: MAX_PAGES, pages, shouldStop })
    send('done', { pages, capped: Object.keys(pages).length >= MAX_PAGES })
  } catch (err) {
    send('failure', { message: err.message })
  } finally {
    clearInterval(timer)
    res.end()
  }
})

app.listen(PORT, () => {
  console.log(`Web crawler UI running at http://localhost:${PORT}`)
})