#!/bin/bash
# Zodia web sürümünü yayına alır: bugrasoysall.github.io/zodia
# Kullanım:  cd app && npm run yayinla
# 1) Expo uygulamasını web için derler (dist/)  2) dist/ içeriğini gh-pages dalına gönderir.
# GitHub Pages gh-pages dalından yayın yapar; main dalındaki eski index.html yalnızca yedektir.
set -euo pipefail
cd "$(dirname "$0")/.."
npm run web:build
SHA=$(git rev-parse --short HEAD)
TMP=$(mktemp -d)
cp -R dist/. "$TMP/"
cd "$TMP"
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C "$OLDPWD" config user.name)" -c user.email="$(git -C "$OLDPWD" config user.email)" commit -q -m "Web yayını (main $SHA)"
git -c http.postBuffer=524288000 push -q -f "$(git -C "$OLDPWD" remote get-url origin)" gh-pages
cd - >/dev/null
rm -rf "$TMP"
echo "Yayına gönderildi (main $SHA). GitHub Pages 1-2 dakikada günceller."
