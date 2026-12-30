for n in "1 3 4" 8 "9 10" 11 12 13 14 15; do echo "$n"; done | xargs -P4 -I{} sh -c 'python3 tout2.py {} 2>&1 | tail -5 | sed "s/^/[{}] /"'
