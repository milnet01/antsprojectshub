# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
The site deploys continuously from `main` rather than in numbered releases,
so dated sections stand in for versions. Planned work lives in
[ROADMAP.md](ROADMAP.md).

## [Unreleased]

### Added

- **Each weekly post now gets a picture for its copies on Patreon and PayBru.** It shows the post's
  title, the date and how many releases came out that week. A short list of tags comes with it.

- **Games Hub's page plays a second video, showing what is new in 1.2 to 1.4.** The full trailer stays first.

- **Games Hub's page has four new pictures**, of Ruin Runner, Sea Battle, Twisty Cube and four-player
  Mahjong. The six it had are retaken from version 1.4.0.

- **Tinbox's page covers 2.7.0**: the offline check for leaked passwords, files attached to an entry, and
  how to move from an old Rolodex download, which can no longer update itself.

- **DOOM Ants' page covers 0.9.0**: the new Ultra art, choosing your own keys, the controller's weapon
  wheel and the automatic resolution.

- **Ants Terminal's page has a What's new video for 0.7.115 to 0.7.118**, and two new pictures: the
  File Map and a commit opened from the terminal.

### Changed

- **Vestige's page covers 0.1.80, and corrects its Windows update advice.** The Update button does not
  work in 0.1.76 to 0.1.79, so Windows users of those versions download the new one by hand once. The
  page said it worked from 0.1.77.

## 2026-12-30

### Added

- **The private dashboard can turn its single-key shortcuts off**, in the shortcuts list. Its Find box
  and "Order by" list have edges that are easier to see.

- **The private dashboard's Queue tab has a Progress column.** It shows how far each running job is, such as "2 of 3 tasks completed", with a bar above the words. A job that gives only its current task's progress gets a thinner, dashed bar marked "current task only".

- **The private dashboard's Queue tab counts the jobs completed on each of the last 7 days, under the running jobs.** A job counts once, when it finishes successfully.

- **Album Builder's page plays a second video, showing what is new in 1.3.** The full trailer stays first.

### Changed

- **Snatch's page covers 1.7.0, and asks people with 1.6.0 to update**: in that version, saving only
  the sound could delete a video saved from the same link.

- **demoreel's page covers 1.1.0**: a window for recording without commands. Two new pictures and a
  "What's new" video, under the full trailer, show it.

- **Vestige's page covers 0.1.79, and asks people with 0.1.77 to update**: in that version, clicking
  Cancel could close the editor and lose unsaved work. It also says to check older 2D scenes.

- **Vestige's page covers 0.1.77**: characters that walk, faces that move, and safer saving. It tells
  Windows users of 0.1.76 how to update by hand this once.

- **Ants Terminal's page covers 0.7.118**: the File Map, and a full list of what the app looks up
  online by itself.

- **Tinbox's page covers 2.5.0**: tags, expiry dates, QR codes, an emergency sheet and locking when
  the computer sleeps. It asks you to update before restoring a backup, which did not work from 1.4.0
  to 2.4.1.

- **The moving glow and the coloured title come to rest after five seconds.** They moved for as long
  as a page was open, which makes reading harder for some people.

- **The privacy page says a release note may show a picture from another website**, which then sees
  your IP address.

- **The weekly post covers only work that is already public**, and needs a checked claim for every
  section. Its AI sessions can read only this site's folder and the projects it covers, and it stops
  when other commits wait to be pushed.

- **Dependencies: marked 18.4.4, sanitize-html 2.19.0 and domutils, which had a known security
  fault.** One GitHub Action is updated too.

- **MAME Curator's page covers 1.7.0**: deleting downloaded pictures, answering the setup questions
  again, and large text that fits.

- **Album Builder's page covers 1.4.0**: copying to a USB stick, swapping playlists, and advice to
  remake reports made from other people's song files.

- **MAME Curator, Tinbox and Snatch each have a "What's new" video**, under the full trailer.

- **Games Hub's page covers 1.4.0**: eight more games, hints that say why, and packages for
  four Linux systems.

- **MAME Curator's page covers 1.6.0: colour themes of your own, and copying again keeps your RetroArch playlist.** It asks Linux users whose browser did not open to update. Five pictures are retaken on 1.6.0, and a new one shows the simple Library.

- **finbreak's page covers 1.2.0: safer backups and restores, and a currency for each
  account.** It asks Windows users to update, because some restores put back a damaged
  vault. Four pictures are retaken on 1.2.0.

- **RetroArch's page lists three more changes official RetroArch accepted in December.** One
  makes the Core Downloader name the system each core runs.

- **Snatch's page covers 1.6.0: a simpler window that takes one step at a time, and other
  layouts to choose from.** Six new pictures show the new window and two of its other
  layouts. The trailer shows the older window, and its caption says so.

- **OneUp's page covers 2.3.0: your own colour themes, and a choice of how often the tray icon checks.** Two new pictures show the Appearance settings and the Your themes window.

- **Local Web Server Manager's page covers 0.9.0: ready to be translated, and better with large text on a small screen.** Only English exists so far.

- **Album Builder's page covers 1.3.1, which fixes the empty icon buttons in the Linux download.**

### Fixed

- **Links inside text are underlined.** They were marked by colour alone, which is hard to
  tell apart with low vision.

- **The screenshot viewer works with a keyboard and at large text sizes.** The keyboard moves
  into the picture that opens and back to its thumbnail afterwards, a long caption can be
  scrolled, and the cookie bar no longer covers the picture. Moving around a picture zoomed in
  with two fingers no longer jumps to the next one.

- **All text on a project's About section is easy to read.** A fade used to dim its last lines.

- **The cookie bar never hides the link you have tabbed to**, and closing it from "Cookie
  settings" returns you there.

- **Download totals and changelogs count every release.** Only the newest hundred were read.

- **Links to one version in a changelog work**, such as `changelog.html#v1-4-0`.

- **The home page's extract from the newest post keeps its headings and lists.**

- **A changelog that could not be read says so**, instead of saying the version had no notes.

- **Links in release notes tell search engines not to follow them**, and open in a new tab, as
  the build always meant them to.

- **The private dashboard says when a figure could not be read**, instead of showing zero. Links in
  small print are underlined, its top bar no longer hides the link you have tabbed to, and a new
  failure still reaches the page after a run by hand.

- **The private dashboard's download history is safer.** A missing history file stops the run while
  a backup exists, and a backup that was cut short is never kept.

- **The private dashboard counts every release.** Projects with more than 100 releases show one rise
  that is old downloads, and a note says so for 30 days.

- **The weekly post says which projects could not be checked**, instead of calling them quiet.

## 2026-12-23

### Added

- **Hell's Gate has its own logo on its card and page, in place of the plain letter H.** (APHW-0023)

- **frameledger's page has its first pictures: the report's graph and its tables.**

- **The site's code now has a licence, MIT.** The writing, pictures, logos and videos are not part of it and stay their owners'.

- **Local Web Server Manager's page plays its first trailer.**

- **OneUp's page plays a new trailer, made for version 2.**

- **The private stats dashboard has a Queue tab.** It lists the heavy jobs running and waiting on the computer, checks every 10 seconds, and has a Pause button.

### Changed

- **Album Builder's page covers 1.3.0: a mini player, playlists that fill themselves, favourites, and a Windows installer that updates itself.** Its Linux download button is back, and it has three new pictures.

- **LottoTracker's page plays a new trailer, made for version 1.2.0.** It says the app is for South Africa and Standard Bank, and how to help add another South African bank.

- **MAME Curator's page covers 1.5.1: setup in the browser with no restart, a step-by-step guide and larger text.** It has four new pictures, and says why MAME's own game list is worth adding.

- **Tinbox's page covers 2.4.1: copied passwords are wiped on Windows and stay out of clipboard history.** It asks Windows users to update, because earlier versions left copied passwords on the clipboard.

- **Perch's page covers 2.2.0: the AppImage starts on more systems, and a window's virtual desktop is remembered on KDE.**

- **Perch's page has new pictures of its tray menu and Rules page, and names Fedora 45 among its packages.**

- **Groundwork's page has new pictures from 0.6.1, with two more: what to carry over to a new install, and choosing GitHub projects to copy.**

- **LottoTracker's page covers 1.2.0: corrected Lotto and PowerBall prizes, and results that stay after a restart.**

- **Tinbox's page covers 2.4.0: a recycle bin, earlier versions of an entry, automatic backups and word passwords.** Its pictures are from 2.4.0, with two more. It also asks Linux users to update, because earlier versions left copied passwords on the clipboard.

- **Perch's page covers 2.1.0: hotkeys work, and so does snapping from the tray on X11 desktops.**

- **DOOM Ants' page has new pictures from 0.8.0, with one more.** The same room now appears in Classic, Solid and Ultra, from the same spot.

- **Snatch's page has new pictures from 1.5.1, with one more: the Media Info tab.** It now says which systems need mpv for the search preview, and that on Windows cookie import works with Firefox only.

- **Perch's and Tinbox's pages play their new trailers, in place of the older silent tours.**

- The private stats dashboard leaves out an issue the owner opened until somebody else replies to it. A second copy of the dashboard now says one is already running and stops, where it crashed.

- **Vestige's page has new pictures from 0.1.76, with two more: the pause menu and the in-game graphics settings.**

- **Tinbox has a new logo: a gold tin with a clasp and a keyhole, in place of the card file from its Rolodex days.**

- **Ants Terminal's page has new pictures from 0.7.117, with two more: past sessions and the side list of tabs.**

- **Ants Terminal's Download button now always fetches the newest AppImage, even from a page saved before a release.**

- **Dependencies: marked 18.4.2.**

- **Local Web Server Manager's page covers 0.8.0: projects that start when you log in, Docker Compose and PHP projects, more project types recognised, your own menu entries and colour themes. Open now works for a server the app did not start, after saying what holds the port and asking.**

- **Contact List's screenshots show 1.3.0, with two new ones: finding duplicates, and the card view in the dark theme.**

- **OneUp's screenshots show 2.2.2, with two new ones: a package's details window, and the light theme.**

- **New screenshots: Local Web Server Manager 0.8.0 (four replaced, plus its output panel and right-click menu), Perch 2.0.2 (the Windows and Profiles pages, and a cleaner Rules picture) and finbreak 1.1.0 (the balance forecast, and the app in Arabic).**

- **Games Hub's screenshots show 1.3.0, with two new ones: pinball and Sudoku.**

- **demoreel's screenshots show 1.0.0, with two new ones: a film script and a frame from the film it makes.**

- **Tinbox, Contact List and Snatch now give the same Mac first-start steps in both places on their pages: System Settings, Privacy & Security, Open Anyway.**

- **MAME Curator's page says what 1.4.1 leaves out by default, that the app needs a restart after you set your folders, and how the downloaded app updates.**

- **OneUp's page no longer says Discover never updates firmware; it can.**

- **RetroDB's screenshots show 3.35.4, with two new ones of the console museum. Its page no longer says the museum has 3D models, which are not in a release yet.**

- **MAME Curator's screenshots show 1.4.1, with a new one of its art sources.**

- **Perch's page no longer says global hotkeys work, since in 2.0.2 they do nothing yet, nor that a Flathub package is planned. It says snapping from the tray does not yet work on X11 desktops.**

- **RetroArch's page lists the fix merged upstream on 18 December 2026: a thumbnail download test no longer fails at random on slow machines.**

## 2026-12-16

### Changed

- Tinbox's demo video is new: it shows the Tinbox name, a mouse pointer and a ring on each click.
- Pressless's page covers 1.3.0: publishing to Netlify, eleven more languages and linking kept files from an entry. Its privacy policy adds a Netlify section.
- Contact List's page covers 1.3.0: an About page that says it is independent of Google, and steadier Google sync.
- The build uses actions/setup-node 7.2.0.

## 2026-12-09

### Changed

- RetroArch's page lists the fix merged upstream on 3 December 2026: a sound test that failed on fast computers now checks RetroArch's real behaviour.
- Local Web Server Manager's page covers 0.7.0: a tray icon, Stop all, starting at login, each server's CPU and memory, finding text in a server's output, and a readable Update window.
- RetroDB's page asks visitors to send detailed 3D models for its museum, credited by name.
- DeFragR's and Groundwork's openSUSE commands add the repository with `-f`, so zypper refreshes it and finds new versions by itself.
- The build uses marked 18.4.0.
- Rolodex is now Tinbox: its page carries the new name, links to the new repository and offers the Tinbox downloads. It explains how to move a vault from the Rolodex Flatpak. It has the Tinbox logo and screenshots.
- RetroArch's page lists four more fixes that went upstream on 5 and 6 December 2026: the menu cursor, replay checkpoints, and the JSON reader running out of memory.

## 2026-12-02

### Changed

- OneUp's page covers 2.2.0: a download figure during the Flatpak step, and fixes to updates, the log file, "What's new", the password box and skipping a source.

## 2026-11-25

### Changed

- DeFragR's page covers 0.2.0: a map of the drive in each report, a Refresh drives button, safer reports, and a window in thirteen more languages. It adds a Hebrew screenshot.
- LottoTracker's page offers its first download, a Linux AppImage, and says what it needs: a recent Linux, an Android phone and, for now, Standard Bank. It covers 0.2.0's new look, nightly results check and Bank's record tab, with four new screenshots.
- Rolodex's page covers 2.1.0: a Flatpak download, updates from inside the app on Windows, and German, French and Spanish.
- Rolodex's page covers 2.2.0: Simplified Chinese, Japanese, Hebrew and Arabic, with the window laid out right to left in Hebrew and Arabic.
- Album Builder's page covers 1.2.0: the Linux AppImage updates itself.
- Album Builder's page asks speakers of its seven other languages to report wording that reads wrongly, since those translations are AI drafts.
- Pressless's privacy policy covers YouTube figures, bringing in a website by its address, and Like and Dislike buttons.
- Local Web Server Manager's page covers 0.6.1: a fixed message box at the foot of the window, and a safer release build.
- Album Builder's page says it installs as a package on openSUSE Tumbleweed.
- finbreak's page covers 1.1.0: Arabic, Simplified Chinese, French, Hindi and Spanish, a warning before importing the same statement twice, a Bank box on each account, and smoother large PDF imports.
- DeFragR's page says it installs from its own package repository on openSUSE, Fedora, Debian 13, Ubuntu 24.04 or later, and Arch, with the openSUSE Tumbleweed commands.
- LottoTracker is marked live and its page covers 1.0.0: wins and entries as lottery slips with payment stamps, sections that fold away, and accepting a win the bank has not fully paid. All seven tabs have fresh screenshots, including the first of Bank's record, Still outstanding and Spending.
- frameledger's page covers 0.7.0: `report` can draw a run as a graph on a web page that opens from disk.
- The build uses marked 18.2.1 and sanitize-html 2.18.2.
- Pressless's page covers 1.1.0: Spanish, Afrikaans, French and German, and a tray icon to reopen, restart or stop it.
- frameledger's page covers 0.8.0: run files and `--json` output that later releases keep reading the same way, a support policy, and a warning when a compared run was noisy.
- LottoTracker's page covers 1.1.0 and 1.1.1: a warning when the lottery stops listing a prize, and a Linux download that runs on Ubuntu 22.04, Linux Mint 21, Debian 12 or newer.
- Perch's page covers 2.0.2: quitting no longer hangs, and a password window no longer shrinks its app.
- Pressless's page covers 1.1.1: Send my log, progress bars on long jobs, and buttons that say at once they are working. Its privacy policy gains a Send my log section.
- frameledger's page covers 0.9.0: install from PyPI with pipx, a user guide, and a `report --html` that cannot overwrite a recording.
- OneUp's page covers 2.1.0: the AppImage updates itself, and two fixes to updates and the password-free setting.
- Pressless's page covers 1.2.0: open tabs keep working after a restart or update, a choice of port, and the Send my log warning about Google's error text.
- Snatch's page gives the openSUSE Tumbleweed install commands, and says the package offers once to fetch its own yt-dlp.
- Ants Terminal's page covers 0.7.116: history that uses less than half the memory, a window sized in columns and rows, the tab list on the right, the AppImage in the app menu, and session costs in dollars.
- Pressless's page covers 1.2.2: faster publishing and GitHub, a countdown instead of a failure at GitHub's hourly limit, looks that wait to be published, and video titles for screen readers.

## 2026-11-18

### Added

- DeFragR has a page: a visual disk defragmenter for Linux, still early, with no download yet. Its logo and icon are new.
- Rolodex's page shows seven 2.0 screenshots, including the light and high-contrast themes, Preferences and a phone-width window. They replace the three older shots, and the page says Rolodex can use your desktop's own accent colour.

### Changed

- Pressless's page covers 1.0.2: undo takes a newly added page off the site, imports that keep going past bad dates and long Windows paths, a setup list that ticks only finished steps, and Linux updates that come back in the same terminal.
- Pressless's privacy page matches 1.0.2's policy: the opt-in usage reports in full, what Google keeps and for how long, and visitor figures by province or state as well as country.
- DeFragR's first version is out as source code, so its page offers it as a source download. The page shows its first screenshot, the drive list.
- DeFragR's page says what its first version does: it lists your drives and shows a report of how fragmented each is, changing nothing. Defragging and a download come later.
- Pressless's page leads with five 1.0.0 screenshots: Your site, the entry editor, the publish preview, the Look screen with its eight layouts and eleven colour styles, and Settings. They replace seven shots of screens that changed or are gone. Four more 1.0.0 shots replace the rest: the dark look, the page editor, the visitors page and the GitHub sign-in. The page also says the visitors page shows readers' province or state.
- Pressless is out of beta and marked live. Its page now covers the Your site screen, eight layouts with eleven colour styles, the count of changes not yet published, the shorter Settings and the Windows publishing fix. The "Still to come" list is gone: the Start Menu offer it named already ships.
- Snatch's page says it now finds a QuickJS installed on your system, which some YouTube videos need.
- demoreel's page covers its 1.0.0 release: thumbnails, frame sheets, more trailer tools, right and middle clicks, part-screen pictures, winit apps and Chromium Flatpaks, and recordings that appear only when complete.
- frameledger's page covers its fourth release: `alternate` for before-and-after runs, comparing only chosen measures, no verdict from a busy machine, Markdown output, and launchers to run it by name.
- frameledger's page covers its sixth release: it turns a PresentMon capture into a run, so games it was never built into can be measured; driver-generated frames are left out of verdicts; a sample-file kit for writers; the slowest 1% of frames judged; a run that stands apart named; and warnings when power, clock or temperature differ. It now lists macOS.
- frameledger's page covers its fifth release: a saved baseline to check every new build against, several named variants compared against one base, stopping an A/B run on Windows stops the whole program, and damaged run files get a plain sentence.
- Pressless's page covers its 0.15.0 release: an AI app that can write and edit your site, with nothing published until you say yes; a manual inside the app; Windows setup no longer starting over; and a new site refused a publish saying what to do next.
- The private stats dashboard shows less at once and uses more colour. The summary tiles show on Overview only. Long explanations above tables fold behind "About these figures". Notifications are cards with the fix on its own line, beside the site's content and scheduled jobs. Releases is a grid of cards. Zeros are dimmed, each tab opens with a coloured heading band and an icon, and status words are pills with a mark. How the last run went moved to the footer.
- Album Builder's page covers its 1.1.0 release: the player picks up where you left off, Ctrl+F jumps to search, synced lyrics land on time more often and use far less memory, coloured strips mark current-album and missing songs, and moving or deleting files while the app is open no longer closes it.
- Local Web Server Manager's page covers 0.6.0: the AppImage offers its own updates, checks they are signed before installing them, and copies of 0.5.1 or earlier need one update by hand. It also lists the release's fixes.
- Perch's page lists its latest release's fixes, and says Perch also comes as a Flatpak download.
- finbreak's page says updating from inside the app is now tested and works on Windows.
- RetroArch's page lists the fix merged upstream on 13 November 2026: a sample check of MPEG-2 video works again with FFmpeg 9.
- OneUp's page says weekly automatic updates switch themselves off and tell you on any install, not only the AppImage, if the computer stops allowing updates without a password.
- The private stats dashboard scrolls with less work for the graphics card. The top bar no longer blurs the page behind it, and the background glow no longer forces a full repaint on every scroll. It looks the same.
- Stats server: it hands spare memory back after each full refresh, and logs how much memory it is using when a refresh ends.
- Stats server: the check for new pushes, builds and releases now runs every 15 minutes, where it ran every 2½. When it finds a change, an open dashboard updates only the parts that changed, without reloading: the open tab, sort order, Find text and scroll position stay as they are, and a short "Updated at" note appears by the Refresh button.
- Stats server: a project can name the branch its Builds row watches (`pushBranch`). RetroArch's row now watches `local/fixes-2026-09`, its own work, instead of `master`, a frozen copy of libretro's.
- Stats server: a failed build that was started by hand, by a timer or by a release now goes to its project's inbox too, not only one a push started. GitHub emails about all of these.

### Fixed

- The changelogs for Pressless, Snatch and MAME Curator no longer list side releases that are not versions of the app: Pressless's JPEG XL decoder, Snatch's video-player bundle and a MAME Curator milestone. Their files no longer count as app downloads, and licence files shipped beside a download are no longer flagged on the private stats dashboard.

## 2026-11-11

### Added

- Pressless's page covers 0.14.0: bringing in a site from your GitHub account, a folder of web pages or a gh-pages build, the Look screen for sites with their own stylesheets, and JPEG XL photographs.
- OneUp's page shows four 2.0 screenshots: the Rows, Rail and Spotlight layouts and the Appearance settings. They replace the three 1.x shots.
- UT Ants's page links the README's build steps; 0.1.0 is source-only by design.
- Local Web Server Manager's page links the README's install steps; its releases are source-only by design.
- Local Web Server Manager's page covers the newest release: a live output panel inside the app, and fixes for keyboard and screen-reader use.
- Local Web Server Manager's page covers 0.5.1: its first AppImage download, which needs nothing else installed, and a smaller install from source.
- frameledger's page covers 0.3.0: `survey` checks many recorded runs against a frame rate, and `compare --by-scene` compares two builds map by map.
- OneUp's page says again that automatic updates never fail silently: installed from the openSUSE repository they need nothing switched on, and the AppImage needs its Passwordless setting.
- Stats Builds tab: a project that has never attached files to a release shows "Source only", not a broken release or a desktop notice.
- Stats server: each new issue, pull request, failed build or lost release file is left once in the owning project's session inbox, as are new comments on, or the closing of, your pull requests to other projects. A fork whose origin is the upstream repo (Rusty PSN) now gets its notes too, found through any of its GitHub remotes.

- **One script reinstalls the private stats dashboard after a fresh OS install**
  `scripts/install-stats-service.sh` installs Node.js and PySide6 if they are missing, links and starts the service, and checks the page answers.

- **The private stats dashboard watches the daily roadmap backups**
  The Overview shows when the roadmaps were last backed up to claude-config and to the local disk. It lists a failure, or a backup more than two days old, under "Broken now".

- **The private stats dashboard has a Builds tab**
  It shows each repo's last push and whether its GitHub checks passed, and how many files its newest release has. A failed build, or a release with no files, is marked at the top of the table and listed under "Broken now". The 0 key opens the tenth tab.

- **The Builds tab keeps itself up to date, and a failure pops up on the desktop**
  Every 2½ minutes the dashboard service asks GitHub whether any push, check or release has changed. An unchanged answer does not count against GitHub's hourly limit. An open dashboard reloads by itself when something changed. A new failed build, or a release still without files an hour after it went out, shows a desktop notice.

### Changed

- **Rolodex's page covers 2.0.0: themes and accent colours, CSV import and export, a stronger password scramble, narrow windows, and selecting several entries at once**
  It also says that a vault converts on first unlock and older versions cannot open it after that.

- **Pressless's gallery shows the new entry editor, the box listing what will change before publishing, and the finish-setting-up checklist**
  The dark-theme editor picture shows the new editor too.

- **OneUp's page covers 2.0: Discover's password check, three layouts, eight themes and details for each package**
  Its old trailer is gone until a new one shows 2.0.

- **Snatch's page plays its new trailer**

- **Pressless's page covers 0.13.0: edit a journal entry as it looks, see which pages will change before publishing, and a text-size setting**
  It also adds the finish-setting-up list, the shorter domain wizard and a second site reusing your GitHub sign-in. Typing simple marks, with the cheat sheet, is still listed as the other way to write.

- **Groundwork's page covers its two newest releases: copy your GitHub projects to a new computer, carry system-wide settings in a saved setup, and hibernate instead of sleep**
  It also adds the openSUSE Build Service tool to the developer switches.

- **OneUp's page covers its newest release: month names in your language, a clearer progress bar in the light theme, and updating over SSH**

- **LocalWebServerManager's page covers its newest release: it says what is taking a port, lets you change a project's port, and keeps servers running after you quit**

- **finbreak's page covers 1.0.3: faster PDF reports and transfers, and locking forgets the Transactions date range**

- **Album Builder is finished: its page marks it live for 1.0, with undo for removing a song and reports printed on white**
  Its main screenshot is retaken, showing the tick column beside the play button.

- **Games Hub's page covers 1.3.0: a Games menu, "In progress" marks, filter buttons and favourites, one Preferences window, and a window that stays put**
  Its start-screen screenshot is retaken to show them, and the turn light is described as the glow it now is, with no outline.

- **frameledger's page covers its second release: comparing two builds, finding the change that slowed a frame, time budgets and frame pacing**

- **UT Ants is out of "coming soon": its first release bakes your own maps and lets you fly through them, newly lit**
  Its page gets a download-source button and describes the new lighting, fire, water and fog. There is no gameplay yet.

## 2026-11-04

### Added

- **The private stats dashboard shows the total open issues and open pull requests at the top**
  They count the same repos as Notifications, so the two always agree.

- **The private stats dashboard has a new look and opens on an Overview: what is broken, this week against last, the week's top downloads, latest releases and plain facts**
  A Projects tab gives each project a card. The page can now find a project across every tab,
  change its text size, read a chart's figure on hover, save a table for a spreadsheet, and be
  driven from the keyboard. It marks download rises that look automated.

### Changed

- **The finbreak page says it installs as a native package on Debian 13 and Ubuntu 24.04**
  It said those packages were still to come. They went live on the openSUSE Build Service on 2026-11-03.

- **Snatch's page covers its two newest releases: it updates itself, and its queue survives closing it**
  It also mentions the new-version button, the Donate button, and that every Linux build is now tried on a current system before release.

- **RetroDB's page covers its two newest releases: real MAME names, richer Steam imports, game logos and box backs**
  It also covers exact-file scrapes, RetroAchievements checking your copy, scrapes respecting each source's limit, and a greyed-out Play button that says why.

- **MAME Curator's page plays its new trailer**

- **RetroDB's page covers its newest releases: scraping stops taking the wrong game, AI answers are marked, and two more ROM Tools**

- **LottoTracker's page plays its new trailer**

- **RetroDB's page covers its newest release: more accurate scraping, four new ROM Tools, and arrow keys between games**

- **OneUp's page covers its newest release: failed updates are safer and clearer**

- **Ants Terminal's page covers its newest release: the welcome window can install Claude Code, and the status bar shows background work still running**

- **RetroArch's page lists the five fixes official RetroArch accepted on 15 and 24 October**

- **DOOM Ants' page covers its newest release: the downloads now include Ultra's HD art**
  It names the one texture that still shows the original art, and says Ultra has not yet been run on real Windows.

- **LottoTracker's page has a new introduction and the app's disclaimer, for its first release**
  It still runs from source, with no download file.

- **Groundwork's page covers its newest release: sharing folders at home and connecting extra drives at start-up**
  It also says that shared folders have no password, and that the app remembers your colour theme. Its screenshots are new too, with two more pages.

- **RetroDB's page covers its newest release: it updates itself, and can download and set up RetroArch for you**
  It also mentions the RPCS3 compatibility shown for PS3 games, and AI Fill's sales figures, regional release dates and official names.

- **finbreak's page covers its newest release: faster start-up, a faster Transactions tab and security updates**

- **MAME Curator now has one-file downloads for Linux, Windows and Apple Silicon Macs**
  Its page covers version 1.4.1: nothing to install, updates from Settings, a preview before INI file refreshes, and artwork from ES-DE, RetroArch or MobyGames.

- **Groundwork's page covers its newest release: carry your setup over to a new install**
  It also adds Claude Code to the developer switches.

- **Snatch's page covers its newest release: up to three downloads at once, and a fix for the Linux AppImage on newer systems**
  It also adds the Parallel parts setting and the notice along the bottom of the window.

- **DOOM Ants' page now says the downloads do not include the HD art yet**

- **Slipcase's page covers its newest release: a 3D View, box files for RetroDB, and update notices**
  It also covers real PlayStation and Dreamcast jewel cases and a case size for each console and region, and corrects the old case measurements.

- **RetroDB's page says you can import a Slipcase 3D box onto a game**

- **RetroDB's page covers version 3.34.0: cheats and RetroAchievements sign-in**
  It also adds AI Fill for a whole system, Claude's web search for sales figures, choosing each system's emulator from a list, and a Browse button on every path box.

### Fixed

- **The private stats dashboard no longer loses its 7-day download total when it runs at an unusual hour**
  Every project was marked as having a short record, so the top tile said "needs two runs".

- **The build now refuses a blog post with an impossible date or a slug another post already uses**
  A date such as 2026-02-31 used to be read as 3 March, and two posts sharing a slug wrote
  the same page, so one silently replaced the other.

- **Declining analytics from "Cookie settings" after accepting now stops measurement at once**
  Until the next page load, Google Analytics kept counting the visit and download clicks.

- **The private stats dashboard now lists open issues and pull requests for every repo the site does not show**
  That covers this site's own repo and private ones. It checked only the projects' repos,
  so Dependabot's pull requests here went unseen for months.

## 2026-10-28

### Added

- **A page for frameledger, a new tool that finds what is slowing down a game engine's frames**
  Its first release is out, with a download for Linux and Windows. It sits beside Vestige in the engines section, with its own logo on the card and as the page heading.

- **The private stats dashboard now keeps every figure's history — GitHub, openSUSE and Google Analytics — in a local database, and a new Trends tab charts each one day by day**
  The history has no age limit any more, a damaged history now stops the dashboard instead
  of being replaced by an empty one, and a backup is kept for each of the last 14 days.
  Each chart has a "Show the numbers" table, and a day with no figure shows as a gap, never
  a zero. Nothing of it is published; it stays on this machine.

### Changed

- **The home page's "Ants Projects Hub" title flows through stronger colours: teal, cyan, violet and pink, with white between**

- **The home page and every project page now ask for support near the top, with a short note on why donations help and the GitHub Sponsors, Patreon and Paybru buttons**
  On a project page it sits right under the download buttons; on the home page, under the opening banner instead of at the foot of the page. On a fork's page, the note says donations support the work on the fork, not the original project.

- **A project's screenshot thumbnails now sit in one row under the large shot; when they don't fit, the row scrolls sideways with ‹ › buttons and a teal bar showing where you are**
  Pages with many screenshots, such as MAME Curator and Pressless, no longer wrap a thumbnail onto a second line. The bar works like a scrollbar: drag it, or click the track to jump there. Without JavaScript the row still scrolls by the browser's own scrollbar.

- **RetroDB's page now covers its 3.32.0 release: a search box on every page, bars for phones and tablets, typed titles that scraping keeps, and official regional names the AI suggests and you accept**

- **RetroDB's page now covers its 3.31.0 release: filtering the library by several genres, series or publishers at once, new sorting, an Unscraped button, PlayStation 3 games stored as a folder, and a clearer first start**

- **Pressless's page now covers its 0.10.1 release: bringing a WordPress site in, with its posts, pages, menu, comments, photographs and files**
  "Bring in an existing WordPress blog" left the Still to come list. Pressless's privacy policy gains a "Bringing in a WordPress site" section saying what Pressless asks your old website for.

- **Pressless's page now covers its 0.10.0 release: a Look screen for your site's colours, fonts and layout, several sites in one copy, site files and daily backups, and uploaded songs, videos and documents**
  Two new screenshots show the Look screen and the Sites screen. "Change the site's colours, fonts and layout" left the Still to come list, and the card no longer says running the whole site is still to come.

- **RetroDB's page now covers its 3.30.0 release: linked regional versions, a manual reader, full keyboards for home-computer and RetroArch games, and pop-ups that behave the same way**

- **RetroDB's "How to install" help now names the file to start on each system: start.bat on Windows, start.command on macOS and start.sh on Linux**

### Fixed

- **`marked` 18.1.1 and `sanitize-html` 2.18.1, with `postcss` 8.5.31 and `source-map-js` 1.2.2 through the lockfile**
  This clears three moderate `sanitize-html` advisories (GHSA-x3q4-9hxx-gx8m,
  GHSA-374f-7chj-9948, GHSA-cv27-6wvh-8x7j) and a high `source-map-js` one
  (GHSA-68fv-2mgg-jv7q). These packages run only during the build and never ship to a
  visitor. One built page changed: on the Ants Terminal changelog, a word in italics
  right after a code span now shows as italics instead of asterisks.

- **The private stats dashboard no longer lists demoreel's `PKGBUILD` as an unexpected release file; it is Arch Linux's build recipe, which goes with the source download**

- **The private stats tray icon now always opens and refreshes the dashboard on the port it really runs on; a port set where the tray was started could send it to the wrong one**

## 2026-10-21

### Added

- **A Mac download button says "Apple Silicon" when its file runs only on Macs with Apple's own chips, so someone with an older Intel Mac can tell before downloading (Slipcase, Snatch, Rolodex)**

- **Games Hub's page describes its new release: the card games play from the keyboard, every game shows its moves in motion, and Klondike, Spider and FreeCell move cards by clicking; it no longer calls the game a beta**

- **The private stats page's first tab is now Notifications: it lists open issues and pull requests on each project, your own open pull requests to the projects you forked, and which projects are live, beta, wip and soon; the Content tab is gone**

- **Rusty PSN's page links its public GitHub repository and says there is no release yet**

- **Each download button on a project page says the file's type and size, and the button for your own computer's system comes first, marked "Your system"**

- **A "How to install" fold-out under the download buttons, with what to do for each file, including how to get past the Windows and macOS warnings for apps they have not checked**

- **A "View source" button next to "Report an issue" on every project page**

- **The home page opens with the three newest releases, each linking to what changed in it**

- **On a phone or tablet, swipe left or right to move between screenshots**

- **The private stats page counts openSUSE installs and updates of each project, for the last day, week and 30 days**

- **RetroDB's download buttons now give the version with Python built in, so there is nothing else to install; a line under them offers the smaller downloads for people who already have Python**

- **RetroDB's page describes its newest releases: a Play button on every game's box art, one Achievements page with a tab each, and pages that fit any window; its piracy notice now matches the one inside the app**

- **Groundwork's page describes its new release: it can lay out a drive for installing openSUSE, has two developer switches, and says it is an independent project, not an official openSUSE or SUSE product**

- **RetroDB's page says we do not condone piracy: use only games you own, and game names and art belong to their owners**

- **Ants Terminal's page lists the features it was missing, including demoreel, which now comes with it**
  Also the model badge, Background Tasks, messages between sessions, cc-job,
  Broadcast Input, past-command jumps, the command palette, the SSH Manager,
  ligatures, session recording and export, and Project Audit.

- **Ants Terminal's page plays its new trailer, which shows the Claude Code features, with the first trailer kept below it**
  A project page can now show more than one video, each under its own heading.

- **Ants Terminal's page says each Claude state has its own colour, matching the dot on its tab, and that roadmaps for all projects live in one shared store**

- **Games Hub's page plays its new trailer, a quick run through all fourteen games with their own sounds, ending on Large play**

- **Lotto Tracker's page shows its new Not yet paid list, with a fresh screenshot, and says a lottery text from an unknown sender is flagged**

- **Local Web Server Manager's page describes its newest release: a timer on a starting project, a check that a running site answers, a first-run confirmation, a backup of its project list, and support for projects run as system services**

- **Games Hub's page describes the gold light that shows whose turn it is**

- **RetroDB's and Contact List's pages play their new trailers, with music, in place of their silent tours**

- **Album Builder's page plays its remade trailer, which also shows dragging in a folder, songs already on an album, playlists, shuffle and repeat, eight languages and five colour themes**

- **RetroDB's page describes its 21 languages, its no-Python download, starting it from a pinned icon, its Quick Fixes panel and its nine age-rating systems**

- **Groundwork's page plays its new trailer, with music, hosted on this site**

- **demoreel installs as a package: its page has one download button for Debian and Ubuntu and one for Fedora and openSUSE, and says how to get updates from its repository**

- **OneUp's page describes its latest fixes and its new openSUSE repository address**

- **Groundwork installs as an openSUSE package: its page says how to add its repository**

- **Snatch's page describes its search by upload date and its new Log button**

- **RetroArch's page lists another fix merged into the official project**

- **Pressless's page describes editing your whole site: pages, menus, header and footer, with new screenshots of the page editor and the page list**

- **Pressless's privacy policy explains its optional anonymous usage reports: what they hold, where they go, how to turn them off, and that they are deleted after two months**

- **Pressless's page says Google has approved it, and notes a fix to the replace-your-site warning**

### Changed

- **On the private stats page's downloads-by-OS table, Windows, macOS, Linux and Total are one width, and the Trend graph is wider**

- **RetroDB's screenshots are fresh, from version 3.26.0, each with a new description of what it shows**

- **Vestige's Linux download button now gives the AppImage, which runs with a double-click, instead of the archive**

- **The private stats page lists "Google Analytics could not be read" under Needs attention, the tab that opens first**

- **The private stats page shows one section at a time, as tabs along the top bar, with the summary figures above every tab; it reopens the tab you last had open**

- **Project pages are centred down to the screenshots, and the first screenshot is shown large with the rest as thumbnails under it; the status shows once, beside the platforms**

- **The screenshot viewer stops at the first and last screenshot instead of jumping round to the other end**

- **The written description of each video now sits under it in a "Read what the video shows" fold-out, so pages are shorter; opened, it reads in brighter text**

### Fixed

- **Local Web Server Manager's description no longer says it shows each project's live output: the app keeps that output in log files instead**

- **Games Hub's page no longer says Large mode is only in two games: it reaches all fourteen**

- **Album Builder's page no longer says Windows can never make the numbered song folder: it can, with Developer Mode turned on**

## 2026-10-14

### Added

- **demoreel's page plays its new trailer, with music, in place of its older silent demo**

- **demoreel's page describes its new trailer-making: framed windows, zooms, transitions, sliding titles and sounds**

- **Hell's Gate has a page: our openSUSE build support for this native PC port of Dante's Inferno, merged into the main project**

- **Pressless's page plays its new trailer, with music, hosted on this site**

- **Slipcase's and OneUp's pages play their new trailers too; Slipcase's replaces its older silent demo**

- **Album Builder's and Ants Terminal's pages play their trailers; Ants Terminal's replaces its older silent demo**

- **Every page's footer links to the project's YouTube channel**

- **Groundwork has a page: its first release sets up a fresh openSUSE install, with an AppImage download, four screenshots and its logo**

- **Pressless has a privacy policy page, linked from its project page**

- **The private stats page shows each visitor country's flag beside its name**

### Changed

- **OneUp's page notes its newest release: nothing changes in the app, but new versions reach you sooner**

- **OneUp's page describes its latest fixes: easier-to-read blue in the light theme, no stutter during big downloads, messages over the window**

- **Vestige's page plays its new trailer, with music, in place of its silent meadow fly-through; Pressless's page plays its remade trailer, which shows more of the app**

- **Groundwork's page describes its new release: it now looks after the computer once it is set up, and shows a fresh Essentials screenshot in the dark theme; it also names openSUSE Slowroll, which it supports**

- **Rusty PSN's page credits RainbowCookie32's work plainly, lists what this copy adds, its logo and four screenshots; it now says it builds on Linux only so far**

- **Pressless's privacy page and project page: turning off visitor numbers now deletes the Google key and the saved figures from your computer**

- **Vestige's page now says plainly what its free download can show today: cloth, sound, moving characters, weather and language choice are built or planned but not yet in the demo; its accessibility and language lines say exactly what the download has**

- **Slipcase's page describes its box animation correctly: the box turns from almost face-on to a sharp angle and back**

- **Pressless's privacy page spells out, point by point, what Google data it reads, how it uses, shares and protects it, and how long it keeps it, including what stays on your computer after you turn it off**

- **Ants Terminal's page covers its tab side panel and tabs that come back after a restart**

- **Vestige's page covers its working in-game menus, five more languages, soundscapes, captions and a fuller demo meadow**

- **Pressless's page covers starting with no website at all, and its steadier buttons and Windows update fix**

- **Pressless's page shows its new sign-in-with-a-code setup screen, and lists opening your site in one click**

- **RetroArch's page lists four more fixes accepted upstream on 10 October**

- **demoreel's page covers recording sound and laying music under a film**

- **Slipcase's page covers its safer cover downloads and steadier search window**

- **Album Builder's page covers finding songs you have twice**

- **finbreak's page covers its Windows update fix and what existing Windows users need to do once**

- **RetroArch's page lists every remaining fix as accepted upstream, and its "still under review" list is gone**

- **UT Ants' page covers the torches added to Arcane Temple's darkest rooms, with two before-and-after pictures**

- **Album Builder's page covers adding music by dragging songs onto the window, with a screenshot**

- **RetroArch's page lists three more fixes accepted upstream on 8 October**

- **demoreel's page says it speaks sixteen languages, and covers its recording fixes**

- **finbreak is now live: its page calls it stable, lists the release's fixes, and no longer promises a Flathub release**

- **DOOM Ants' page shows Classic mode's new sharp menu, with a screenshot**

- **RetroArch's page lists the quit-confirmation fix and the changes still under review**

- **Album Builder's page lists its recent Windows, small-screen and translation fixes**

- **Perch's page explains how rules place windows, and that pixel positions now count from the named monitor's edge**

- **The private stats page sets its tables side by side in two columns, so far less scrolling**

- **The private stats page is sized for a 4K monitor: larger text, a wider centred column, and the top bar lined up with it**

- **RetroArch's page lists the seven fixes accepted upstream on 2 and 5 October**

### Fixed

- **A project whose GitHub copy takes no issue reports no longer shows a "Report an issue" button that leads nowhere (RetroArch, Hell's Gate)**

- **Contact List's page no longer claims the browser fallback works on GNOME, which is untested**

## 2026-10-07

### Added

- **The private stats page has its own tab icon: the site's ant with a bar-chart badge**

- **Demo videos for RetroDB, Perch, Rolodex and Contact List**

- **Slipcase has a demo video**
  A silent 38-second clip: a flat cover becomes a 3D box, the case type and
  angle change, and the app saves an animation of the box swinging from side
  to side. The page now says "swings" where it said the box turns round,
  because that is what the animation does.

- **Slipcase has Windows and Mac downloads**
  Slipcase 1.3.0 ships a portable Windows program and a Mac disk image beside
  the Linux file. The page says how to get past the first-run warning on each,
  since neither is signed, links the Intel Mac build, and says plainly that
  the Mac build has not been tried by hand on a real Mac.

- **The pre-push check stops a project at 1.0.0 or later that is not marked live**
  1.0.0 means complete, so such a project is "live" on the site. Slipcase
  showed "work in progress" with 1.1.0 out. A pre-release version such as
  1.0.0-rc1 does not count.

### Changed

- **Contact List's page says its buttons and fields work with screen readers**

- **Perch's Rules screenshot no longer cuts its text off**

- **Pressless's gallery is trimmed to seven pictures, with one dark example**

- **Pressless: visitor numbers can switch between Google Analytics sites from Settings**

- **Pressless: the visitor dashboard has shipped, with three new screenshots**
  It moves from "Still to come" to what Pressless does today.

- **RetroArch fork: the faster folder scan is now merged upstream**
  Crash-safe saving is still under review.

- **RetroArch fork: four more fixes merged upstream, and a scan speed-up under review**

- **Local Web Server Manager's page reflects its first release**
  The page no longer says nothing has been released. It now says the
  first release is the source code only, with a packaged download still
  planned, and that its keyboard focus ring is thick enough to follow
  under a magnifier.

- **Ants Terminal's page catches up with its latest release**
  A new Roadmap screenshot shows the window's tidy columns, and a new
  line describes it. The page now names both network checks the terminal
  makes on its own, and says "dozens" of built-in tools rather than a
  number that changes.

- **demoreel's page opens by saying what it is for**
  A new opening, from the demoreel session, says in plain words what
  demoreel does, who it is for, that it can trim and join clips and add a
  line of text, and that Claude Code can drive it. The story of why
  screen recording failed now sits under its own heading.

- **Pressless's page shows its new look**
  Seven new screenshots replace the four plain ones: the writing screen
  in light and dark, the list of your writing in three looks, a page
  being edited, and first-run setup. The page now describes the theme
  picker and the dimmed dark preview, and puts running the whole site,
  so Pressless can replace WordPress, first in the list of plans.

- **Pressless's page lists what 0.6.1 can do: undo, photographs, other pages, templates and self-update.**

- **RetroArch's page records two more fixes taken upstream on 1 October 2026.**

- **Ants Terminal's page covers what is new in 0.7.112**
  The single-file download now updates itself, a welcome window offers
  one-click setup the first time it opens, and each tab can have its own
  colour.

- **The "fork of" credit on a card is bigger and brighter**
  It was the smallest, dimmest text on the card, which worked against the
  credit it gives. It is now close to the size of the card's description.

- **Slipcase has a Linux download, and its page says how to run it**
  Slipcase 1.2.0 ships a single-file Linux build, so the button downloads it
  where it offered the source. The page says what it needs: a 64-bit computer
  and a Linux system from about 2022 or newer. Windows and Mac builds are
  planned and not listed yet.

- **Slipcase is listed as live, where it said work in progress**
  The owner's decision on 2026-09-30, after its 1.1.0 release. The page still
  says it comes as source only until a packaged build is attached.

- **Slipcase's page says plainly that it can render the back of the box**
  New in Slipcase 1.1.0; the wording is its own session's.

- **Ants Terminal's page mentions split panes and remembered tabs**
  Both were already in 0.7.111; its session confirmed them against that
  release's code.

### Fixed

- **Contact List's About page now matches the app**
  It now says photos are stored beside the contacts file, extra phone numbers and emails come from imports, and CSV export covers the main fields only. It also says vCard files follow the standard format.

- **Ants Terminal's self-update manifest is no longer reported as an unclassified release file**

- **The pre-push check no longer passes quietly when GitHub cannot be reached; it names the checks it skipped.** (APHW-0020)

## 2026-09-30

### Added

- **Slipcase has a logo, two screenshots and a corrected About page**
  The About page now names all fifteen case types and the three art sources,
  and adds the spin animation, back covers and full wrap-around scans. It
  says the viewing angle is 30 degrees by default and adjustable, rather
  than matching the libraries exactly.

- **Pressless's page shows its writing, setup, publish and error screens** (APHW-0011)
  Four screenshots from the Pressless session, taken from v0.1.2 with made-up
  content. They show the screens before styling, and will be retaken once
  the screens are styled.

- **demoreel's page shows it at work, and says how to install it** (APHW-0011)
  Three screenshots from demoreel's own session: a recording in a terminal, a
  frame of the video it made, and a --gpu still. The About page adds
  `demoreel shot`, and says it installs by copying one file until distro
  packages arrive.

- **The pre-push check warns when a release loses a download** (APHW-0017)
  It names the project and the missing OS when a newest release lacks a
  file an earlier release had. It warns and does not block.

- **MAME Curator wordmark logo.**
  A pixel-art arcade cabinet beside "MAME CURATOR" in Press Start 2P
  (SIL OFL 1.1, converted to outlines), supplied by MAME Curator's own
  session. No MAME logo or game artwork is used.

- **MAME Curator has screenshots and a demo video.**
  Four screenshots (library, alternative versions, dry-run preview,
  filter settings) and a 35-second tour, supplied by MAME Curator's own
  session from a real library. The video was recorded headless.

- **Games Hub has screenshots, and Ants Terminal has a demo video; finbreak's tour is re-recorded.**
  Supplied by each project's own session. Both videos were recorded with
  demoreel, and the captions say so. finbreak's tour now uses invented
  demo data and opens on the lock screen.

- **The dashboard counts Download clicks per project.** (APHW-0015)
  A Download clicks table under Site visitors, from the events APHW-0010
  added. It replaces counting visitors the site sent to GitHub, which
  GitHub cannot see: the site deliberately sends no referrer.

- **The dashboard shows how many people read each weekly post.** (APHW-0014)
  A Blog posts table under Site visitors gives each post's views in its
  first week and in total. A post published before tracking began says
  so rather than showing zero, and a failed read says it failed.

- **The dashboard shows the weekly post's last run.** (APHW-0013)
  `scripts/weekly-post.sh` records every real run's outcome in
  `.stats/weekly-post.json`. The dashboard's Site content section shows
  it, and a stopped run, or no run for over a week, goes under Needs
  attention.

- **Project pages describe themselves to search engines.** (APHW-0012)
  Each published project page carries a schema.org SoftwareApplication
  block: name, tagline, systems, latest version, and that it is free.
  It is data, not script, so the page's security policy is unchanged.

- **Download clicks are counted, for visitors who accepted analytics.** (APHW-0010)
  Each Download button reports a `download_click` event naming the
  project and the system, and nothing else. The privacy page says so, and
  the build fails if the script ever sends more than that.

### Changed

- **Ants Terminal's tagline, card text and feature list are in plainer words**
  The tagline now says what it is for: a terminal for Linux that makes
  Claude Code cheaper and easier to use. The feature list drops programmer
  terms, and says 11 colour themes where it said a dozen.

- **A fork's card names whose project it is a fork of**
  The landing-page cards for RetroArch, DOOM Ants and Rusty PSN now read
  "fork of libretro", "fork of id-Software" and "fork of RainbowCookie32"
  rather than just "fork".

- **Album Builder's page covers its latest release: a library in the player, eight languages, and restoring a deleted album.**
  Two new Player screenshots, one of them in Arabic, show the new library.

- **GitHub no longer rebuilds and redeploys the site for a push that changes only documentation.**
  The daily rebuild still runs. `local-CI.sh` fails if GitHub's list of
  documentation files and its own ever differ.

- **A stuck GitHub build now stops after 10 minutes, and a stuck deploy after 15.**
  Before, either could run for GitHub's six-hour default.

- **A push that changes only documentation no longer rebuilds the whole site first.**
  `local-CI.sh --docs` checks the documentation glob and skips the build,
  since nothing the build or tests run reads those files.

- **The stats page calls a download broken only when a release lost one** (APHW-0016)
  A project that has never shipped a file for an OS offers its source,
  which is how it is run, so it is listed as incomplete rather than broken.
  Every item in Needs attention now names its fix and says when it was
  first noticed.

- **Stats and weekly-post instructions load only when needed** (APHW-0018)

- **The pre-push check now runs the stats server's tests**
  `./local-CI.sh` runs `npm test` after the install. The daily
  rebuild on GitHub (`--ci`) still skips it.

- **Games Hub's About page says four games play from the keyboard, as of 1.1.0.**

- **The weekly post's reviewer must show what it checked.**
  It prints one CLAIM line per figure with its source, and the
  publishing script refuses a PASS without them. Projects that could
  not be read get their own list, and heavy cutting now fails.

- **MAME Curator's demo video now shows the copy counting up to the end, and a new screenshot shows a copy in progress.**

- **Vestige's demo video is now a moving fly-through of the meadow.**
  The old clip held one still camera for 15 seconds. The new one follows
  Vestige's built-in fly-through path, recorded with demoreel, and its
  caption describes the route and calls the scene daytime, not evening.

- **demoreel's demo video shows the spinning cube before you press play.**
  Its first frame was an empty terminal. The video README now allows a
  later frame as the poster where the first one shows nothing.

### Fixed

- **Slipcase's page no longer says there is no download, now that 1.1.0 is out**
  Slipcase released 1.1.0 as source only. The page said "no download yet",
  which the build check caught, and that stopped this week's post from
  publishing. The page now says it comes as source, with a packaged build
  still to come.

- **Perch's logo on the home page is now as large as the other projects' logos.**

- **A changelog the weekly post cannot close is now caught at the push, not on Wednesday.**
  `close-changelog.mjs --check` now fails where a real close would, and
  `local-CI.sh` runs it on every push, documentation-only ones included.

- **RetroArch's download button goes to official RetroArch, not to the fork's source**
  The fork ships no builds of its own, so its button now reads "Download
  from retroarch.com" and opens the official downloads page. The page
  lists Linux only, where the fork is built and tested. Any fork with a
  homepage now names the site its button leads to.

- **LottoTracker and Local Web Server Manager About pages describe what each does today** (APHW-0019)

- **The Pressless and RetroArch About pages say what is true today**
  Pressless no longer claims a WordPress blog can be brought across: the import
  runs only on the maintainer's computer, and one anyone can run is planned.
  RetroArch now says its own setup, not the encryption library, skipped the
  certificate check, names all four merged fixes, and notes a bug report fixed
  upstream. Both corrections came from each project's own session.

- **A second changelog close on the same day merges its headings, and the date is local, not UTC.**

- **Five About pages corrected by the projects' own sessions.**
  RetroArch no longer claims a stale commit count or two fixes that
  were upstream's own, and now says four of the fork's fixes were
  accepted into official RetroArch on 2026-09-26. Ants Terminal
  admits its launch-time update check. MAME Curator no longer claims
  it installs Python or has an automated telemetry check. Pressless
  gives the Windows steps. UT Ants describes its map launcher.

- **The push gate can no longer be skipped by an About-only push.**
  The machine-wide hook took every .md as documentation. local-CI.sh
  now refuses to run until the clone sets ants.gate.docsGlob, and
  prints the command.

- **The dashboard no longer says a missing download falls back to the repo page.**
  It falls back to the source code, or the project's homepage, and the
  Needs attention line now says so.

## 2026-09-22

### Added

- **An About page can no longer quietly claim a project has no download after it
  has shipped one.** The build compares each About page against the release history
  it just fetched, and `local-CI.sh` fails on a contradiction — so it is caught
  before a push, while the daily rebuild keeps refreshing the site regardless.

### Changed

- **The changelog now closes a dated section each week instead of growing forever
  under `[Unreleased]`.** This file said from the start that dated sections stand in
  for version numbers, and nothing was closing one. The weekly post script does it
  now, in the same commit as the post.

- **The original June design documents moved to `docs/history/`**, marked as the
  record of the first build. They describe the site as it was launched, not as it
  stands, and nothing links to them.

## 2026-09-21

### Added

- **Downloads for the last 7 and 30 days on the private dashboard** (APHW-0008)
  A cumulative counter can't tell a steady trickle from a dead project
  that had one good week, so a second table under Downloads reports each
  project's last 7 and 30 days beside its all-time figure, with the date
  its record starts. The figures are differences between two dated
  readings, so a day the dashboard didn't run costs nothing. Where a
  project has been watched for less time than the rest, the cell says how
  far its own record reaches and the totals row leaves it out rather than
  folding it in short.

- **The traffic GitHub has already deleted, on the private dashboard** (APHW-0007)
  The dashboard has been quietly archiving GitHub's daily traffic buckets
  since its first run, because GitHub throws them away after 14 days.
  Nothing ever read them back. "Repo traffic" now carries two tables: the
  live 14 days, and the longer record — 41 days today, 29 of them beyond
  anything GitHub will still serve.

  Each project shows its last 14 archived days against the 14 before, with
  a sparkline over its whole held span. Gaps stay gaps: a day that was
  never recorded is not counted as a zero, and a change is shown only where
  both windows recorded the same number of days — otherwise the row says
  "no comparison", because the older window is short of data, not short of
  visitors.

  The window ends at the newest day archived rather than at today. GitHub's
  buckets run about two days behind the clock, so anchoring on today left
  every window short and silently suppressed every comparison on the page.

  Unlike every other table, this one is driven by the whole project list
  rather than the current run's successes — a repo whose traffic call is
  denied or rate-limited still shows its recorded past.

- **Site visitors from Google Analytics on the private dashboard**
  A "Site visitors" section reads the GA4 Data API directly — visitors, sessions, page views, top pages, referrers and countries. Read-only, local-only, and it says plainly that opt-in tracking makes every figure a floor rather than a total. A read failure renders as "could not be read", never as zero.

- **Google Analytics, behind an opt-in — plus a `/privacy/` page that cannot go stale.**
  The measurement ID lives in exactly one place, `src/projects.json`
  (`analytics.measurementId`); the build writes it onto the script tag and
  `src/assets/analytics.js` reads it back off. Blank it and the tag, the
  consent bar and the third-party request all disappear together.

  Nothing is loaded until a visitor presses Accept — no script, no cookie,
  no request to Google. Declining is remembered and never asked again; a
  "Cookie settings" link in the footer brings the bar back. The choice is
  kept in `localStorage`, not a cookie, so a visitor who never accepted has
  no Google cookie at all. Google Signals and ad personalisation are both
  switched off (`npa=1` in the outgoing hit).

  Google's copy-paste snippet could not be used as given: it is an inline
  `<script>`, which this site's CSP forbids. The same job is done from a
  self-hosted file, and `googletagmanager.com` is the one third-party origin
  the CSP now allows.

  The privacy page states in prose what `analytics.js` does in code — the
  one pair a compiler cannot keep honest. So the build checks it:
  `assertAnalyticsContract()` fails the build if ad personalisation is
  switched back on, or if the script fetches a host the CSP does not allow.
  Verified by breaking each on purpose.

- **A full changelog for every project, on this site — `/p/<slug>/changelog.html`.**
  Every release, newest first, with its notes and date, and an anchor per
  version so a release can be linked to directly. "What's new" on the
  project page now links there instead of to "All releases on GitHub →".
  It costs no extra API calls: the build already downloaded every release
  to tally the download counts, and threw the notes away.

  Where a release was cut with an empty body — 24 of 180 here, including all
  11 of OneUp's — the notes are taken from the repo's `CHANGELOG.md`,
  matched by version. A project that keeps a changelog but has cut no
  release gets a history too. Where neither exists the page says so plainly
  rather than hiding the version.

- **Client demo previews — anything in `src/demos/` is published at `/<name>/`.**
  A self-contained static site dropped into `src/demos/<name>/` is copied
  verbatim to `/<name>/` at build time, so a client can see work in
  progress before they own any hosting. Demos are deliberately invisible
  to the hub itself: no nav entry, no card, no sitemap row, and each gets
  a `Disallow:` line in `robots.txt` — a demo mirrors a client's real
  site, so letting it be indexed would put duplicate content on a domain
  they do not own and compete with the site it previews. The disallow
  list is derived from the same folder listing the copy loop uses, so
  adding or removing a demo needs no second edit. An absent `src/demos/`
  is the normal case and is not an error. First demo is `18_down`, a
  preview for musician Charl Jordaan (18 Down), which comes down once he
  takes over hosting on his own account.

- **A header nav (Projects · Blog) on every page.**
  Two plain links, no JavaScript. The current section is marked with
  `aria-current` and named rather than only tinted. The old "← All
  projects" header link became a breadcrumb above the page content, and
  blog posts get "← All posts" the same way.

- **A blog — /blog/, an RSS feed, and the newest post on the home page.**
  Posts are Markdown files in `src/posts/`, one per post, named
  `YYYY-MM-DD-slug.md` with a small `---` header block (title, date,
  summary, projects). `lib/posts.mjs` reads and renders them; adding a
  post is dropping a file in that folder and nothing else. The build
  emits `/blog/` (the index), `/blog/<slug>/` per post, `/blog/feed.xml`,
  and adds all of them to the sitemap. A post names the projects it
  covers by slug and each becomes a chip linking to that project's page;
  an unknown slug warns and is dropped rather than failing the build.
  The home page carries the newest post capped at its opening paragraphs,
  so a long entry can never push the projects below the fold. Five
  opening entries cover 13 July to 15 August.

- **Four more projects on the site, and a Games section to put them in.**
  Games Hub (fourteen desktop games in one Qt 6 window, with Windows and
  Linux downloads), LottoTracker, demoreel and Local Web Server Manager
  are now listed. A new **Games** landing-page section sits between
  Engines & Graphics and Emulation & Retro, and DOOM Ants moved into it
  from Engines — it is a game you play, the ray tracing is how it is
  built. The hero tagline and meta description name games too.

- **Project pages can carry a demo video, and finbreak now has one.**
  A new optional `video` field in `src/projects.json` renders a **Demo**
  section at the top of a project page — above the screenshots, with its
  own jump-nav entry. finbreak leads with a silent 34-second tour of the
  dashboard, transactions, categories, recurring items, forecast and
  accounts.

  It is a plain `<video controls>`: no player library, no extra
  JavaScript, and it never autoplays. With `preload="none"` and a poster
  frame, a visitor who doesn't press play downloads nothing but the
  poster. Because the screencasts are silent, the caption printed under
  the player is the accessible alternative and is required, not
  decorative.

- Private stats dashboard leaves an OS column blank when a project has no
  build for that system, instead of printing a misleading `0`. A zero now
  means "offered, nobody downloaded it"; a blank means "no such build".
  Screen readers get "not offered for macOS", and blanks sort below real
  figures.

### Changed

- **"Needs attention" is ranked by what it costs, not listed flat** (APHW-0009)
  A broken download button and a project without screenshots sat at the
  same weight in one flat list. They are now two groups — Broken now, and
  Incomplete — ordered within by cost, with the grouping and the wording
  carrying the difference rather than the colour. Each heading counts the
  things to fix rather than the bullets, so a single line covering
  thirteen projects no longer reads as one job.

- **Every download button starts a file — none lands the visitor on a GitHub page first.**
  26 of the 31 buttons already went straight to the release asset. The
  other five fell back to a GitHub page: mame-curator's "Download ·
  Self-host" to the Releases list, and RetroArch, LottoTracker, demoreel
  and Local Web Server Manager to the repo home, since none of the four
  publishes a release binary.

  All five now point at GitHub's source archive, which is a real file
  served immediately — `archive/refs/tags/&lt;tag&gt;.zip` for a released
  version, `archive/HEAD.zip` where there is no release. Neither costs an
  API call, and `HEAD` avoids having to look up a default branch that
  differs across the repos. That is also the documented way to run every
  one of them: mame-curator says clone and run `./run.sh`, and the other
  three say outright that there is no packaged build yet.

  The label reads "Download source" rather than "Download", so a visitor
  expecting an installer learns it from the button rather than from the
  file. A project `homepage` still wins where one is set.

- **Only what GitHub alone can serve still links to GitHub.**
  That is the release binaries, the issue tracker, and credit to a fork's
  upstream. Everything a visitor reads is now on this site. GitHub's own
  "**Full Changelog**: <compare URL>" trailer is stripped from release
  notes — 54 of them, each rendering as a bare URL used as its own link
  text, and each pointing back out for history the page already shows.

- **The About section on every project page is hand-written, and no longer the project's GitHub README.**
  A README is written for someone who has already decided to clone the repo:
  it opens with badges, build flags and a licence, and buries what the thing
  actually does. It also changed the page's shape whenever the repo was
  edited. Each project now has `src/about/<slug>.md` — written for a visitor
  who has just arrived — and the build no longer fetches READMEs at all. All
  19 projects were re-reviewed against their real source and given one,
  including the two marked `soon`, whose pages previously showed a
  four-word "coming soon" callout and nothing else. A project without About
  copy now fails the build with its slug named, rather than shipping a page
  with a hole in it. `src/about/README.md` owns what goes in one.

- **Snatch's repository moved, and Local Web Server Manager's description
  caught up with the app.**
  The yt-dlp front end was renamed from `ytdlp-gui` to `snatch` upstream,
  so `src/projects.json` points at `milnet01/snatch` — GitHub's redirect
  kept the old path working, which is exactly why a stale path can sit
  unnoticed. Local Web Server Manager's blurb still said there was no
  usable application; it now describes the window, the keyboard
  navigation and the eight themes, and says the download is still to
  come.

- **`marked` 18.0.10, `sanitize-html` 2.17.7, and `nanoid` 3.3.18 through
  the lockfile.**
  Routine latest-stable maintenance per `docs/DEPENDENCY_POLICY.md`. The
  `nanoid` bump clears a high-severity advisory (GHSA-2v37-7h3g-55p8);
  it reaches us three levels down, through `sanitize-html` → `postcss`,
  and like every dependency here it is build-time only and never ships
  to a visitor.

- **Project pages state what the project is, and stop printing "0 downloads".**
  The tagline now appears under the title. Before this the page went
  straight from a two-word name to the download buttons, and the only
  description a visitor got was whatever the README's first line happened
  to be. A download count of zero — which is what a freshly cut release
  honestly has — is now omitted rather than printed. The section jump-nav
  was made sticky and then reverted: a sticky bar needs a background to
  keep prose legible underneath it, and any background is a visible dark
  band across the mesh-glow backdrop while the bar sits at its natural
  position. Hiding it until the bar actually sticks needs a scroll
  listener, and no page here loads JavaScript for layout.

- **The five landing categories each own an accent colour, teal → pink down the page.**
  The same wayfinding idea the private stats dashboard already uses. The
  accent lands on the section label, a hairline above each card and the
  monogram covers — never on a pill, so status language (teal LIVE, amber
  BETA, violet EARLY WIP) stays the pills' alone and a tinted card can
  never be read as a state.

- **Landing cards carry a picture, and a lone project no longer fills the row.**
  Each card gets a 16:10 cover: its first screenshot where it has one,
  otherwise a monogram panel in the category's accent, so the grid stays
  even while the other fourteen projects are unshot. The grid switched
  from `auto-fit` to `auto-fill` — `auto-fit` collapses the empty tracks,
  so Vestige, alone in Engines & Graphics, was stretched across the full
  1140px and an accident of counting read as a statement of importance.
  Card names dropped from `h2` to `h3`, which is where they belong under
  their section's heading.

- **The dashboard row you point at actually lights up.** (APHW-0005)
  The hover highlight was a 3% wash — effectively invisible, which is no
  use when you are tracking one project across nine columns. It is now
  clearly visible and crosses the tinted OS columns instead of stopping at
  them, and faint striping keeps rows separable without hovering. Both are
  neutral white, well clear of the amber/teal/rose status colours, so a
  highlighted row can never read as a warning.

- **Wide dashboard tables slide sideways instead of crushing.** (APHW-0004)
  "Audience & activity" is nine columns and had no overflow rule at all,
  so on a phone or a half-width window it simply squashed. Each table now
  keeps its column widths inside a scrollable region that is focusable and
  labelled, so it can be scrolled from the keyboard rather than only by
  dragging. Captions still wrap to the screen rather than scrolling out of
  view.

- **Nothing on the dashboard is smaller than ~0.8rem any more.** (APHW-0001)
  Repo slugs, delta lines, column headings, tile labels and the
  "pre"/"archived" badges were 11-12px. Nothing on the page is dense
  enough to need type that small. All text now sits at 0.8rem or above;
  the dimmest text still clears WCAG AA on every row background
  (6.65:1 plain, 6.20:1 striped, 5.20:1 hovered).

- **The private stats dashboard says nothing where nothing happened.** (APHW-0002)
  A figure that hasn't moved since the last run no longer prints a `±0`
  under it (54 of them on the page before this), and a project whose
  numbers never changed no longer gets a dead-flat trend line (11 of 13).
  The handful of real movements now stand alone, and every table row is
  half the height it was. Real deltas keep their arrow and sign, so they
  still read without colour.

- **MAME Curator is listed as a self-hosted web app rather than a Windows/macOS/Linux download.**
  Its releases carry a Python package and a source archive, not per-OS
  installers, so the three OS badges promised downloads the site could
  never offer and the button quietly fell back to the Releases page. It
  now shows a single "Download · Self-host" button and a WEB badge, which
  is how the app is actually installed: fetch it, run `run.sh` (or
  `run.bat`), and it opens in your browser.

### Fixed

- **Ants Terminal's on-site changelog was empty, and said so in 100 different
  ways.** Its `CHANGELOG.md` is 1.29 MB, and GitHub's contents API refuses to
  inline a file over 1 MB: it answers `200` with `encoding: "none"` and an
  empty `content`, which the build could not tell apart from a repo that keeps
  no changelog. So the fallback that fills in notes for a release cut with an
  empty body had nothing to fall back to, for all 100 releases. Oversized files
  are now read from `raw.githubusercontent.com`, which has no cap — one extra
  request, for the one repo here that needs it. 165 of the 174 versions on that
  page now carry their real notes; the 9 that do not are release candidates,
  which genuinely have none of their own.

- **A release note that only points at the repo's CHANGELOG.md is no longer
  rendered as notes.** Ants Terminal's release tool writes one on every cut, in
  two shapes ("See [CHANGELOG.md](…) for release notes." and "Full release
  notes: CHANGELOG.md at this tag — <url>"). On 50 of its 106 releases the
  pointer was the whole body, and on 8 more it trailed a real set of notes — so
  the page read as a wall of links back to GitHub, which is the one thing it
  exists to remove. The paragraph is now stripped, exactly as GitHub's own
  "Full Changelog" compare trailer already was: a body that was nothing else
  falls through to `CHANGELOG.md`, and a real note loses a redundant last line.
  Judged per paragraph — delete the links to *this* repo's changelog and see
  what is left — rather than matched against those two wordings, so a note that
  cites the changelog while saying something keeps its substance.

- **A chosen table sort now survives a refresh**
  The dashboard threw the reader's sort away on every reload and snapped back to its own default. It is now remembered per table in localStorage. Audience & activity also ships pre-sorted by stars, highest first — the column it is actually read for.

- **Screenshot thumbnails are shown whole, at their own shape.**
  The tiles were `object-fit: cover` at 16:9, so a tall application
  window was cut to a slice of whatever sat in its middle — both OneUp
  shots read as fragments of something. Letterboxing them into a fixed
  tile was no better: the same window became a thin strip between two
  black bars. The gallery is now CSS multi-column, so each tile takes
  its screenshot's own aspect ratio — a tall shot stays tall, a wide one
  stays wide, and nothing is cropped or padded. Still no JavaScript.

- **Project pages showed about 2% of the README; they now show a substantial chunk or all of it.**
  The split cut at the README's SECOND heading, which on most projects is
  the title plus one sentence: 163 characters of DOOM Ants' 6,485 and 202
  of OneUp's 8,487. Everything else sat behind a "Read the full guide"
  button. It now cuts at a 4,000-character budget of visible text, at a
  top-level block boundary so neither half can be left with unbalanced
  tags, and shows the README whole when it fits or when the tail would be
  under 400 characters. Measured across all 17 enriched pages: every one
  moved, five now show 100% with no reveal at all, and the lowest is
  27.8% against 0.7% before.

- **Dashboard tables render the rounded corners they ask for.** (APHW-0006)
  The tables set a border radius and then defeated it with
  `border-collapse: collapse`, so they sat square-cornered next to
  round-cornered tiles and notes. Cosmetic only; no numbers change.
