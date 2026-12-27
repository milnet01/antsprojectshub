demoreel records a video of an app running, without filming your desktop.

You name an app. demoreel opens it out of sight, records it, and gives you back
a video file of that app, or one picture of it. Nothing else from your screen
gets in: no other windows, no notifications, no magnifier lens sliding around.
It can then trim the video, join clips, add text, and turn clips into a short
trailer.

It is for anyone who needs a short video of a Linux desktop app — for a project
page, an app store listing or a bug report — without setting up a screen
recorder. You can use its window, or run it at a terminal. It is also built to be driven
by Claude Code, so you can ask for a demo video and get one without touching a
recording tool yourself.

Sound is there when you ask for it. Add `--audio` to a recording and the app's
own sound goes into the video, in step with the picture. Without it, videos stay
silent. A recorded app is never heard on your speakers: each recording gets its
own private sound output that nothing plays, so two recordings at once never
hear each other either.

Finished films keep the sound of the clips they are made from, through cuts and
fades. You can also lay one music track under a whole film: it repeats to fill
the film, fades in and out, and sits quietly under the clips. You can make it
softer or louder for a stretch, or leave the clips' sound out.

It speaks sixteen languages. Its window and every message it prints can appear in
your own language, and each language has a short page on installing demoreel and
making a first recording. The translations have had a machine review; the README
says how a native speaker can help confirm one.

## The window

There are no commands to learn. Open demoreel from the applications menu, search for
an installed application and press Record. Press Stop, then open the video or its
folder.

The window can also run scripted steps: clicks, typing and pointer moves, picked from
a menu of examples. It works with a screen reader and by keyboard alone. If you want
the command line later, it shows the same recording as a command to copy.

You can send an idea or a problem from the window, by email or to GitHub. You see
all of it first.

The window needs PySide6. The Debian, Ubuntu, Fedora and openSUSE packages recommend
it, so it normally comes with them.

## Making a trailer

demoreel can make a short trailer from its own recordings, written as a
plain-text list of scenes:

- Show the app as a neat floating window with rounded corners and a soft
  shadow, over a slowly moving gradient in your own colours.
- Push in slowly on a scene, or glide in on the part of the app that matters.
- Change scenes with wipes, slides and dissolves, not only fades.
- Slow a clip down, speed it up, or freeze on one moment.
- Put several lines of text on screen at once, each sliding into place.
- Let a logo grow gently into view as it fades in.
- Play a click or a whoosh at the exact moment it belongs, mixed with the
  music.
- Glide the pointer to a place instead of jumping there.
- Script a drag, for moving an item or widening a pane, as well as clicks and
  keys. Clicks can use the right or middle mouse button too.
- Show videos side by side, or zoom in on a whole frame.
- Place text anywhere on the picture.
- Draw a ring where a click happens.
- Pick one of five ready-made backgrounds.

## Why not just record the screen

Some places want a video of an app actually running; Flathub's submission
checklist is the case that prompted this. The obvious way to make one is to
record your screen. That turns out to be the wrong answer, for two reasons
found the hard way.

**It films your desktop.** Whatever else is open — and whatever is private — goes
into a file destined for a public pull request.

**It films your accessibility tools.** This machine runs a screen magnifier. It is
painted onto the screen output, so every screen or region recording catches the
lens sliding around. Turning it off is not a fix: it is what makes the screen
readable in the first place, so without it the app cannot be operated for the
recording at all.

demoreel runs the app on a **private virtual display** — no desktop, no magnifier,
nothing else on it — and records that. Nothing of your session is in frame, because
your session is not there. A file dialog in the recorded app does not show your
drives either.

## What it does

One command. Give it an app, get back a video file.

It starts a virtual display at the size you ask for, launches your app on it, waits
for the window and sizes it to fill the frame, optionally runs a short scripted
list of clicks and keystrokes so the video shows the app being *used* rather than
sitting still, records for the duration, then shuts everything down and leaves one
file behind.

The recording lasts exactly as long as you asked, even on a busy computer. If the
app resizes its own window partway through, demoreel puts it back to fill the
frame. Scripted typing can be read from a file, so what you type never shows in
the list of running programs.

The only thing it writes to standard output is the finished video's path, so you
can capture it into a variable without the app's own chatter stirred in.

Or ask for one picture instead: `demoreel shot` saves a single PNG of the app,
taken on the same private display. A picture can cover just one part of the
screen.

From a finished recording, `demoreel thumbnail` makes a YouTube thumbnail, with
a title if you want one. `demoreel sheet` puts several frames of a video in one
picture, each marked with its time.
`demoreel motion` reads a video and says, in a few lines of text, when the
picture changes and when it stands still. So you can find the moments worth
keeping without watching the whole recording. It too can look at just one part
of the picture.

A recording appears only once it is complete. If a retake fails, the last good
take is kept.

## The refusals

**It will not hand back a blank recording.** If nothing was ever drawn on the
display, that is an error, not a video file. This matters more than it sounds:
`Xvfb`, the default virtual display, is a software X server with no graphics
acceleration, so an OpenGL or Vulkan app cannot render on it at all and comes out
solid black. Silently returning that file is how you find out three days later, on
somebody else's pull request.

**An app that needs the graphics card gets `--gpu`**, which swaps in a real display
server on a headless kiosk compositor that can reach the card. Same window sizing,
same scripted actions, same single file out — and the same privacy property, since
that compositor is started fresh for the run with nothing of your session on it.
`demoreel check` tells you beforehand whether recording from the graphics card
will actually work on your machine.

**It waits for the app to draw** before it starts recording, if you ask it to. A
GPU app can sit on a black screen for several seconds while it builds its
acceleration structures, and without this every caller records long and trims the
head off afterwards — which is post-production, the thing this tool deliberately
leaves to somebody else.

## Honest about its limits

demoreel can tell that *something* was recorded. It cannot tell that the app
quietly fell back to its low-detail assets — that recording is not blank, does not
error, and passes every check it has. So it can keep the app's own output to a file
for you, which is what to do when the app prints a line proving it loaded the real
thing.

## Where it stands

Live and in use, on Linux. You can use it from its window or the command line,
and it says plainly when something it needs is not installed rather than failing
obscurely. Every command in its guide has been tried end to end.

It records apps built with winit, a common way for apps to open their windows:
egui and Bevy apps, for example, and Alacritty. It also records Flatpak
browsers built on Chromium, such as Brave. A plain `flatpak run` command works
as it is.

It installs like any other program. The buttons above download the package for
Debian and Ubuntu, or for Fedora and openSUSE. Arch users will find a PKGBUILD in
the [latest release](https://github.com/milnet01/demoreel/releases/latest). The
package brings in every program demoreel needs from your distro's own
repositories, and installs the manual page, tab completion and translations.

To get each new version with your system's updates, add demoreel's
[repository on the openSUSE Build Service](https://download.opensuse.org/repositories/home:/milnet:/demoreel/).
It serves openSUSE Tumbleweed and Leap 16.0, Fedora 44 and 45, Debian 12 and 13,
Ubuntu 22.04, 24.04 and 26.04, Arch and Mageia 10.

Every release can be checked: its tag is signed, its files are listed with their
checksums, and each file has a GitHub build record. The project's
[SECURITY.md](https://github.com/milnet01/demoreel/blob/HEAD/SECURITY.md) gives
the three commands.

On openSUSE, recording an app that uses the graphics card needs ffmpeg's video
library from Packman, a community repository. `demoreel check` names the package
to install.
