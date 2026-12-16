---
title: Two releases, and tests that passed whatever happened
date: 2026-12-16
summary: Pressless 1.3.0 can publish to Netlify and speaks twelve more languages, and Contact List 1.3.0 brings an About page and steadier Google sync. Everything else waits for its next release, from Tinbox's recycle bin to a Vestige joint that slid 7 cm off its track. Twelve projects moved and thirteen were quiet.
projects: pressless, contact-list, rolodex, ants-terminal, doom-ants, vestige-engine, ut-ants, retrodb, frameledger, games-hub, demoreel, album-builder
---

**Twelve projects moved this week and thirteen were quiet.** Two
published something: Pressless and Contact List.

This week's theme is **tests that passed whatever the code did**.
Vestige strengthened about twenty audio tests like that, and one of its
physics tests, once it could fail, found a joint sliding off its track.
RetroDB had a test that checked a count of nothing against nothing. And
in Contact List, Disconnect said you were disconnected from Google while
the grant stayed live.

## Pressless 1.3.0: a home other than GitHub

**Pressless 1.3.0** came out on the 14th, as an AppImage and for
Windows. **You can now publish your site to Netlify**, a second free
host beside GitHub. Setup asks where your site lives, and a site already
on GitHub can move from Settings. Undo and your own domain name work
there too. Netlify's free plan allows about 20 publishes a month, so
before each publish **Pressless tells you how many you have made in the
last 30 days**. A site Pressless makes there is open to everyone, and
the preview tells you if Netlify is keeping one private.

**Last week's twelve waiting languages are in it**: Brazilian
Portuguese, Italian, Dutch, Russian, Polish, Ukrainian, Simplified and
Traditional Chinese, Japanese, Korean, and Arabic and Hebrew, which lay
out every screen right to left. Web addresses can now be in your own
alphabet too: a new entry titled "Привет мир" gets the address
`привет-мир`, where it used to get "untitled".

Also in 1.3.0: an entry can link to a song, PDF or other file Pressless
keeps for you, and the editor warns you when a linked file is missing.
Stop in the tray now works even when a script started Pressless in the
background.

Since the release, packages for Fedora, Debian, Ubuntu, the AUR and the
Snap Store have been planned for 1.4.0. Flathub is off the list:
**Flathub does not accept apps made with AI**.

## Contact List 1.3.0: an About page, and steadier Google sync

Contact List was quiet last week. **Contact List 1.3.0** came out on
the 12th, for Linux, macOS and Windows. A new **About** page shows the
version and licence, and says plainly that Contact List is not made by,
affiliated with or endorsed by Google.

Google sync is steadier, and two of its fixes have a memorable shape:

- **Disconnect did not disconnect.** It called a method that does not
  exist, so the grant stayed live at Google while the app said it was
  disconnected. It now revokes the grant.
- **Merging quietly dropped custom fields.** A contact holds at most 50.
  When merged contacts had more between them, the extras vanished
  without a word. The merge now stops and says how many fields it would
  make.

Smaller things a user will notice: ticking several contacts no longer
unticks the first, because the selection bar no longer pushes the list
down, and dropdown menus show their arrow again.

Waiting for the next release: a full review on the 12th filed 161
verified findings, security first, and the first batches of fixes are
in. **A web
page could trick your browser into treating it as the app** and read or
change your contacts; the app now answers only to its own address. **A
small picture claiming to be enormous could make the app use hundreds of
MB** when saved as a photo; it is now refused before it is read. Pillow,
the library that reads photos, moves to version 13. And every field in
a CSV export is now quoted, so a spreadsheet cannot run part of a name
as a formula.

## Tinbox: a recycle bin, word passwords and backups, waiting

Tinbox published nothing after 2.3.0, so all of this waits for the next
release, along with last week's fix for the drag handles on KDE.

- **Deleting an entry moves it to a recycle bin** instead of erasing it,
  and an **Undo** button appears for a few seconds after you delete.
- **The password generator can make passwords from words**, such as
  `maple-river-cloud-seven`: easier to type and remember.
- **A strength meter** shows Weak, Fair, Good or Strong as you type.
- **Automatic backups**: Tinbox keeps the five newest copies of your
  vault in an `auto-backups` folder beside it.
- **Password Health checks more**: `http://` addresses, passwords not
  updated in over three years, and website logins with no 2FA code.

One thing to know: **the first save after updating converts your vault
to a new layout that older Tinbox versions cannot open.** Tinbox keeps a
permanent copy of the old file, which older versions can open, and if
it cannot write that copy it does not save at all.

A review before release caught one bug: **a password of twenty or more
copies of one character rated Good or Strong.** Long passwords now need
two kinds of character and eight different ones to rate Strong.

## Ants Terminal: a week of speed

Ants Terminal published nothing, so all of this waits for the next
release, with last week's pictures in Claude Code's answers.

251 commits went in, and most of them made something faster.
**Closing a tab is about ten times quicker**, and typing stays
responsive while a program floods the screen with output. Changing the
theme with a long history took 102.5 ms and now takes 21.8. Saving your
tabs paused the window for 325 ms on a 50,000-line tab, and now for 28.
In the roadmap window, six search keystrokes took over 2 seconds and now
take about half a second.

New: Claude's answers can be **drawn as formatted pages**, which grow as
Claude writes, and each code block gets a **Resume in new session**
button that starts Claude in a new tab with that block.

A bug with a memorable shape: **some Sixel pictures lost columns.** A
colour picked without being redefined made the drawing skip the next
character, so a run meant to draw twelve columns drew one. ImageMagick
writes pictures that way.

## DOOM Ants: a timing that was taken at the wrong size

DOOM Ants published nothing, so this waits for the next release.

**The ray-traced view now runs at an even pace**: every frame stays on
screen for the same number of refreshes, so 30 FPS looks smooth instead
of juddery. In the Solid look, **slime and lava shimmer and glow** where
they were dark, patchy green, and the armour bonus's green eyes light
the floor around it.

A measured surprise: the timings of the ray-traced view taken on the
7th were at 854x400, because the test kit passed no size. **At my own
window size, 2135x1000, a frame on E1M1 takes 32 to 35 ms**, so the 30
FPS floor is not met yet. And when frameledger recorded when each frame
actually reached the screen, it showed the pacing was already even
there, so a planned fix for it was not needed.

Crashes fixed: **Classic's low-detail mode crashed in all twelve test
runs**, and now all twelve play to the end. The level-end screen crashed
on its last frame in a deathmatch. The exit switch clicked like any
other switch; it now has its own sound. And **another player in a
network game can no longer end the game for everyone**.

## Vestige: a test that found a sliding joint

Vestige published nothing, so this waits for the next release.

The review's physics tests were rewritten so each fails when the code it
guards breaks. One of them then found that **a slider joint was anchored
at the centre of the world**, so a pair of objects tilted and slid about
7 cm off their track. They now hold within 0.02 mm. In the audio, about
twenty tests that passed whatever the code did were strengthened.

**Footsteps and impact sounds now know what they hit**: rocks are stone,
logs and trunks are wood, and the ground takes the material most of it
is painted with. Before, everything fixed counted as "Default". **The
command-line acoustic bake ran before the scene's physics was built, so
it baked an empty room.** And the first play of a long ambience loop no
longer stalls the frame, where it took about 175 ms.

Cloth got much quicker. A cloth on the graphics card made each step wait
for the card, 12 to 13 ms; it now takes 0.3 to 0.5 ms. A 128x128 cloth
pinned along one edge took 9.9 seconds to set up, and now takes 0.22.

## UT Ants: missing decorations, found

UT Ants still has nothing to download. **Maps with decorations from
older custom packages baked without them.** Some custom models failed to
load: on MH-LostInTime alone, 289 placed decorations were missing.
Maps baked before this fix need baking again.

**Frames take about 9% less time at High**, because the game prepares
the next frame while the graphics card draws the last one. On
CTF-Darji16, memory once playing fell from 452 MB to between 264 and
294 MB, since a map's textures are let go once they are on the card.
The map tools also learned to list every light, measure how much light
reaches a spot, and say what a prop rests on, so dark corners and props
left floating can be found from the map file.

## RetroDB: tests that proved nothing

RetroDB published nothing, so this waits for the next release. This week was a
long sweep through its tests, now 6,057 of them, so each one fails when
the code it checks is broken.

A few had a memorable shape. **A count test compared zero with zero**,
so it passed with nothing counted; it now expects one. **A logo test
checked a 40-pixel case that could never fail**; it now uses a 600-pixel
logo. And a screenshot test **searched for a loop that its pattern
never matched**. One fix sped things up too: the changelog test file
now loads in 0.5 seconds instead of 7.

## Short notes

**frameledger** published nothing. Its report now gives each kind of
frame its **1% and 0.1% lows**, the frame rate of its slowest frames,
and it can record **when each frame actually reached the screen**, which
is how DOOM Ants checked its pacing. A writer built by a fresh helper
from the format document alone passed all 22 test cases, and the eight
things it had to guess are now written into the document.

**Games Hub** published nothing. In Pyramid, **cards grow about 8%** in
a narrow window, using the room the widest row needs. Pinball's three
collision routines are now one, and give the same numbers to nine
decimal places.

**demoreel** published nothing. More of its own checks passed without
testing anything: **the film-length check matched 10.4 anywhere**, so
10.45 or 110.4 passed too. Its packages now build for Fedora 45 instead
of Fedora 43, which reached end of life on 2 December.

**Album Builder** published nothing. **An older copy of the app opening
playlists saved by a newer one set the file aside as damaged and saved
an empty list over it.** It now leaves the file alone and tells you to
update.

**Quiet this week:** MAME Curator, Perch, RetroArch, Hell's Gate,
Snatch, Slipcase, Rusty PSN, finbreak, OneUp, Groundwork, DeFragR,
LottoTracker and Local Web Server Manager.

## What changed on the site

New downloads picked up this week: **Pressless 1.3.0** and **Contact
List 1.3.0**.

Last week's post went up on the 9th. Tinbox's page has a new demo video
with the Tinbox name and the clicks shown. Pressless's and Contact
List's pages cover 1.3.0, and the site's build now uses actions/setup-node
7.2.0.
