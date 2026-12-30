# fusion.sh NN : prend les retouches du tome NN dans la copie du relecteur
t=$1; cp ret2.txt ret2.avant$t; grep "^$t " ret2.txt | sort > /tmp/a.$t; grep "^$t " ../g$t/ret2.txt | sort > /tmp/b.$t
echo "miennes absentes de la copie :"; comm -23 /tmp/a.$t /tmp/b.$t | cut -c1-200
grep -v "^$t " ret2.txt > r.tmp; grep "^$t " ../g$t/ret2.txt >> r.tmp; mv r.tmp ret2.txt
diff <(grep "^$t	" notes.txt) <(grep "^$t	" ../g$t/notes.txt 2>/dev/null)
