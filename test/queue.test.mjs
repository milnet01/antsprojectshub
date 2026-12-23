// The Queue tab's reading of `quiet-machine queue`: every job kept, in order, and text it does
// not understand handed over whole rather than shown as a shorter queue.

import { test } from "node:test";
import assert from "node:assert/strict";

import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { join } from "node:path";

import { parseQueue, readQueue } from "../lib/queue.mjs";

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
    { time: "1 h 14 min", project: "BoneDry", reason: "bonedry-gate" },
    { time: "45 min", project: "DOOM_Ants", reason: "doom batches 32-34 gate" },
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
  assert.deepEqual(q.running[0], { time: "1 h 14 min", project: "Café", reason: "gate about 10 min" });
});

test("a stuck run is stopped with everything it started", async () => {
  const dir = await mkdtemp(join(import.meta.dirname, "../.stats-queue-test-"));
  const script = join(dir, "stuck");
  await writeFile(script, "#!/bin/bash\nsleep 98765\necho late\n", { mode: 0o755 });
  try {
    await assert.rejects(readQueue(script, 1), /no answer within 1 second/);
    assert.throws(() => execFileSync("pgrep", ["-f", "^sleep 98765"]), "the sleep it started still runs");
  } finally {
    await rm(dir, { recursive: true });
  }
});

test("a command that is missing or fails is an error, not an empty queue", async () => {
  await assert.rejects(readQueue("/nonexistent/quiet-machine"), /is not there/);
  await assert.rejects(readQueue("/bin/false"), /stopped with code 1/);
});
