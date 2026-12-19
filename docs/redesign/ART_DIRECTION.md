# Direction artistique : RELIEF, de Gutenberg à Đông Hồ

Ce document fige la matière commune aux trois prototypes de hero (D-010). La Phase 2 ne choisit que la technique du hero. Tout le reste ici sert de référence pour le design system (Phase 3) et pour l'auto-contrôle visuel après chaque tranche (brief §11). Les décisions chiffrées sont dans [DECISIONS.md](DECISIONS.md).

## 1. L'idée

Le parcours de Minh relie deux traditions d'imprimerie :
- **Strasbourg**, où Gutenberg a fait ses premières recherches sur l'imprimerie dans les années 1430-1440 ;
- **Hanoi**, près du village de **Đông Hồ** et de ses estampes gravées sur bois, imprimées sur **papier dó** enduit de **điệp**, une poudre de coquillage qui scintille.

Le web est son atelier d'impression. Le site est une feuille de papier posée sur une planche gravée : on y imprime le nom, les projets et les corrections.

| Matière | Rôle |
| --- | --- |
| Papier | Le fond. Un gris chaud de plâtre, avec un grain à peine visible et, de loin en loin, une longue fibre comme dans le papier dó. |
| Relief (gaufrage) | Le nom et des motifs originaux enfoncés dans le papier, révélés par une lumière rasante qui suit le pointeur. |
| Encre | Le noir du texte. Il se dépose et diffuse un peu dans le papier, mais il ne coule jamais. |
| Sceau | Le monogramme NM en vermillon. C'est le seul accent de couleur du site, donc il est rare. |
| Điệp | Un reflet nacré qui n'existe que dans le shader, sous la lumière, par points épars. Jamais dans le DOM. |
| Épreuves, corrections, errata | Le vocabulaire des surtitres et des sections. |
| Backstage | L'envers de la planche : l'ancienne DA noir + lime, qui montre le moteur. |

**La règle d'or : subtil, jamais kitsch.** La culture vit dans la matière (papier, relief, encre, sceau, marques d'imprimeur), jamais dans l'illustration.

## 2. Moodboard textuel

**L'ambiance.** Une feuille épaisse, posée sur une table d'atelier, en fin d'après-midi. La lumière vient de côté et très bas, si bien que chaque creux du papier porte une ombre fine et tiède. L'encre est noire et mate. Le seul rouge est celui d'un cachet. Il y a beaucoup de vide, comme sur une page de livre bien composée. Rien ne brille sauf, quand la lumière tourne, quelques points de nacre dans les creux.

**Ce qu'on prend à chaque référence, et ce qu'on laisse :**

| Référence | On prend | On laisse |
| --- | --- | --- |
| Immersive Garden | Le fond plâtre, le bas-relief en lumière rasante, la serif éditoriale en grand corps contre une UI minuscule, le chrome fixe dans les coins, les médias en cartes flottantes sur le mur, l'idée d'un mode backstage | Leurs modèles (feuilles, fleurs, mains), leur code, leurs textes, leur mise en page exacte, leurs polices (PS Times, Helvetica Neue), et leur viewport qui bloque le zoom |
| dqnamo.com | La liste chronologique groupée par année, les pills de filtres avec compteur, le ton candide qui assume les échecs | Le blackletter, le dock façon macOS |
| Emil Kowalski (`apple-design`) | Toute la physique du mouvement : springs interruptibles, vélocité transmise, réponse immédiate au press, préférences système | Le verre translucide comme matériau principal : ici, les surfaces sont du papier, opaques |
| bencho.dev/blocks | Rolling counter, Image compare, Time scrubber, Eye tracker, comme points de départ | Leur style : tout est réécrit avec nos tokens et nos springs, après vérification de la licence |
| React Bits, Gradient ASCII | Les lueurs en caractères qui se brouillent sous le curseur, avec une rampe de lettres vietnamiennes (`a ă â đ e ê o ô ơ u ư`) | La version sombre et colorée |
| Annnimate | Le vocabulaire d'effets : Image Handoff, Section Stack, Split Reveal, Bend | Le code : pas de compte, aucune ligne copiée |
| vgpu | Le prototypage du compute (diffusion d'encre) | Toute dépendance en prod sans fallback WebGL2 |

**Interdits** (brief §5.1 et §14) :
- Pas de chapeau conique, de dragon, de lanterne, de bambou décoratif ni de faux parchemin.
- Aucune estampe de Đông Hồ reproduite ou retracée : les motifs sont originaux.
- Pas de « vieux papier » sali ou brûlé : le papier est neuf, propre et épais.
- Immersive Garden est suivi au plus près pour le style (D-042), mais leurs modèles, leur code, leurs textures et leurs textes ne sont pas repris.
- Aucun effet ajouté parce qu'il est joli. S'il ne sert ni le concept ni le contenu, on le coupe.

## 3. Couleur

### Tokens

| Token | Valeur | Rôle |
| --- | --- | --- |
| `--paper` | `#eae8e3` | fond |
| `--paper-raised` | `#f4f3ef` | menu, cartes, surfaces levées |
| `--ink` | `#0e0e0c` | texte principal, focus |
| `--ink-muted` | `#55544f` | texte secondaire |
| `--rule` | `rgb(14 14 12 / .12)` | filets décoratifs seulement |
| `--control-border` | `rgb(14 14 12 / .5)` | bordures de pills, champs et boutons secondaires (nouveau, D-019) |
| `--seal` | `#c2341f` | sceau, sélection, marques de correction |
| `--backstage-bg` | `#050505` | fond du mode Backstage |
| `--backstage-text` | `#f0ede8` | texte du mode Backstage (couleur de texte de l'ancien site) |
| `--backstage-accent` | `#c8ff00` | accent du mode Backstage |

### Contrastes mesurés (D-019)

| Paire | Ratio | Usage permis |
| --- | --- | --- |
| ink / paper | 15,78 | tout |
| ink / paper-raised | 17,40 | tout |
| ink-muted / paper | 6,20 | texte secondaire, toutes tailles |
| ink-muted / paper-raised | 6,83 | texte secondaire, toutes tailles |
| seal / paper | 4,51 | grand texte (24 px et plus, ou 19 px gras), éléments graphiques |
| paper-raised / seal | 4,97 | texte de `::selection` |
| control-border / paper | 3,46 | bordures de contrôles (WCAG 1.4.11) |
| rule / paper | 1,28 | décor uniquement |
| backstage-accent / backstage-bg | 17,24 | tout |
| backstage-text / backstage-bg | 17,45 | tout |

### Règles

- Il n'y a qu'un accent, le vermillon, et il reste rare : un sceau par écran, des marques de correction, la sélection.
- `::selection` : fond `--seal`, texte `--paper-raised`.
- Le focus est un anneau `--ink` de 2 px avec un décalage de 2 px. Il est visible sur `--paper` comme sur `--paper-raised`.
- **`prefers-contrast: more`** : `--ink-muted`, `--rule` et `--control-border` passent tous à `--ink`. Le grain du papier disparaît.
- **`prefers-reduced-transparency`** : toutes les surfaces sont pleines (`--paper-raised`), sans `backdrop-filter`.
- **Le mode Backstage** remplace les tokens de papier par les tokens Backstage. Le vermillon y disparaît, et le lime prend son rôle.

## 4. Matière

- **Le grain du papier.** Une petite texture statique répétée, de 4 KB au plus, avec une amplitude d'environ 2 à 3 % de luminance. Elle ne s'anime jamais : l'ancien bruit animé à 2 Hz disparaît. Dans le canvas, le shader prend le grain en charge. De loin en loin, une longue fibre légèrement plus claire rappelle le papier dó.
- **Le relief.**
  - Le biseau est doux, en `smoothstep` sur le champ de distance, et les arêtes ne sont jamais vives.
  - La lumière est rasante : environ 20 à 30° au-dessus du papier. Elle vient par défaut d'en haut à gauche, puis s'oriente vers le pointeur à travers un spring.
  - Les ombres sont tièdes, jamais noires. L'AO assombrit le fond des creux.
  - Le relief est enfoncé, pas en saillie : le papier est pressé par la planche.
- **L'encre.**
  - Le noir est mat. Le texte DOM n'a ni ombre ni dégradé.
  - Seules les animations d'encre diffusent sur 2 à 3 px, sur un bord irrégulier : le reveal du Manifesto, l'empreinte après un hold, la diffusion autour du sceau.
- **Le sceau NM.**
  - Un carré de vermillon où les lettres sont réservées en blanc, comme un cachet gravé.
  - Son dessin est original : des capitales de caractère d'imprimerie, légèrement irrégulières, avec un bord qui boit un peu l'encre.
  - Il apparaît dans le chrome en haut à gauche, sur le coup du Print run, dans le favicon, sur les images OG et dans le footer.
- **Le điệp.** Des points nacrés épars dans le shader, qui ne s'allument qu'à certains angles de lumière. On doit presque les chercher.
- **Les motifs.** Des SVG originaux, dans l'esprit de la gravure sur bois :
  - des traits de gouge ;
  - des veines de bois ;
  - des repères de calage (croix et cibles de repérage) ;
  - des fleurons typographiques redessinés.

  Pas de figure : ni animal, ni personnage, ni paysage. Ils doivent rester sobres pour que le champ de distance reste léger.
- **Les marques de correction.** Des signes d'imprimeur tracés au trait vermillon, en `stroke-dashoffset` : deleatur, caret d'insertion, barré, transposition, « stet ». Ils ne cachent jamais le texte qu'ils corrigent.
- **L'impression des projets.** La trame halftone utilise deux plaques, encre et vermillon. Le défaut de repérage reste léger, quelques pixels au plus, et se recale en spring.

## 5. Typographie

### Polices (D-018)

| Rôle | Police | Usage |
| --- | --- | --- |
| Display serif | **Fraunces** (recommandée), Newsreader en réserve | Nom du hero, phrases-manifestes, titres de projets et de sections. Choix final en Phase 2, sur le shader de relief. |
| Sans UI | Be Vietnam Pro | UI 11-13 px, labels, nav, texte courant. |
| Mono | JetBrains Mono | Annotations techniques, chiffres de perf, horloges, compteur du Print run, en `tabular-nums`. |

Les trois sont sous licence OFL et ont un sous-ensemble vietnamien dans `next/font`. Instrument Serif, Geist et Geist Mono sont exclues faute de vietnamien. PP Editorial New est exclue parce qu'elle est payante.

**Chaîne de test**, à vérifier dans chaque police et à chaque taille : `Nguyễn Minh · Hà Nội · Đông Hồ · ở đây ưng ý · Strasbourg`.

### Chargement

- Les polices sont auto-hébergées avec `next/font`, en woff2. Les sous-ensembles chargés sont `latin`, `latin-ext` et `vietnamese`.
- Seule la display est préchargée, en `latin` et `vietnamese`, soit 2 fichiers pour un budget de 3. L'italique de la display est déclaré à part, sans préchargement.
- On ne charge que les axes nécessaires. Pour Fraunces, `opsz` et peut-être `SOFT`, à mesurer. Le poids des fichiers est mesuré en Phase 2.
- `adjustFontFallback` reste actif pour limiter le CLS au moment du changement de police.

### Échelle

| Niveau | Taille | Interligne | Tracking | Police |
| --- | --- | --- | --- | --- |
| Hero | `clamp(3.5rem, 11vw, 13rem)` | 0,9 | −0,03em | display |
| H2 | `clamp(2.25rem, 5vw, 4.5rem)` | 1,05 | −0,02em | display |
| H3, titre de projet | `clamp(1.5rem, 2.6vw, 2.25rem)` | 1,1 | −0,01em | display |
| Corps | 17-18 px | 1,5 | 0 | UI |
| Petit corps | 15 px | 1,5 | 0 | UI |
| UI | 11-12 px, capitales | 1,2 | +0,06em | UI |
| Mono | 12-13 px | 1,3 | 0 | mono, `tabular-nums` |

### Règles

- **Les capitales vietnamiennes à une interligne de 0,9.** Dans « NGUYỄN », le tilde et le circonflexe s'empilent sur le E et risquent de toucher la ligne du dessus. À tester en Phase 2. Si ça touche, on remonte l'interligne du hero à 0,95, ou on ajoute un espace au-dessus de la première ligne.
- La longueur de ligne du corps reste entre 60 et 75 caractères.
- La serif ne descend jamais sous 20 px. En dessous, on passe à la sans.
- Les chiffres qui changent (horloges, compteurs, métriques) sont en mono `tabular-nums`, pour qu'ils ne bougent pas.

## 6. Grille et espace

- **La grille.** 12 colonnes sur desktop, 4 sur mobile. Gouttière de 24 px sur desktop et 16 px sur mobile. Marges `clamp(16px, 4vw, 64px)`.
- **L'espacement** suit une échelle sur une base de 4 px : 4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192. Entre deux sections, on laisse au moins 128 px sur desktop et 96 px sur mobile. Le vide fait partie de la page.
- **Le chrome fixe dans les quatre coins** :

  | Coin | Contenu |
  | --- | --- |
  | Haut gauche | le sceau NM, lien vers l'accueil |
  | Haut droite | « Menu » |
  | Bas gauche | « See all work → » |
  | Bas droite | l'horloge `HAN 22:19 GMT+7`, le son, EN/FR |

  Le chrome reste en UI 11-12 px. Il ne recouvre jamais le texte du hero.
- Sur mobile, le chrome se réduit au sceau, au « Menu » et à l'horloge. Le reste passe dans le menu.

## 7. Mouvement

Le principe : **tout ce qui bouge a une cause physique**, que ce soit la lumière, la pression, l'encre, le papier ou l'inertie. Ces valeurs seront la source du module de tokens de mouvement en Phase 3. Aucune valeur n'est écrite en dur dans un composant.

### Easings et durées

| Usage | Easing | Durée |
| --- | --- | --- |
| Reveals (texte, médias) | `cubic-bezier(0.16, 1, 0.3, 1)` | 700-1100 ms, stagger de 40-60 ms par ligne |
| Pages, menu, retournement Backstage | `cubic-bezier(0.76, 0, 0.24, 1)` | 900 ms au plus |
| UI (survol, apparition d'un label) | `cubic-bezier(0.16, 1, 0.3, 1)` | 240-400 ms |
| Retour au press | ease-out, `scale(0.97)` | 100 ms |
| Micro (couleur, opacité) | ease-out | 100-160 ms |

### Springs

| Preset | Damping | Response | Motion | Usage |
| --- | --- | --- | --- | --- |
| `default` | 1,0 | 0,35 s | `bounce: 0` | toute l'UI |
| `move` | 1,0 | 0,4 s | `bounce: 0` | vignette qui suit le curseur dans l'Index, déplacement d'un élément |
| `light` | 1,0 | 0,5 s | `bounce: 0` | lumière rasante qui suit le pointeur : l'inertie fait sentir le poids de la lampe |
| `release` | 0,8 | 0,4 s | `bounce` ≈ 0,2, avec la vélocité | retour du papier après un hold, recalage des plaques après un défaut de repérage |
| `seal` | 0,8 | 0,3 s | `bounce` ≈ 0,2 | chute du sceau au Print run |

- Les springs avec rebond (damping 0,8) ne servent qu'après un geste qui porte de l'élan, ou pour une chute physique. Une apparition sans geste n'a jamais de rebond.
- Au relâchement, la vélocité du geste est transmise au spring. En bout de course, on applique un rubber-band de constante 0,55.
- Le point du curseur colle au pointeur sans retard. Seule sa déformation en label (« View », « Drag », « Hold ») passe par un spring.
- La correspondance avec l'API de Motion (`bounce`, `visualDuration`) sera vérifiée sur la version installée en Phase 3.

### Règles

- On n'anime que `transform`, `opacity` et des uniforms de shader. `will-change` n'est utilisé qu'après mesure.
- Tout est interruptible : une animation repart de la valeur affichée, et rien ne bloque l'input pendant une transition.
- Cohérence spatiale : on sort par le chemin d'entrée, et le `transform-origin` part du déclencheur.
- Pas de boucle perpétuelle autour de 0,2 Hz ni de flash. Seuls l'horloge et le điệp sous la lumière vivent en continu, et ils restent minuscules.
- Son et image partent sur la même frame.

### Reduced motion

| Effet | Remplacé par |
| --- | --- |
| Print run, sceau | un fondu du relief, sceau déjà posé |
| Lumière rasante | une lumière fixe, en haut à gauche |
| Reveals, masque d'encre | un fondu de 200 ms |
| Parallaxe, bend, défaut de repérage | rien : position fixe |
| Image Handoff, transitions de page | un fondu croisé |
| Compteurs | la valeur finale directement |
| Route épinglée | une liste verticale |
| Retournement Backstage | un fondu croisé |

## 8. Intentions par section

| Section | Desktop | Mobile | Reduced motion | Sans JS |
| --- | --- | --- | --- | --- |
| 00 Print run | Compteur mono dans un coin du hero, puis enfoncement et chute du sceau sur le nom déjà visible (D-012) | Pareil, compteur en bas | Fondu | Rien : le nom à l'encre suffit |
| 01 Hero | Nom embossé, lumière au pointeur, hold pour enfoncer, motifs autour du nom | Lumière sur l'orientation après un bouton explicite, sinon orbite lente | Lumière fixe | `<h1>` à l'encre et image AVIF du relief |
| 02 Manifesto | 2-3 phrases en serif, reveal par masque d'encre, ligne par ligne | Pareil, en plus serré | Fondu | Texte visible |
| 03 Proofs | Cartes décalées sur le mur, parallaxe sur 2-3 profondeurs, impression halftone puis photo, défaut de repérage au survol, bend au scroll rapide | Pile verticale, impression déclenchée au scroll | Photo directement, sans parallaxe | Images `<img>` et liens |
| `/work` Index | Liste par année, pills avec compteurs, bascule Grid/List en Flip, vignette en relief qui suit le curseur | Liste seule, pas de vignette | Pas de Flip, ni de vignette animée | Liste complète, filtres en liens |
| `/work/[slug]` | Hero issu du handoff, grille de méta, médias dans des cadres en relief, « Next proof » avec barre d'encre | Pareil, sans le défilement vers le suivant | Fondu, lien « Next proof » simple | Tout le texte et les médias |
| 04 Press Room | Grille d'expériences, une seule animée à la fois, badges fps / KB / palier | Une colonne, posters, lancement au tap | Posters fixes, lancement au clic | Posters et descriptions |
| 05 Errata | Cartes empilées, marques de correction tracées au trait vermillon à l'entrée | Cartes en pile simple | Marques déjà tracées | Texte et marques en SVG statique |
| 06 Route | Section épinglée en scroll horizontal, une ligne SVG de 200 nœuds au plus, compteur de km, deux horloges, Time scrubber | Timeline verticale sans pin | Liste verticale, compteur à sa valeur finale | Liste des jalons, distance en texte |
| 07 Colophon | Portrait en halftone et relief (ou sceau), « Set in / Built with / Printed at 60 fps » avec métriques live, Image compare ancien/nouveau | Pareil, en une colonne | Image compare sans animation | Texte, métriques remplacées par celles de QA.md |
| 08 Contact | Grande phrase en serif, email copié au clic (press 0,97 et coche animée), horloge de Hanoi, badge de disponibilité, réseaux, CV EN/FR | Pareil | Coche sans animation | Lien `mailto:` et liens directs |
| Footer | Wordmark géant embossé, Gradient ASCII vietnamien qui se brouille sous le curseur, bouton Backstage, © avec l'année, Hanoi | ASCII statique | ASCII statique | Wordmark en texte |
| Menu | La page glisse vers la gauche et découvre un panneau `--paper-raised` posé dessous, sur la moitié droite, page assombrie (D-NEXT-nav). Les liens sont en grande serif, et le lien survolé émerge en relief. | Plein écran, même poussée | Fondu, sans poussée | Nav en liens dans le header |
| Curseur | Point d'encre de 8 px, se déforme en label | Désactivé | Pas de déformation | Curseur système |
| 404 « Erratum » | « This page was never printed. », plaques mal repérées, yeux d'encre (bonus) | Pareil, sans les yeux | Plaques fixes | Texte et liens |

## 9. Le mode Backstage

- **Activation.** La touche `B` ou le bouton du footer. Le mode persiste dans `localStorage`.
- **La transition.** Un « retournement de plaque », avec l'easing des pages, en 900 ms au plus. En reduced-motion, c'est un fondu croisé.
- **L'aspect** :
  - fond `--backstage-bg`, texte `--backstage-text`, accent `--backstage-accent` ;
  - tout le texte d'UI passe en mono ;
  - le relief est dessiné par le même shader, en lignes de niveau et en grille déformée lime : on voit la heightmap au lieu de la lumière ;
  - une grille de 12 colonnes lime à 15 % d'opacité, et les blocs DOM soulignés d'un filet lime à 40 % ;
  - un HUD mono 11 px en haut à droite : fps, draw calls, triangles, textures, heap si le navigateur l'expose.
- **Au survol d'un élément animé**, une étiquette affiche sa configuration, par exemple `spring · damping 1.0 · response 0.4`.
- **Les contrastes du mode Backstage** sont de 17:1. Le focus reste visible, avec un anneau lime.

## 10. Le son (souhaitable)

- **Les sons** : un froissement de papier (menu), un coup de presse sourd (Print run, hold), un clac de caractère (copie de l'email, filtres).
- **Les contraintes** : 60 KB au total, en Web Audio. Le son est coupé par défaut et rien ne se charge avant que le visiteur l'active. Le son part sur la même frame que l'image.
- Un toggle « Sound Off / On » dans le chrome.

## 11. Auto-contrôle visuel après chaque tranche

À comparer aux captures Playwright 1440 et 390, en mode normal, Backstage et reduced-motion :

- [ ] Un seul accent, et le vermillon reste rare.
- [ ] Aucun texte en `--seal` sous 24 px.
- [ ] La serif ne sert qu'aux titres et aux phrases-manifestes, l'UI reste minuscule et en capitales.
- [ ] Il y a du vide autour de chaque bloc, et rien n'est collé au chrome.
- [ ] Toutes les ombres et tous les reliefs viennent de la même lumière.
- [ ] Aucun cliché culturel et aucune image qui n'est pas de Minh ou de ses projets.
- [ ] Les diacritiques vietnamiens s'affichent entiers, sans collision ni police de secours.
- [ ] Le focus est visible sur chaque élément interactif.
- [ ] En reduced-motion, rien ne glisse : il n'y a que des fondus.
