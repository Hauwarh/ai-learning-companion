#!/usr/bin/env bash
# Publishes the built app (dist/) to the gh-pages branch, which GitHub Pages serves.
# It never changes main: the files are committed in a separate git worktree.
set -euo pipefail

ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"
WT="$ROOT/.gh-pages-worktree"

npm run build
touch dist/.nojekyll

git fetch origin --quiet || true
git worktree remove --force "$WT" 2>/dev/null || true

if git show-ref --verify --quiet refs/remotes/origin/gh-pages; then
  git worktree add --force -B gh-pages "$WT" origin/gh-pages >/dev/null
elif git show-ref --verify --quiet refs/heads/gh-pages; then
  git worktree add --force "$WT" gh-pages >/dev/null
else
  # First publish: start gh-pages as a fresh branch with no history from main.
  git worktree add --force --detach "$WT" HEAD >/dev/null
  git -C "$WT" checkout --quiet --orphan gh-pages
  git -C "$WT" rm -rfq . >/dev/null 2>&1 || true
fi

# Replace the branch contents with the new build.
find "$WT" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R dist/. "$WT"/

git -C "$WT" add -A
if git -C "$WT" diff --cached --quiet; then
  echo "gh-pages is already up to date."
else
  git -C "$WT" -c user.name="${GIT_AUTHOR_NAME:-AI Learning Companion}" \
    -c user.email="${GIT_AUTHOR_EMAIL:-noreply@example.com}" \
    commit -q -m "Deploy to GitHub Pages ($(git -C "$ROOT" rev-parse --short HEAD))"
fi
git -C "$WT" push origin gh-pages
git worktree remove --force "$WT"
echo "Published dist/ to the gh-pages branch."
