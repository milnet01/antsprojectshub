Most people who want a website of their own end up renting one. You pay a
monthly fee, you write inside somebody else's box, and the box changes under
you — a new editor, a new price, an advert beside your words. The free way out
is to publish plain files to a hosting service like GitHub Pages, which costs
nothing and is fast and reliable. The catch is that it expects you to be
technical.

Pressless is that free route with the technical part taken away. It runs on
your own computer and opens in your normal browser. You write an entry, watch
it take shape as you type, and press one button to put it on your site.

## Your site, one part at a time

Pressless opens on Your site. It has a tile for each part of your site: pages,
journal, look, menu, files and visitors. Each part has its own screen, and
Publish and Undo sit at the top. A line says how many of your changes are not
on the site yet, and which Press to site button sends each one.

## Your writing stays yours

Every entry is an ordinary text file in an ordinary folder on your own
machine. You can open one in Notepad. You can copy the folder to a memory
stick. If you delete Pressless tomorrow, nothing you wrote goes with it — the
files were never inside the app, and there is no export button because there is
nothing to export from.

There is no Pressless account to make and no Pressless password to lose.
Pressless asks before sending anonymous usage reports, which never include
your writing or your site's address. It sends its log only when you press
Send my log after something goes wrong.
What it does with your information, including what it reads from Google and
GitHub, is in [Pressless's privacy policy](/p/pressless/privacy.html).

## It is not a host

This matters more than it sounds. Pressless never talks to your visitors and
is not reachable from the internet — it is a program on your desk, not a
service. Your visitors are served by a hosting service that does that job
properly. Pressless just hands it the finished pages.

That service is GitHub Pages or Netlify, two free hosts. Setup asks where your
site lives, and a site already on GitHub can move to Netlify from Settings.
Undo and your own domain name work on both. Before each publish to Netlify,
Pressless says how many of Netlify's monthly publishes you have used.

## Shape your whole site

Pressless now lets you shape your whole site, not just your journal. You edit a
page by typing straight onto it, as it will look, and add ready-made sections:
headings, paragraphs, pictures, columns, buttons, video, music and downloads.
Drag a section into place with the mouse, or move it between columns.

A video, music or download section takes a file you upload: a song, a video,
a PDF, a ZIP or a text file, up to 50 MiB each. A Files screen lists every
uploaded file and the pages that use it.

Add, rename and remove pages, and the menu keeps up by itself. A renamed page's
old address still works. Change the header, footer and menu in the same editor,
without code.

Pages can also hold ready-made interactive pieces: a picture slideshow,
questions that fold open, a picture that enlarges, a countdown.

## Your site's own look

Choose from eight layouts: Sunrise, Meadow and Harbour, plus Studio for a
portfolio, Market for a small business, Stage for a musician or band, Commons
for a club or community, and Letter for a plain document. Any layout can wear
any of eleven colour styles.

A Look screen sets your site's colours, fonts, text size, page width and
layout, with a live preview as you change them. Colours are set for light and
dark, and a text colour that is hard to read is warned about. Anyone who knows
CSS can add their own, to one page or to every page. A saved look waits until
you publish it from the Look screen, which shows what will change first.

New sites made from the Sunrise, Meadow or Harbour starter looks turn dark for
visitors whose computer is set to dark. You can also choose your site's icon,
shown in a browser's tab, and the picture shown beside a link to your site
when someone shares it.

## More than one site

One copy of Pressless can look after several websites. A Sites screen lists
them, starts a new one and opens another. Each site keeps its own writing,
settings and publishing key.

A whole site saves to one file, which opens again as a site on this computer
or another. The file never holds your publishing key. A step-by-step guide
moves Pressless to a new computer. Every day, Pressless backs up each site by
itself and keeps the last seven backups, beside the program or in a folder you
choose.

## Bring in a site you already have

Setup lists the sites already in your GitHub account. Tick one to bring it in,
instead of typing its name. A site whose build script publishes it to a branch
such as gh-pages can switch to Pressless too, and its address stays.

A folder of web pages comes in as it is: choose the folder itself on Import's
folder step. A ZIP file of it still works.

A site with its own stylesheets can use the Look screen. Keep them and add your
own CSS on top, or switch to a Pressless design.

## Bring your WordPress site in

When you set up a new, empty site, Pressless offers to bring a WordPress site
in: its posts, pages, menu, comments, photographs and files. It shows you how
to make WordPress's export file, then copies each photograph and file from your
old site while it is still online. Anything you had not published arrives as a
draft. At the end, a report lists anything that did not come across.

Lists, links and italics come across too. One broken comment, missing
photograph or unreadable date does not stop the import, and an import that
does stop loses nothing. A downloaded file can never be written outside its
own folder.

## Let an AI app help

An AI app on your computer can write and edit your site through Pressless.
Claude Desktop and Claude Code are the two it gives steps for. You ask the app
in your own words, and it makes the change in Pressless.

It is off until you switch it on. Click AI helper on Your site, then Switch
on. One button connects Claude Desktop, and the screen gives the steps for
Claude Code.

Nothing is published, undone or put in the bin until you click "Yes, do it" in
Pressless. The app cannot reach your keys, your settings or any page's code.
Pressless's messages to the app read naturally in a chat and use the names on
its own screens. On Windows, the AI helper's key file can be read only by you.

## What it does today

- **Edit a journal entry as it looks.** Click a paragraph on the page and
  type. Bold, italic, links, colour, photographs and quotations sit in a
  panel beside it.
- **Or type simple marks instead.** Show me the marks switches to a writing
  box. A cheat sheet sits under it, with a page to print.
- **Show you the real page while you type**, rendered by the same code that
  builds the live site, so what you see is what gets published.
- **Dim the preview in a dark look**, so a bright site does not glare at
  night, with a tick box to see its true colours.
- **Save as you go.** Your words save themselves a moment after you stop
  typing. A change to an entry that is already live waits in a separate copy
  until you publish it.
- **Publish in one press.** If publishing fails, your files go back to how
  they were and you are told what to do next. A new site that is refused a publish says what to do next. Pressless refuses to replace
  your site with an empty one. Before anything goes live, it shows which
  pages will change, with Publish now or Not yet. A large site publishes
  using far less memory than before.
- **Undo the last publish** in one step, when a change turns out wrong. A
  page you had just added comes off your site too, and waits in Pressless;
  nothing is deleted.
- **Open your site in one click.** View your site sits in the top bar, and
  appears again after you publish and at the end of setup.
- **Add photographs** from the editor, including AVIF ones. Pressless keeps your original
  untouched and puts the picture where you were typing. For JPEG XL
  photographs, click Add JPEG XL support once: Pressless downloads the JPEG XL
  project's own decoder (about 5 MB) and checks it every time. Visitors get a
  WebP copy, which every browser shows.
- **Remember your choices between visits**, such as the last page you
  opened. They stay on your computer.
- **Show a page's code in colour**, in colours that stay readable in every
  theme.
- **Start a new entry from a template.**
- **Change a published entry's address** without breaking links people have
  shared: the old address sends readers on to the new one.
- **Throw an entry away**, after being asked first; Undo brings it back.
- **Show a number that keeps itself up to date**, such as the years since a
  date, worked out each time you publish.
- **See who is reading.** Connect Pressless to your Google Analytics once,
  and the visitors screen shows who is reading. Open it for the last 7
  days, 4 weeks or 12 months: how many people read your site, each day's
  readers, which countries and provinces or states they are in, how they
  found you, and which pages they read most. If Google cannot be reached, it
  shows the last numbers it had and says how old they are.
  If you look after more than one site in Google Analytics, you can switch
  which one Pressless shows from Settings, without signing in to Google
  again.
  Turning visitor numbers off deletes the Google key and the saved figures
  from your computer, even when Google cannot be reached. A Privacy link on
  the visitor-numbers page and in Settings opens Pressless's privacy policy.
- **Update itself.** It looks for a new version when it starts and installs
  only a release signed by its maintainer. From the next update on, the offer
  lists what is new in every version since yours. On Linux, Pressless comes
  back in the same terminal window after an update, so Ctrl+C and closing
  the window still stop it. After Restart or Update now, your open Pressless
  tabs keep working, and the tab you pressed it in goes back to Your site by
  itself. A new tab opens only if none comes back.
- **Choose how Pressless looks** from a picker in its top bar: light,
  dark, two high-contrast looks, and playful looks inspired by games,
  films and TV. Your choice is remembered. A text-size setting makes
  Pressless's own screens up to twice as large.
- **Say which version you have**, on an About page that also says
  Pressless is independent of GitHub, Google and WordPress.
- **Keep Settings short.** Settings is a list of sections, each saved on its
  own.
- **Open a manual from inside Pressless.** Help, in the bar at the top of every
  screen, shows how to do each task, with pictures and short captioned videos.
  A search box narrows the tasks as you type. It needs no internet.
- **Explain every problem in plain words** — what happened, what it means for
  your site, and what to do about it.

## Where it stands

**Pressless is ready for everyday use, on Linux and Windows.** On Linux,
download the file and run it. On Windows, download the zip, extract it, and double-click
`Start Pressless.bat`. There is nothing to install first — no Python, no
compiler, no command line.

Pressless speaks English, Spanish, Afrikaans, French, German, Portuguese,
Italian, Dutch, Russian, Polish, Ukrainian, Chinese, Japanese, Korean, Arabic
and Hebrew. Arabic and Hebrew read right to left. It follows
your computer's language, and you can choose another under More, Language.
Each site can have its own language for its dates and words.

While it runs, a Pressless icon sits by the clock (the notification area on
Windows, the system tray on Linux). Click it to open Pressless again after
closing the browser; right-click it to restart or stop Pressless.

Every long job shows how far it has got. While Pressless downloads your site,
sends it to GitHub, builds your pages or packs and unpacks a site file, a bar
and a running count show progress (for example "120 of 480 files, 3.2 MB of
14.0 MB"). Every button that does something says so at once, and turns off
until it is done.

Pressless 1.3.0 adds Netlify as a second home for your site, and eleven
languages. An entry can link a file Pressless keeps, such as a song, and the
editor flags a linked file Pressless does not hold. Imported blogs with
non-Latin addresses keep them.

Pressless 1.2.2 made everyday work much faster and steadier. Publishing
many photographs is about four times faster, and Pressless uses less memory
on a small laptop. Talking to GitHub is several times faster: setup's reads
went from about 27 s to 4 s, and taking in a site downloads it once, not
twice. When a publish is too big for GitHub's hourly allowance, Pressless
waits it out with a countdown instead of failing. Embedded YouTube videos
have a title in your site's language, for screen readers.

When something goes wrong, the failure page and Report a problem carry a
Send my log button. It says what goes and where, and sends nothing until you
press Send. It also warns that a log can hold Google's own short error
message, which can name your Analytics property or YouTube channel. Pressless's log then goes privately to the developer, and you get
a short reference to quote.

Pressless keeps everything in a folder called `Pressless-data`, right beside
the program. So put the program where you want your writing to live before
you first start it.

Pressless can now start someone with no website at all. Setup walks you
through GitHub step by step and signs you in with a short code, with no keys
to copy. You pick one of eight layouts, and your site is live. A
short finish-setting-up list then ticks off each step once you have really
done it, for a site you bring in too. A second site
reuses your GitHub sign-in. On Windows, setup no longer starts over after a step when a virus scanner holds its progress file for a moment. To use your own web address, a wizard shows only
the settings that address needs. When setup is done, Pressless offers to put
itself in the Start Menu (on Linux, your app menu) and on the desktop.

If a console window (a plain text window) opens alongside the browser, leave
it open while you work: closing it stops Pressless.

Pressless can start on a port you choose (the number at the end of its
address in your browser), by setting `PRESSLESS_PORT`. If
another program already holds that port, Pressless says so plainly.

Google has approved Pressless, so setting up visitor numbers no longer warns
that Google is still checking the app. And after you agree to replace an old
site on GitHub, Pressless no longer shows the warning asking you to do it again.

On Windows, the page beside the editor no longer goes blank now and then, and
publishing no longer fails the same way. One file with a path too long for
Windows no longer stops a bring-in, and closing Pressless's window shuts it
down properly. A new site with the journal turned on
can publish its pages before it has any entries.
