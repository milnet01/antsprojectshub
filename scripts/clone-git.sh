#!/usr/bin/env bash
# The only git the weekly post's AI sessions may run: read a commit, or a list of commits, in
# a clone that scripts/week-digest.mjs listed. scripts/weekly-post.sh allows this script
# instead of git itself, because `git log` and `git show` take options, and --output=<file>
# among them writes any file you can. So no option of any kind gets through here.
#
#   scripts/clone-git.sh <clone> show <hash> [path]
#   scripts/clone-git.sh <clone> log  <hash> [path]
#
# <clone> is written exactly as the digest writes it. <hash> is a commit hash, or two of them
# with .. between. HEAD is refused: a clone's own HEAD can hold work that is not public yet. Anything else is refused with exit 2.
set -euo pipefail

refuse() { echo "clone-git: $1" >&2; exit 2; }

(( $# == 3 || $# == 4 )) || refuse "usage: $0 <clone> show|log <hash> [path]"
clone=$1 verb=$2 rev=$3 path=${4-}

# The list sits beside this script's own checkout and is not taken from the environment or
# an argument, which the caller could choose. Compared whole, never as a pattern.
list=$(dirname "$(readlink -f "$0")")/../.digest/clones
[[ -r $list ]] || refuse "no clone list; scripts/week-digest.mjs writes it"
listed=no
while IFS= read -r line; do
  [[ -n $line && $clone == "$line" ]] && listed=yes
done <"$list"
[[ $listed == yes ]] || refuse "that clone is not one the digest names"

[[ $verb == show || $verb == log ]] || refuse "only show and log are allowed"
one='[0-9a-f]{4,40}'
[[ $rev =~ ^$one(\.\.$one)?$ ]] || refuse "that is not a commit hash"
[[ $path != -* ]] || refuse "a path cannot start with -"

# A clone's own settings can name programs to run on a diff or a signature, and a partial
# clone fetches what it lacks. Each flag here turns one of those off.
GIT_NO_LAZY_FETCH=1 exec git -C "$clone" --no-pager "$verb" \
  --no-ext-diff --no-textconv --no-show-signature "$rev" -- ${path:+"$path"}
