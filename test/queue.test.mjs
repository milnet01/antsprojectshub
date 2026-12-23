// The Queue tab's reading of `quiet-machine queue`: every job kept, in order, and text it does
// not understand handed over whole rather than shown as a shorter queue.

import { test } from "node:test";
import assert from "node:assert/strict";

import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { execFileSync, spawnSync } from "node:child_process";
import { join } from "node:path";

import { parseDone, parseQueue, readDone, readQueue } from "../lib/queue.mjs";

const BUSY = `RUNNING NOW (2 of 3 slots in use)
        1 h 14 min   BoneDry                    bonedry-gate
            45 min   DOOM_Ants                  doom batches 32-34 gate

WAITING, next one first
   1.   1 h 14 min   Games_Hub                  ghub-0466-build
  10.        0 min   a-project-with-a-very-long-name gate: about 10 min
`;

test("running and waiting jobs are read in order", () => {
  const q = parseQueue(BUSY);
  assert.equal(q.understood, true);
  assert.equal(q.slots, "2 of 3 slots in use");
  assert.deepEqual(q.running, [
    { time: "1 h 14 min", project: "BoneDry", reason: "bonedry-gate", progress: "", percent: null, stepPercent: null },
    { time: "45 min", project: "DOOM_Ants", reason: "doom batches 32-34 gate", progress: "", percent: null, stepPercent: null },
  ]);
  assert.deepEqual(q.waiting, [
    { time: "1 h 14 min", project: "Games_Hub", reason: "ghub-0466-build" },
    { time: "0 min", project: "a-project-with-a-very-long-name", reason: "gate: about 10 min" },
  ]);
});

test("an empty queue is understood, and a hold is kept", () => {
  const held = "held by UT_Ants until 09:30 (12 min left): timed run";
  const q = parseQueue(`${held}\nRUNNING NOW (0 of 3 slots in use)\n  nothing\n\nWAITING, next one first\n  nothing\n`);
  assert.equal(q.understood, true);
  assert.equal(q.held, held);
  assert.deepEqual([q.running, q.waiting], [[], []]);
});

test("a line it cannot read, or a missing part, is never passed off as the whole queue", () => {
  assert.equal(parseQueue(BUSY + "  something new\n").understood, false);
  assert.equal(parseQueue(BUSY.split("WAITING")[0]).understood, false);
  assert.equal(parseQueue("").understood, false);
});

test("a name with an accent, which the command pads by bytes, still ends where it should", () => {
  const padded = execFileSync("bash", ["-c", "printf '%-26s' Café"], { encoding: "utf8" });
  const q = parseQueue(BUSY.replace("BoneDry                    bonedry-gate", `${padded} gate about 10 min`));
  assert.deepEqual(q.running[0], { time: "1 h 14 min", project: "Café", reason: "gate about 10 min", progress: "", percent: null, stepPercent: null });
});

test("how far a running job is comes apart from its name, in each form the command prints", () => {
  // The number is the whole job's percentage. One step's percentage is not, so it gives none.
  const forms = [
    ["2 of 3 tasks completed (66%)", 66],
    ["0 of 3 tasks completed (0%)", 0],
    ["about 4 of 7 tasks completed (57%), usually 20 min; current task: 99% done", 57],
    ["about 40%, last time 12 min; no task count given", 40],
    ["37% completed, last time 12 min", 37],
    ["over its time, usually 9 min", null],
    ["no task count given; current task: 99% done", null],
    ["current task: 12% done", null],
  ];
  for (const [progress, percent] of forms) {
    const q = parseQueue(BUSY.replace("bonedry-gate", `push gate, about 15 min  ${progress}`));
    const { reason, progress: said, percent: number } = q.running[0];
    assert.deepEqual([reason, said, number], ["push gate, about 15 min", progress, percent]);
  }
  // Text it does not know stays with the name, so nothing the command printed is lost.
  const other = parseQueue(BUSY.replace("bonedry-gate", "gate  nearly there"));
  assert.deepEqual([other.running[0].reason, other.running[0].progress], ["gate  nearly there", ""]);
});

test("one step's progress is kept apart from the whole job's", () => {
  const read = (progress) => parseQueue(BUSY.replace("bonedry-gate", `gate  ${progress}`)).running[0];
  const of = (progress) => [read(progress).percent, read(progress).stepPercent];
  assert.deepEqual(of("no task count given; current task: 1 of 2 done"), [null, 50]);
  assert.deepEqual(of("over its time, usually 9 min; no task count given; current task: 99% done"), [null, 99]);
  assert.deepEqual(of("1 of 4 tasks completed (25%); current task: 45 of 300 done"), [25, 15]);
  assert.deepEqual(of("no task count given"), [null, null]);
});

test("a stuck run is stopped with everything it started", async () => {
  const dir = await mkdtemp(join(import.meta.dirname, "../.stats-queue-test-"));
  const script = join(dir, "stuck");
  // A length no other run uses, so a sleep left by an earlier failure cannot fail this one.
  const nap = `sleep 600.${process.pid}`;
  await writeFile(script, `#!/bin/bash\n${nap}\necho late\n`, { mode: 0o755 });
  try {
    await assert.rejects(readQueue(script, 1), /no answer within 1 second/);
    // Status 1 is pgrep's "no match"; a missing pgrep must not pass for it.
    assert.equal(spawnSync("pgrep", ["-f", `^${nap}$`]).status, 1, "the sleep it started still runs");
  } finally {
    spawnSync("pkill", ["-f", `^${nap}$`]);
    await rm(dir, { recursive: true });
  }
});

test("a command that is missing or fails is an error, not an empty queue", async () => {
  await assert.rejects(readQueue("/nonexistent/quiet-machine"), /is not there/);
  await assert.rejects(readQueue("/bin/false"), /stopped with code 1/);
});

test("each day's completed jobs are read, and text that does not fit is an error, never a zero", async () => {
  assert.deepEqual(parseDone("2026-12-23\t14\n2026-12-22\t0\n"), [
    { day: "2026-12-23", count: 14 },
    { day: "2026-12-22", count: 0 },
  ]);
  assert.throws(() => parseDone("2026-12-23\t14\nsomething new\n"), /not understood/);
  assert.throws(() => parseDone(""), /empty/);
  await assert.rejects(readDone("/bin/false"), /stopped with code 1/);
});
