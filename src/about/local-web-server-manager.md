If you keep several web projects in one folder, each starts a different way, on a
different port, and nothing tells you which are running. When this was first
scoped, two of seven local servers on this machine were quietly running and
nothing on screen said so.

This app scans your projects folder, works out how each project starts and which
port it wants, and gives you one window with a row per project: a status light, a
Start/Stop button, and a link to open it in your browser.

It runs each project's own start script. It never edits a single file in your
projects.

## What works today

- **It finds your projects for you** — which ones run a web server, how each one
  starts, and which port each wants.
- **One row per project**, with a coloured light *and* a word for what its server
  is doing: `running`, `starting`, `stopped`, `failed`, `port blocked` and more.
  The word is always there, so colour is never the only thing telling you.
- **Start, Stop and Restart** on every row. The first time you start a project,
  it shows exactly what it is about to run and asks you to confirm — and asks
  again if that start script ever changes.
- **An Open button**, in the browser you pick for that project (your default
  unless you choose another). For a server something else started, it first shows
  what is holding that port and asks before opening it.
- **Rescan**, which looks again and folds in new projects without losing anything
  you changed by hand. A project you do not want listed can be hidden, and brought
  back from the View menu.
- **A Preferences window** for the folders to scan, how often it checks, and the
  size cap on each project's log — and a profile you can export and import, which
  saves your project list and every per-project choice.
- **Eight colour themes**, two of them high-contrast, plus one that follows your
  desktop's own light, dark and high-contrast setting.
- **Keyboard driving** — `/` jumps to a filter box that narrows the list as you
  type, `Esc` clears it, the number keys jump to a project, and Enter starts or
  stops the one you are on.
- **A log per project**, written to a private file and capped in size so a chatty
  server cannot fill your disk.

**It tells the truth about every project, even in awkward cases.** A project that
is starting shows how long it has been starting, and says when it is slow. You can
ask the app to check that a running site actually answers, not just that something
is listening: right-click a project and choose "Check that the site answers", and
its row shows the answer in plain words, such as "OK", "redirects", "not found" or
"server error". The first time you run it, the app asks you to confirm the projects
it found before starting anything. It keeps a backup of its project list, finds
ports from more places, and handles projects that run as system services.

**It is built to be readable.** Text scales with your system setting, and a text
size control takes it further — 100% to 200% on top of whatever your desktop
already asked for. The keyboard focus ring is thick enough to follow under a magnifier, every colour is checked
against a contrast standard, and screen readers are told when a project changes
state — once, rather than once a second. When something fails, the message appears
under the project it is about, not in a corner of the window.

**The newest release, 0.9.0, gets the app ready to be translated.** That includes
languages written right to left. Only English exists so far, so the language
choice stays hidden until the first translation arrives. Your own start command
now always wins, even when the project also runs as a system service, and it can
be `npm start`. Windows behave better with large text on a small screen: words
are no longer cut off, a server's output stays readable, and a project's buttons
stay in place whatever its state. The project you are on stays in view when you
clear the filter. A system service that is slow to start is no longer reported as
failed. The app also asks again when a file named in your start command changes.

**0.8.0 lets your projects look after themselves.** Tick a
project in its right-click menu and it starts when you log in. That is new, and
has not yet been tried through a real log-out and log-in. The app now finds,
starts and stops Docker Compose projects and plain PHP projects, if Docker and
its Compose plugin are installed. Stop deletes nothing, so a database keeps its
data. It recognises Laravel, Rails, Django, Hugo, Jekyll, ASP.NET Core, Astro and
Go projects, each with its start command and port. A note tells you when a server
stops on its own, and a starting project says how long it usually takes. You can
choose a project's start command yourself, and add your own menu entries to each
project: open a file, open a page, or run a command. You can make your own colour
theme, import one and share it, and your preferences travel with an exported
profile. Start, Stop and Restart report what really happened, and a damaged file
or a network drive that stops answering no longer freezes the app. A yes to a
command covers only what you were shown, and the app asks again when the files
behind it change.

**0.7.0 added a tray icon.** Closing the window keeps the
app watching your projects; Quit in the tray or the File menu closes it for good.
Stop all stops every server at once, and the app picks up where you left off next
time. It can start when you log in. Each running project shows how hard its server
is working, in CPU and memory. You can find a word in a server's output and copy
its last error. The Update window opens big enough to read, and lists every
version you skip over. It also fixes a dozen smaller problems, including settings
that stopped saving near their size limit, a long output line stretching the
panel, and a change being undone by a profile import.

**0.6.1 keeps the window still.** Messages about the whole
app, and the update offer, appear in a box at the foot of the window that is always there and never
changes height, so the project list no longer moves when a message comes or goes.
Empty, it says "No notifications." The AppImage is now built and tested with no
permission to change a published release; a separate step, which runs none of
the project's code, attaches it.

**Before that, 0.6.0 made the app update itself.** Each time the AppImage starts,
it checks GitHub for a newer version, offers it, and says what changed. Nothing
downloads until you click Update now, and the app checks that the author signed
the download before it replaces itself. Settings > Preferences turns the check
off. The output panel no longer freezes when a server prints a flood of lines,
and a script that compares a port, such as `if port == 8000`, is no longer
mistaken for the port it uses. Exported profiles always end in `.json`, the port
lookup writes numbers in your language's digits, and no message can forge a line
in the app's log.

**An earlier release made it a download that needs nothing installed first.** Each
release now carries an AppImage: one file that runs on 64-bit Linux without
Python or Qt. Make it executable and double-click it. Every AppImage is started
on a clean machine before it is attached to the release. The app also installs
much smaller from source now. It uses a slimmer Qt package that leaves out a web
browser engine and a PDF library it never used.

**An earlier release lets you read each server's output inside the app.** Press
Ctrl+L, or choose View output, and a live panel opens under the list. A failed
project gets a View output button, so you can see why it stopped without opening
a terminal. Alt+E jumps to the last error, and Alt+O shows only errors. This
release also fixes many smaller problems: opening the app again now brings its
window to the front, Open goes to the port a server really uses, and quitting
and reopening straight away works. It also improves keyboard and screen-reader
use.

**Another made ports dependable.** A start refused because the port
is taken now names the program taking it. View → What's using a port... tells
you what is listening on any port. You can change the port a project starts on,
and the app suggests a free one. Quitting the app no longer stops the servers it
started, and reopening it still knows which ones are its own. Settings and the
project list no longer lose entries when saved. Stop, Restart and Open in
browser are refused if a different program took over while you were reading the
warning.

## Installing it

Download the AppImage from the
[latest release](https://github.com/milnet01/LocalWebServerManager/releases/latest),
make it executable, and run it. It needs a system at least as new as Debian 12
(glibc 2.36).

A copy of 0.5.1 or earlier has no updater, so download the latest release by
hand once.
After that, the app offers each new version itself.

You can still install it from source instead, as the README's
[Install](https://github.com/milnet01/LocalWebServerManager#install) section
explains. That needs Python 3.13 or newer and a tool called `uv` to fetch its
dependencies. A script puts it in your application launcher afterwards, writing
only inside your own home folder and needing no password.

## Where it stands

Early days, but it runs — the window opens, the lights are live, and Start, Stop,
Restart and Open all work. The first release is out, but it is an early one, so
nothing is promised to keep working from one release to the next.

It targets KDE Plasma on Linux. Remembering and restoring the window's position
needs KWin specifically, because under Wayland an application is not allowed to
place its own window; on other Linux desktops that one feature degrades to opening
at the remembered size wherever the compositor puts it, and everything else is
ordinary and portable. Windows in particular is unlikely — it has no process
groups, which is the mechanism the whole start-and-stop design rests on.
