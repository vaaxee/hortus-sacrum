# tour.sh v : mise en ordre, signes, deux passes de corrections, dans essai/ ; tout est repris de avant_ocr/
cd "$GUE_TRAVAIL"
cp avant_ocr/$f essai/$f; rm -f lotF_ocr_$v.tsv; python3 ordre.py $v --ecrire > ordre_$v.log; python3 rejoue.py $v; python3 signes.py $v --ecrire
for t in 1 2; do python3 cmp.py $v >/dev/null; TOUR=$t python3 app.py $v ocr --ecrire; done
python3 cmp.py $v >/dev/null; python3 r2.py $v ocr > r2o_$v.txt; tail -1 r2o_$v.txt; python3 taux.py $v avant_ocr essai | cut -c1-60; python3 finir.py $v; echo FINI $v
