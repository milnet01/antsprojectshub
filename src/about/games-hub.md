Twenty-two games in one window, sized to sit beside whatever you are actually doing.
Every game shrinks to about half a 1080p screen, so it fits next to a browser or
an editor rather than covering them. It is built for the five minutes between
things, not for an evening.

## What is in it

**Board games against the computer**: Chess — with castling, en passant,
promotion and every draw rule properly enforced — Draughts with compulsory
captures and multi-jumps, and Reversi, at three strengths each. Sea Battle is a
hunt for a hidden fleet, with an easy and a hard opponent. Noughts and Crosses
also lets two people play at the same screen.

**Card and tile games**: Hearts, four-handed against three computer players to
100, at three strengths; partnership Canasta, two against two, with classic
rules plus a house set you can edit; and four-player Mahjong, by Hong Kong,
Chinese Official or Japanese Riichi rules, with every part of a winning score
written out in words.

**Patience**, four ways: Klondike (draw one or draw three), Spider in one, two
or four suits, FreeCell, and Pyramid.

**Puzzles**: Minesweeper at three field sizes, generated Sudoku with pencil
marks, 2048, Mahjong Solitaire with large tiles, and Twisty Cube, a puzzle you
turn layer by layer in six shapes. Each of its colours carries its own mark, so
you never have to tell them apart by colour alone.

**Arcade**: Snake; a pinball table with missions and multiball; Hold the Line,
where you defend a city from waves of attackers; and Ruin Runner, a run through
jungle ruins, seen from the side or from behind.

## The bits that matter in practice

**Hints that teach.** In Chess, Draughts and Reversi, the first press of Hint
shows where to look, the second shows the move, and the third says why. Sudoku
names the trick to use, and Minesweeper says which numbers settle a square. The
four patience games show a move and say why it helps. In Twisty Cube, a guide
walks you through solving the 3×3, one turn at a time.

**You can ask for a fair deal.** Minesweeper can give you only fields that never
need a guess. Klondike and FreeCell can give you only deals that can be won.

**It remembers where you left off.** Close the window mid-game and every game but
the arcade ones comes back exactly as it was — Chess brings back the board *and* the
move history, so Undo still works; Canasta brings back the whole table, every
hand, the melds, the pile, the stock, the scores and the rules in force. There is
no save button. It simply happens. Finish a game and nothing is kept, so you never
return to a board you have already won.

**Getting around is quick.** A Games menu goes straight from one game to another,
without going back to the tiles. A game you left half-played is marked *In
progress* on its tile and in the Games menu, and the board says so when it
resumes. Buttons above the tiles show one kind of game — Board, Cards, Puzzle,
Arcade — or your Favourites. Click the star on a tile, or press F, to make it a
favourite. Both choices are remembered.

**The window stays the size and place you leave it.** A game that needs more
room, such as Canasta, widens it while it is open and gives your size back
after. Your settings are remembered too —
Minesweeper reopens on the difficulty you last played, Canasta on the rules you
last used.

**Best scores are kept** for most games: games won, fastest clears, fewest moves,
highest totals.

**Minesweeper, Sudoku and Twisty Cube can be paused**, which stops the clock and
covers the board, so being interrupted costs you nothing.

**The Large switch in the toolbar makes every game easier to read.** Most games
spell out how play stands in large words on the table itself. Canasta draws bigger
cards and bigger dialogs, Sudoku draws bolder pencil marks, and Pinball enlarges its
score strip. On the board games the keyboard cursor gets thicker, and on 2048, Chess
and Minesweeper the numbers and labels grow.

**In Hearts, Canasta, Chess, Draughts and Reversi, a soft gold light settles on
whoever's turn it is**, so you can see whose move it is without reading anything.
When the turn passes, one light fades out as the next fades in. The light is a
soft glow around their place at the table, and it grows stronger with Large
switched on.

**The board games and the card games play from the keyboard**, and so does
Minesweeper. In Chess, Reversi, Draughts and Minesweeper the arrow keys move a
cursor round the board, and Space or Return plays the square under it. In the card
games the arrow keys move a gold cursor between the piles, Space lifts a card and
Space puts it down, and Escape puts it back. The cursor is a slim outline, and only
appears once you use the keys.

**Every game shows its moves instead of jumping to the result.** A chess piece
slides to its square, a draughts jump travels hop by hop, and Reversi's captured
discs turn over one by one. Cards fly to where they go, and a new game deals in
motion. Any click or key finishes a deal still running.

**You choose how lively it looks.** One setting turns the shaking, flashes and
bursts to Full, Gentle or Off.

**Every game explains itself.** Press F1 for its rules and its controls.

**Klondike, Spider and FreeCell move cards by clicking as well as dragging.** Click
a card to pick it up, then click the pile it should go to.

## Getting it

The downloads above are one file each, with nothing to install. On Linux it is
an AppImage: allow it to run, then double-click. On Windows, unzip it and run `gameshub.exe`. Each download carries
its own copy of everything it needs, including the graphics toolkit, so it runs on
a machine that has never had it.

**Windows will warn you the first time** — "Windows protected your PC" — because
the build is not signed. Click *More info* → *Run anyway*.

**On Linux you can install it as a package instead**, and get new versions with
your system's updates. There are packages for openSUSE Tumbleweed, Fedora 45,
Debian 13 and Ubuntu 26.04 in its
[repository on the openSUSE Build Service](https://download.opensuse.org/repositories/home:/milnet:/games-hub/).
On Tumbleweed:

```bash
sudo zypper addrepo -f https://download.opensuse.org/repositories/home:/milnet:/games-hub/openSUSE_Tumbleweed/home:milnet:games-hub.repo
sudo zypper install gameshub
```

**The AppImage needs a reasonably recent system**: Ubuntu 24.04, Fedora 40,
Debian 13, Tumbleweed or newer. Older ones will refuse to start it, and building
from source is the way round that.

## Where it stands

Thoroughly playable. Pick a game from the grid; `Esc` goes back. Each
game puts its own controls on the toolbar beside it. Settings → Preferences holds
every app-wide setting in one window, such as sound, volume, the Large switch and
how lively the effects are.
