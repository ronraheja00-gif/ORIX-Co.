#!/usr/bin/env bash
# Makes dist/: only the files visitors should get. The host publishes dist/, so the
# database files, quiz answers, tools and notes can never end up on the live site.
# Set SITE_URL (https://yourdomain.com) on the host for link previews and the sitemap.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist && mkdir dist
cp -r ./*.html style.css script.js favicon.svg apple-touch-icon.png og-image.png robots.txt _headers _redirects .well-known assets dist/
SITE="${SITE_URL:-}"; SITE="${SITE%/}"
if [ -n "$SITE" ]; then
  [[ "$SITE" =~ ^https://[A-Za-z0-9.-]+$ ]] || { echo "SITE_URL must look like https://yourdomain.com"; exit 1; }
  sed -i.bak -E "s#(property=\"og:url\" content=\")/#\1$SITE/#; s#((og|twitter):image\" content=\")og-image#\1$SITE/og-image#" dist/*.html
  rm -f dist/*.bak
  { echo '<?xml version="1.0" encoding="UTF-8"?>'; echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    for p in "" products institute python-course; do echo "  <url><loc>$SITE/$p</loc></url>"; done; echo '</urlset>'; } > dist/sitemap.xml
  printf '\nSitemap: %s/sitemap.xml\n' "$SITE" >> dist/robots.txt
else
  echo "Note: SITE_URL is not set, so link previews will have no picture."
fi
echo "Built dist/ ($(find dist -type f | wc -l | tr -d ' ') files)"
