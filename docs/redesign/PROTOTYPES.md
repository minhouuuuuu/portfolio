# PROTOTYPES : Phase 2 de la refonte RELIEF

17 décembre 2026, branche `redesign/relief`. Les trois prototypes sont sur `/lab/hero-a`, `/lab/hero-b` et `/lab/hero-c`. Sauf mention contraire, les mesures suivent le protocole d'AUDIT §6.1 : build de prod servi par `next start`, Chrome for Testing 159, Apple M5.

> **Choix du 17 décembre (D-029)** : le hero est A (letterpress, Fraunces, điệp actif). C, avec Newsreader, reste dans le code, désactivé, activable en une ligne dans `lib/relief/hero.ts`. B n'est pas retenu pour le hero. `/lab/hero` montre le hero choisi.

## En bref

1. **Les trois prototypes tiennent les budgets mesurables en local.**
   - Lighthouse mobile : 100 en médiane. Sur cinq runs, C est descendu une fois à 97.
   - LCP mobile à 0,75 s, et l'élément LCP est le texte du `<h1>`.
   - TBT 4 ms, CLS 0.
2. **Le HTML référence 147,5 KB de JS gzip**, contre 239,9 KB pour la home actuelle.
   - Le moteur WebGL arrive après le LCP : 13,6 KB pour A, 18,9 KB pour B, 16,1 KB pour C.
   - Il faut y ajouter 5,4 KB pour le worker du champ de distance.
   - Le budget est de 200 KB.
3. **60 fps sur le M5 dans tous les cas**, y compris avec le CPU ralenti 4×. Je n'ai pas encore de chiffre sur un Android : la preview Vercel demande d'être connecté à Vercel (voir plus bas).
4. **Ma recommandation.**
   - Hero : A, avec l'encre de B qui imprègne le papier pendant le Print run à la place du fondu.
   - C : plutôt dans le mode Backstage ou au Lab.
   - Police : Fraunces.
5. **Un conflit avec l'accessibilité, que je te signale.**
   - Avec la finition « blind » (sans encre), la face des lettres ressort à 1,3:1 sur le papier. Seules les ombres des flancs atteignent 4,6:1.
   - Je propose de garder le letterpress par défaut. Il garde l'encre sur la face des lettres, à environ 15,6:1.

## Comment les voir

- En local : lancer `npm run build && npm start`, puis ouvrir les trois routes.
  - La touche `O` ou le bouton « stats » affiche les mesures et les réglages : finition, police, điệp.
  - Au clavier : Tab jusqu'au bouton masqué « Hold Space to press the plate », puis la barre d'espace.
- Paramètres d'URL :
  - `?tier=low|mid|high` force le palier.
  - `?sim=webgl2` force le repli WebGL2 de B.
  - `?debug` expose `window.__relief`.
- Vidéos : elles sont dans `docs/redesign/prototypes/videos/hero-{a,b,c}-{1440,390}.webm` et durent 7 à 10 s. Le dossier est ignoré par git, donc les vidéos ne sont que sur cette machine.
  - En 1440 : le Print run, la lampe qui traverse la feuille, la goutte (B) ou les caractères qui se détachent (C), puis un hold.
  - En 390 : le Print run, le passage automatique de la lampe, puis un tap.
  - Le compteur de fps qu'on voit dans les vidéos n'est pas une mesure : l'enregistrement force des images en plus.
- Preview Vercel de la branche : https://nguyenminh-git-redesign-relief-minhouuuuuus-projects.vercel.app.
  - La protection des déploiements Vercel la ferme. Il faut l'ouvrir en étant connecté à ton compte Vercel, ou créer un lien avec le bouton Share de la preview. Je n'ai pas touché à ce réglage.
  - C'est là qu'il faut tester un Android milieu de gamme : l'overlay affiche les fps, le palier et le GPU.
- Captures des polices : [prototypes/](prototypes/). Ce sont `font-*.jpg` (prototype A dans chaque police) et `caps-*.jpg` (le test des capitales).

## Les trois prototypes

Les trois partagent le même socle :
- le `<h1>` rendu côté serveur ;
- un moteur WebGL2 brut, en rendu à la demande ;
- une heightmap tirée du texte par un champ de distance exact ;
- une lampe sur spring ;
- un Print run qui suit les vraies étapes de chargement.

Une fois le relief prêt, le texte du `<h1>` devient transparent. Il reste dans le DOM, lisible par les lecteurs d'écran et sélectionnable.

### A. Lumière rasante

Le nom est embossé dans le papier. La lampe suit le pointeur : une lumière basse fait sortir le relief, une lumière d'en haut l'aplatit. Un appui long enfonce la plaque. Au relâchement, le papier remonte en spring et laisse une impression fraîche qui s'efface en 2 à 3 s.

Sur téléphone, la lampe traverse la feuille une fois après l'impression (D-026). Le bouton « Light with tilt » relie ensuite la lampe à l'inclinaison du téléphone.

Pour le critère Creativity :
- les points de điệp (la nacre des estampes de Đông Hồ) ne s'allument qu'en lumière rasante ;
- l'appui laisse de l'encre fraîche, qui sèche ;
- la croix de repérage et les traits de coupe sont embossés avec le nom, comme sur une planche.

Risques :
- Discret sur téléphone : à 390 px, « Nguyễn » fait 56 px de corps et 53 % de la largeur. Le relief y est fin et ne se voit vraiment que pendant le passage de la lampe.
- Le contraste de la finition blind (voir Accessibilité).
- Relief tardif sur un mobile lent : sous le profil mobile, il est prêt à 5,1 s. Le texte, lui, est lisible dès 1,38 s.

### B. Presse d'encre

La plaque dépose de l'encre et de l'eau. L'encre fuse de quelques pixels le long des fibres du papier et se concentre au bord des traits. Au bout de deux secondes environ, le papier est sec et la simulation s'arrête.

Un clic ou un tap dépose une goutte d'eau. Là où elle est assez profonde, elle soulève l'encre sèche et la repousse vers son bord, comme une auréole d'aquarelle. Le calcul tourne en WebGPU s'il existe, sinon en WebGL2 (D-025). Les deux chemins donnent la même image.

Pour le critère Creativity :
- le Print run a une cause physique : l'encre entre dans le dó au lieu d'apparaître en fondu ;
- la goutte qui soulève l'encre sèche et la repousse en auréole.

Risques :
- Coût GPU inconnu sur un Android milieu de gamme : la perméabilité du papier est recalculée à chaque pas. Une texture précalculée l'éviterait.
- Encre plus claire que le texte HTML : sur téléphone, le nom paraît gris, puisque l'encre fuse et s'éclaircit.
- Pas d'équivalent clavier pour la goutte. L'appui au clavier fonctionne comme dans A.
- Le chemin WebGPU vers WebGL passe par un canvas hors DOM, et je ne l'ai vérifié que dans Chrome. Safari et Firefox restent à tester.

### C. Composition

C reprend le relief et la lampe de A, mais il les compose en caractères. Chaque cellule prend la lettre dont l'encrage correspond au ton du relief en dessous :
- un accent seul là où le papier se creuse à peine ;
- une voyelle simple dans les ombres légères ;
- une voyelle à deux diacritiques dans les zones les plus sombres.

La rampe compte 48 caractères, surtout des voyelles vietnamiennes. Les flancs éclairés sont composés en blanc. Une impression pâle du nom reste sous les caractères pour qu'il reste lisible. Sous le pointeur, les caractères se détachent, puis retombent à leur place en 0,9 s.

Pour le critère Creativity :
- les diacritiques du vietnamien servent de trame ;
- les caractères qui se détachent et se recalent, comme une forme qu'on bouscule chez le compositeur ;
- le balayage du Print run, qui pose les caractères de gauche à droite.

Risques :
- La lisibilité du nom : sur téléphone, les cellules font 6 px : sans l'impression pâle dessous, on ne lit plus le nom.
- Un effet déjà vu : un rendu « en caractères » rappelle les effets ASCII.
- Le coût : le rendu demande deux passes, et l'atlas charge 22 KB de JetBrains Mono.

## Les chiffres

### Lighthouse

Médiane de 5 runs entrelacés par page et par profil.

| Page | Mobile | LCP mobile | TBT mobile | CLS mobile | Desktop | LCP desktop | CLS desktop |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A | 100 | 755 ms | 4 ms | 0 | 100 | 205 ms | 0,007 |
| B | 100 | 755 ms | 4 ms | 0 | 100 | 205 ms | 0,006 |
| C | 100 (97 à 100) | 754 ms | 4 ms (3 à 209) | 0 | 100 | 204 ms | 0,007 |
| Home actuelle (AUDIT) | 78 | 5,9 s | | | 98 | | |

- Accessibilité et Best Practices : 100 partout.
- SEO : 54, parce que les pages du Lab sont en `noindex` et n'ont pas de meta description.
- Le CLS desktop de 0,007 vient de l'overlay des prototypes, qui remplit ses lignes après coup, et il partira avec lui.
- Long tasks en mobile, dans le run médian : l'hydratation de React (58 à 63 ms) sur les trois pages, et une tâche non attribuée de 51 à 73 ms au début du chargement sur A et C. Le run de C à 209 ms de TBT contient en plus l'évaluation de son moteur, à 147 ms.

### JS

Mesuré avec la méthode d'AUDIT §6.3.

| Page | Référencé par le HTML | Chargé sans interaction | Dont le moteur |
| --- | --- | --- | --- |
| A | 147,5 KB (8 fichiers) | 161,1 KB (10) | 13,6 KB |
| B | 147,5 KB (8) | 166,4 KB (11) | 18,9 KB, dont 1,6 KB de calcul WebGPU |
| C | 147,5 KB (8) | 163,6 KB (10) | 16,1 KB |
| Home actuelle | 239,9 KB (12) | 514,3 KB (18) | ≈ 236 KB (three + R3F) |

- Le moteur comprend detect-gpu (3,2 KB).
- La mesure ne voit pas ce qui passe hors de la page : le worker du champ de distance (5,4 KB) et la table de benchmarks GPU (0,4 KB).
- L'overlay des prototypes est compté dans les 147,5 KB. Le hero de production ajoutera de son côté la navigation et l'i18n.
- Polices :
  - Un seul fichier est préchargé : Fraunces, 23,4 KB transférés.
  - C charge en plus 22 KB de JetBrains Mono pour son atlas, après le LCP.

### Images par seconde

Mesuré dans Chrome 159 headless, sur le GPU du M5 (ANGLE Metal), à 60 Hz, avec un parcours de pointeur scripté.

| Configuration | A, B et C |
| --- | --- |
| 1440×900, DPR 2 | 60,3 à 60,5 fps, pire image 16,8 ms |
| 390×844, DPR 3 | pareil |
| CPU ralenti 4× | pareil |

- Temps CPU par image de la boucle de rendu : 0,02 à 0,21 ms.
- Simulation de B : 0,03 à 0,07 ms par image en WebGPU, 0,04 ms en WebGL2. Sa grille fait 476×297 cellules en 1440 et 129×279 en 390.
- Sans vsync, le M5 rend entre 950 et 1290 images par seconde. La marge est énorme sur cette machine, mais ça ne dit rien d'un GPU Android milieu de gamme.

### Trace Performance de A en mobile

Profil mobile d'AUDIT §6.1 (390×844, 4G lente, CPU ×4), trois traces.

- Le texte d'abord, le relief ensuite :
  - FCP = LCP = 1,38 s, sur le texte du `<h1>`.
  - Fin du chargement à 2,5 s, démarrage du moteur à 2,55 s, relief prêt entre 5,07 et 5,11 s.
  - Le texte se lit tout du long, et le relief arrive par-dessus.
- Aucune tâche de plus de 50 ms sur le thread principal après le LCP. Les trois plus gros coûts :
  1. l'évaluation du chunk d'hydratation de React, environ 49 ms ;
  2. une tâche MessagePort de 21 ms, sans doute l'ordonnanceur de React, qui passe par `MessageChannel` ;
  3. l'évaluation du moteur de A, 17 ms.
- Le worker :
  - Il mettait 1,16 s à démarrer, parce que Turbopack y charge ses chunks l'un après l'autre, à 562 ms d'aller-retour chacun.
  - L'EDT, lui, ne prend que 13 ms.
  - Le commit `769c6e7` démarre le worker en même temps que la détection du GPU. Le relief est passé de 6,25 s à 5,1 s (D-022).
- L'attente qui reste est une chaîne d'allers-retours : chunk du moteur, chunk de detect-gpu, JSON des benchmarks. Les précharger en parallèle (`modulepreload`) relève de la Phase 4.

### Accessibilité et repli

Vérifié par script sur les trois pages :
- Sans JS : le `<h1>` est visible, en encre.
- Ordre de chargement : l'élément LCP est le texte du `<h1>`, à 28-52 ms en desktop. Le moteur ne démarre qu'après, à 55-70 ms.
- Le canvas porte `aria-hidden`.
- Clavier : quatre Tab mènent au bouton d'appui, visible au focus, et la barre d'espace enfonce la plaque.
- Reduced motion : l'état final s'affiche tout de suite, sans passage de lampe. B sèche instantanément sur les deux chemins.
- `?tier=low` : aucun WebGL, le nom reste en encre.

La finition blind, mesurée sur A en 1440 en comparant chaque pixel des lettres à son équivalent letterpress :

| Lampe | Face des lettres / papier | 10 % les plus sombres (flancs à l'ombre) |
| --- | --- | --- |
| Au repos, en haut à gauche | 1,27:1 | 4,60:1 |
| Basse, à droite | 2,46:1 | 5,20:1 |
| Basse, à gauche | 1,34:1 | 5,19:1 |

Le nom est du grand texte, mais il n'atteint même pas les 3:1 demandés : seul le contour ombré le dessine. Sous la règle du brief (« l'a11y gagne »), le blind ne peut pas être l'état par défaut. Il pourrait rester un moment bref, pendant l'appui, avec le letterpress forcé sous `prefers-contrast: more`.

Pas encore testé : Safari macOS et iOS, Firefox, un vrai Android, `prefers-reduced-transparency` et `prefers-contrast: more`. Ces tests font partie de la definition of done de la Phase 4.

## Police : Fraunces ou Newsreader

Les deux sont des instances statiques en graisse 500 (D-023).

| | Fraunces (opsz 144) | Newsreader (opsz 72) |
| --- | --- | --- |
| Fichier woff2, latin et vietnamien | 23,6 KB, préchargé | 37,8 KB |
| « Nguyễn » en 1440 | 585 px, 41 % de la largeur | 691 px, 48 % |
| « Nguyễn » en 390 | 207 px, 53 % | 244 px, 63 % |
| Capitales sur plusieurs lignes, interligne 0,9 | les accents frôlent la ligne du dessus | les accents entrent dans la ligne du dessus |

Le test des capitales (`caps-1440.jpg`, `caps-390.jpg`) compose « Nguyễn Ở Ữ / Hà Nội Đông Hồ / ở đây ưng ý » au corps du hero.

- Le nom ne pose pas de problème : le seul accent empilé est sur la première ligne (Ễ), sans rien au-dessus.
- Le problème vient des titres vietnamiens en capitales sur plusieurs lignes :
  - Avec Fraunces, à 390, les accents d'une ligne touchent presque le pied des capitales du dessus.
  - Avec Newsreader, ils les chevauchent.
- Pour la Phase 3, l'interligne de 0,9 reste réservé au nom. Les autres titres en capitales auront besoin de plus d'interligne, à régler avec le même test.

**Je recommande Fraunces.**
- C'est le seul fichier préchargé, et il pèse 14 KB de moins.
- Ses accents passent à 0,9.
- Ses empattements en coin rappellent le caractère en bois.

Son défaut : à l'optique 144, ses déliés sont très fins, donc le relief des traits fins reste plat sur téléphone. L'argument de D-018 (des empattements doux qui gardent du volume) vaut surtout pour les optiques basses. Si ça gêne, je peux tester en Phase 3 une instance à l'optique 72, du même poids.

Newsreader est plus solide en petit, mais plus large, plus lourde, et ses accents débordent.

## Ma recommandation

**A comme base du hero.** C'est le plus léger des trois (13,6 KB de moteur) et le plus proche de l'idée de la feuille gravée. Il donne déjà deux interactions qui ont une cause physique : la lampe et l'appui.

**L'encre de B comme moment du Print run.** Elle remplace le fondu par une encre qui entre dans le papier.
- Coût mesuré : 5,3 KB et moins de 0,1 ms de CPU par image, pendant deux secondes.
- À confirmer sur un Android avant de la garder.
- La goutte d'eau peut rester en plus si on lui donne un équivalent clavier.

**C ailleurs que dans le hero.** Le nom y est le moins lisible. En revanche, C a sa place dans le mode Backstage, la vue « atelier » du site (noir, lime), ou dans une pièce du Lab.

Avec cette combinaison, les trois interactions demandées par le critère Creativity seraient :
- l'encre qui imprègne le papier ;
- l'appui qui laisse une impression fraîche ;
- la nacre qui ne s'allume qu'en lumière rasante.

Les caractères de C en Backstage en ajouteraient une quatrième.

**🛑 STOP.** Les choix qui te reviennent :
1. Le hero : A, B, C, ou A avec l'encre de B (ma recommandation).
2. La police : Fraunces (recommandée) ou Newsreader.
3. La finition : letterpress par défaut (recommandé), avec le blind seulement pendant l'appui, ou jamais.
4. C : Backstage, Lab, ou abandonné.
