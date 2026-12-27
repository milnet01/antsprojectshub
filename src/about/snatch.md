Snatch saves videos from the web to your computer. Paste a link, choose what to save,
click Download. It handles YouTube and around a thousand other sites.

Underneath it is [yt-dlp](https://github.com/yt-dlp/yt-dlp), which is the best
tool in the world for this job and also a command-line program, which means most
people never touch it. Snatch does the typing so you do not have to.

## What is in it

**Download** — paste a link and click *Find video*. Then choose *Best quality*,
*Plays anywhere* (an MP4 for phones, TVs and older computers) or *Sound only*, each
with its size. The full list of formats is one click away. Queue up as many as you
like; the queue remembers the title and quality you chose for each. Starting the
queue again skips the videos already finished. The queue survives closing Snatch:
unfinished videos come back as Pending and never start on their own.

Queued videos can download at the same time, up to three. It starts at one, so
nothing changes until you raise it. A Parallel parts setting fetches several
pieces of one video at once, which can help on a slow connection. Downloading
several at once has not yet been tried in real use on Windows or macOS.

**Search** — search YouTube without opening a browser, and preview a result to
check it is the right video before committing to the download. Videos and playlists
in the results show their pictures. The preview player
is built in on Windows. On Linux and macOS it uses [mpv](https://mpv.io/) if you
have it installed; without it, the preview opens in your web browser.

**Media Info** — point it at a video already on your computer and it tells you
what is inside: length, quality, format.

**History** — everything you have downloaded, each with a button to open the file
or the folder it landed in.

**Settings** — the layout, colours, download folder, speed limit and sign-in for
private videos are together in one window.

You can also change how the whole window is arranged. *Side by side* keeps your
downloads in view on the right. *One box, one list* has a single box for a link or a
search, and every video in one list. *Classic* is the window Snatch had before 1.6.0.

Along with that: seven colour themes, an option to cut sponsor reads out of
YouTube videos, subtitle downloads, a speed limit so it does not swallow your
whole connection, audio-only extraction for music and podcasts, and cookie import
from your browser so it can reach age-restricted or members-only videos you
already have access to. On Windows that works with Firefox only; on Linux and
macOS you can also pick Chrome and similar browsers.

Search can keep only recent videos: pick last hour, today, this week, this month
or this year, and you still get a full page of results. Click a search result and
its upload date appears beside it. Tick *Keep a log*, in Settings, and Snatch
records what it does and why anything failed, which helps with a bug report. A Donate button offers the same donation pages as
the project's GitHub page. Audio formats no longer show "None" for frame rate,
and playlists in search results no longer show question marks.

## Getting it

One file per platform, with yt-dlp and ffmpeg inside it. Windows gets an `.exe` you
double-click, macOS a `.dmg` you drag to Applications, Linux an AppImage. The AppImage
also needs Python 3.11 or newer on your system; Windows and macOS need nothing else.

Both Windows and macOS will complain the first time. Windows shows "Windows
protected your PC" — click *More info* → *Run anyway*. macOS says the developer
cannot be verified — open System Settings → Privacy & Security and choose *Open
Anyway*.
Neither is a virus warning; both mean the same thing, which is that signing an
app costs a yearly fee this project has not paid.

On openSUSE Tumbleweed you can install Snatch from its own repository
instead. Run these three commands in a terminal:

```
sudo zypper ar -f https://download.opensuse.org/repositories/home:/milnet:/snatch/openSUSE_Tumbleweed/home:milnet:snatch.repo
sudo zypper ref home_milnet_snatch
sudo zypper in snatch
```

The second command asks whether to trust the repository's signing key. Type
`a` (trust always). Then start Snatch from the applications menu.

This package uses your system's copy of yt-dlp, which is often too old to
play YouTube. So the first time it starts, Snatch asks once whether to fetch
its own up-to-date copy.

Your downloads go wherever you point them. Snatch keeps its own settings and
history alongside the app on Windows, and in the usual per-user folder on macOS
and Linux. Nothing is uploaded anywhere.

Snatch updates itself on Linux and Windows. When a new version is out, a "Snatch X
available" button appears in the window and shows what changed since your
version. *Update now* downloads it, installs it and reopens Snatch, keeping your
queue and settings. It installs an update only if it carries the project's own
signature. On a Mac the button opens the download page instead. Say no and the
button stays hidden until an even newer version comes out.

## If something breaks

**"No video formats found"** often means the site changed. Open *Settings* and
look at the button next to the yt-dlp version. If it says *Update to* and a version
number, click it; a newer yt-dlp usually fixes this.

**A download stopped partway** — check the disk is not full and try again; it
resumes from where it stopped.

## Where it stands

Live and stable, on Windows, macOS and Linux. Snatch bundles yt-dlp and ffmpeg,
each under its own licence.

**If you have version 1.6.0, please update.** In that version, *Sound only* could delete a
video you had saved from the same link. Version 1.7.0 saves the sound beside the video,
with a name like "Title (sound).mp3". Downloading a video again in another quality now
keeps both files, and cancelling a download then choosing another quality no longer gives
a broken file. Words on coloured buttons are easier to read.

Version 1.6.0 brought the simpler window and fixed several things. *Best* now fetches
the best picture and sound the site has; on YouTube it used to fetch a small 640x360
copy. Search results play again when you use your browser's sign-in for private
videos, and videos no longer stay black in the player on Linux. A failed download
now says why. Formats are no longer hidden on some sites, such as the Internet
Archive.

Earlier releases made other repairs. If the subtitles fail to download, you
still get the video. *Open File* and *Open Folder* work again on Ubuntu 22.04 and
24.04 and Debian 12. On Windows, black console windows no longer flash up, and
cancelling a download stops everything it started. A video link that also names a playlist now gets
just that video. Your settings and history survive a crash.

The Linux AppImage now works on newer systems such as openSUSE Tumbleweed, where
it could not fetch or download anything before. It also starts about a second
sooner on Linux, and the bundled image library is updated to close published
security advisories. Every Linux build is now tried on a current Linux system
before release, so a break like that stops the release instead of reaching you.

Snatch now finds a QuickJS installed on your system, so YouTube videos that need
a JavaScript runtime work with it.

A notice along the bottom of the window asks you to download only what you have
the right to. It also says Snatch is not affiliated with YouTube, Google or yt-dlp.

The screenshots show Blender open movies. Big Buck Bunny is © Blender Foundation,
under [CC-BY 3.0](https://creativecommons.org/licenses/by/3.0/) ([peach.blender.org](https://peach.blender.org)).
The OVERGROWN teaser and the other films in the search results are © Blender
Foundation, under [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/)
([studio.blender.org](https://studio.blender.org/projects/overgrown/)).
