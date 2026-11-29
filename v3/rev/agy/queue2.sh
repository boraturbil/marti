#!/bin/bash
cd "D:/martı"
slot(){ while [ "$(tasklist 2>/dev/null | grep -c agy.exe)" -ge 6 ]; do sleep 10; done; }
done_(){ grep -q "^exit" v3/rev/agy/$1.log 2>/dev/null; }
launch(){ slot; nohup bash v3/rev/agy/run.sh $1 >/dev/null 2>&1 & echo "$(date +%T) launched $1"; sleep 15; }
until done_ M3_MEDIA; do sleep 15; done; launch Q_MEDIA
until done_ C2_GEO && done_ C3_FOOD && done_ C4_PEOPLE && done_ C5_MISC; do sleep 15; done; launch Q_REST
