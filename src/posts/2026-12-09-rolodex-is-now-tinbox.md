---
title: Rolodex is now Tinbox, and tools that said they had worked
date: 2026-12-09
summary: Three releases this week. Rolodex came back as Tinbox 2.3.0, OneUp 2.2.2 checks for updates about twice as fast, and Local Web Server Manager 0.7.0 brought a tray icon and Stop all. Everything else waits for its next release, from Perch's hotkeys, which never reached the desktop, to UT Ants letting you walk its maps. Nineteen projects moved and six were quiet.
projects: rolodex, oneup, local-web-server-manager, games-hub, perch, ut-ants, doom-ants, vestige-engine, retrodb, ants-terminal, mame-curator, lotto-tracker, pressless, fin-break, frameledger, demoreel, retroarch, album-builder, groundwork
---

**Nineteen projects moved this week and six were quiet.** Three
published something: Tinbox, OneUp and Local Web Server Manager.

This week's theme is **tools that said they had worked when they had
not**. Perch saved your hotkeys but never passed them to the desktop.
DOOM Ants had an art tool that could skip every picture and still say it
had worked. And demoreel's own check said sound recording was ready on
a computer with no ffmpeg on it.

## Tinbox 2.3.0: Rolodex has a new name

**Rolodex is now Tinbox.** Version 2.3.0 came out on the 4th, for Linux,
macOS and Windows, and as a Flatpak. If update checks are on, it arrives
like any other update and the app restarts as Tinbox. **Your vault and
settings stay where they are.** The project now lives at
github.com/milnet01/tinbox, and the old address still leads there.

The Flatpak is a different story. It is a new app, so you **install
`tinbox.flatpak` and then move your vault across**: *Backup vault…* in
Rolodex, then *Use an Existing Vault File…* when Tinbox first opens.

Also in 2.3.0: on Wayland, the window used to be filed under "python3".
It is now recognised as Tinbox, so its taskbar icon and remembered size
are its own. Waiting for the next release: the drag handles on fields
and categories used to show as a red "missing icon" sign on KDE. They
now use KDE's own handle.

## OneUp 2.2.2: checks about twice as fast

**OneUp 2.2.2** came out on the 3rd, as an AppImage. **Checking for
updates is about twice as fast**, because Flatpak's sources are now
asked all at once while the system check runs. On a test machine with
ten Flatpak sources, a check went from about 4.4 seconds to about 1.8.

- **The window no longer freezes for up to a second and a half** when a
  large list of updates arrives.
- A big update redraws its package lists about six times less often in
  the Rows layout.
- **Flatpak sizes now read "up to"**, because Flatpak only gives a
  ceiling. One run on the 3rd read "3.1 GiB of up to 3.1 GiB" with six
  apps still to update.
- Names with letters outside plain English no longer come out garbled
  in the change notes, as in "Dirk M�ller", and the percentage no
  longer reads "100…" at 100%.

Last week's two waiting items are in 2.2.2 as well. After a failed
update, the window shows which software source OneUp is testing. And
**Copy diagnostics now hides access tokens, sign-in headers and private
keys**.

Waiting for the next release: **OneUp's Check button missed OneUp's own
new release.** It refreshed only the software sources set to refresh by
themselves, and OneUp's own source is not set up that way. Check now
refreshes those sources too. You can also choose how often the tray
checks, every 1, 2, 3, 6, 12 or 24 hours. It stays at 6 unless you
change it.

## Local Web Server Manager 0.7.0: a tray, and Stop all

**Local Web Server Manager 0.7.0** came out on the 3rd, as an AppImage.
Last week's waiting features are in it, along with a tray icon:

- **A tray icon.** Closing the window tucks the app into the tray, where
  it keeps watching your projects.
- **Stop all** stops every server the app runs after one question.
  When the app opens and finds that servers it left running have
  stopped, it asks whether to start them again.
- **Start when I log in**, waiting in the tray.
- Each running project shows its server's CPU and memory, and the
  output panel has a Find box and a Copy last error button.

Since then, a lot more is built and waiting. **Right-click a project to
add your own menu entries**, such as opening a file or a web page. A
project can **start by itself when you log in**. A starting project says
how long it usually takes, for example "starting (12s of about 40s)".
And a tray notice tells you when a server stops on its own.

Two of the waiting fixes stand out. The update check read GitHub's 30
newest releases, so **a run of long release notes could push the reply
over the app's size limit and hide every update**. It now reads ten.
And an update interrupted while it was being saved could leave **a
hidden file of up to 256 MB** behind. The app now removes it at the next
start.

## Games Hub: a busy week, waiting

Games Hub was quiet last week. This week a review was worked through,
and all of it waits for the next release.

- **Chess on Hard answers in less than half the time.** Over ten
  middlegame positions, a move took 57 ms on average instead of 142.
  In forty games against Medium, it won as often as before.
- **Dragging the volume slider from silent to full wrote the settings
  file 101 times.** Each write waited on the disk, so a drag could
  stutter. The level is now saved once, when you let go.
- At 4K, **a card game's frame takes about half the time it did**,
  because the cloth is painted once and not on every frame.
- **Canasta's Restore Defaults put back the wrong rules.** In the House
  rules, it restored the Classic set, so one click lost the rules you
  started with.
- In the score book, **joining another phone's game used to wipe this
  phone's own book**, past games and all. Your book is now put aside
  first, and you can get it back.

## Perch: hotkeys that never reached the desktop

Perch published nothing, so all of this waits for the next release.

**A hotkey you set on the Hotkeys page was never passed to the desktop**,
so it could never work. On KDE, Perch was also using the wrong message
format, so no hotkey could be registered there at all. On GNOME, Perch
was calling its Shell extension by the wrong names, so **the extension
never connected**. All three are fixed. And moving a window to another
desktop and position at once **reported success even when one step
failed**. That failure is now reported.

New: **save your window arrangement as a layout** from the tray, and
**Revert layout** puts the moved windows back. Hyprland and Sway work
much better, and a damaged memory file now falls back to its backup.
Before, some kinds of damage made Perch forget every window and then
write over the good backup.

## UT Ants: you can walk the maps now

UT Ants still has nothing to download. In the map viewer, **G switches
from flying to walking**, and walking, jumping and dodging follow UT99's
rules, checked against recordings of the original game. **Teleporters
and jump pads work**, so a map whose first room can only be left by
teleporter can now be explored.

There is **a weapon wheel**: hold R1 or Q, point at a gun, and let go.
While the wheel is open, the game slows to a fifth of its speed, but
only when you are the only player. In the air, **a ring shows where you
will land**. Water at Ultra is see-through, and baking a map is quicker:
DM-FoT-SimpleX takes about 3 minutes, down from over 4. All maps have
to be baked again.

## DOOM Ants: an art tool that said it had worked

DOOM Ants published nothing, so last week's fixes are still waiting
along with these.

The tool that builds Ultra's material maps **could skip every one of
them, when given the wrong game file, and still say it had worked**. It
now reports how many it made, and fails if it skipped any. Another find:
**typing a save name or a chat message switched debug features on and
off.** Keys like F and / toggled ray tracing, fog and the flashlight
while you typed.

The Classic view draws about 10 to 14% faster: E1M1 went from 741 to
665 ms over a 2,100-frame demo. A lift stopped part-way by a switch was
left out of saved games, and it is now saved. Note that **saves made by
earlier DOOM Ants builds no longer load**. They show "load failed"
instead.

## Vestige: Play no longer changes your level

Vestige published nothing, so this waits for the next release. **Nothing
falls or rolls while you edit any more.** Physics runs only in Play, and
leaving Play puts the scene back as it was. **The editor is also silent
in Edit mode**: sounds and music wait for Play.

Frames in the meadow test take **about 15% less graphics time** on an
RX 6600, from 8.86 to about 7.56 ms, with no visible change. Shadow
maps use about 220 MB less video memory. Fences and leaf cards no longer
cast solid rectangles as shadows. And the Inspector has an **Add
Component** list, so rigid bodies, joints and animation state machines
can now be added to a scene.

## RetroDB: more museum models, and a review

RetroDB published nothing; 4.0.0 is still being built. **Four more
museum models were built for RetroDB from photographs**: the Famicom,
an MSX (Sony's HitBit HB-75P), the PlayStation Move and a silver 1982
Sharp X1. Another 52 downloaded models were corrected against photos,
with their print redrawn so it can be read. RetroDB now also **invites
others to send detailed 3D models** for the museum.

A bug with a memorable shape: **the PS2's Altered Beast got the 1988
arcade game's play times** from HowLongToBeat, which lists the PS2 game
as "Project Altered Beast". You can now pick the right game from a list.
A code review on the 7th led to batches of fixes. In one, **50 of 51
security findings were fixed**. Another found that **some tests had been
touching the real emulator files and logs**, which they no longer do.

## Ants Terminal: pictures in Claude Code answers

Ants Terminal published nothing after 0.7.116, so all of this waits for
the next release, with last week's faster start.

**Ants now shows pictures in Claude Code's answers.** Programs can also
change the mouse pointer, to a hand over a button for example, and
Claude Code now updates itself before each session started in an Ants
tab. Hiding private keys in a very long log line got much faster: **a
line of a million characters now takes 22 ms, down from 16 seconds**.
And one of the code-health checks **was removed because it could never
report anything**.

## MAME Curator: more review fixes, waiting

MAME Curator published nothing, so last week's waiting list still
waits, and more of the review's fixes have joined it. **Five security
holes are closed**, among them one that let **another website make the
app fetch pictures or check for updates**. On Windows, **copies and downloads
failed when a virus scanner looked at a new file** at the wrong moment.
They now wait briefly and try again. Cancelling a copy no longer removes
a game whose older version the copy had already replaced. And a new
listxml or INI file chosen in Settings now works right away, with no
restart.

## LottoTracker: a computer that can sleep

LottoTracker published nothing. **The tray woke about four times a
second** to listen for a shutdown request. It now wakes 0.23 times a
second when idle. A refresh makes 27 requests to the results website
instead of 37. **A win whose claim date had passed was still offered**
on a page left open for days, and Accept took it. It now refuses. In
seven colour themes, some text fell below the 4.5:1 contrast readable
text needs; those colours are now stronger. And **a fault planted on purpose
to prove one of the app's safety checks no longer made any check
fail**, so it proved nothing. It is fixed.

## Short notes

**Pressless** published nothing, so its twelve new languages still wait
for a release. The second readings are now done for all of them. Each
one turned up a few real fixes among many rejected suggestions: in
Polish, **14 fixes and about 480 rejected**.

**finbreak** published nothing. **A 1 KB PDF could make it use 130 to
290 MB** just setting up its fonts, and a font asking for billions of
characters could freeze it. Such a PDF is now refused. Two copies of
finbreak saving the key file at the same moment can no longer damage it.

**frameledger** published nothing. Its warning about a busy graphics
card at the start of a run now triggers at 10%, down from 20%. **Runs
that failed had started with the card 12% busy** and gave no warning.
It now also says plainly when a file is gzip-compressed. Before, it
reported lines that were not text and a run that never finished.

**demoreel** published nothing. **ffmpeg 9.1 broke every sound
recording** before it started, and that is fixed. Its own check said
**sound recording was ready when ffmpeg was missing**. A full review's
fixes are in, among them: a recorded app now has its own private
connection to the desktop, so a file dialog in the recording cannot show
your drives.

**RetroArch** (my fork): three more pull requests were merged into
official RetroArch, #20228, #20234 and #20237, and two more, #20229 and
#20232, were applied by hand upstream. #20231, #20251, #20265 and
#20266 were opened.

**Album Builder** published nothing. **Smart playlists** are built and
waiting: they fill themselves from rules such as "Genre is Jazz" or
"Date added is in the last 30 days".

**Groundwork** published nothing. While it runs, **a progress bar and a
large, bold line show what it is doing now**. A shortcut that an
interrupted restore left as an empty file is now put back on the next
run.

**Quiet this week:** Hell's Gate, Snatch, Slipcase, Contact List, Rusty
PSN and DeFragR.

## What changed on the site

New downloads picked up this week: **Tinbox 2.3.0**, **OneUp 2.2.2** and
**Local Web Server Manager 0.7.0**.

Last week's post went up on the 2nd. Rolodex's page is now Tinbox's,
with the new logo and retaken screenshots. Local Web Server Manager's
page covers 0.7.0. RetroDB's page carries the call for museum models,
and RetroArch's lists the newly merged upstream fixes. DeFragR's and
Groundwork's openSUSE install commands now add their repository with
`-f`, so new versions are found by themselves, and the site now
uses marked 18.4.0, the tool that turns its text into web pages. The script that
publishes these posts now waits up to ten minutes for GitHub before it
starts.
