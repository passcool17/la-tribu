#!/bin/bash
# lance le bot sur les 3 difficultés en parallèle et résume ; usage : tools/allbot.sh "0,1,2" 2
M=${1:-0,1,2};N=${2:-2};cd /workspace/la-tribu
for d in 0 1 2; do DIFF=$d node tools/bot.js file:///workspace/la-tribu/index.html $M $N > /tmp/bot$d.log 2>&1 & done; wait
for d in 0 1 2; do python3 - $d <<'PY'
import json,sys
d=sys.argv[1]
for l in open('/tmp/bot%s.log'%d):
  if l.startswith('{'):
    r=json.loads(l);print(r['mode'],r['map'],r['state'],r['wave'],'pat',r['patience'],r.get('score',''),r['leakLog'][:90])
  elif l.startswith('errors') or 'Error' in l:print(l.strip()[:200])
PY
done
