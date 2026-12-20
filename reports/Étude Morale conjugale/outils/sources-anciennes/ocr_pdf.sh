#!/usr/bin/env bash
# Extrait le texte d'un PDF : couche texte si elle existe, sinon OCR Tesseract page par page.
#   ocr_pdf.sh fichier.pdf [langues tesseract, défaut fra+lat+ita+deu]  → fichier.txt (sauts de page \f)
set -euo pipefail
pdf="$1"; langs="${2:-fra+lat+ita+deu}"; out="${pdf%.*}.txt"
pdftotext -layout "$pdf" "$out" 2>/dev/null || true
chars=$(tr -d '[:space:]\f' < "$out" 2>/dev/null | wc -c || echo 0)
pages=$(pdfinfo "$pdf" 2>/dev/null | awk '/^Pages:/{print $2}')
if [ "${chars:-0}" -lt $(( ${pages:-1} * 200 )) ]; then
  tmp=$(mktemp -d); : > "$out"
  pdftoppm -r 300 -gray -png "$pdf" "$tmp/p"
  for img in "$tmp"/p-*.png; do tesseract "$img" - -l "$langs" 2>/dev/null >> "$out"; printf '\f' >> "$out"; done
  rm -rf "$tmp"; echo "OCR Tesseract ($langs) : $out"
else
  echo "Couche texte : $out"
fi
