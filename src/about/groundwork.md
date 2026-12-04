Groundwork sets up a fresh openSUSE install the way you want, in one sitting.

## What it does

It checks the computer first, then offers choices level by level:

- **Essentials:** system updates, media codecs, Flatpak and Flathub, and
  hardware drivers only where your hardware needs them.
- **System setup:** snapshots, firewall, firmware updates and laptop power.
- **Configuration:** computer name, remote login, and the clock for dual-boot.
- **Extras:** popular apps, gaming, developer tools, a backup tool and fonts.

Nothing changes until you press Apply, and it asks for your password once.
Each choice is an on/off switch. Colour themes, dark and high contrast among
them, follow the desktop's light or dark unless you choose one, and your choice
is remembered. After a run, "Back to my choices" lets you pick more without
restarting.

Four switches are for developers. "Claude Code" installs Anthropic's coding
assistant, which needs a paid Claude plan to use. "Tools for Claude Code" installs
ripgrep, Git and code checkers. "openSUSE Build Service tool" installs osc, for
building and publishing packages on OBS. "tree-sitter" installs tree-sitter with grammars for common
languages. Tumbleweed and Slowroll get more grammars than Leap, which lacks
some. Switching on Ants Terminal switches tree-sitter off, since Ants Terminal
includes it, and the row says why.

## Carrying your setup to a new install

Groundwork lists what is set up on this computer and lets you keep or drop each
part. It saves the result to one file, such as on a USB stick. On the new install,
start from that file: your software sources, programs, Flatpak apps and app
settings come back in one run. The file can also carry system-wide settings:
firewall rules, printers, extra drives and shared folders, each with its own
switch. Settings that hold saved passwords or keys start switched off and warn
you. Sign-in folders for Claude Code, OBS, npm, PyPI and Cargo count as these.

It can also copy your GitHub projects to the new computer. It installs git and
gh if needed, and signs you in with a code in your browser. It lists your
projects with a switch each, then copies the ones you keep into a folder you
choose.

## Sharing folders and connecting drives

Groundwork can share folders with other computers at home. List the folders,
and choose for each whether people may only look or may also add, change and
delete files. Anyone on the network can open a shared folder with no password,
and the app says so. System folders and your whole home folder are refused.

It can also connect your other internal drives every time the computer starts.
They appear in `/mnt`, named after their labels. USB and Windows drives are left
out.

## Preparing a drive for openSUSE

Groundwork can lay out a drive before you install openSUSE: a whole drive, or
the free space beside Windows. It then lists what to choose for each partition
in the installer. A drive in use cannot be chosen. Nothing is written until
you switch on "I understand".

On a live system, started from a USB stick or a disc, Groundwork does not
check or set anything up, since nothing there lasts a restart. Its first page
says so.

## Looking after the computer afterwards

Groundwork also keeps a computer running well once it is set up:

- **It stays responsive when memory runs out.** The most memory-hungry app is
  closed before the desktop freezes. A small recorder notes what was using
  memory, so the cause of a freeze can be found afterwards.
- **An emergency keyboard escape.** A frozen computer can be restarted safely
  from the keyboard instead of the power button.
- **It starts sooner.** The boot menu waits 3 seconds.
- **Smoother day to day.** Less eager swapping, a smoother setting for
  spinning hard drives, a 1 GB cap on the system log, and a calmer wake from
  hibernation.
- **Hibernate instead of sleep**, for computers that do not wake properly
  from sleep. It turns sleep off and keeps hibernate, using one settings file
  in `/etc/systemd/sleep.conf.d/`. Deleting that file undoes it. It is offered
  only where Secure Boot is off and the computer already wakes from a swap
  partition at least as large as its memory. It never changes start-up
  settings.

It can also set up virtual machines, game controllers and GameMode, video
acceleration on AMD graphics, NumLock on at login,
[Ants Terminal](/p/ants-terminal.html) as the terminal, and
[OneUp](/p/oneup.html), a one-window update app. OneUp and Ants Terminal
are offered on Tumbleweed and Leap 16. Media codecs come from Packman's full repository, so
videos and music play everywhere, in the browser too.

## Where it stands

It is still in beta. It installs as an openSUSE package, from its own
repository for Tumbleweed, Slowroll and Leap 16.0. Add the repository for your
system, then install it with zypper. On Tumbleweed:

```bash
sudo zypper addrepo -f https://download.opensuse.org/repositories/home:/milnet:/groundwork/openSUSE_Tumbleweed/home:milnet:groundwork.repo
sudo zypper install groundwork
```

On Slowroll or Leap 16.0, replace `openSUSE_Tumbleweed` with
`openSUSE_Slowroll` or `openSUSE_Leap_16.0`. The AppImage is still there for
anyone who prefers it: a single file that runs without installing anything.

On an older Leap, the message it shows now names Slowroll too, beside Leap 16
and Tumbleweed. It speaks
English and fourteen other languages, each marked as a draft until a fluent
speaker has checked it.

Groundwork is an independent project, not an official openSUSE or SUSE
product, and is not endorsed by the openSUSE Project or SUSE.
