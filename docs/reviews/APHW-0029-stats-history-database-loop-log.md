# APHW-0029 — stats history database: review loop log

Record for [`../specs/APHW-0029-stats-history-database.md`](../specs/APHW-0029-stats-history-database.md).

## Cold-eyes loop log

| Loop | Date | Lanes | Q1 | Q2 | Q3 | Q4 | Outcome |
|------|------|-------|----|----|----|----|---------|
| 1 | 2026-10-21 | 2 | 1 | 0 | 4 | 3 | 8 findings (6 lane findings, 1 settled from a lane's open question, 1 found while building the packet; every lane held every question), 8 verified / 0 dismissed, 8 fixed. Q1: §11 missed the `npm test` scope lines. Q3: GA zero days vs gaps (`ga_read` added); `shared` openSUSE results; downloads chart dropping failed fetches; Node floor 22.13.0. Q4: INV-7 baseline test; INV-5 missed `updateHistory()`'s cap; INV-9 grep missed `.stats`. Two open questions resolved clean. Stopped at user round budget 1 (2026-10-21); implementation is the next reviewer. These 8 fixes were read by no lane. Calm-or-violent share unreadable (the armed change is the whole document); no second share for the same reason. Status set to accepted (2026-10-21). |
| impl | 2026-10-21 | none — implementation, no reviewer dispatched | — | — | — | — | Implementation fold-back (write-spec Step 8), recording what was built and verified: `updateHistory()` removed rather than uncapped (the run saves, then reads back); GA rows inside a re-read window are replaced, not upserted, so a page GA stops reporting for a day is dropped; GA results carry `from`/`to` as local dates (property zone is Africa/Johannesburg, same as the machine); a GA chart starts at its first non-zero day, since GA answers zero for days before tracking began; the y-axis top is even so the middle label is exact; a failed backup warns and the saved run carries on. No invariant changed. Rule 14: records built and tested code, no gate. |
| amend | 2026-12-23 | none — amendment, no reviewer dispatched | — | — | — | — | From the code review of 2026-12-23, fixed in the same commit: §4.4, INV-6 and §6 now stop the run for an absent or empty `stats.db` beside a backup; §4.4 and INV-10 now write the backup under another name and rename it. Each new clause's test was seen red, then green. |
