---
title: A week of reviews, and a check that matched a 3
date: 2026-12-02
summary: OneUp 2.2.0 and 2.2.1 were the week's only releases, with last week's waiting fixes and an update that no longer fails when the desktop's own updater wakes up. Everything else was review work waiting for its next release, from Pressless in twelve more languages to DOOM Ants closing fifteen holes a crafted map could use. Fifteen projects moved and ten were quiet.
projects: oneup, pressless, doom-ants, ants-terminal, retrodb, mame-curator, frameledger, ut-ants, lotto-tracker, fin-break, local-web-server-manager, vestige-engine, perch, retroarch, demoreel
---

**Fifteen projects moved this week and ten were quiet.** Only one
published anything: OneUp, with two releases on the 30th.

This week's thread is review. DOOM Ants, finbreak, LottoTracker, MAME
Curator and Perch each went through a full code review, and the fixes
are now in, waiting for their next releases. The oddest find of the
week: **a DOOM Ants test that was meant to check a fog limit was
satisfied by the digit 3** in an unrelated word.

## OneUp 2.2.0 and 2.2.1: no more clash with the desktop's updater

**OneUp 2.2.0** and **2.2.1** were both released on the 30th, as
AppImages. 2.2.0 holds last week's waiting items: **"Open log file"
opens the log again in the AppImage**, and "What's new" shows the
newest notes from the top.

The biggest fix: **a system update could fail because the desktop's
own updater woke up during the run** and took the package lock. In one
run on the 26th, the system step failed in 3 seconds. OneUp now waits
for the other program to finish, up to three and a half minutes, and
then tries again. Stop still ends the wait at once.

Also in 2.2.0:

- **During the Flatpak step, OneUp shows roughly how much has
  downloaded**, out of the most Flatpak says it might need.
- **"Skip this source" silently did nothing** on a software source set
  to `enabled=always`. It now works.
- The download figure no longer reads more than its total, as in
  **609.1 MiB of 609.0 MiB**.

2.2.1 means **Restart services no longer asks for a password** on a
packaged install, where the update itself did not need one.

Waiting: after a failed update, the window shows which software source
OneUp is testing, instead of looking frozen. And **Copy diagnostics
hides more**: access tokens in web addresses, sign-in headers and
private keys, so a bug report you paste in public cannot carry them.

## Pressless: twelve more languages, and Netlify

Pressless published nothing this week, so all of this waits for the
next release.

- **Pressless in twelve more languages**: Arabic and Hebrew, laid out
  right to left; Simplified and Traditional Chinese, Japanese and
  Korean; Russian, Polish and Ukrainian; and Brazilian Portuguese,
  Italian and Dutch. Each covers the screens, the manual and its video
  captions, and counts and dates follow each language's own rules.
- **Publish your site to Netlify**, a second free host beside GitHub.
  Netlify's free plan allows about 20 publishes a month, so Pressless
  says how many you have made in the last 30 days. One check by hand is
  still owed.
- **Web addresses in your own alphabet.** A new entry titled "Привет
  мир" gets the address `привет-мир`, where it used to get "untitled".
- **Entries can link a file Pressless keeps**, such as a song or a
  PDF, and the editor warns you about a linked file it does not have.

For the Arabic, a second AI model read the translation and the manual.
**Of about 260 suggestions, 13 held up.**

## DOOM Ants: a full review, and a test that matched a 3

DOOM Ants published nothing, so last week's waiting fixes still wait.
This week a full code review was worked through, batch by batch.

**A specially made map, demo, save or netgame packet can no longer
crash the game** or make it read memory it should not. Fifteen holes
found by the review are closed. One part of the review was about
**tests that passed without checking what they claim**. The test meant
to check the fog-strength limit **matched the "3" in the word
`uint32_t`**, so it passed whatever the limit was. It now checks both
ends of the limit.

**Mistakes in id Software's original 1997 code are fixed.** A pain
elemental stops at 20 lost souls, not 21. A light switch that brightens
several areas gives each its own level, where the first area's level
used to spread to all of them. These change how the game plays where
the original went wrong, so **old demo recordings may stop playing
back correctly**.

Also waiting: **bloom had done nothing in the ray-traced view** since
light panels were changed to show their own texture. Light panels glow
again. And in a very crowded room, the gun no longer vanishes.

## Ants Terminal: a faster start, waiting

Ants Terminal published nothing after last week's 0.7.116, so all of
this waits for the next release, along with last week's Report an
Issue.

**A restarted window opens without loading every saved tab's history
first.** Each tab shows its name at once and loads its history when you
first open it. A tab with 50,000 lines of history now costs startup
**35 ms, against 403 ms**.

The Roadmap window shows how many items are done, in progress,
planned, considered and dropped, beside its title. And the code-check
tools got more honest. **One real cppcheck error was counted as two**,
because cppcheck's closing summary line read as a finding. Three of
the checks no longer report a match sitting only in a comment or a
string, which drops 18 findings and adds none.

## RetroDB: the museum, in 3D

RetroDB published nothing; 4.0.0 is being built. **The museum now
ships with the app**: history, top games and facts for 191 consoles.
Each console page can be shown three ways, as a hall, a gallery or an
encyclopedia, and each person picks their own.

**52 more turnable 3D models** joined: 34 consoles and computers and 18
controllers and peripherals. The **Wii, Wii U and Xbox One** were
built for RetroDB from photographs, which brings the museum to 48
consoles. **643 more controllers and peripherals** were added, with 135
free photos.

Also waiting: a **BIOS folder setting** for the built-in RetroArch, and
**screen lines each person can turn off**, which follows them to every
device.

## MAME Curator: a copy that could break other games

MAME Curator published nothing, so last week's waiting list still
waits. A code review on the 30th returned 72 findings, and the serious
ones are fixed.

The worst shape: **clearing a drive removed a BIOS whose new copy had
failed**, which left every game that needs it unplayable. The old file
is now kept. A cancelled copy no longer leaves the playlist naming
games already in the recycle bin.

Another: picture downloads refused `127.0.0.1`, your own computer, but
**let through the short form `127.1`**. Those are refused now.

And two features that were **built but never shown** now are: a notes
box for each game, and "Why was this picked?", which explains the
version in use. The cart bar shows its size, such as "12 games ·
1.4 GB".

## frameledger: 40,001 warnings

frameledger published nothing, so last week's waiting fixes still wait.

The week's measured surprise: **a run of 20,000 frames with one bad
value and one unknown name gave 40,001 warnings**, 8 MB of JSON, which
buried any rarer warning. A warning repeated on many rows is now listed
once, with a count.

Comparing runs scene by scene now reads each file once, not twice: on
a large test, **from 14.2 to 6.5 seconds**, and a comparison's memory
fell from 305 to 201 MB. And **`--help` into a closed pipe ended with a
code that `git bisect` reads as a bad commit**. It now ends with
frameledger's own error code.

## UT Ants: your own textures, and a console

UT Ants still has nothing to download. New: **your own pictures can
replace the game's textures**, by dropping a PNG named after the
texture into a folder. **Lamps glow**, slanted edges are smoothed, and
**big brick and tile floors no longer look like wallpaper**. A console
opens on the key left of 1.

UT Ants can now **walk a player through a map with nobody watching**,
and report what happened. Its first tour of DM-Deck16][ walked 15 of 15
starts and found two deaths walking forward. One was a bug: the body
was left falling. The other was the map's own slime, as in the
original game.

## Short notes

**LottoTracker** published nothing; the Android app still waits. A
review's fixes are in. **A results source that answered blank could
mark every ticket in that game as a loser.** The draw before it is now
used. On a first run, the app asked the phone for every old
conversation at once, and **KDE Connect crashed once doing it**. It now
asks for three at a time: about six minutes on a phone with 543
lottery conversations.

**finbreak** published nothing, so last week's waiting currency work
still waits. Its review's security fixes are in. **An image link in an
update's notes made finbreak read that file**, which on Windows could
be a network share. A folder with a curly quote in its name, such as
`Bob’s files`, broke the Windows updater, so **finbreak closed and did
not come back**. And a CSV of more than 100,000 rows is now refused,
as its security model already promised.

**Local Web Server Manager** published nothing. Last week's waiting
**Stop all** and the offer to restart servers are built, with **Start
when I log in**, which waits in the tray. Each running project shows
its server's CPU and memory, such as "CPU 3% · 142 MB". **A settings
file near its size limit grew about threefold when saved**, so every
later save was refused. Such a file now saves.

**Vestige** published nothing, and last week's waiting fixes still
wait. **Far meadow ground glinted like wet stone.** Summed over 27 test
views, the glint measured 41 with the old hand-set fix and 10 now. A formula named
`inverse_square_falloff` was not inverse-square, and is renamed.

**Perch** published nothing. Its config file is safer: **after a
hand-edit mistake, saving used to move the broken file over the good
backup**. Now the backup is kept, and a nearly full disk can no longer
save a cut-off config.

**RetroArch** (my fork): last week's pull request #20166 was merged
into official RetroArch. Game lists can **mark games that have
achievements with a trophy**. A test broken by FFmpeg 9.1 was reported
to official RetroArch as #20208.

**demoreel** published nothing; only its notes for future work moved.

**Quiet this week:** Hell's Gate, Album Builder, Snatch, Games Hub,
Slipcase, Contact List, Rolodex, Rusty PSN, Groundwork and DeFragR.

## What changed on the site

New downloads picked up this week: **OneUp 2.2.0 and 2.2.1**. OneUp's
page covers 2.2.0.

Last week's post went up on the 25th. The site's working notes were
trimmed, and its rules now say an About
page may name versions, which nothing checks.
