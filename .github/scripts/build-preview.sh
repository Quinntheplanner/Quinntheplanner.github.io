#!/usr/bin/env bash
# Copies the site into the folder given as $1, ready to serve as a preview.
set -euo pipefail
out="$1"
mkdir -p "$out"
cp -R index.html assets ./*.pdf "$out/"
# CNAME is left out on purpose: it would claim quinnofevents.com, which belongs to the live site.
touch "$out/.nojekyll"
# Keep the preview out of search results
sed -i 's#<head>#<head>\n  <meta name="robots" content="noindex">#' "$out/index.html"
grep -q 'content="noindex"' "$out/index.html"
