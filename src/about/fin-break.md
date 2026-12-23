Most budgeting apps want to log into your bank. finbreak reads your statements
instead — the CSV, OFX or PDF files your bank already gives you — and works out
where your money went from those.

There is no bank linking, no account to sign up for, and no financial data leaving
your computer. The one exception is an update check, and it is off by default:
switch it on and finbreak looks for a newer version and installs it only after
checking the download is genuinely signed. Leave it off and the app never touches
the internet at all.

## What it does

**Imports a pile of statements at once.** A year of monthly PDFs, a mix of formats,
password-protected files — it asks up front for anything it genuinely cannot get
past, then works through the rest and shows you one screen: every file, where it
is going, how many transactions are new, how many are duplicates you already have,
and how many lines it could not read. Nothing is written until you press Import.

**Files them itself.** It reads the account number printed on a statement and
pre-selects the matching account, telling you why. If it has not seen the account
before, it offers to create it. Where it cannot be sure, it says so and leaves the
choice to you rather than guessing.

**Sorts transactions into categories** — up to three levels deep — with built-in
guesses for common shops and services, your own rules on top, and corrections it
learns from. Every guess is tagged, so you can see what it decided and overrule it.

**Spots money moving between your own accounts**, so a transfer from your current
account to savings is not counted as both spending and income.

**Keeps currencies apart.** Each account can have its own currency, such as US
dollars for an offshore account. finbreak never adds two currencies together: when
your accounts hold more than one, the dashboard shows them one currency at a time.

**Spots what repeats** — subscriptions, debit orders, your salary — and suggests
them for you to confirm, so you can see at a glance what is on autopilot.

**Projects where you are heading.** The Forecast tab starts from a real closing
balance rather than an estimate, brings it up to date, and draws the line to the
end of the month or 30, 60 or 90 days out, using the repeating money you have
confirmed. It names any account it left out and why.

**Checks the numbers add up.** Each account is marked ✓ when your imported
transactions bridge one statement's closing balance to the next, or ⚠ with the
amount it is off by — so a missing or double import does not go unnoticed.

## The dashboard

It opens by telling you in a sentence what the month actually did: *"September
cost you R2,340 more than your usual month. Most of it was one thing — Vet, R1,900
more than usual."*

It stays quiet when a month is ordinary, says "so far" while one is still running,
and says nothing at all rather than guessing when there is not yet enough history
to know what usual means.

Below that, spending, income and transfers sit side by side. Each opens down from
a category to a single shop to the individual purchases. An alerts button lights up
when something is worth a look — a new recurring charge, a category well above its
usual, an expected debit that never posted.

## Privacy and safety

Your data sits in an encrypted, password-protected vault. When you create it,
finbreak shows you a recovery code once. Keep it somewhere safe: if you forget
your master password, the code opens the vault and lets you choose a new one.
finbreak keeps no copy, so losing both the code and the password still means
losing the vault. You can decline the code, or replace or remove it later.

Copied amounts and descriptions are cleared from the clipboard after a short
while. Repeated wrong unlock attempts are slowed down. Account numbers show as dots
plus the last four digits, so a glance or a screenshot never gives one away.

You can export a PDF report — your choice of sections, accounts and period — and
lock the file with its own password. Backups are encrypted, checked before you
rely on them, and can be restored onto a new master password.

## Where it stands

Stable, with more still planned. This is finbreak's first stable release. Your
vault, your backups and your saved import settings will keep working with every
update in this series.

**Safer backups and restores**, in version 1.2.0. **If you use finbreak on Windows,
please update.** In versions 0.1.23 to 1.1.0, about one restore in 256 put back a
damaged vault. The backup itself was not harmed, and restoring it again works.

On every system, finbreak now checks a backup before restoring it, so a damaged
one can no longer replace your vault. A restore that breaks off part-way puts your
old vault back. finbreak also asks before a restore deletes an older copy of your
vault. A full disk or too little memory is now named as the problem, instead of
looking like a damaged vault or a wrong password.

The same version adds an eye button that shows your recovery code as you type it.
Home, Recurring and Forecast open faster on a long history. PDF files built to
freeze finbreak or use up its memory are refused. Your vault upgrades itself the
first time 1.2.0 opens it, and version 1.1.0 may not open it after that.

**In your language.** Alongside English, finbreak comes in Arabic, Chinese
(Simplified), French, Hindi and Spanish. It opens in your computer's language
when it has it. Change it any time in Settings and every screen switches at
once. Arabic reads right to left. These five translations were made by AI and
are marked "machine-translated" until a native speaker has checked them. If you
can check one, get in touch through
[GitHub issues](https://github.com/milnet01/finbreak/issues).

finbreak also warns you before you import the same statement file twice,
saying when and into which account. Each account has a Bank box, and Standard
Bank imports check the account's bank too. The add-a-transaction form has
hints, and large PDF statements import without freezing the window. Standard
Bank home-loan repayments now show as money in, and a failed Windows update no
longer removes finbreak.

**Faster reports and transfers.** In an earlier release, a PDF report of one
period is quicker to make, most of all on a vault with many years of history. The
Transfers tab, and deleting a statement, stay fast as transfers build up. Locking
finbreak now also forgets the date range shown above the Transactions list.

**Faster, with security updates** in an earlier release. finbreak starts on Linux in about
0.8 seconds instead of 1.5. The Transactions tab opens quickly however long your
history is: with 20,000 transactions, in about a tenth of a second instead of 1.3
seconds. Both were measured on the developer's machine. Two libraries finbreak
bundles, one for images and the list of trusted website certificates, are updated
to versions with their security fixes.

**Windows updates fixed** in an earlier release. On Windows, clicking *Update now* used to download
the new version and then close finbreak without installing it. That is fixed.
If you already use finbreak on Windows, download the newest release by hand once
and put it in place of your old finbreak.exe, in the same folder. From then on,
*Update now* works. In a test on a real Windows 10 PC in November 2026, it
downloaded the new version, replaced itself and reopened, and the vault still
unlocked. finbreak also now tidies away the leftover download
files those failed updates left in that folder. Separately, installing finbreak
on Fedora no longer shows a false "Transaction failed" message.

Before that came mostly fixes. PDF reports always print on a light,
easy-to-read page. When a bank file holds several accounts, finbreak names each
account's type in words, such as "Savings", instead of the bank's code. Importing
several statements with the same layout asks about the columns only once. And the
Linux download no longer crashes when you start typing, and a failed update now
says why.

There are six colour themes plus a follow-your-system setting. Every table remembers the
column widths and order you gave it, and Window → Reset layout puts them all back
in one click.

On Linux it runs as a self-contained AppImage, or installs as a native package on
openSUSE Tumbleweed, Fedora, Debian 13 and Ubuntu 24.04 through the openSUSE Build
Service. A macOS app is still to come.

**Windows builds are not yet code-signed**, so SmartScreen will query it the first
time — click *More info* → *Run anyway*. An application to a free signing
programme for open-source projects was declined in July 2026; the plan is to build
up a track record and reapply.
