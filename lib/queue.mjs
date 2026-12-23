// The machine's queue of heavy jobs, for the dashboard's Queue tab.
//
// `quiet-machine queue` prints which builds and test runs hold a slot on this computer and
// which wait, in order; `quiet-machine done` prints how many jobs were completed each day.
// serve.mjs runs them when the open tab asks, and never otherwise.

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
  /^(.*?) {2,}((?:(?:about )?\d+ of \d+ tasks completed|about \d+%|\d+% completed|over its time|no task count given|current task: ).*)$/;
// The whole job's percentage, and its current task's. quiet-machine reads a task's from build output, such
// as ninja's [1/2], so it can near its end with most of the job to come: the two never mix.
const PERCENT = /^(?:(?:about )?\d+ of \d+ tasks completed \(|about |(?=\d+% completed))(\d+)%/;
const STEP = /current task: (?:(\d+) of (\d+)|(\d+)%) done$/;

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

/**
 * The jobs completed each day, newest first and today always there: "2026-12-23<tab>14". A line
 * that does not fit is an error, never a day left out.
 */
export function parseDone(raw) {
  const days = raw.split("\n").filter(Boolean).map((line) => {
    const parts = /^(\d{4}-\d\d-\d\d)\t(\d+)$/.exec(line);
    if (!parts) throw new Error("the count of completed jobs was not understood");
    return { day: parts[1], count: Number(parts[2]) };
  });
  if (!days.length) throw new Error("the count of completed jobs was empty");
  return days;
}

/** Run one quiet-machine command and hand back what it printed. */
function run(name, command, seconds) {
  return new Promise((resolve, reject) => {
    execFile("timeout", [String(seconds), command, name], (err, stdout) => {
      if (!err) resolve(stdout);
      else if (err.code === 127) reject(new Error(`${command} is not there`));
      else if (err.code === 124) reject(new Error(`no answer within ${seconds} second(s)`));
      else reject(new Error(`quiet-machine stopped with code ${err.code}`));
    });
  });
}

let inFlight = null;
/** The queue, read and parsed. Callers that overlap share one run. */
export function readQueue(command = COMMAND, seconds = TIMEOUT_S) {
  inFlight ??= run("queue", command, seconds).then(parseQueue).finally(() => {
    inFlight = null;
  });
  return inFlight;
}

let doneInFlight = null;
/** The jobs completed each day, read and parsed. Callers that overlap share one run. */
export function readDone(command = COMMAND, seconds = TIMEOUT_S) {
  doneInFlight ??= run("done", command, seconds).then(parseDone).finally(() => {
    doneInFlight = null;
  });
  return doneInFlight;
}
