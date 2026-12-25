#!/bin/bash
set -euo pipefail
export PATH=/opt/katka/bin:/usr/bin:/bin
export HOME="$PWD"
# This runs as katka-build, never as the web service or root.
if [[ "$1" == download ]]; then
  [[ "$2" =~ ^[0-9a-f]{40}$ ]]
  curl -fsS --max-time 40 --max-filesize 15000000 "https://codeload.github.com/nemtravel/where-ride/tar.gz/$2" -o source.tgz
  mkdir source
  tar xzf source.tgz --strip-components=1 --no-same-owner --no-same-permissions -C source
  cd source
  node /opt/katka-pipeline/npm/bin/npm-cli.js ci --ignore-scripts --no-audit --no-fund --fetch-retries=1
else
  cd source
  node portal/build.mjs
  node --check dist/server/index.js
  node --test tests/*.mjs
  cp dist/server/index.js ../production.js
  GDEKATATSYA_SITE_URL=https://stage.katka-katka.ru node portal/build.mjs
  node --check dist/server/index.js
  node --check portal/server.mjs
  node --check portal/node-server.mjs
fi
