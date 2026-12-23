// The machine's queue of heavy jobs, for the dashboard's Queue tab.
//
// `quiet-machine queue` prints which builds and test runs hold a slot on this computer and
// which wait, in order. serve.mjs runs it when the open tab asks, and never otherwise.

import { execFile } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";

const COMMAND = join(homedir(), ".local/bin/quiet-machine");
// Shorter than the page's ten seconds between checks, so a stuck run never piles up. `timeout`
// does the stopping, because it also stops what the script started, such as its wait for a lock.
const TIMEOUT_S = 8;

// "   2.   1 h 14 min   Games_Hub                  ghub-0466-build": a place in the line (waiting
// jobs only), a time, the project padded to 26, and the reason. The padding counts bytes, so a
// line is matched with one character per byte (latin1) and its parts turned back into text.
const bytes = (text) => Buffer.from(text, "utf8").toString("latin1");
const text = (raw) => Buffer.from(raw, "latin1").toString("utf8").trim();
const ROW = /^ *(?:(\d+)\.)? +((?:\d+ h )?\d+ min) {3}(.{26,}?) (.*)$/;

// A running job's reason is padded, then followed by how far the job is, in one of these forms
// (`progress` in quiet-machine). Any other text stays part of the reason.
const PROGRESS =
  /^(.*?) {2,}((?:(?:about )?\d+ of \d+ tasks completed|about \d+%|over its time|no task count given|this step: ).*)$/;
// The whole job's percentage, and one step's. quiet-machine reads a step's from build output, such
// as ninja's [1/2], so it can near its end with most of the job to come: the two never mix.
const PERCENT = /^(?:(?:about )?\d+ of \d+ tasks completed \(|about )(\d+)%/;
const STEP = /this step: (?:(\d+) of (\d+)|(\d+)%)$/;

/**
 * The printed queue as data. `raw` is always the text itself, and `understood` is false when a
 * line did not fit, so the page shows the text rather than a list missing a job.
 */
export function parseQueue(raw) {
  const queue = { raw, understood: true, held: "", slots: "", running: [], waiting: [] };
  let list = null;
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    const slots = /^RUNNING NOW \((.+)\)$/.exec(line);
    const row = list && ROW.exec(bytes(line));
    if (slots) {
      queue.slots = slots[1];
      list = queue.running;
    } else if (line.startsWith("WAITING")) list = queue.waiting;
    else if (!list && line.startsWith("held by ")) queue.held = line;
    else if (row) {
      const job = { time: row[2], project: text(row[3]), reason: text(row[4]) };
      if (list === queue.running) {
        const parts = PROGRESS.exec(job.reason);
        job.reason = parts ? parts[1] : job.reason;
        job.progress = parts ? parts[2] : "";
        const percent = PERCENT.exec(job.progress);
        job.percent = percent ? Number(percent[1]) : null;
        const step = STEP.exec(job.progress);
        job.stepPercent = step ? Math.floor(Number(step[3] ?? (step[1] * 100) / step[2])) : null;
      }
      list.push(job);
    }
    else if (!list || line.trim() !== "nothing") queue.understood = false;
  }
  if (!queue.slots || list !== queue.waiting) queue.understood = false;
  return queue;
}

let inFlight = null;
/** Run the command and parse it. Callers that overlap share one run. */
export function readQueue(command = COMMAND, seconds = TIMEOUT_S) {
  inFlight ??= new Promise((resolve, reject) => {
    execFile("timeout", [String(seconds), command, "queue"], (err, stdout) => {
      if (!err) resolve(parseQueue(stdout));
      else if (err.code === 127) reject(new Error(`${command} is not there`));
      else if (err.code === 124) reject(new Error(`no answer within ${seconds} second(s)`));
      else reject(new Error(`quiet-machine stopped with code ${err.code}`));
    });
  }).finally(() => {
    inFlight = null;
  });
  return inFlight;
}
