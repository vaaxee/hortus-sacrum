cd "$(dirname "$0")"; printf '%s\n' "1 3" 4 "9 10" 11 12 13 14 15 8 | xargs -P${1:-3} -I{} sh -c 'python3 tout2.py {} > "o_$(echo {}|tr " " _).txt" 2>&1'
