// The stats server's listen port: PORT → STATS_PORT → 4321.
//
// Two halves on purpose. The unit tests pin the rules; the spawn tests below then run the
// real serve.mjs and connect to the socket, because every rule here can be right while the
// value is lost somewhere between the environment and the bind.

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer, request } from "node:http";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { resolvePort, DEFAULT_PORT } from "../lib/port.mjs";

const SERVE = join(dirname(dirname(fileURLToPath(import.meta.url))), "serve.mjs");

// ------------------------------------------------------------------------ the rules

test("PORT is used when valid", () => {
  assert.equal(resolvePort({ PORT: "5999" }), 5999);
  assert.equal(resolvePort({ PORT: "1024" }), 1024);
  assert.equal(resolvePort({ PORT: "65535" }), 65535);
});

test("PORT beats STATS_PORT", () => {
  assert.equal(resolvePort({ PORT: "5999", STATS_PORT: "4321" }), 5999);
});

test("PORT absent falls back exactly as before", () => {
  assert.equal(resolvePort({}), DEFAULT_PORT);
  assert.equal(resolvePort({ STATS_PORT: "5001" }), 5001);
  assert.equal(resolvePort({ PORT: "", STATS_PORT: "5001" }), 5001);
  assert.equal(resolvePort({ PORT: "" }), DEFAULT_PORT);
  // STATS_PORT keeps its old leniency — this is the untouched path, not a new rule.
  assert.equal(resolvePort({ STATS_PORT: "abc" }), DEFAULT_PORT);
});

test("PORT present but unusable is fatal, never a silent fallback", () => {
  for (const bad of ["abc", "0", "80", "1023", "65536", "99999", "-1", "5999.5", " 5999 "]) {
    assert.throws(
      () => resolvePort({ PORT: bad, STATS_PORT: "4321" }),
      RangeError,
      `PORT=${bad} should be rejected`,
    );
  }
});

test("the rejection names the bad value and the range", () => {
  // Markup characters specifically: a console layer that treats them as formatting swallows
  // the value and prints PORT='' — a message that is worse than useless. Plain "abc" cannot
  // catch that, so it is not the only case tested.
  for (const bad of ["abc", "[abc]", "{abc}", "<abc>", "$(id)"]) {
    let message = "";
    try {
      resolvePort({ PORT: bad });
    } catch (err) {
      message = err.message;
    }
    assert.ok(message.includes(bad), `message should contain ${bad}: ${message}`);
    assert.ok(message.includes("1024"), `message should state the range: ${message}`);
    assert.ok(message.includes("65535"), `message should state the range: ${message}`);
  }
});

// ------------------------------------------------------------------ the running server

/**
 * Start the real server. It works on the real .stats/, so it must never get as far as a
 * refresh: with no GitHub login in reach it waits for one, and the deadline kills it long
 * before that wait ends.
 */
const DEADLINE_MS = 60_000;
function serve(env, nodeArgs = []) {
  const child = spawn(process.execPath, [...nodeArgs, SERVE], {
    env: {
      ...process.env,
      GITHUB_TOKEN: "",
      PATH: "/nonexistent", // so `gh auth token` finds no gh
      STATS_AUTH_WAIT_MINUTES: "15",
      PORT: "",
      STATS_PORT: "",
      ...env,
    },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const timer = setTimeout(() => child.kill("SIGKILL"), DEADLINE_MS);
  child.once("exit", () => clearTimeout(timer));
  return child;
}

/** Run it until it stops by itself. "close", not "exit": by then its output is all read. */
async function runToEnd(env) {
  const child = serve(env);
  let out = "";
  child.stdout.on("data", (c) => (out += c));
  child.stderr.on("data", (c) => (out += c));
  try {
    const [code, signal] = await once(child, "close");
    assert.equal(signal, null, `serve.mjs was still running at the deadline:\n${out}`);
    return { code, out };
  } finally {
    child.kill("SIGKILL");
  }
}

/** A port nothing holds, so two runs of this file never collide. */
async function freePort() {
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  probe.close();
  await once(probe, "close");
  return port;
}

/** Start it and resolve once it says it is listening; kills it before returning. */
async function listeningPort(env) {
  const child = serve(env);
  try {
    let out = "";
    for await (const chunk of child.stdout) {
      out += chunk;
      const line = out.match(/dashboard on http:\/\/127\.0\.0\.1:(\d+)/);
      if (!line) continue;
      // The log line is only the server's claim. Connect, so the assertion is about the
      // socket that actually exists.
      const res = await fetch(`http://127.0.0.1:${line[1]}/`);
      await res.arrayBuffer();
      return Number(line[1]);
    }
    throw new Error(`serve.mjs exited without listening:\n${out}`);
  } finally {
    child.kill("SIGKILL");
  }
}

// Never the 4321 default, so a stale server can't make these pass by accident.
test("serve.mjs binds PORT", async () => {
  const port = await freePort();
  assert.equal(await listeningPort({ PORT: String(port) }), port);
});

test("a server started by these tests has no login, so it reads and stores nothing", async () => {
  const child = serve({ PORT: String(await freePort()) });
  let out = "";
  child.stdout.on("data", (c) => (out += c));
  try {
    while (!/no GitHub login yet|refreshing \(/.test(out) && child.exitCode === null && child.signalCode === null) await sleep(50);
    assert.match(out, /no GitHub login yet/);
    assert.doesNotMatch(out, /refreshing \(/);
  } finally {
    child.kill("SIGKILL");
  }
});

test("serve.mjs binds STATS_PORT when PORT is absent", async () => {
  const port = await freePort();
  assert.equal(await listeningPort({ STATS_PORT: String(port) }), port);
});

test("serve.mjs prefers PORT over STATS_PORT", async () => {
  const port = await freePort();
  assert.equal(await listeningPort({ PORT: String(port), STATS_PORT: String(await freePort()) }), port);
});

/** The status one request gets, with headers fetch() would not let a script set. */
function statusOf(port, { method = "GET", path = "/updated", headers = {} }) {
  return new Promise((resolve, reject) => {
    const req = request({ host: "127.0.0.1", port, method, path, headers }, (res) => {
      res.resume();
      resolve(res.statusCode);
    });
    req.on("error", reject);
    req.end();
  });
}

test("a request meant for another host, or posted by another site, is refused", async () => {
  const port = await freePort();
  const child = serve({ PORT: String(port) });
  try {
    for await (const chunk of child.stdout) if (String(chunk).includes("dashboard on")) break;
    const get = (host) => statusOf(port, { headers: { host } });
    assert.equal(await get(`evil.example:${port}`), 403);
    assert.notEqual(await get(`127.0.0.1:${port}`), 403);
    assert.notEqual(await get(`localhost:${port}`), 403);
    // Never to /refresh: where the check is missing, that would start a run. An address that
    // answers no POST is a 404 once past the check.
    const post = (headers) => statusOf(port, { method: "POST", headers });
    assert.equal(await post({ origin: "https://evil.example" }), 403);
    assert.equal(await post({ origin: "null" }), 403);
    assert.equal(await post({ origin: `http://127.0.0.1:${port}` }), 404);
    assert.equal(await post({}), 404, "the tray sends no Origin");
  } finally {
    child.kill("SIGKILL");
  }
});

// Loaded ahead of serve.mjs: each interval is only reported, never started. A real one that lost
// its cap would fire at once, and that is a full run, with the network, on the real .stats/.
const NO_INTERVALS = "data:text/javascript,globalThis.setInterval = (run, ms) => console.log(`interval ${ms}`);";

test("a refresh interval longer than a timer can hold is cut to the longest it can", async () => {
  const env = { PORT: String(await freePort()), STATS_REFRESH_HOURS: "600", STATS_BUILDS_SECONDS: "9000000" };
  const child = serve(env, ["--import", NO_INTERVALS]);
  try {
    let out = "";
    for await (const chunk of child.stdout) {
      out += chunk;
      if (out.includes("no GitHub login yet")) break;
    }
    const waits = [...out.matchAll(/^interval (\d+)$/gm)].map((m) => Number(m[1]));
    assert.deepEqual(waits, [2 ** 31 - 1, 2 ** 31 - 1]);
  } finally {
    child.kill("SIGKILL");
  }
});

/** Run serve.mjs to completion against a port that `handler` already answers on. */
async function secondCopy(handler) {
  const holder = createServer(handler).listen(0, "127.0.0.1");
  await once(holder, "listening");
  const { port } = holder.address();
  try {
    return { port, ...(await runToEnd({ PORT: String(port) })) };
  } finally {
    holder.close();
  }
}

test("a second copy says the dashboard is already running, and stops cleanly", async () => {
  // Exit 0 matters: the unit restarts on failure, so anything else retries every minute.
  const { port, code, out } = await secondCopy((req, res) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(req.url === "/updated" ? '{"at":1}' : "{}");
  });
  assert.equal(code, 0, out);
  assert.ok(out.includes(`already running at http://127.0.0.1:${port}`), out);
});

test("a port held by some other program is still a failure", async () => {
  const { port, code, out } = await secondCopy((req, res) => {
    res.writeHead(404);
    res.end("not a dashboard");
  });
  assert.notEqual(code, 0);
  assert.ok(out.includes(`port ${port} is in use by another program`), out);
});

test("serve.mjs exits non-zero on a bad PORT, with the value intact", async () => {
  for (const bad of ["abc", "[abc]", "80"]) {
    const { code, out } = await runToEnd({ PORT: bad });
    assert.notEqual(code, 0, `PORT=${bad} should exit non-zero`);
    assert.ok(out.includes(bad), `the message should show ${bad} intact, got: ${out}`);
  }
});
