Buy a lottery ticket and your bank sends you a confirmation SMS. The ticket
covers a set number of draws, and when it runs out nothing tells you — you are
simply no longer in the draw. Checking results by hand means finding the SMS,
finding the draw, and comparing six numbers by eye.

LottoTracker keeps one ledger of every South African lottery ticket you buy, built
from your bank's SMS confirmations. It shows your numbers beside the draw and what
each ticket won and cost, and warns you before a ticket runs out. It runs on your
own machine, with no account and nothing to pay.

## First, whether it is for you

**It is specific to South Africa, and currently to Standard Bank.** Two separate
assumptions are built in.

The lottery is the South African National Lottery — Lotto, Lotto Plus 1, Lotto 5
Max, PowerBall, PowerBall XTRA and Daily Lotto — with results from the operator's
own public feed. And the SMS wording is Standard Bank's, in both the version used
before the June 2026 operator handover and the version used after it.

If you bank elsewhere, everything except the message parser works unchanged, and
teaching it your bank's wording is the only work. You can send in sample messages
through the "Add my bank" form on the project's
[issue tracker](https://github.com/milnet01/LottoTracker/issues/new/choose).

**It needs an Android phone.** iPhones are not supported: the app collects the
messages by USB or KDE Connect, and iOS lets no other app read messages.

## What it does

- **Warns you before a ticket runs out.** The tray icon warns once, two draws
  before the end, naming the game and the last draw date.
- Pulls the lottery messages off an Android phone, by USB cable or over Wi-Fi, and
  reads out the ticket reference, the numbers, the game, the start date, how many
  draws you bought and what you paid.
- Fetches the draw results, including for draws from before the 2026 handover.
- Works out every draw you actually paid to enter, scores each line, expands
  Multiplay entries properly, and prices each win.
- **A page on your own computer**, opened from the tray icon, showing what you
  spent against what you won for a year, the year so far, a month or the month so
  far.
- **Checks the bank's own payout messages** against its own figures, and shows the
  two side by side.
- **Lists the wins the bank has not yet paid**: unpaid, partly paid or payment
  unknown, soonest deadline first, with the date each prize expires.
- A lottery text from a sender the bank doesn't use is flagged on the page, never
  trusted silently.

**One ticket is usually several entries.** A "plus" game cannot be bought on its
own — the lottery requires the base game, and runs a separate draw with its own
prizes for each level. So a Lotto Plus 2 ticket (Lotto 5 Max since June 2026) is three entries with three
chances, not one, and all three get checked. Which levels you paid for is worked
out from the price, because the game name in the SMS only ever names the highest
one — and since June 2026 it does not name it at all.

**A ticket nobody can check is not a ticket that lost.** Entries that predate the
available results data, or that sit in a pool no source publishes, are reported as
uncheckable and kept out of the totals rather than counted as losses. That works
per entry, so a ticket checkable in one draw and not another is still scored on
the one that can be.

## Your messages stay yours

Worth being explicit about, because the code is public.

The USB route filters **on the phone**: only messages matching a short lottery
keyword filter ever cross to the computer, and nothing else is read. That is a
keyword filter rather than a sender filter, so a personal message mentioning the
lottery could come across too — glance at the dump before sharing it anywhere.

The message dump and the results cache are excluded from version control, and
there is a checker that verifies this by comparing every tracked file against the
dump itself, rather than against a guessed pattern — so it catches a real message
pasted into a document as an "example", not just a stray file.

Nothing is uploaded anywhere. The only outbound requests are to public lottery
results pages.

## Where it stands

Finished and stable, with no account, no API key and nothing paid. It comes as
one Linux file you download and run, an AppImage.

That file runs on Ubuntu 22.04, Linux Mint 21, Debian 12 or anything newer:
it needs version 2.35 or newer of the GNU C library, which `ldd --version`
shows. It is Linux only for now. A Windows version is
planned, not started.

The newest version, 1.2.0, corrects some prize amounts. For Lotto and PowerBall
draws since June 2026, a prize that varies from draw to draw could show the newest
draw's amount; it now shows what your own draw paid. Which tickets won was always
right. A win whose claim date has passed is no longer offered.

Your last results now stay on the page after a restart, with the date they were
checked. A check finishes much sooner, and if it fails the page says why in plain
words. Faint and highlighted text is easier to read in the colour themes where it
was too weak.

The page has a finished look. Every win and entry is a small
lottery slip in its game's colour, with a win's amount printed on the slip.
Payment shows as a rubber stamp: Paid, Unpaid or Accepted. "Not checkable" has a
dashed outline, so it can never pass for R0.00. Every section on every tab folds
away from the ball beside its title, and stays folded next time. The warnings at
the top and the Overview's buy reminder never fold.

You can accept a win the bank has not fully paid. Press Accept and it moves
to "Accepted by you" and stops counting as waiting; Undo moves it back. The
bank's record and every total stay as they were. And if the lottery stops
listing a prize, the page warns you, names the game and the prize, and says
those wins are not losses.

The page opens on when to buy next, with every running ticket drawn as a
lottery slip. The tray checks for new results by
itself at 22:00 each evening and tells you only when you have won. A Bank's record
tab shows where the bank's payments differ from what the app worked out, and why.
The Every entry table can be filtered by year and by whether an entry was checked.
Daily Lotto Plus tickets are checked too. And the app tells you when no lottery SMS
has arrived for 14 days, in case your phone has stopped reaching the computer.

LottoTracker is an independent app. It is not affiliated with or endorsed by the
South African National Lottery, its operator, or Standard Bank. Always check results
and claim prizes through the official lottery before relying on what the app shows.
