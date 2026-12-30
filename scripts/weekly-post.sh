#!/usr/bin/env bash
# Weekly blog post: gather the facts (free) → Claude writes the post → a second, fresh
# Claude session checks it against the sources → build → close the week's
# changelog section → commit and push → draw a thumbnail and write tags for the copies on
# Patreon and PayBru.
# systemd/ants-weekly-post.timer runs it every Wednesday. Safe to run by hand:
#
#   scripts/weekly-post.sh             # the whole thing
#   scripts/weekly-post.sh --no-push   # stop after the review and the build; nothing is committed
#   scripts/weekly-post.sh --dry-run   # gather the digest and stop; no AI, no tokens
#
# It stops, and says why on the desktop, at the first thing that is not right: a dirty
# tree, a branch other than main, commits waiting to be pushed, no GitHub login, a review that
# does not pass, a build that fails. A stopped run leaves the draft in src/posts/ uncommitted, so nothing unchecked is
# ever published.
#
# WEEKLY_POST_MODEL (default opus) and WEEKLY_POST_BUDGET_USD (default 15, per session)
# override the model and the spending cap.
set -euo pipefail
cd "$(dirname "$(readlink -f "$0")")/.."

mode=${1:-publish}
case $mode in
  publish | --no-push | --dry-run) ;;
  *) echo "usage: $0 [--no-push | --dry-run]" >&2; exit 2 ;;
esac
model=${WEEKLY_POST_MODEL:-opus}
budget=${WEEKLY_POST_BUDGET_USD:-15}
# WEEKLY_POST_TODAY pretends it is another day — only for testing the runner itself.
today=${WEEKLY_POST_TODAY:-$(date +%F)}

say() { echo "weekly-post: $1"; }

# Every run that holds the lock leaves its outcome in .stats/weekly-post.json, which the
# private dashboard shows, so a stopped run is not only a desktop notification that is
# easy to miss. .stats/ is gitignored, so writing there never dirties the tree. A dry
# run is a test and records nothing; a run that dies without saying why (set -e) is
# caught by the EXIT trap, recorded as stopped and announced like any other stop.
recording=0
recorded=0
record() {
  (( recording && !recorded )) || return 0
  recorded=1
  mkdir -p .stats
  OUTCOME=$1 DETAIL=$2 MODE=$mode node -e '
    const e = process.env;
    require("fs").writeFileSync(".stats/weekly-post.json", JSON.stringify(
      { at: new Date().toISOString(), outcome: e.OUTCOME, detail: e.DETAIL, mode: e.MODE }, null, 2) + "\n");
  ' || true
}
stop() {
  say "$1"
  record stopped "$1"
  notify-send -a "Ants Projects Hub" "Weekly post stopped" "$1" 2>/dev/null || true
  exit 1
}
skip() {
  say "$1"
  record skipped "$1"
  exit 0
}

mkdir -p .digest
exec 9>.digest/.lock
flock -n 9 || stop "another run is already in progress"
[[ $mode == --dry-run ]] || recording=1
ended() {
  local rc=$? why
  # Every planned ending has recorded itself by now, and a dry run records nothing.
  (( recording && !recorded )) || return 0
  why="the script ended unexpectedly (exit $rc)"
  record stopped "$why"
  notify-send -a "Ants Projects Hub" "Weekly post stopped" "$why" 2>/dev/null || true
}
trap ended EXIT

if [[ $mode != --dry-run ]]; then
  # The push at the end sends main, so a post committed to another branch would be reported
  # as published and never leave this machine.
  [[ $(git branch --show-current) == main ]] || stop "the site folder is not on the main branch"
  [[ -z $(git status --porcelain) ]] ||
    stop "the site folder has uncommitted changes, which a new post could get mixed up with"
  # A post published by hand earlier in the week covers it; don't follow it with a
  # near-empty one. Filenames start with the post's date, so the last one is the newest.
  newest=$(basename "$(printf '%s\n' src/posts/*.md | tail -1)")
  age_days=$(( ($(date -d "$today" +%s) - $(date -d "${newest:0:10}" +%s)) / 86400 ))
  if (( age_days < 5 )); then
    skip "the newest post, $newest, is only $age_days day(s) old; nothing to do"
  fi
fi

# gh keeps its login in the desktop keyring, locked until you log in. A run fired at boot
# waits for it rather than gathering a digest full of "could not be read".
for _ in $(seq 60); do
  gh auth token >/dev/null 2>&1 && break
  sleep 30
done
gh auth token >/dev/null 2>&1 || stop "no GitHub login after 30 minutes (is the keyring unlocked?)"
# A user unit cannot wait for network-online.target (that is the system manager's), so a run
# fired at boot can start before the connection is up. Wait up to 10 minutes for GitHub.
for _ in $(seq 20); do
  git ls-remote -q origin HEAD >/dev/null 2>&1 && break
  sleep 30
done
[[ $mode == --dry-run ]] || git pull --ff-only -q || stop "could not update the site from GitHub"

# The push at the end sends every commit main holds, so one that somebody left waiting would
# go live with the post, unwatched. Asked again just before the commit.
only_ours() {
  local waiting
  waiting=$(git rev-list --count origin/main..HEAD) || stop "could not compare the site with GitHub"
  (( waiting == 0 )) ||
    stop "the site has $waiting commit(s) waiting to be pushed, which would be published with the post"
}
[[ $mode != publish ]] || only_ours

digest=$(node scripts/week-digest.mjs) || stop "the digest could not be gathered"
say "digest: $digest ($(wc -c <"$digest") bytes)"
if head -1 "$digest" | grep -qx NO-ACTIVITY; then
  skip "no project moved since the last post; no post this week"
fi
if [[ $mode == --dry-run ]]; then
  say "dry run: stopping before the AI steps"
  exit 0
fi

# The one git command both sessions may run. The full path, so that a file of the same name
# inside a clone can never stand in for it.
clone_git=$PWD/scripts/clone-git.sh

post=""
fill() {
  local t
  t=$(<"$1")
  t=${t//\{\{DIGEST\}\}/$digest}
  t=${t//\{\{TODAY\}\}/$today}
  t=${t//\{\{POST\}\}/$post}
  t=${t//\{\{GIT\}\}/$clone_git}
  printf '%s\n' "$t"
}

# Both sessions skip the user-level settings (plugins, hooks and the general allowlist) and
# this folder's settings.local.json, where every "always allow" answer collects. They may read
# this folder and the clones the digest names, and nothing else on the machine: a session reads
# its own folder and each --add-dir without a rule, so there is deliberately no Read rule here,
# which would open every file. The Read denials keep private folders shut to Read and cat; a
# recursive grep still gets past them. Beyond reading, they may edit only posts
# (an Edit rule covers Write too) and run clone-git.sh, which reads commits in those clones.
# Plain git is not allowed: its log and show can write files. dontAsk refuses everything
# else rather than waiting for a person who is not there. The prompt goes in on stdin
# because --allowedTools takes a list and would swallow it.
clones=()
[[ ! -s .digest/clones ]] || mapfile -t clones <.digest/clones
claude_run() {
  timeout 60m claude --print --no-session-persistence --model "$model" \
    --max-budget-usd "$budget" --setting-sources project --permission-mode dontAsk \
    ${clones[@]:+--add-dir "${clones[@]}"} \
    --disallowedTools "Read(//**/.private/**)" "Read(//**/.stats/**)" "Read(//**/.env)" \
      "Read(//**/.claude/settings.local.json)" \
    --allowedTools "Edit(./src/posts/**)" "Bash($clone_git *)"
}

say "writing the post"
fill scripts/weekly-post/write.md | claude_run || stop "the writing session failed"
changed=$(git status --porcelain --untracked-files=all)
post=$(sed -n "s|^?? \(src/posts/${today}-.*\.md\)\$|\1|p" <<<"$changed")
[[ -n $post && $(wc -l <<<"$changed") -eq 1 ]] ||
  stop "the writing session did not leave exactly one new post: ${changed:-nothing}"

say "reviewing $post"
review=$(fill scripts/weekly-post/review.md | claude_run | tee /dev/stderr) || true
verdict=$(grep '^VERDICT:' <<<"$review" | tail -1) || true
[[ $verdict == "VERDICT: PASS" ]] ||
  stop "the review did not pass, so nothing was published (${verdict:-no verdict}). The draft is $post"
# A PASS is only as good as the checking behind it, and a reviewer that opened nothing
# prints the same verdict as one that checked every figure. The claim lines are the
# evidence that it looked; a PASS without them is treated as no review at all.
# Markdown marks and spacing are taken out before anything is compared.
plain() { sed -E 's/[`*_]//g; s/[[:space:]]+/ /g; s/^[- ]+//; s/ $//'; }
claims=$(plain <<<"$review" | grep -E '^CLAIM: .+ (ok|fixed|removed)\.?$') ||
  stop "the review passed without listing the claims it checked, so nothing was published. The draft is $post"
# One claim could stand for a whole post, so every section needs one of its own: a line opening
# "CLAIM: <the section's heading> | ".
claims=$'\n'$claims
unchecked=""
while IFS= read -r heading; do
  [[ -z $heading || $claims == *$'\n'"CLAIM: $heading | "* ]] || unchecked+="${unchecked:+; }$heading"
done < <(sed -n 's/^## //p' "$post" | plain)
[[ -z $unchecked ]] ||
  stop "the review has no checked claim for: $unchecked. Nothing was published. The draft is $post"
[[ $(git status --porcelain --untracked-files=all) == "?? $post" ]] ||
  stop "the review changed more than the post; nothing was published"

./local-CI.sh || stop "the site did not build with the new post. The draft is $post"
if [[ $mode == --no-push ]]; then
  skip "--no-push: $post is reviewed and builds, and is not committed"
fi

# The build takes a while, long enough for someone to change this folder meanwhile.
[[ $(git status --porcelain --untracked-files=all) == "?? $post" ]] ||
  stop "the site folder changed during the build; nothing was published. The draft is $post"
only_ours

# The site ships by pushing, so dated changelog sections stand in for versions.
# This is the cadence that closes one: whatever accrued under [Unreleased] since
# the last post is dated now, in the same commit as the post that describes it.
closed=$(node scripts/close-changelog.mjs) || stop "closing the changelog section failed"
say "${closed#close-changelog: }"
git add -- "$post" CHANGELOG.md
# The two paths again, so that anything else already staged stays out of the commit.
git commit -q -F - -- "$post" CHANGELOG.md <<EOF
content: this week's post

Written by scripts/weekly-post.sh from $digest, then checked against its
sources by a second, independent session before publishing (VERDICT: PASS).

Changelog: ${closed#close-changelog: }

CLAUDE.md rule 14: checked, no contract document edited, no gate.

Co-Authored-By: Claude Opus 5 (1M context) <noreply@anthropic.com>
EOF
git push -q origin main || stop "the post is committed but the push failed; run git push"
say "published $post"
record published "$post"

# The picture for the copies on Patreon and PayBru. The post is already out, so a picture that
# fails is said in the notice and stops nothing.
if thumbnail=$(timeout 60 node scripts/post-thumbnail.mjs "$post" "$digest"); then
  thumbnail="Thumbnail: $thumbnail"
else
  thumbnail="The thumbnail could not be made. Try: node scripts/post-thumbnail.mjs $post $digest"
fi
say "$thumbnail"
# The tags for the same copies, on the same terms.
if tags=$(timeout 60 node scripts/post-tags.mjs "$post"); then
  tags="Tags: $tags"
else
  tags="The tags could not be made. Try: node scripts/post-tags.mjs $post"
fi
say "$tags"
notify-send -a "Ants Projects Hub" "Weekly post published" "$post"$'\n'"$thumbnail"$'\n'"$tags" 2>/dev/null || true
