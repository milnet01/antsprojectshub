Vestige is a program for walking around 3D spaces on your computer. You move with
the keyboard and mouse or a game controller, in first person, the way you would in
a video game — except the spaces are ones you build yourself.

It started as a way to explore reconstructions of historical buildings. The first
targets were the Tabernacle and Solomon's Temple: structures described in detail in
text, which almost nobody has ever seen at full size. Reading measurements is not
the same as standing in a room. Vestige grew from that into a general-purpose engine
for building and inhabiting 3D scenes.

## What it does

It is one program with two halves, and the **Esc** key swaps between them.

- **The editor** is where you arrange a scene — place objects, light them,
  and undo it all when you change your mind.
- **Walkthrough mode** drops you inside it. W A S D and the mouse, left Ctrl to
  run. You start out flying: Space goes up, left Shift goes down, and G switches
  between flying and walking on the ground. Xbox and PlayStation controllers work
  too.

The rendering is the part most of the work has gone into. Realistic materials that
respond to light the way real surfaces do, shadows from the sun and the nearest
lamps, bounced light so a red wall tints the floor beside it, volumetric fog and
god rays through windows, and around a million individually simulated blades of
grass that cast their own shadows. The demo meadow ships with its trees, pond
lilies, shrubs and rocks. It sits under a real cloudy sky, with the sunlight
matched to it. Moving clouds, weather and time of day are planned.

Underneath that: a full physics engine and skeletal animation for characters.
Its cloth simulation hangs and settles the same on the graphics card as on the
processor. It is not yet in the free demo scene. It can map where a character is
able to walk in a scene.

Animated characters can walk a saved route in Play mode, with footsteps that suit the
ground. They do not steer round walls or stop at ledges yet. Faces can show
expressions, blink, look at things and move their lips in time with speech. In Play
mode you can pick up, throw, freeze and break objects that are set up for it.

Its sound system is built: walls muffle sounds, each space can have its own echo,
background sound can change with the place and the time of day, and spoken lines
can carry captions. The demo meadow has wind, birdsong and insects, and the editor
has an Audio panel for mixing sounds and setting up sound zones.

There is also an early visual scripting editor, for wiring behaviour together as
connected nodes. It is not finished: scripts built there do not run inside a scene
yet.

## Getting a look at it

You do not need to build anything. Every release has ready-to-run downloads —
a `.zip` for Windows, an AppImage or a plain archive for Linux. Unpack it, run it,
press **Esc**, and you are walking.

Two things worth knowing before you do. **Windows will warn you the first time**;
the build is not code-signed, because a certificate costs money this project has
not spent. Click *More info* → *Run anyway*. And **your graphics driver needs to
support OpenGL 4.5** — if it refuses to start, updating the driver fixes almost
every case.

**If you have 0.1.76 to 0.1.79 on Windows, update by hand this once.** The Update button
in those versions closes Vestige and leaves you on the old one. Nothing is lost, and you
can start it again. Download the Windows zip and unzip it into a new folder, then copy
over any files you added under `assets`. From 0.1.80 the button works. Linux was not
affected.

## Where it stands

It works, and it is genuinely early. The engine hits its target of 60 frames a
second on mid-range hardware. Quality presets and a render-scale setting let older
graphics cards keep up. The parts that make a scene look right are built: lighting,
shadows, physics, animation, vegetation. The sound system is built too. The in-game menus work, including graphics
settings players can change. Start Vestige with `--player` to see them: it plays
the scene as a finished game would, and **Esc** pauses.

What is missing is most of the game-making layer. There is no networking and no
multiplayer. Scripts do not run yet. It is also not a Unity or Unreal
competitor and is not trying to be: no asset store, no scripting language, no
marketplace.

**If you have 0.1.77, update.** In that version, clicking Cancel in the "Unsaved
Changes" box could close the editor and lose everything since your last save. 0.1.78
fixed that. 0.1.79 safely refuses damaged or hostile model and picture files; some could
crash 0.1.78.

You can also make simple 2D games from starter templates; more is planned. If you made
2D scenes in 0.1.78 or earlier, check them after you update: collisions work differently
now, and the editor's Console names the objects to look at. Tiles can be painted straight
into the view, with undo.

**Check 3D scenes from 0.1.79 or earlier too.** 0.1.80 corrects how large some figures are
drawn, how strong sun shafts are and which camera Play uses. If you had adjusted a scene to
make up for those, set it back. The [release notes](https://github.com/milnet01/Vestige/releases/tag/v0.1.80)
list what to look at.

The game menus are in nine languages, chosen on the in-game Display settings page and
remembered for the next start. They fit any window size and can be used by keyboard
or by game controller alone. A controller's sticks and triggers can be given other jobs.
The editor itself is in English.

The editor's Settings window has accessibility settings: larger text, reduced motion,
keys you can remap, and a colour-vision filter that shows the scene as people with three
kinds of colour blindness see it. The game's own Settings have Audio, Controls and
Accessibility pages too. A photosensitive safe mode in the editor's Settings (off by
default) caps how bright bloom and particle flashes can get, with sliders for
flash strength, camera shake and strobe speed.

**macOS is not supported and will not be.** Apple caps OpenGL at 4.1 and Vestige
needs 4.5. Vulkan is on the long-term roadmap, and would change that answer.

Vestige is MIT-licensed and will stay that way. It is developed openly with AI
assistance, which is disclosed rather than hidden.
