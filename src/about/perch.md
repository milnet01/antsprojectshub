Perch stops you dragging the same windows into the same places every single day.

It sits in your system tray and quietly remembers where each window lives — which
screen, which spot, what size, which virtual desktop — and puts it back there when
the window reopens. Open your editor and it lands on the left half of your second
monitor, the way it always does. Plug your laptop into your desk and Perch
switches to your desk setup.

## What it does

- **Remembers every window** — position, size, monitor and virtual desktop — and
  restores it on reopen.
- **Snap presets** from the tray: left or right half, the four quarters, centre,
  and maximise on this screen. Add your own.
- **Hotkeys** — snap the focused window with a keyboard shortcut. Choose your own,
  or press *Load suggested bindings* for a ready-made set.
- **Named layouts** — flip the whole screen between your "coding", "media" and
  "writing" arrangements in one click. Save the windows as they are now as a new
  layout from the tray, and *Revert layout* undoes the last one you chose.
- **Rules** — *always open Firefox on monitor 2, maximised*, and it just happens.
  A rule puts the window on the monitor it names, in the right spot, and the
  window stays put when its title changes. Pixel positions in a rule count from
  that monitor's own edge, so a rule written for a second monitor in an
  earlier release may need its numbers adjusted. If a monitor you chose is not
  connected, a yellow warning sign appears beside its name and the rule is kept.
- **Docked and laptop profiles**, so windows land differently at your desk than
  they do on the train.
- **An exclusions list** — name a splash screen or a small dialog, and Perch
  leaves it alone.
- **Pause Perch** from the tray, and nothing moves on its own until you turn it
  back on.
- **Tidies up after itself** — apps you haven't opened in 90 days are forgotten.
- **Export and import**, so your setup survives a reinstall or moves to a new
  machine.

## Using it

Perch ships as a single AppImage file. There is nothing to install, no
dependencies to chase and no Python to set up: download it, make it executable,
run it. It also comes as a Flatpak, on the same download list. On openSUSE Tumbleweed, Fedora 44 and Fedora 45 you can
[install it from a package repository](https://github.com/milnet01/perch#opensuse-and-fedora-install-the-package)
instead, and it updates with the rest of your system.

The first time it runs, a short setup guide explains that there is nothing you
have to configure. Then it sits in your tray. Right-click the icon for snap
presets, layouts and settings. If your desktop hides tray icons, run
`perch --settings` to open the settings window. A toggle in the settings starts
Perch at login, and you can pick a light or dark look.

## Will it work on your desktop?

Perch talks to your display server through a plug-in backend, and two of them are
finished:

| Your desktop | Support |
|---|---|
| KDE Plasma on Wayland | Full |
| KDE Plasma on X11, or any X11 desktop — Xfce, MATE, Cinnamon, i3 | Full |
| GNOME on Wayland | Not yet |
| Sway, wlroots, Hyprland | Not yet |

The unfinished ones already have a basic backend. Each needs someone to finish
it, and none needs changes to Perch's core.

## Where it stands

Stable, and still being improved. Recent releases make sure windows go
back where you left them:

- The AppImage starts on systems without the Brotli library, where 2.1.0 could
  not start.
- On KDE, a window you move to another virtual desktop is remembered there.
- Rules for the "primary" monitor work on X11 desktops that have not set one.
- Turning your screen off no longer moves your windows.
- On KDE, apps are told apart by their real names, so two apps no longer share
  one remembered position.
- Mini players and other windows whose width or height is fixed are no longer
  stretched.
- The AppImage shows its tray icon again.
- Menus and dialogs are left alone: tray menus no longer open far from the
  click, and dialogs no longer open at title-bar size.
- Quit always quits: Perch no longer keeps running invisibly, or hangs, after
  you quit or log out.
- A password window no longer shrinks its app. Some apps lock by hiding their
  main window behind a small password window, and used to reopen tiny
  afterwards. Perch now leaves windows that cannot be resized alone.
- A reopened window goes back where you left it, reliably, on Plasma Wayland.
- Perch starts again after it crashes or is killed, and stays connected when
  KWin reloads its settings.
- A KDE runtime update no longer breaks the Flatpak.

Linux only for now; a Windows edition is on
the roadmap as a separate track. The Flatpak comes with each GitHub release, and an AUR package is planned. Free and
open source under the GPL-3.0.
