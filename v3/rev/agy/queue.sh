#!/bin/bash
cd "D:/martı"
slot(){ while [ "$(tasklist 2>/dev/null | grep -c agy.exe)" -ge 6 ]; do sleep 10; done; }
for id in M3_MEDIA C2_GEO C3_FOOD C4_PEOPLE C5_MISC C6_TECH; do slot; nohup bash v3/rev/agy/run.sh $id >/dev/null 2>&1 & echo "$(date +%T) launched $id"; sleep 15; done
until grep -q "^exit" v3/rev/agy/M2_DATA.log 2>/dev/null; do sleep 15; done
for id in C1_TR C7_REST; do slot; nohup bash v3/rev/agy/run.sh $id >/dev/null 2>&1 & echo "$(date +%T) launched $id"; sleep 15; done
