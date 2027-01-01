#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
out="$PWD/out"
mkdir -p "$out"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp draw.js joints.json sprite.js aventura.js "$tmp/"
convert Junco-Hub.png -depth 8 rgba:"$tmp/hub.rgba"
mkdir "$tmp/adv" "$tmp/art"
convert tiger.png -depth 8 rgba:"$tmp/adv/tiger.raw"
cd "$tmp"
node draw.js
node aventura.js
node sprite.js
convert -size 640x960 -depth 8 rgba:junco.rgba -strip "$out/junco.png"
pack() {
  for f in "$1"/??.rgba; do convert -size "$2" -depth 8 "rgba:$f" "${f%.rgba}.png"; done
  montage "$1"/??.png -tile "$3" -geometry +0+0 -background none "$out/$4.png"
}
pack adv 80x64 8x5 adv
pack art 64x40 4x8 fire
