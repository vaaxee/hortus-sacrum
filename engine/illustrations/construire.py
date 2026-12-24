"""Illustrations de l'application : télécharge les œuvres de data/programme/illustrations.json depuis les musées
(images du domaine public), les recadre et les réduit, sans retouche, en WebP dans app/static/illustrations/.

    python engine/illustrations/construire.py            # les fichiers manquants
    python engine/illustrations/construire.py --tout     # tout refaire

Les gravures sont mises en niveaux de gris, le papier ramené au blanc : l'application les teinte par CSS. Les
dimensions obtenues (`l`, `h`) sont écrites dans le JSON, pour réserver la place de l'image avant son chargement.
"""

import io
import json
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

RACINE = Path(__file__).resolve().parents[2]
DONNEES = RACINE / "data" / "programme" / "illustrations.json"
CIBLE = RACINE / "app" / "static" / "illustrations"
LARGEUR, HAUTEUR = 560, 840
# marge rognée par défaut, en % : le bord du papier et le fond de la photographie
MARGE = {"gravure": [3, 3, 3, 3], "tableau": [1, 1, 1, 1], "enluminure": [2, 2, 2, 2]}


def telecharger(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def preparer(o: dict, brut: bytes) -> Image.Image:
    im = Image.open(io.BytesIO(brut)).convert("RGB")
    g, h, d, b = (x / 100 for x in o.get("recadrage", MARGE[o["genre"]]))
    im = im.crop((round(im.width * g), round(im.height * h), round(im.width * (1 - d)), round(im.height * (1 - b))))
    im.thumbnail((LARGEUR, HAUTEUR), Image.LANCZOS)
    if o["genre"] == "gravure":
        # le ton du papier (celui des 40 % de points les plus clairs) devient le blanc ; l'encre, le noir
        # (`papier` : une autre part, pour les planches à demi-teintes, que ce réglage éclaircirait trop)
        im = ImageOps.autocontrast(im.convert("L"), cutoff=(2, o.get("papier", 40)))
    return im


def main() -> None:
    donnees = json.loads(DONNEES.read_text(encoding="utf-8"))
    CIBLE.mkdir(parents=True, exist_ok=True)
    tout = "--tout" in sys.argv

    def une(o: dict) -> None:
        cible = CIBLE / f"{o['id']}.webp"
        if cible.exists() and not tout:
            with Image.open(cible) as im:
                o["l"], o["h"] = im.size
            return
        im = preparer(o, telecharger(o["fichier"]))
        im.save(cible, "WEBP", quality=55 if o["genre"] == "gravure" else 68, method=6)
        o["l"], o["h"] = im.size

    with ThreadPoolExecutor(8) as ex:
        list(ex.map(une, donnees["oeuvres"]))
    DONNEES.write_text(json.dumps(donnees, ensure_ascii=False, indent="\t") + "\n", encoding="utf-8")
    poids = sum(f.stat().st_size for f in CIBLE.glob("*.webp"))
    print(f"{len(donnees['oeuvres'])} œuvres, {poids / 1e6:.1f} Mo")


if __name__ == "__main__":
    main()
