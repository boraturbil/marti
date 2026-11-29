#!/bin/bash
# usage: run.sh <ID>
cd "D:/martı"
ID=$1
agy -p "You are worker $ID. Read and follow exactly: D:\martı\v3\rev\agy\COMMON.md and D:\martı\v3\rev\agy\$ID.md. Work in the repo D:\martı. When done, write v3/rev/agy/${ID}_REPORT.md and reply with a 5-line English summary." --model gemini-4-hydrogen-medium --dangerously-skip-permissions --print-timeout 0s > "v3/rev/agy/${ID}.log" 2>&1
echo "exit $?" >> "v3/rev/agy/${ID}.log"
