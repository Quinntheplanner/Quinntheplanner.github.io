#!/usr/bin/env bash
# Adds a fingerprint of each file's contents to the CSS and JS links in the pages in folder $1,
# e.g. style.css?v=1a2b3c4d. When a file changes, so does its link, so browsers can't
# show a new page with an old saved stylesheet.
set -euo pipefail
cd "$1"
for file in assets/css/style.css assets/js/site.js; do
  hash=$(sha256sum "$file" | cut -c1-8)
  sed -i -E "s#(\"${file//./\\.})(\?v=[0-9a-f]+)?\"#\1?v=${hash}\"#g" ./*.html
  for page in ./*.html; do grep -q "\"${file}?v=${hash}\"" "$page"; done
done
