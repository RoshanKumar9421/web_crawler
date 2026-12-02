const { JSDOM } = require('jsdom')

async function crawlPage(baseURL, currentURL, pages = {}, shouldStop = () => false) {
  if (shouldStop()) return pages

  const baseURLObj = new URL(baseURL)
  const currentURLObj = new URL(currentURL)

  if (baseURLObj.hostname !== currentURLObj.hostname) {
    return pages
  }

  const normalizedCurrentURL = normalizeURL(currentURL)

  if (pages[normalizedCurrentURL] > 0) {
    pages[normalizedCurrentURL]++
    return pages
  }

  pages[normalizedCurrentURL] = 1

  console.log(`actively crawling: ${currentURL}`)

  try {
    const resp = await fetch(currentURL)

    if (resp.status > 399) {
      console.log(`error in fetch with status code: ${resp.status} on page: ${currentURL}`)
      return pages
    }

    const contentType = resp.headers.get('content-type')
    if (!contentType || !contentType.includes('text/html')) {
      console.log(`non html response, content type: ${contentType}, on page: ${currentURL}`)
      return pages
    }

    const htmlBody = await resp.text()
    const nextURLs = getURLsFromHTML(htmlBody, baseURL)

    for (const nextURL of nextURLs) {
      pages = await crawlPage(baseURL, nextURL, pages, shouldStop)
    }
  } catch (err) {
    console.log(`error in fetch: ${err.message}, on page: ${currentURL}`)
  }

  return pages
}

// Fetch one page and return the links on it (or [] if it can't be read).
async function fetchLinks(url, baseURL) {
  try {
    const resp = await fetch(url)
    if (resp.status >= 400) return []
    const contentType = resp.headers.get('content-type')
    if (!contentType || !contentType.includes('text/html')) return []
    return getURLsFromHTML(await resp.text(), baseURL)
  } catch (err) {
    console.log(`error in fetch: ${err.message}, on page: ${url}`)
    return []
  }
}

// Breadth-first crawl: home page = depth 0, pages it links to = depth 1, and so on.
// Pages at maxDepth are counted but their own links are not followed.
async function crawlSite(baseURL, options = {}) {
  const {
    maxDepth = 2,
    maxPages = 500,
    concurrency = 5,
    pages = {},
    shouldStop = () => false,
  } = options

  const baseHost = new URL(baseURL).hostname
  pages[normalizeURL(baseURL)] = 1
  let level = [baseURL]

  for (let depth = 0; depth < maxDepth && level.length && !shouldStop(); depth++) {
    const next = []
    let i = 0

    const worker = async () => {
      while (i < level.length && !shouldStop()) {
        const url = level[i++]
        console.log(`crawling (depth ${depth}): ${url}`)
        const links = await fetchLinks(url, baseURL)
        for (const link of links) {
          if (new URL(link).hostname !== baseHost) continue
          const key = normalizeURL(link)
          if (pages[key] > 0) { pages[key]++; continue }
          if (Object.keys(pages).length >= maxPages) continue
          pages[key] = 1
          next.push(link)
        }
      }
    }

    await Promise.all(Array.from({ length: concurrency }, worker))
    level = next
  }
  return pages
}

function getURLsFromHTML(htmlBody, baseURL) {
  const urls = []
  const dom = new JSDOM(htmlBody)
  const linkElements = dom.window.document.querySelectorAll('a')

  for (const linkElement of linkElements) {
    const href = linkElement.getAttribute('href')
    if (!href) continue

    try {
      // new URL(href, baseURL) resolves relative paths against the base
      const urlObj = new URL(href, baseURL)
      urls.push(urlObj.href)
    } catch (err) {
      console.log(`invalid URL: ${href}`)
    }
  }
  return urls
}

function normalizeURL(urlString) {
  const urlObj = new URL(urlString)
  const hostPath = `${urlObj.hostname}${urlObj.pathname}`
  if (hostPath.length > 0 && hostPath.slice(-1) === '/') {
    return hostPath.slice(0, -1)
  }
  return hostPath
}

module.exports = { normalizeURL, getURLsFromHTML, crawlPage, crawlSite }