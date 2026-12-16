"""table-cmjn.py — fabrique la table de conversion RVB → CMJN du Studio (v533).

Le fichier pour l'imprimeur sort en CMJN. Convertir une couleur d'écran en encres
ne se fait pas par une formule : cela dépend du papier et de la presse, décrits par
un PROFIL. Ici, le profil de référence de l'imprimerie offset européenne sur papier
couché : « ISO Coated v2 300 % (ECI) », caractérisation FOGRA39, 300 % d'encre au
plus. La conversion est celle des logiciels de mise en page par défaut :
colorimétrique relative, avec compensation du point noir, depuis sRGB.

Ce script la fait calculer par LittleCMS (via Pillow) sur une grille de 33 valeurs
par canal, et écrit :
  · src/lib/studio/tableCmjn.ts            la table embarquée (aucun profil à l'exécution) ;
  · src/lib/studio/tableCmjn.test-aide.ts  des couleurs converties par LittleCMS
                                           lui-même, hors grille, pour les tests.

Ni Pillow ni le profil ne sont des dépendances du projet : ils ne servent qu'ici.
  python -m venv venv && venv/Scripts/python -m pip install pillow
  profil : https://www.eci.org/lib/exe/eci_offset_2009.zip → ISOcoated_v2_300_eci.icc
  venv/Scripts/python apps/web/scripts/table-cmjn.py chemin/ISOcoated_v2_300_eci.icc
"""
import base64, os, random, sys
from PIL import Image, ImageCms

N = 33
icc = sys.argv[1]
profil = ImageCms.getOpenProfile(icc)
nom = ImageCms.getProfileDescription(profil).strip()
transfo = ImageCms.buildTransform(
    ImageCms.createProfile("sRGB"), profil, "RGB", "CMYK",
    renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC,
    flags=ImageCms.Flags.BLACKPOINTCOMPENSATION | ImageCms.Flags.HIGHRESPRECALC,
)

def convertir(couleurs):
    im = Image.new("RGB", (len(couleurs), 1))
    im.putdata(couleurs)
    return ImageCms.applyTransform(im, transfo).tobytes()

grille = [round(i * 255 / (N - 1)) for i in range(N)]
table = convertir([(r, g, b) for r in grille for g in grille for b in grille])
assert len(table) == N ** 3 * 4

ici = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "lib", "studio")
b64 = base64.b64encode(table).decode()
with open(os.path.join(ici, "tableCmjn.ts"), "w", encoding="utf-8", newline="\n") as f:
    f.write("// GÉNÉRÉ par scripts/table-cmjn.py — ne pas éditer à la main.\n")
    f.write("// La conversion RVB (sRGB) → CMJN du fichier d'imprimeur, calculée par LittleCMS avec le\n")
    f.write(f"// profil « {nom} » (FOGRA39), en colorimétrie relative avec compensation du\n")
    f.write(f"// point noir : {N} valeurs par canal, 4 octets par point (C, M, J, N de 0 à 255), rouge en\n")
    f.write("// premier indice, bleu en dernier. Embarquée dans le code : aucun profil lu à l'exécution.\n")
    f.write(f"export const PROFIL_CMJN = \"{nom}\"\n")
    f.write(f"export const PAS_CMJN = {N}\n")
    f.write(f"export const TABLE_CMJN_B64 =\n  \"{b64}\"\n")

random.seed(533)
temoins = [(0, 0, 0), (255, 255, 255), (11, 11, 11), (200, 16, 46), (242, 232, 213), (255, 0, 0), (0, 255, 0), (0, 0, 255),
           (0, 255, 255), (255, 0, 255), (255, 255, 0), (128, 128, 128), (255, 64, 170), (247, 241, 230), (59, 42, 30)]
temoins += [(random.randrange(256), random.randrange(256), random.randrange(256)) for _ in range(400)]
sortie = convertir(temoins)
with open(os.path.join(ici, "tableCmjn.test-aide.ts"), "w", encoding="utf-8", newline="\n") as f:
    f.write("// GÉNÉRÉ par scripts/table-cmjn.py — ne pas éditer à la main.\n")
    f.write("// Des couleurs converties par LittleCMS lui-même (pas par la table) : [r, g, b, c, m, j, n], de 0 à 255.\n")
    f.write("export const TEMOINS_CMJN: number[][] = [\n")
    for i, (r, g, b) in enumerate(temoins):
        f.write(f"  [{r}, {g}, {b}, {sortie[i*4]}, {sortie[i*4+1]}, {sortie[i*4+2]}, {sortie[i*4+3]}],\n")
    f.write("]\n")
print(nom, "·", len(table), "octets ·", len(temoins), "témoins")
