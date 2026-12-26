#!/usr/bin/env bash
# Makes dist/: only the files visitors should get. The host publishes dist/, so the
# database files, quiz answers, tools and notes can never end up on the live site.
# SITE_URL is the live address, used for link previews and the sitemap. When you get your own
# domain, change it here (or set SITE_URL on the host).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist && mkdir dist
cp -r ./*.html style.css script.js theme.js favicon.svg apple-touch-icon.png og-image.png robots.txt _headers _redirects .well-known assets dist/
SITE="${SITE_URL:-https://orix-co.orixandco.workers.dev}"; SITE="${SITE%/}"
[[ "$SITE" =~ ^https://[A-Za-z0-9.-]+$ ]] || { echo "SITE_URL must look like https://yourdomain.com"; exit 1; }
sed -i.bak -E "s#(property=\"og:url\" content=\")/#\1$SITE/#; s#((og|twitter):image\" content=\")(og-image|assets/)#\1$SITE/\3#" dist/*.html
# Give style.css and the scripts a version that changes with their content, so a browser never mixes old and new files.
for f in style.css script.js theme.js; do
  v=$(cksum < "$f" | cut -d' ' -f1)
  sed -i.bak -E "s#((href|src)=\"/?$f)\"#\1?v=$v\"#g" dist/*.html
done
rm -f dist/*.bak
{ echo '<?xml version="1.0" encoding="UTF-8"?>'; echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
  for p in "" products institute python-course; do echo "  <url><loc>$SITE/$p</loc></url>"; done; echo '</urlset>'; } > dist/sitemap.xml
printf '\nSitemap: %s/sitemap.xml\n' "$SITE" >> dist/robots.txt
echo "Built dist/ ($(find dist -type f | wc -l | tr -d ' ') files)"
