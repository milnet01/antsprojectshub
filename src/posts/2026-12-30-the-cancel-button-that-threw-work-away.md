---
title: The Cancel button that threw your work away
date: 2026-12-30
summary: Seventeen releases from twelve projects. Vestige fixes a Cancel button that could close the editor and lose your work, finbreak fixes a restore that went wrong about once in 256 times on Windows, and Tinbox can restore its backups again. Three of these need you to update, so please check the list at the top.
projects: vestige-engine, fin-break, rolodex, snatch, album-builder, mame-curator, demoreel, games-hub, oneup, ants-terminal, local-web-server-manager, groundwork, contact-list, retrodb, doom-ants, ut-ants, perch, lotto-tracker, frameledger
---

**Nineteen projects moved this week and six were quiet.** Twelve
published something, seventeen releases in all: Vestige three times;
Snatch, MAME Curator and Album Builder twice each; and Tinbox, finbreak,
demoreel, Games Hub, OneUp, Ants Terminal, Local Web Server Manager and
Groundwork once.

This week's theme is **things that said they had worked, and had not**.
An updater that finished without a fault and had done nothing. A restore
that put back a damaged file. A Cancel button that did not cancel.

If you use any of these, please update first and read later:

- **finbreak on Windows**, any version from 0.1.23 to 1.1.0.
- **Vestige 0.1.77**, on any system. On Windows, download 0.1.79 by hand,
  because updating from inside Vestige does not work yet.
- **Snatch 1.6.0**, if you ever choose Sound only.

## Vestige 0.1.77, 0.1.78 and 0.1.79: Cancel now cancels

**In 0.1.77, clicking Cancel in the Unsaved Changes box could close the
editor and throw away everything since your last save.** The automatic
copy went with it. The buttons in that box lay on top of each other, so
a click meant for one could reach another. 0.1.78 fixes it. 0.1.79 adds
a way back as well: File, then Open Last Discarded Work, reopens work
you gave up with Don't Save.

Last week I said a lot was waiting for the next release. 0.1.77 brought
it: things you can pick up, carry and throw, objects that break, and
faces that move with speech. Characters now walk by themselves, their
footsteps sound when the foot lands, and they can fall over and get up.

The other two releases are mostly repairs:

- Every echo zone was silent before 0.1.78. Rooms now have their echo.
- The safe mode for people sensitive to flashing now slows torch, candle
  and campfire light fully.
- Trees shimmer about six times less while the camera turns. Some edges
  still flicker, and fast movement is slightly softer.
- The whole editor can be enlarged, and Vestige's menus work by keyboard
  alone.
- A damaged model or picture file no longer closes Vestige.

If you made a 2D scene with 0.1.78 or earlier, open it in 0.1.79 and
look at the Console. It names the objects worth checking.

**On Windows, updating from inside Vestige still does not work.** The
notes for 0.1.77 said it was fixed, and that was wrong. In 0.1.76 to
0.1.79 Vestige closes, is not replaced and does not come back. The small
helper that should do the swap ended at once and reported success,
having run nothing. The fix is written and waits for the next release,
so Windows users need to download that one by hand, once.

Also waiting: a demo street with up to 200 people walking in it, game
menus that work with a gamepad, and rocks and pebbles that were saved
with a scene but never drawn. My favourite is the lens blur. A formula
gave 14 mm of blur where a real 50 mm lens gives 0.09 mm.

## finbreak 1.2.0: one restore in 256

**On Windows, about one restore in 256 put back a damaged vault.** The
backup itself was never harmed, and restoring it again works. The fault
is in versions 0.1.23 to 1.1.0.

The cause is a memorable one. Windows treated one particular byte as
"end of file" and dropped it when it came last. An encrypted file ends
in what is effectively a random byte, so the unlucky one turns up one
time in 256. I measured the same fault in upgrades: 27 of 7,494 failed,
and each file was exactly one byte short.

The backup repairs I described last week are in this release too. A
damaged backup can no longer replace a good vault, and your old vault is
put back if a restore breaks off.

New in 1.2.0:

- **Each account has its own currency**, and finbreak never adds two
  currencies together. You can change it only while the account is empty.
- An eye button lets you see your recovery code.
- Making a backup is much quicker. On a busy hard disk, the export step
  went from 16.3 seconds to 1.1.

Waiting for the next release: red and green amounts you can read in the
light themes. On three of them the contrast was between 1.46 and 2.76,
where 4.5 is the accepted minimum.

## Tinbox 2.5.0: backups can be restored again

**Restoring a backup had not worked since 1.4.0.** Every restore stopped
at "Decrypting…" and changed nothing. The backup files were fine all
along, and 2.5.0 opens them. There is now also a way to check that a
backup opens without restoring it.

**The Linux download starts on Ubuntu 24.04 again.** Versions 2.0.0 to
2.4.1 stopped at once there. The machine that builds them had quietly
moved to a newer Ubuntu. If Tinbox no longer opens after an update,
download 2.5.0 by hand. Your vault is not affected.

One more is worth a click. Older versions did not know that words like
"Contraseña" or "Kennwort" mean password, so a password under such a
name was saved without being hidden on screen. Password Health now finds
these and hides them all with one button.

There is plenty new: expiry dates with a 30-day warning, tags, pinned
entries, templates, QR codes for your phone, a printable emergency
sheet, and text up to 200%. Tinbox also locks when the computer sleeps.

## Snatch 1.6.0 and 1.7.0: sound no longer costs you the video

**In 1.6.0, choosing Sound only could delete a video you had already
saved from the same link.** The tool underneath makes the MP3 from a
video file and then deletes that file, and it could pick yours. In 1.7.0
the sound is saved beside the video, with "(sound)" in its name. A
second quality is saved beside the first in the same way.

1.6.0 itself brought the simpler window I wrote about last week, which
takes you through one step at a time. The old layout is still there as
Classic. "Best" now really means the best quality, and a failed download
says why.

1.7.0 also stops counting "that file is already there" as a finished
download.

Waiting: with 50 videos in the list, the Side by side layout froze for
over a second at each step of progress. One step went from 1.59 seconds
to 0.004.

## Album Builder 1.3.1 and 1.4.0: music for the car

1.3.1 came out on the 23rd and fixed the buttons that showed empty boxes
last week. 1.4.0 followed a day later.

**You can now copy an album or playlist to a USB stick**, with the songs
numbered so a car stereo plays them in order. Playlists can be brought
in from other players and sent out to them, and the player can stop
after the current song.

**There is a security fix too.** A specially made song file could hide
commands in its title or lyrics, and an album report made from it could
then include a file from your own computer. If you made a report from
other people's songs with 1.3.1 or earlier, make it again before you
share it.

Chinese, Japanese, Korean and Thai text showed as empty boxes in the
Linux download, and now shows properly. Starting with your music drive
unplugged used to make a second, empty library. Now the app asks.

Waiting: timing lyrics yourself by pressing Space as each line is sung.

## MAME Curator 1.6.0 and 1.7.0: your playlist stays yours

**Copying your games again no longer resets your RetroArch playlist.**
The choices you had made in it, such as which core runs a game, used to
be lost each time.

**On some Linux systems, openSUSE Tumbleweed among them, the download
could not open your browser or start RetroArch.** It can now. It also
starts when another program, such as qBittorrent, already uses its port,
and one unreadable game no longer stops the whole copy.

You can make your own colour themes and share them. A new theme is on
trial for 60 seconds, so a bad choice undoes itself.

1.7.0 lets you see and delete the pictures it has downloaded. It also
fixes a quiet one: if you changed two settings quickly, the second
change undid the first.

## demoreel 1.1.0: a window, and an honest result

The recording window I described last week is out. Recording an installed
app takes four clicks, with no script to write.

**Some apps start a second process and close their first.** demoreel's
video of such an app stopped after a fraction of a second, and it called
the run a success. Now it records to the end. Phone videos held upright are no longer
stretched, and a recorded app's file window no longer shows your own
drives.

## Games Hub 1.4.0: everything that was waiting

Everything I listed last week as waiting is released: Sea Battle, hints
that say why, card deals that can always be won, Minesweeper you never
have to guess at, and pinball missions. Ruin Runner, the Twisty Cube and
four-player Mahjong, with Hong Kong, Chinese or Japanese rules, are new
in it too.

It is a Linux AppImage and a Windows zip. There are also packages for
openSUSE, Fedora 45, Debian 13 and Ubuntu 26.04.

## OneUp 2.3.0, and a Stop button that did not stop

2.3.0 brings last week's fixes for stuck downloads, your own colour
themes, and a choice of how often it checks. If the weekly update cannot
start, it now tells you.

**Waiting for the next release: Stop.** If you pressed it within two
seconds of Update, OneUp could say it was stopping and then install
everything anyway. Another fix is for updates with no internet. OneUp
could take all your software sources for broken, and try again with none
of them.

## Ants Terminal 0.7.118: a map of your files

A new File Map window lists every file in a project with its size and
what it is for. Restored tabs no longer freeze the window, and the
themes that were hard to read are fixed, both as promised last week. The
AI assistant Claude Code can now be stopped from printing the passwords
kept in a project's `.env` files, or saving them in the project's
history. Install or update the hook pack in Settings to switch that on.

Waiting: a panel that shows the questions Claude is asking in all your
tabs, with answers one click away. Claude will also be able to ask for a
password that it never sees.

## Local Web Server Manager 0.9.0: ready for other languages

0.9.0 can be translated, and works from right to left for the languages
that need it. It also asks again when a file named in your start command
has changed, which was waiting last week.

**The translations themselves come next: twelve languages**, from
Spanish to Hebrew. A machine made them and no speaker has checked them,
and the app says so.

Also waiting: ticking "Start when I log in" for a project did nothing
unless the app itself was set to start at login too. Now it offers to
switch that on.

## Groundwork 0.7.0: shares come back as they were

The fixes from last week's review are released. A shared folder no
longer comes back open to more people than before, and a doctored setup
file can no longer take over your computer. If you refuse a password
prompt, only the steps that need it are skipped.

"Smoother spinning hard drives" now stays off until you switch it on. I
have seen desktop freezes that I cannot explain yet, and I would rather
it stayed off until I can.

## Contact List: a trash, and birthdays that stay

Contact List published nothing, so all of this waits for the next
release. Deleted contacts will stay in a trash for 30 days, a backup is
made every day, and one person can have several phone numbers and email
addresses, each with a label.

The important part is what no longer gets lost:

- A birthday typed in words was deleted by the second sync.
- A change you saved while a sync was running was lost.
- A dropped connection could create the same contacts twice.
- Two people who share an email address were merged into one on import.

## RetroDB: three at a time

RetroDB 4.0.0 is still being built. **Fetching details for many games
now works on three at once**, and takes 13 seconds a game instead of 28.
Nearly all of that time is spent waiting for websites. A fourth game at
once adds nothing.

Last week I wrote about disc checks, and Windows had one more surprise.
The checking tool reports a bad disc only in its message. If that
message held an accented letter, Windows could lose the whole of it, so
the bad copy passed and **the original disc file was then deleted**.
That is fixed. Files that the ROM tools delete now go to a recycle bin
as well, for 30 days unless you change it.

The museum now shows how some consoles changed from version to version.

## DOOM Ants: the flashlight that ate the cheats

DOOM Ants also published nothing. **The flashlight key swallowed every F
you typed, so two of the most famous cheats, IDKFA and IDFA, never
worked.** They do now.

There is a menu to choose your own keys and buttons, and a weapon wheel
on the controller. Saving no longer freezes the game, and the most
detailed picture setting needs a third less memory.

Two findings from the lighting work:

- Floors made of flesh cast about 17 times as much light as lava. A few
  nearly white dots in the picture were to blame.
- The lighting self-test passed a view that was almost dark, with only
  204 lit dots out of 64,000. It now needs a properly lit view.

## Short notes

**UT Ants** still has nothing to download. Steel and marble now shine,
fences no longer shimmer, and TheBoat has cloth sails. 24 of 1,378 maps
were drawing the wrong sky.

**Perch** will work on GNOME with Wayland, through a small extension of
its own. You click Install, then log out and in once. It needs GNOME 48
or newer. That waits for the next release.

**LottoTracker** could show a ticket it was unable to read as having won
R0.00. It will say "not checkable" instead. This waits for the next
release too.

**frameledger**, my tool for measuring how smoothly a game runs, now
counts hitches. When it could not decide between two versions it used to
advise more runs, but more runs only widened the range. That advice is
corrected. A file counted three times also looked like three runs in
perfect agreement, and is now refused. Nothing was published.

**Quiet this week:** RetroArch, Hell's Gate, Slipcase, Rusty PSN,
DeFragR and Pressless.

## What changed on the site

New downloads picked up this week: Vestige 0.1.77, 0.1.78 and 0.1.79,
Snatch 1.6.0 and 1.7.0, MAME Curator 1.6.0 and 1.7.0, Album Builder
1.3.1 and 1.4.0, finbreak 1.2.0, Tinbox 2.5.0, demoreel 1.1.0, Games Hub
1.4.0, OneUp 2.3.0, Ants Terminal 0.7.118, Local Web Server Manager
0.9.0 and Groundwork 0.7.0.

Last week's post went up on the 23rd. Since then:

- **"What's new" videos** are on the pages of Album Builder, MAME
  Curator, Tinbox, Snatch and demoreel.
- Links inside text are underlined. Before, only their colour set them
  apart.
- The screenshot viewer works by keyboard and with large text, and the
  cookie bar no longer covers the link you have moved to.
- The moving glow and the coloured title come to rest after five seconds.
- Download totals count every release. Only the newest hundred were read
  before.
- A changelog that could not be read now says so.
- The pages of the projects with new releases cover them, several have new
  pictures, and RetroArch's page lists three more changes that official
  RetroArch accepted in December.
- The private stats page I keep for myself says when a figure could not be
  read, keeps its history more safely, and shows how far each heavy job on
  my computer has got.
- Behind the scenes, the scripts and checks that publish the site were
  repaired after a review, its building blocks were updated, and my list of
  planned work was brought up to date.
- These weekly posts now cover only work that is already public. If a
  project cannot be checked, the post will say that instead of calling
  it quiet.
