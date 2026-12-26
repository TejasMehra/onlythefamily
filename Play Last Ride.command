#!/bin/zsh
set -eu
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if [[ ! -f public/local/Male_Adult_05.glb ]]; then
 print 'The private character pack is missing. See README.md.'
 exit 1
fi
if [[ ! -f dist/local/Male_Adult_05.glb ]]; then
 npm run build
fi
exec ./node_modules/.bin/vite preview --bypass-lock --host 127.0.0.1 --port 4319 --open
