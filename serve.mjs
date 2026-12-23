// Ants Projects Hub — private stats dashboard server.
//
// Serves .stats/dashboard.html on localhost and keeps it fresh:
//   • regenerates on start (so a machine that was off catches up the moment it boots)
//   • regenerates every REFRESH_HOURS (default 24)
//   • regenerates on demand when the page's "Refresh now" button POSTs /refresh
//   • every BUILDS_SECONDS, re-reads only each repo's last push, checks and newest release,
//     rewrites the page when one changed, and pops up a desktop notice for a new failure
//   • runs `quiet-machine queue` and `done` each time the open Queue tab asks (lib/queue.mjs)
//   • after every run, leaves a note in the owning project's session inbox for each new
//     issue, pull request, failed build or lost release file (lib/inbox.mjs)
//
// LOCAL ONLY, like everything else in .stats/: the listener binds to 127.0.0.1, so it is
// reachable from this machine and nowhere else — not the local network, not the internet. A page
// open in this machine's browser is on this machine too, so a request must also name this server
// as its host, and a POST must not come from another site.
// Nothing here is ever part of the published site.
//
//   node serve.mjs                 → http://127.0.0.1:4321
//   STATS_PORT=5000 node serve.mjs
//   PORT=5000 node serve.mjs       → wins over STATS_PORT; see lib/port.mjs

import { createServer } from "node:http";
import { once } from "node:events";
import { readFile, stat } from "node:fs/promises";
import { execFile } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { generate, watchBuilds, BUILDS_SECONDS } from "./stats.mjs";
import { ghRequest, resolveAuth } from "./lib/github.mjs";
import { resolvePort } from "./lib/port.mjs";
import { deliver } from "./lib/inbox.mjs";
import { newNotices, noticeText, retryMinutes } from "./lib/notices.mjs";
import { readDone, readQueue } from "./lib/queue.mjs";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, ".stats");
// Refuse to start on a port we were asked for and can't use, rather than binding a different
// one and looking healthy while nothing reaches us.
let PORT;
try {
  PORT = resolvePort(process.env);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
const REFRESH_HOURS = Number(process.env.STATS_REFRESH_HOURS) || 24;
const AUTH_WAIT_MIN = Number(process.env.STATS_AUTH_WAIT_MINUTES ?? 15);
// Node runs a timer longer than this (about 24 days) at once, over and over.
const every = (ms) => Math.min(ms, 2 ** 31 - 1);

const TYPES = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".svg": "image/svg+xml",
};
const FILES = {
  "/": "dashboard.html",
  "/dashboard.html": "dashboard.html",
  "/site.css": "site.css",
  "/dashboard.css": "dashboard.css",
  "/dashboard.js": "dashboard.js",
  "/favicon.svg": "favicon.svg",
};

const stamp = () => new Date().toISOString().replace("T", " ").slice(0, 19);
const log = (msg) => console.log(`[${stamp()}] ${msg}`);

// Desktop notices for build failures and releases with no files. Only an alarm that was not
// there on the previous run pops up, so one failure is announced once, not every pass. The
// first run only records what is already wrong: a restart must not replay every known fault,
// and the dashboard lists them anyway. notify-send missing or failing is logged and ignored.
let announced = null;
function announce(alarms, repos) {
  if (!alarms) return;
  const { fresh, held } = newNotices(announced, alarms, repos);
  for (const a of fresh) {
    log(`notice: ${a.title}`);
    execFile("notify-send", ["--app-name=Ants stats", "--icon=dialog-warning", a.title, noticeText(a.body)], (err) => {
      if (err) log(`notify-send failed: ${err.message}`);
    });
  }
  announced = held;
}

// Inbox notes, one pass at a time: two passes reading and writing the sent-list together could
// each send the same note. A failure is logged and never stops the server.
let posting = Promise.resolve();
function post(repos) {
  if (!repos) return;
  posting = posting
    .then(() => deliver(repos, { root: ROOT, file: join(OUT, "inbox-sent.json"), log }))
    .catch((err) => log(`inbox failed: ${err.message}`));
}

// One run at a time, full or watch. Two overlapping runs would race on the history database and
// could write a snapshot twice; a concurrent caller just waits for the run already in flight. A
// watch pass due while a full run is going is skipped: the full run reads everything it would.
let inFlight = null;
let watching = null;
let retry = null;
let failures = 0; // runs in a row that read no project at all
function refresh(reason) {
  if (inFlight) return inFlight;
  log(`refreshing (${reason})`);
  inFlight = (watching || Promise.resolve())
    .catch(() => {})
    .then(() => generate())
    .then((r) => {
      // A full run briefly needs several times the memory the server keeps between runs, and
      // Node is slow to hand the difference back. The unit starts Node with --expose-gc so this
      // collection can return it straight away; run by hand without the flag, it is skipped.
      globalThis.gc?.();
      const mb = (n) => Math.round(n / 1048576);
      const m = process.memoryUsage();
      log(`done — ${r.ok}/${r.total} projects (memory: ${mb(m.heapUsed)} MB in use of ${mb(m.heapTotal)} MB heap, ${mb(m.rss)} MB total)`);
      // Nothing at all could be read: the network or GitHub is away, or the login no longer
      // works. The next scheduled run is a day off, so try sooner, less often each time. Such a
      // run hands back no alarms and no repos, so nothing is announced or posted.
      clearTimeout(retry);
      if (r.total && !r.ok) {
        const wait = retryMinutes(++failures);
        log(`no project could be read — trying again in ${wait} min`);
        retry = setTimeout(() => refresh("retry").catch(() => {}), wait * 60_000);
      } else failures = 0;
      announce(r.alarms, r.repos);
      post(r.repos);
      return r;
    })
    .catch((err) => {
      // A failed refresh must not kill the server: the previously generated page is still
      // on disk and still worth serving.
      log(`refresh failed: ${err.message}`);
      throw err;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

// Any web page the browser has open can send requests here. One that points its own name at
// 127.0.0.1 could read the answers too, but the Host header still carries that name; and a POST
// from another site carries that site's Origin. The tray sends no Origin, so none is allowed.
const HOSTS = new Set([`127.0.0.1:${PORT}`, `localhost:${PORT}`]);
function isOurs(req) {
  if (!HOSTS.has(req.headers.host)) return false;
  const { origin } = req.headers;
  return req.method !== "POST" || origin === undefined || (origin.startsWith("http://") && HOSTS.has(origin.slice(7)));
}

const server = createServer(async (req, res) => {
  if (!isOurs(req)) {
    res.writeHead(403, { "content-type": "text/plain" });
    res.end("Forbidden");
    return;
  }
  // Match on the path alone, so a query string (a cache-buster, a tracking tag on a
  // bookmark) still finds its file instead of a 404.
  const path = req.url.split("?", 1)[0];
  if (req.method === "POST" && path === "/refresh") {
    try {
      const r = await refresh("button");
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ ok: r.ok, total: r.total }));
    } catch (err) {
      res.writeHead(500, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: err.message }));
    }
    return;
  }

  // The page's write time, which the open page polls to learn a newer one exists.
  if (req.method === "GET" && path === "/updated") {
    try {
      const { mtimeMs } = await stat(join(OUT, "dashboard.html"));
      res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store" });
      res.end(JSON.stringify({ at: mtimeMs }));
    } catch {
      res.writeHead(503, { "content-type": "application/json" });
      res.end("{}");
    }
    return;
  }

  if (req.method === "GET" && path === "/queue") {
    const send = (code, body) => {
      res.writeHead(code, { "content-type": "application/json", "cache-control": "no-store" });
      res.end(JSON.stringify(body));
    };
    // A count that cannot be read is sent as null: the queue still shows, and never as zero jobs.
    await Promise.all([readQueue(), readDone().catch(() => null)]).then(
      ([queue, done]) => send(200, { ...queue, done }),
      (err) => send(503, { error: err.message })
    );
    return;
  }

  const name = FILES[path];
  if (!name) {
    res.writeHead(404, { "content-type": "text/plain" });
    res.end("Not found");
    return;
  }
  try {
    const body = await readFile(join(OUT, name));
    res.writeHead(200, {
      "content-type": TYPES[name.slice(name.lastIndexOf("."))],
      // Always hand back what's on disk — a cached copy would hide the refresh that just ran.
      "cache-control": "no-store",
    });
    res.end(body);
  } catch {
    res.writeHead(503, { "content-type": "text/plain" });
    res.end("Dashboard not generated yet — try again in a moment.");
  }
});

// Is it this same server that holds the port? /updated answers with JSON holding `at`, or {}
// before the first page exists.
async function dashboardAt(port) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/updated`, { signal: AbortSignal.timeout(5000) });
    const body = await res.json();
    return typeof body.at === "number" || (res.status === 503 && Object.keys(body).length === 0);
  } catch {
    return false;
  }
}

// Listen before refreshing, not after: the previously generated page is already on disk, and
// the startup refresh below can wait several minutes for credentials. Serving first means the
// tray icon and the bookmark always open something instead of "connection refused".
// Wait for the port before going on, so a copy that cannot have it never touches the history.
server.once("error", async (err) => {
  if (err.code !== "EADDRINUSE") throw err;
  if (await dashboardAt(PORT)) {
    // Exit 0: the unit restarts on failure, and another dashboard serving is not one.
    log(`the dashboard is already running at http://127.0.0.1:${PORT} — this copy is not needed, stopping`);
    process.exit(0);
  }
  console.error(`port ${PORT} is in use by another program — stop it, or set PORT to a free one`);
  process.exit(1);
});
const listening = once(server, "listening");
server.listen(PORT, "127.0.0.1", () => {
  log(`dashboard on http://127.0.0.1:${PORT} — refreshing every ${REFRESH_HOURS}h, builds every ${BUILDS_SECONDS}s`);
});
await listening.catch(() => new Promise(() => {})); // the handler above ends the process

setInterval(() => refresh("scheduled").catch(() => {}), every(REFRESH_HOURS * 3600_000));

setInterval(() => {
  if (inFlight || watching) return;
  watching = watchBuilds()
    .then((r) => {
      if (r.changed) log(`builds watch: ${r.changed} repo(s) changed — page rewritten (${r.calls.spent} charged call(s), ${r.calls.free} unchanged)`);
      announce(r.alarms, r.repos);
      post(r.repos);
      // Not returned: the full run waits for this pass to end. It writes this server's page last,
      // which makes it the newest again, so this does not ask twice.
      if (r.stale) refresh("a newer page on disk").catch(() => {});
    })
    .catch((err) => log(`builds watch failed: ${err.message}`))
    .finally(() => {
      watching = null;
    });
}, every(BUILDS_SECONDS * 1000));

// At boot this service starts before the desktop session unlocks the keyring that `gh` keeps
// the GitHub login in, so refreshing straight away yields an incomplete run: traffic skipped
// and the 60-calls-an-hour anonymous ceiling hit part-way down the project list. Waiting for
// the login to actually appear beats guessing a fixed delay — a slow login still works, and a
// fast one costs no delay at all. If it never arrives we refresh anyway, because a partial
// run that says so on the page still beats figures going stale for a day.
async function waitForAuth() {
  if (resolveAuth().hasToken) return;
  log(`no GitHub login yet — waiting up to ${AUTH_WAIT_MIN} min for the keyring to unlock`);
  const deadline = Date.now() + AUTH_WAIT_MIN * 60_000;
  while (Date.now() < deadline) {
    await sleep(15_000);
    if (resolveAuth().hasToken) {
      log("GitHub login available — refreshing now");
      return;
    }
  }
  log(`still no GitHub login after ${AUTH_WAIT_MIN} min — refreshing unauthenticated`);
}

// The network may come up later still, and a user's own systemd unit has no way to wait for it.
// Any answer will do, a refusal included; asking for the rate limit does not count against it.
async function waitForGitHub() {
  const deadline = Date.now() + AUTH_WAIT_MIN * 60_000;
  for (let first = true; (await ghRequest("/rate_limit")).status === 0; first = false) {
    if (first) log(`GitHub cannot be reached — waiting up to ${AUTH_WAIT_MIN} min for the network`);
    if (Date.now() >= deadline) return log("GitHub still cannot be reached — refreshing anyway");
    await sleep(15_000);
  }
}

await waitForAuth();
await waitForGitHub();
await refresh("startup").catch(() => {
  log("startup refresh failed — serving the last generated page, if any");
});
