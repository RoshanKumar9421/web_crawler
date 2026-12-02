# Web Crawler

A web crawler built with Node.js. Give it a website address and it follows every link on that domain, then reports how many times each page is linked. You can run it from the command line or from a browser UI that draws the results live as a bubble map.

## Features

- Crawls a site starting from any URL and stays on the same domain
- Normalizes URLs so `https://site.dev/path/` and `http://site.dev/path` count as one page
- Resolves relative links (`/about`) into full URLs
- Skips error pages (status 400 and above) and non-HTML responses
- Counts how many times each page is linked
- Browser UI with a live bubble map, filter, sorting, and CSV download
- Stop button and a 500-page safety cap so a crawl can't run forever
- Unit tests with Jest

## Requirements

- Node.js 18 or newer (the crawler uses the built-in `fetch`)
- npm

## Installation

```bash
git clone <your-repo-url>
cd web_crawler
npm install
```

If `npm install` doesn't pull in everything, install the packages directly. `jsdom` is pinned to version 24 because newer versions don't work with Jest on Node 22.

```bash
npm install express jsdom@24
npm install --save-dev jest
```

## Usage

### Browser UI

```bash
node server.js
```

Open **http://localhost:3000**, enter a website (for example `https://roshan9421.vercel.app/`), and click **Start crawl**.

- Each page appears as a bubble. Bigger bubbles are linked more often.
- Bubble color shows how deep the page is: home, 1 level, 2 levels, or 3+ levels.
- Hover a bubble or a row to highlight the matching page.
- Use **Most linked** to sort, the filter box to search paths, and **Download CSV** to save the results.

Use the `localhost:3000` address, not a tool like Live Server. The page needs `server.js` running behind it.

### Command line

```bash
npm start https://wagslane.dev
```

This runs `node main.js <url>` and prints the results in the terminal.

## Running the tests

```bash
npm test
```

## Project structure

```
web_crawler/
├── public/
│   └── index.html      # Browser UI (bubble map, list, CSV download)
├── crawl.js            # Core crawler: crawlPage, getURLsFromHTML, normalizeURL
├── crawl.test.js       # Jest tests for the crawler functions
├── main.js             # Command-line entry point
├── report.js           # Builds the report printed by the command-line version
├── report.test.js      # Jest tests for the report
├── server.js           # Express server that runs the crawler for the UI
├── package.json
└── README.md
```

## How it works

1. `crawlPage` fetches a page and checks that it returned HTML.
2. `getURLsFromHTML` uses JSDOM to find every `<a href>` and turns each into a full URL.
3. `normalizeURL` turns each URL into a simple `host/path` key.
4. `crawlPage` visits each new link on the same domain and counts repeats in a `pages` object.
5. For the UI, `server.js` runs the crawl and streams progress to the browser with Server-Sent Events (`GET /api/crawl?url=...`).

## Configuration

| Setting | Where | Default |
| --- | --- | --- |
| Port | `PORT` environment variable | `3000` |
| Maximum pages per crawl | `MAX_PAGES` in `server.js` | `500` |

Example: `PORT=4000 node server.js`

## Notes and limitations

- The crawler does not read `robots.txt` yet.
- It makes requests one at a time, with no delay between them.
- It does not run JavaScript, so links added by scripts after the page loads are not found.
- Crawl your own sites or sites that allow it, and avoid putting heavy load on other people's servers.

## Built with

- [Node.js](https://nodejs.org/)
- [Express](https://expressjs.com/)
- [JSDOM](https://github.com/jsdom/jsdom)
- [Jest](https://jestjs.io/)
