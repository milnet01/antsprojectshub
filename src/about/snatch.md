Snatch saves videos from the web to your computer. Paste a link, pick a quality,
click Download. It handles YouTube and around a thousand other sites.

Underneath it is [yt-dlp](https://github.com/yt-dlp/yt-dlp), which is the best
tool in the world for this job and also a command-line program, which means most
people never touch it. Snatch does the typing so you do not have to.

## What is in it

**Download** — paste a link or drag one onto the window, choose your quality, and
go. Queue up as many as you like and watch a progress bar for each. Starting the
queue again skips the videos already finished. The queue survives closing Snatch:
unfinished videos come back as Pending and never start on their own.

Queued videos can download at the same time, up to three. It starts at one, so
nothing changes until you raise it. A Parallel parts setting fetches several
pieces of one video at once, which can help on a slow connection. The new queue
has not yet been tried in real use on Windows or macOS.

**Search** — search YouTube without opening a browser, and preview a result to
check it is the right video before committing to the download. The preview player
is built in on Windows. On Linux and macOS it uses [mpv](https://mpv.io/) if you
have it installed; without it, the preview opens in your web browser.

**Media Info** — point it at a video already on your computer and it tells you
what is inside: length, quality, format.

**History** — everything you have downloaded, each with a button to open the file
or the folder it landed in.

Along with that: seven colour themes, an option to cut sponsor reads out of
YouTube videos, subtitle downloads, a speed limit so it does not swallow your
whole connection, audio-only extraction for music and podcasts, and cookie import
from your browser so it can reach age-restricted or members-only videos you
already have access to. On Windows that works with Firefox only; on Linux and
macOS you can also pick Chrome and similar browsers.

Search can keep only recent videos: pick last hour, today, this week, this month
or this year, and you still get a full page of results. Click a search result and
its upload date appears beside it. A Log button shows where the diagnostic log
lives, handy for bug reports. A Donate button offers the same donation pages as
the project's GitHub page. Audio formats no longer show "None" for frame rate,
and playlists in search results no longer show question marks.

## Getting it

One file per platform, and everything you need to download videos is inside it: no
Python, yt-dlp or ffmpeg to install first. Windows gets an `.exe` you double-click, macOS a
`.dmg` you drag to Applications, Linux an AppImage.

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
available" button appears beside the theme menu and shows what changed since your
version. *Update now* downloads it, installs it and reopens Snatch, keeping your
queue and settings. It installs an update only if it carries the project's own
signature. On a Mac the button opens the download page instead. Say no and the
button stays hidden until an even newer version comes out.

## If something breaks

**"No video formats found"** almost always means the site changed. Click *Check
version* in the app — a newer yt-dlp usually fixes it that same day.

**A download stopped partway** — check the disk is not full and try again; it
resumes from where it stopped.

## Where it stands

Live and stable, on Windows, macOS and Linux. Snatch bundles yt-dlp and ffmpeg,
each under its own licence.

The newest version is a repair release. If the subtitles fail to download, you
still get the video. *Open File* and *Open Folder* work again on Ubuntu 22.04 and
24.04 and Debian 12. On Windows, black console windows no longer flash up, and
cancelling a download stops everything it started. *Refresh Cookies* no longer
deletes your saved cookies file. A video link that also names a playlist now gets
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
CHARGE is © Blender Foundation, under
[CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) ([studio.blender.org](https://studio.blender.org/films/charge/)).
