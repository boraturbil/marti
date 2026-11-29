#!/bin/bash
cd "D:/martı"
slot(){ while [ "$(tasklist 2>/dev/null | grep -c agy.exe)" -ge 6 ]; do sleep 10; done; }
done_(){ grep -q "^exit" v3/rev/agy/$1.log 2>/dev/null; }
for id in M4_ENG C1_TR C6_TECH C7_REST Q_MEDIA Q_REST; do slot; rm -f v3/rev/agy/$id.log; nohup bash v3/rev/agy/run_h.sh $id >/dev/null 2>&1 & echo "$(date +%T) launched $id"; sleep 20; done
until done_ C1_TR && done_ C6_TECH && done_ C7_REST && done_ Q_MEDIA && done_ Q_REST; do sleep 15; done
nohup bash v3/rev/agy/run_h.sh INV_FIX >/dev/null 2>&1 & echo "$(date +%T) launched INV_FIX"
