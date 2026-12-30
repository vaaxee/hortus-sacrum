# dlp.sh tome:page … — pages manquantes
for a in "$@"; do n=${a%%:*}; i=${a#*:}; o=$(printf 'x%02d/n%s.jpg' $n $i); [ -s $o ] || echo "$o https://archive.org/download/lanneliturgiqu$(printf %02d $n)gu/page/n$i.jpg"; done | xargs -r -P6 -n2 sh -c 'curl -sfL --max-time 90 --retry 2 -o $0 $1 || echo manque $0'
