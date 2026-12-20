#!/bin/sh
# Rebuild index.html from the parts in src/. Run from the repo root: sh build.sh
set -e
cd "$(dirname "$0")"
cat src/1-head.html src/2-physics.js src/3-sim.js src/4-audio.js src/5-draw.js src/5b-three.js \
    src/6-ui.js src/6b-maint.js src/7-office.js src/8-flight.js src/9-init.js src/9-tail.html > index.html
# Syntax check the main script if node is around
if command -v node >/dev/null 2>&1; then
  python3 -c "import re;s=open('index.html').read();open('/tmp/ggf-check.js','w').write(re.findall(r'<script>\n(.*?)</script>',s,re.S)[-1])" \
    && node --check /tmp/ggf-check.js && echo "index.html built, syntax OK"
else
  echo "index.html built"
fi
