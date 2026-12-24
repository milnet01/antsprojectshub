A full MAME set is about 43,000 machines. Roughly 26,000 of those are arcade games
once the BIOSes, circuit boards and non-arcade oddities are stripped out, and most
of the remainder are near-duplicates: the Japanese revision, the bootleg, the
prototype, the version with the copyright text in a different corner.

Nobody wants 26,000 arcade games. They want the good ones, once each.

MAME Curator does that sorting for you, then lets you argue with its choices.

## What it does

- **Guides you from start to finish.** One question per screen, in large text, from
  choosing games to a finished copy. A *Text size* box is on every page, and at the
  largest size the windows scroll, so every button stays in reach. The
  Library starts simple, and *More options* opens the rest.
- **Reads your MAME set and its DAT file** — about 48 MB and 43,000 machines,
  parsed in around five seconds.
- **Leaves out what is not a game**, such as system files, devices and mechanical
  machines, and adult games too. You can also leave out whole categories, such as
  casino or mahjong, hide compilations, and keep only games in languages you can
  read, under **Settings → Filters**.
- **Picks the best version of each game** from its family of clones, by a fixed
  chain of rules: community ratings first, then parent over clone, then how well
  the driver is emulated, then region, then revision.
- **Lets you overrule it.** Click any game to see its siblings side by side with
  cover art and screenshots, and swap the pick with one click.
- **Finds the artwork.** It uses art ES-DE or RetroArch has already downloaded,
  straight from disk, and you can choose a different picture for a game.
  MobyGames arcade box art is optional, with your own API key. **Settings → Media**
  shows how much space downloaded pictures take and can delete them. Your own files are
  never touched, and it asks first.
- **Shows what a refresh would change.** Refreshing its INI files, the community
  lists it sorts games with, previews the games they would add or remove before
  anything changes.
- **Saves a curation as a named session** — a year range plus preferred genres,
  publishers and developers — so `80s shooters` and `Capcom only` are two clicks
  apart rather than a rebuild.
- **Copies the winners out**, along with any BIOS files they need, to a separate
  folder. Your source set is never touched, and replaced files go to a recycle
  bin rather than vanishing.
- **Writes a RetroArch playlist** on the way out, so the games show proper names
  and descriptions without you renaming a single file. Copying again keeps the cores
  you chose and entries of your own.
- **Wears your colours.** Pick a built-in theme, make your own, or import one somebody
  shared, under **Settings → Interface**. You try it on before you keep it, and the app
  warns about words that would be hard to read. A backup that holds a theme of your own
  needs version 1.6.0 or newer to open.

## Using it

Download one file from the buttons above and run it: an AppImage for Linux, an
`.exe` for Windows, or a `.dmg` for a Mac with Apple Silicon. There is nothing to
install and no terminal. The app opens in your browser and asks three questions, one
per screen: where your games are, where your DAT file is, and which folder to copy to.
Your games then load and the guide begins. Choose *Look around on my own* to leave
it, and *Start here* to come back. You can answer the setup questions again from
Settings, with your answers already filled in.

Two additions make its picks better. MAME's own game list, made with
`mame -listxml > mame.xml`, goes under **Settings → Paths**; without it, versions of one
game show as separate games and BIOS files are not copied. The free community lists
of categories, languages and ratings come from **Settings → Updates**.

On Windows a console window stays open: that is the app running, and closing it
stops the app.

To update, open **Settings → Updates**. It checks for new releases, shows what's
new and downloads the new version for you to open. If an older Linux download could not
open your browser or RetroArch, as happened on openSUSE Tumbleweed, get 1.6.0 or newer.

On an Intel Mac, or if you prefer the source, clone it and run `./run.sh`, or
`run.bat` on Windows. That checks you have Python 3.12 or newer and
installs everything else it needs. The first time, it asks for your folders.
A copy cloned with git updates itself from the same Updates page, and can go back to
the version before.

There is a command-line route too, including a dry run that reports what would be
copied without copying anything.

You supply the MAME set and its matching DAT — those are not included, and are not
something this project distributes.

## Where it stands

Version 1 and stable. Version 1.7.0 fixes choices that could get lost: two quick changes
in Settings are both kept, and the cart follows the version of a game you pick. The
Library also no longer skips games while you mark them as reviewed.

It runs entirely on your own machine: no telemetry, no
analytics, no cloud sync, and the ban on adding any is enforced by an automated
check rather than good intentions. You need a browser; the download carries
everything else. MIT licensed.
