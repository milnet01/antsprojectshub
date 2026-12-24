If you record music, you end up with a folder of takes. Dozens of them, named
things like `take_04_final_REAL.wav`, some of which are keepers and most of which
are not. Turning that into an album means deciding what makes the cut, deciding
what order it goes in, and then doing a lot of tedious file work.

Album Builder is the app for the deciding part, and it does the file work for you
afterwards.

## What it does

Point it at your recordings folder (File → Choose Music Folder, which you can change
any time) and it lists everything it finds. From there:

- **Say yes or no to each track** with a tick box right beside its play button.
- **Drag the keepers into order** in a pane beside it, and listen back as you go.
- **See what you have already used.** Every track carries a badge showing which
  other approved albums it appears on, so you notice before you put the same
  recording on two records.
- **Watch the lyrics scroll in time with the music** during playback. This is
  optional and does real work behind the scenes — it listens to the recording and
  works out which word lands when, rather than expecting you to time anything by
  hand.

When you approve an album, it writes out everything you need: a playlist, a
folder of numbered shortcuts to the tracks in order, a report as both PDF and
web page, and, for an album of up to 99 songs, a CUE sheet: a track list that
CD-burning programs can read. A printed report comes out on white paper, which saves ink. The report comes in two flavours: the full one for you, and a
stripped-back artist-facing version fit to send to someone else. On Windows the
numbered folder needs Developer Mode turned on, and a USB stick formatted FAT or
exFAT cannot hold it on any system. Without it you still get the playlist and the
reports.

**Take it with you.** *File → Copy Album to a Folder* puts the songs themselves on a
USB stick, numbered in play order. *File → Copy Playlist to a Folder* does the same
for a playlist. Nothing already on the stick is replaced.

Your work is remembered between sessions, and the library refreshes itself when
you add new recordings to the folder. Deleting an album is not final either: File →
Restore Deleted Album brings it back. Nor is removing a song from an album: Edit →
Undo Remove Song, or Ctrl+Z, puts it back in the same place.

## Just listening

A second tab turns it into a music player, with its own searchable library of
every song in your folder. Play any song, line songs up in an Up Next queue,
shuffle or repeat, and save playlists. Volume levelling keeps loud and quiet
recordings at an even level. On Linux, you can play, pause and skip from your
desktop's media controls, media keys or lock screen.

It picks up where you left off. Close Album Builder and open it again, and your
song, your place in it and the play queue are back, waiting for you to press
play. Shuffle, repeat, the open tab and a maximised window are remembered too.
Press Ctrl+F to jump straight to the search box.

- **Mini player.** The ⤡ button beside the volume slider shrinks the app into a
  small window that stays above your others, with the cover, the song and the
  play buttons. The ⤢ button brings the full window back.
- **Playlists that fill themselves.** Choose rules, such as "Genre is Jazz" and
  "Year is less than 1990", and the list keeps up as your library changes.
- **Favourites and play counts.** Click the heart beside a song to mark it.
  Favourites, Recently played and Most played are lists you get without making them.
- **Browse by artist or album**, from the drop-down beside the search box.
- **Swap playlists with other music players.** Bring in or save an M3U, XSPF or PLS
  file from the File menu.
- **Stop after this song.** Tick it in the Playback menu, and the music stops when the
  current song ends.

Hearts and counts are never written into your song files. Renaming or moving a
single song file loses its heart and count; moving the whole music folder keeps them.

It reads MP3, FLAC, Ogg, Opus, WAV, AAC, M4A, AIFF and WMA files. Five colour
themes are built in, and it speaks eight languages: English, Afrikaans, Arabic,
Hebrew, Spanish, French, German and Portuguese. In Arabic and Hebrew the whole
window mirrors right to left.

**Do you speak one of those languages?** Every translation except English was
drafted by an AI, and no native speaker has checked it yet. If a word or sentence
reads wrongly, say so on
[GitHub issues](https://github.com/milnet01/album-builder/issues): name the
language, what the app shows and what it should say. A screenshot helps.
[Checking a translation](https://github.com/milnet01/album-builder/blob/main/CONTRIBUTING.md#checking-a-translation)
has the details.

## Getting it

On Linux it is a single AppImage — download, make it executable, run. On Windows
it is an installer: double-click it, and Album Builder appears in the Start menu. It
needs no administrator password. Both bundle everything they need, including the PDF
machinery. There is no Python to install.

The [releases page](https://github.com/milnet01/album-builder/releases/latest) has
two more Windows downloads. The zip needs no installing: unpack it and double-click
`AlbumBuilder.exe`. The MSI installs for everyone who uses the computer, and needs an
administrator. Windows 10 or newer, 64-bit, is needed for all three.

On openSUSE Tumbleweed you can install it as a normal package instead, and it
updates with the rest of your system. Add Album Builder's
[repository on the openSUSE Build Service](https://download.opensuse.org/repositories/home:/milnet:/album-builder/),
then install the `album-builder` package.

The Linux AppImage and the Windows installer's copy keep themselves up to date. Once
a day the app checks for a newer version and asks you before installing anything, and
it only installs a download it can prove came from this project. You can also check by
hand from the Help menu, or switch the daily check off there. The MSI copy tells you
about a new version and opens the download page. The zip does not update itself.

Two things worth knowing. **Windows will show a SmartScreen warning** the first
time, because the build is not signed; click *More info* → *Run anyway*. And the
**lyric-syncing feature is in none of these** — the speech-recognition
libraries behind it run to hundreds of megabytes, so it stays an optional extra
you add when installing from source. Everything else works out of the box.

Linux distributions from roughly 2022 onward are supported. Older ones will refuse
to start with a message about `GLIBC_2.35`.

## Where it stands

**If you made album reports from other people's song files in version 1.3.1 or
earlier, update and make them again before you share them.** A specially made song
file could pull a private file from your computer into the report. Version 1.4.0
fixes this.

**Finished.** Everything it set out to do has been tested and works. Curation,
ordering, usage tracking, lyric syncing, the export pipeline, the player with its
own library, and eight languages are all in. A rare freeze when the music stopped
as you closed the app is fixed. Earlier fixes:
the Windows download no longer closes itself a moment after opening, the window
fits smaller screens such as 1280 pixels wide, translations are better in every
language, and closing the app no longer waits on your desktop's media controls.
Going back to an older copy of the app no longer wipes your settings, and on
Windows the main tabs are readable again.

Newest, in 1.4.0: copying to a USB stick, swapping playlists, the CUE sheet and
stopping after a song. Chinese, Japanese, Korean and Thai text now shows in the Linux
AppImage, as long as your computer has a font for it. A failed Windows update, a
full or unplugged drive, or one damaged song no longer breaks the app.

Before that: the mini player, playlists that fill themselves, favourites (see Just
listening), and a Windows installer that updates itself (see Getting it). Version
1.3.1 fixes the Linux AppImage's icon buttons, such as Next, Shuffle and Mini
player: in 1.3.0 they showed an empty box.

Earlier: the Linux AppImage began updating itself, and the player remembers
where you were (see Just listening). Synced lyrics light up at the right moment more often, and lyrics are aligned one song at a
time, so the app no longer uses huge amounts of memory. In the library, songs in
the current album show a purple strip, and songs whose file is missing show an
orange one. Moving, deleting or renaming things while the app is open no longer
closes it, and a damaged settings file no longer stops it starting.

Adding music: drag songs or whole folders onto the window, or use
*File → Add Music...*, and they are copied into your music folder and appear in
the library straight away. Your original files stay exactly where they were. If a
song has the same name as one you already have, both are kept: the new copy gets a
number, and a message tells you which ones.

Find songs you have twice. A new menu item, *File → Find Duplicates...*, shows
two lists. The first is exact copies: the same file saved more than once. The
second is likely copies: songs with the same title and artist, such as a song
saved again from a different download. It only lists them. Album Builder never
deletes a song, so you remove the copies you don't want in your file manager.

Built with Python and Qt, and MIT licensed.
