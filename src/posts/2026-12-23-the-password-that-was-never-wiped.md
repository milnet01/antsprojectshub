---
title: The password that was never wiped
date: 2026-12-23
summary: Eight projects published ten releases this week. Tinbox now really wipes a copied password, Perch's hotkeys work, MAME Curator sets itself up in your browser, and Album Builder has a mini player. Waiting for their next release are a new game in Games Hub, swimming in UT Ants, and a Contact List fix for edits that never reached Google. Twenty projects moved and five were quiet.
projects: rolodex, perch, mame-curator, local-web-server-manager, album-builder, lotto-tracker, snatch, ants-terminal, games-hub, contact-list, ut-ants, retrodb, fin-break, oneup, doom-ants, groundwork, demoreel, vestige-engine, frameledger, retroarch
---

**Twenty projects moved this week and five were quiet.** Eight published
something: Tinbox, Perch, MAME Curator, Local Web Server Manager, Album
Builder, LottoTracker, Snatch and Ants Terminal.

This week's theme is **things that quietly never happened**. Tinbox
promised to wipe a copied password and, on Windows, never did. Contact
List held back your edits instead of sending them to Google. And OneUp
had a safety check that could never find what it was looking for.

## Tinbox 2.4: copied passwords are really wiped

**Tinbox 2.4.0 and 2.4.1** both came out on the 23rd, for Linux, macOS
and Windows, and as a Flatpak. If you copy passwords from Tinbox, update.

- **On Windows, a copied password was never wiped from the clipboard.**
  Tinbox first checks that the clipboard still holds your password, and
  on Windows that check always failed. 2.4.1 fixes it.
- **On Linux, the same thing happened for another reason.** With the
  usual clipboard tools, the copy worked but Tinbox took it for a
  failure, said *Clipboard not available*, and never wiped it.
- **Copied passwords now stay out of clipboard history** on Windows, on
  KDE with Wayland, and in Mac clipboard managers that follow the usual
  convention. On older Linux desktops (X11) there is still no way to do
  this.

Last week's waiting list is in 2.4.0: the recycle bin, Undo, passwords
made from words, the strength meter, automatic backups and the wider
Password Health. New since then, **Tinbox keeps up to ten earlier
versions of an entry**, so you can get an old password back after a bad
edit. It also has a new icon, a gold tin with a keyhole.

As I said last week, the first save after updating converts your vault
to a layout older versions cannot open. Tinbox keeps a permanent copy of
the old file.

## Perch 2.1 and 2.2: the hotkeys work

**Perch 2.1.0 and 2.2.0** came out on the 22nd and 23rd, as an AppImage.
2.1.0 also has a Flatpak.

**A hotkey you set now snaps the window**, on KDE and on X11 desktops.
Two weeks ago I wrote that saved hotkeys never reached the desktop; that
fix is now released, with a suggested set of keys. So are saving your
window arrangement as a layout, and the repairs for GNOME, Hyprland and
Sway.

- **Turning your screen off no longer moves your windows.** While the
  monitor was off, KDE parked windows on a smaller stand-in screen.
  Perch remembered those squeezed positions and put every window there
  when the screen came back.
- **Apps written in Python shared one remembered position on KDE**,
  because Perch named each app after its program file. It now uses the
  app's own name.
- **On KDE, moving a window to another virtual desktop is now
  remembered.**
- **The AppImage could not start on some systems**, because two library
  files were missing from it. Most desktops already have them.

## MAME Curator 1.5.1: guided from start to finish

**MAME Curator 1.5.1** came out on the 23rd, for Linux, macOS and
Windows. There is no 1.5.0 to download: its Linux build stopped when a
packaging tool changed, so everything in it reaches you as 1.5.1.

**First-time setup now happens in your browser**, one question per
screen, with no terminal and no restart. A guide then takes you from
choosing games to a finished copy, in large text. Text starts larger
everywhere, and the Library starts simple, with the full page one click
away. You can also pick a different picture or version for a game step
by step, and keep only games in languages you can read.

The review fixes I listed as waiting on the 9th are in it too, including
the five security holes and the Windows copies that failed when a virus
scanner looked at a new file. One more: **a full disk could make a
finished copy look failed**, because the app could not write its log.

## Local Web Server Manager 0.8.0: Docker, and many more projects

**Local Web Server Manager 0.8.0** came out on the 22nd, as an AppImage.

- **It finds, starts and stops Docker Compose projects.** Stop deletes
  nothing, so a database keeps its data.
- **It recognises many more kinds of web project**, including Laravel,
  Rails, Django, Hugo, Jekyll and Go.
- **You can make your own colour theme**, import one and share it.
  Ctrl+Shift+T always brings the Midnight theme back.

The features that were waiting two weeks ago are in as well: your own
menu entries, starting a project when you log in, how long a start
usually takes, and a notice when a server stops on its own. I have not
yet tried the log-in start through a real log-out and log-in.

Waiting for the next release: the app can now be translated, and its
window reads correctly from right to left. Only English exists so far.
And **the app asks again when a file named in your start command
changes**. Until now, your yes covered only the program, so the file it
ran could change unnoticed.

## Album Builder 1.3.0: a mini player

**Album Builder 1.3.0** came out on the 23rd, for Linux and Windows. **A
mini player** shrinks the app to a small window that stays above the
others. **Smart playlists** fill themselves from your rules, and you can
browse by artist or album, mark favourites and see play counts. Windows
gets a proper installer that also keeps the app up to date.

One fault to know about: **in the Linux download, buttons such as Back,
Next and Shuffle show an empty box** instead of their picture. They
still work. The download lacked a font with those pictures. The fix is
ready as 1.3.1, which was not out when I gathered this week's facts.

## LottoTracker 1.2.0: the prize from the right draw

**LottoTracker 1.2.0** came out on the 23rd, as an AppImage. **Since June
2026, Lotto and PowerBall prizes that vary were shown at the newest
draw's amount**, not your own draw's. LottoTracker asked for your draw
under a name the website does not know, and the website answered with its
newest draw instead of an error. Which tickets won was always right.

**Your last results now stay on the page after a restart**, with the
date they were checked. A check also asks the website far less: 9
requests instead of 30, and 19 seconds instead of 56. The tray that lets
your computer sleep is released too.

## Snatch 1.5.1, and a new window on the way

**Snatch 1.5.1** came out on the 22nd, for Linux, macOS and Windows, with
the fixes from a full review. **A subtitle that failed to download used
to lose the whole video**; now the video is kept. Open File and Open
Folder did nothing on Ubuntu 22.04, 24.04 and Debian 12, and now work. A
video link that also names a playlist fetches just that video.

Waiting in 1.6.0 is a simpler window that takes one step at a time, with
two other layouts and the old one still there. It also fixes a real
surprise: **"Best" was not the best**. On one YouTube test video it
fetched a 640x360 copy when 3840x2160 was there. Until 1.6.0 is out,
pick the format from the list yourself.

## Ants Terminal 0.7.117: the speed is released

**Ants Terminal 0.7.117** came out on the 17th, as an AppImage. It
carries last week's faster tabs and typing, the answers drawn as pages,
pictures in Claude Code's answers, and the fix for pictures that lost
columns.

Waiting for the next release:

- **A tab brought back from last time no longer freezes the window**
  while its history loads. At 50,000 lines, the pause fell from about
  156 ms to 3. The tab also shows the text that was on its screen when
  you quit.
- **Buttons, menus, tabs and the status bar stay readable in every
  built-in theme**, at 4.5:1 contrast or better.
- **A check of the project's tests now fails when no tests ran.**

## Games Hub: Sea Battle, and hints that say why

Games Hub published nothing, so all of this waits for the next release,
and it is a lot.

- **Sea Battle is a new game**: hide your fleet and hunt the computer's.
  The computer never looks at your hidden ships.
- **Hints now explain themselves** in the solitaires, Chess, Draughts,
  Reversi, Sudoku and Minesweeper. One reads "Move the 9 of hearts onto
  the 10 of spades: it frees the buried ace of spades."
- **Solitaire and FreeCell can deal only winnable games**, and
  Minesweeper can lay fields that never need a guess.
- **Pinball has missions, multiball, a ball saver and a nudge**, and
  tilts if you shove too often.
- Snake and 2048 now move smoothly, Hearts has three computer levels and
  Undo, and Twisty Cube has a guide that shows how to solve the 3x3.

A measured surprise: **some Twisty Cube scrambles solved the cube on the
way.** Of 1,000 scrambles of the 2x2, 116 passed back through solved.
None do now.

## Contact List: edits that never reached Google

Contact List published nothing after 1.3.0, so this waits for the next
release, with last week's security fixes.

**If you edited a contact that was already on Google, the edit was never
sent.** The app holds an edit back when it cannot tell which side changed
last, and it never asked Google for that date, so it held back every
one. A real sync has now sent them, and edits still waiting go out on
the next sync after you update.

- **Importing no longer merges two people who share a name.**
- **Importing is much faster**: 2,000 rows took about 6 seconds and now
  take about half a second.
- **Searching for a phone number finds the person**, with or without
  spaces.
- **Editing a contact no longer squashes a multi-line address.**

And one for the calendar: **a birthday test failed every May**.

## UT Ants: water you can swim in

UT Ants still has nothing to download, but the way to make ready-made
Linux and Windows downloads is now built. The first will be 0.2.0.

**You can swim.** It follows the original game's swimming, checked
against recordings of it. Water is clear, with ripples and reflections,
while acid and lava bubble and steam, so you can tell them from water
that is safe. **Conveyor belts, wind and currents push you**, mirror
floors show the room, skies have detailed clouds, explosions are
fireballs with smoke, and your eyes take a moment to adjust when you
step out of the dark. All maps have to be baked again.

## RetroDB: a check that passed damaged discs

RetroDB published nothing; 4.0.0 is still being built.

**The disc check could call a damaged file valid.** The tool it relies on
reports success even when the checksum is wrong, and converting a disc
could then delete the original. RetroDB now reads what the tool actually
says. Clean-up tools are more careful too: **the last copy of a file is
never deleted as a duplicate**.

**Play times now come from IGDB and then RAWG**, because HowLongToBeat
blocks programs, and you can type in your own. And a bug with a
memorable shape: on a phone held sideways, **a confirmation window could
be squeezed to 2 pixels tall** when job notices were showing.

## finbreak: "Backup restored", when it was not

finbreak published nothing, so this waits for the next release.

**A damaged backup could replace your vault.** finbreak said "Backup
restored", but the vault it had put in place would not open. Your older
vault was kept beside it, so it was not lost. finbreak now checks the
backup first and changes nothing if it is damaged. It also asks before a
restore deletes an older safety copy, and puts your old vault straight
back if a restore breaks off part-way. A full disk or too little memory
is now called that, not a wrong password.

## OneUp: a search that could never find anything

OneUp published nothing, so this waits for the next release.

**A check that no private key had been published could never fail**,
because the search tool read the thing to look for as an option. It now
searches properly.

For you: **a big package's download no longer looks stuck**, a stalled
download of OneUp itself gives up after 30 seconds of silence, and Copy
diagnostics takes 0.07 seconds on a 10 MB log instead of 1.6. You can
also **make your own colour theme**, and OneUp warns you about colours
that are hard to read.

## DOOM Ants: Demons that sped up with every load

DOOM Ants published nothing, so this waits for the next release.

**Loading a saved game with fast monsters switched on could freeze the
game.** Every load sped the Demons up again, until a step took them no
time at all. Another fault dates from 1997: **very fast things moving
west or south could slip through thin walls**, because only east and
north were checked. Network games now run on Windows, where they used to
quit with an error.

In the ray-traced view, **dark corners are much less grainy**, there is a
Sharpness slider, and the ray-tracing step on E1M1 was measured nearly
twice as fast.

## Short notes

**Groundwork** published nothing. A review filed 107 items, and the
first five batches of fixes are in. **A shared folder that others could
only look at could come back as one anyone may change**, and one limited
to certain people could come back open to everyone. The question about
deleting a saved file could name one file and delete another.

**demoreel** published nothing. **You can now record an app from a
window**, without typing a command, and a whole recording was made by
ear with a screen reader. In a recording with sound, the picture ran
about 45 thousandths of a second late; it is now within one frame.

**Vestige** published nothing. In Play, **you can pick up, carry, throw
and freeze objects**, some objects shatter when hit hard, and faces
blink and move their mouths to speech. Breaking an object into 8 pieces
used to run for ten minutes without finishing in the test; it now takes
89 ms.

**frameledger** published nothing. It can now **say what made a slow
frame slow**, and tell you whether the graphics card is idle enough to
start a timed run. Big files are read with about half the work.

**RetroArch** (my fork): #20265, #20266 and #19993 are now part of
official RetroArch, and so is #20337, merged on the 18th. It stops one of
RetroArch's own tests from failing on a busy computer.

**Quiet this week:** Hell's Gate, Slipcase, Rusty PSN, DeFragR and
Pressless.

## What changed on the site

New downloads picked up this week: **Tinbox 2.4.0 and 2.4.1**, **Perch
2.1.0 and 2.2.0**, **MAME Curator 1.5.1**, **Local Web Server Manager
0.8.0**, **Album Builder 1.3.0**, **LottoTracker 1.2.0**, **Snatch
1.5.1** and **Ants Terminal 0.7.117**.

Last week's post went up on the 16th. There are new trailers for Local
Web Server Manager, Perch, Tinbox, OneUp and LottoTracker. Perch's and
Tinbox's replace their older silent tours. The pages of the projects
with new releases cover them, most project pages have new screenshots,
frameledger has its first pictures, Hell's Gate has a logo, and Tinbox's
page shows its new one. Ants Terminal's download button now always
fetches the newest version.

Several pages were also corrected. Tinbox, Contact List and Snatch now
give the right steps for a first start on a Mac, OneUp's no longer says
Discover never updates firmware, and MAME Curator's, Perch's, Vestige's
and UT Ants' describe their apps more accurately. RetroArch's page lists
the fix merged on the 18th. The private stats page I keep for myself has
a Queue tab for the heavy jobs on my computer, and leaves out issues I
opened myself until somebody replies. The site's README has a plainer
opening. And the code behind this site is now under the MIT licence; the
writing, pictures, logos and videos are not.
