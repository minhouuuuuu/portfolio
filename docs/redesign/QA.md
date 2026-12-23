# QA

Mesures et vérifications de la refonte. Le protocole est celui d'[AUDIT.md](AUDIT.md) : build de prod servi par `next start`, Chrome for Testing 159, mobile simulé par Lighthouse. Les budgets sont ceux de BRIEF §9.

## Phase 4 : la home, tranche par tranche

Les colonnes :

- **JS HTML** : JS référencé par le HTML de la home, gzip. Le budget est la baseline, 240 KB.
- **JS chargé** : JS chargé au `load`, plus ce qui arrive juste après (Lenis, GSAP, moteur du relief).
- **Lighthouse mobile** : les quatre catégories, Perf / A11y / BP / SEO.
- **LCP, TBT** : médiane de 3 runs en local.
- **CI** : Lighthouse CI dans GitHub Actions, Linux, 3 runs par URL.

| Tranche | JS HTML | JS chargé | Lighthouse mobile | LCP | TBT | CI |
| --- | --- | --- | --- | --- | --- | --- |
| Phase 3 (`/lab/hero`) | 147,5 KB | 161,2 KB | — | — | — | — |
| S0 Fondations | 149,9 KB | 212,1 KB | 100 / 100 / 100 / 100 | 753 ms | 2 ms | 100 partout, LCP ≈ 760 ms, TBT ≈ 41 ms |
| S1 Chrome | 155,3 KB | 218,3 KB | 100 / 100 / 100 / 100 | 753 ms | 3 ms | 100 partout en médiane, LCP ≈ 760 ms, TBT 67 ms (`/`) et 40 ms (`/fr`) |
| S2 Hero | 155,3 KB | 220,0 KB | 100 / 100 / 100 / 100 | 752 ms | 2 ms | 100 sur les 6 runs, LCP ≈ 760 ms, TBT 46 ms (`/`) et 43 ms (`/fr`) |
| S3 Foreword, Proofs, handoff | 163,6 KB | 241,7 KB | 100 / 100 / 100 / 100 | 753 ms | 3 ms | 100 sur les 6 runs, LCP ≈ 763 ms, TBT 38 ms (`/`) et 43 ms (`/fr`) |
| S4 Case study | 163,6 KB | 241,8 KB | 100 / 100 / 100 / 100 | 753 ms | 4 ms | 100 sur les 6 runs, LCP ≈ 758 ms, TBT 19 ms (`/`) et 21 ms (`/fr`) |
| S5 Index | 163,6 KB | 248,9 KB | 100 / 100 / 100 / 100 | 753 ms | 3 ms | 5 runs sur 6 à 100, LCP ≈ 759 ms, TBT 25 ms (`/`) et 25 ms (`/fr`) en médiane ; un run de `/` à 90 (TBT 430 ms) |
| S6a Press Room | 163,7 KB | 249,0 KB | 100 / 100 / 100 / 100 | 753 ms | 3 ms | 100 sur les 6 runs, LCP ≈ 760 ms, TBT 28 ms (`/`) et 27 ms (`/fr`) en médiane |
| S6b Press Room, suite | 162,3 KB | 247,6 KB | 100 / 100 / 100 / 100 | 753 ms | 3 ms | 100 sur les 6 runs, LCP ≈ 759 ms, TBT 22 ms (`/`) et 20 ms (`/fr`) en médiane |
| S7 Errata | 162,5 KB (+0,2) | 247,9 KB (+0,3) | 100 / 100 / 100 / 100 | 903 ms | 3 ms | à venir |
| S11 Footer, menu, 404 | 203,6 KB (base 200,9 KB) | + 13,0 KB (relief du footer, après le load, à l'approche) | — | — | — | — |
| S10 Contact | +0,7 KB | — | — | — | — | — |
| S8 Route | +1,8 KB (A/B : 205 076 → 206 884 o gzip, tous les scripts du HTML) | — | — | — | — | — |
| S9 Colophon | +1,5 KB (gzip -9, A/B contre la base : 205 076 → 206 563 o) | +1,9 KB après le `load` (web-vitals, quand la section approche) | — | — | — | — |
| S12 Backstage | +0,8 KB gzip (A/B sur le même build) | + 7,2 KB en Backstage seulement | — | — | — | — |
| S13 Son | +1,0 KB | +1,0 KB son coupé | — | — | — | — |
| S2b Hero en 3D | 162,3 KB | 251,4 KB | 100 / 100 / 100 / 100 | 753 ms | 5 ms | CI_S2B |

Ce qui change :

- **S0** : Lenis, GSAP et ScrollTrigger (≈ 50 KB) chargés après le `load`.
- **S1** : le menu, le lien de langue et le curseur. `chrome.css` a d'abord coûté 150 ms de LCP en devenant une feuille de style à part (D-033). La première CI a trouvé un TBT de 62 s : le relief tournait sur le rendu logiciel du runner. Les rendus logiciels n'ont plus de WebGL (D-035). Dans la CI, la plus longue tâche restante est l'évaluation de react-dom (≈ 120 ms au ralenti ×4). Un run de `/` est monté à 270 ms de TBT à cause de tâches du navigateur avant le `load`, absentes des autres runs.
- **S2** : le canvas unique ancré dans le document (D-036). Le moteur pèse 13 KB gzip. Sans WebGL, le nom est imprimé en CSS (D-037).
- **S3** : le Foreword et les Proofs (D-038). +8,3 KB dans le HTML : le runtime client de `next/image` (≈ 5 KB, les premières photos de la home) et le code du handoff et des îlots (≈ 3 KB). Après le `load` : le shader d'impression (4,9 KB) et SplitText (3,4 KB). `/work/askar` : 100 partout, LCP 1 128 ms (sa photo).
- **S4** : les case studies (D-039). La home ne change pas. Un case study référence 160,4 KB et en charge 220,6 KB. Lighthouse mobile 100 partout sur cinq case studies ; LCP 1 278 ms (Askar, sa photo, médiane de 3), 1 577 ms (Licorne), 1 353 ms (SALPA), 753 ms (Our Future, texte).
- **S5** : l'Index (D-040). Le HTML de la home ne change pas. +7,1 KB après le `load` : le préchargement de `/work` par « See all work → ». `/work` : 100 partout, LCP 752 ms (le `<h1>`), 159,1 KB référencés. Dans la CI, un run de `/` est tombé à 90 : une tâche « unattributable » de 454 ms à 0,68 s, avant tout script du site, comme le run de 270 ms de S1. Les deux autres runs sont à 24 et 25 ms.
- **S6a** : le Press Room (D-041). La home ne change pas (+0,1 KB) : la section 04 n'a que des images. Une expérience ne charge son code qu'au clic, de 4,9 KB (ASCII Fluid) à 286 KB (`three/webgpu`). `/lab` et `/lab/donut` : 100 partout, LCP 1 053 ms (le premier poster, préchargé ; sans préchargement il était à 2 056 ms). Build : 769 KB gzip au lieu de 796, CSS 10 KB au lieu de 22, `node_modules` 481 Mo au lieu de 609.
- **S6b** : B et C dans le Press Room, la Lab note, Lab dans l'Index (D-042). La home perd 1,4 KB (le panneau de prototype du hero est supprimé). `/lab/typeset` : 100 partout, LCP 752 ms (le titre). `/work` : 100 partout avec ses 16 lignes, 159,1 KB référencés. Ink Diffusion coûte 26,4 KB gzip et Typeset 23,6 KB après le `load`.
- **S7** : les Errata (D-044). +0,3 KB de JS (mesuré en A/B contre `b3be931` avec le même script, ajouté aux chiffres de S6b). Le HTML de la home passe de 11,5 à 16,0 KB gzip et dépasse la première fenêtre TCP : Lighthouse simule un aller-retour de plus, LCP 753 → 903 ms, toujours le `<h1>`, sous le budget de 2,0 s.
- **S10** : le Contact (D-049). +0,7 KB gzip dans le HTML de la home (200,1 → 200,8 KB en gzip -9 fichier par fichier, A/B contre `redesign/relief`) : les îlots `CopyEmail` et `TrackedLink`. Rien après le `load`. Lighthouse à lancer à la main.
- **S13** : le son (D-053). +1,0 KB dans le HTML de la home (le toggle et `lib/sound/index.ts`), mesuré en A/B contre `redesign/relief`. Son coupé, rien d'autre ne charge : le synthé (1,5 KB gzip) arrive au premier clic sur le toggle. Lighthouse à mesurer de ton côté.
- **S2b** : le hero en profondeur (D-043). +3,8 KB après le `load` (la variante D, 4,1 KB gzip). 122 fps en 1440 × 900 et 97 en 1920 × 1080 à DPR 2 sur le palier high, en déplaçant le pointeur.

## Vérifications par tranche

| Tranche | Unit | e2e | axe | Captures 1440 / 390 | Reduced motion | Sans JS |
| --- | --- | --- | --- | --- | --- | --- |
| S0 | 86 | 23 | 0 violation (`/`, `/fr`) | EN, FR | Lenis absent | h1 et rôle visibles |
| S1 | 96 | 39 | 0 violation (`/`, `/fr`, menu ouvert) | EN, FR, menu ouvert, milieu d'animation | menu en fondu, pas de curseur | nav en liens visibles |
| S2 | 112 | 53 | 0 violation (`/`, `/fr`) | 1440 et 390, normal et reduced motion, comparées à celles d'avant ; palier low, sans JS, raccord du grain ×12, cartes OG | fondu croisé, pas de Print run | nom imprimé en CSS, sceau posé |
| S3 | 123 | 79 | 0 violation (`/`, `/fr`, `/work/askar`, `/fr/work/brasserie-licorne`, `/work/our-future`) | 1440 et 390, normal et reduced motion : Foreword en cours de révélation et fini, Proofs en trame puis en photo ; handoff aller, atterrissage, retour par le lien et par le bouton Back | photos du DOM, ni impression ni parallaxe, Foreword en fondu | Foreword, photos et liens présents |
| S4 | 128 | 97 | 0 violation (`/work/askar`, `/fr/work/brasserie-licorne`, `/work/our-future`, `/work/wattwiller`, `/work/salpa`, `/fr/work/filedrop`) | 1440 et 390, normal et reduced motion : gabarit complet (Licorne), Our Future en FR, gabarit court (SALPA) | barre d'encre tracée, pas de handoff | case study complet, Next proof en lien |
| S5 | 130 | 119 (+2 à la souris seulement) | 0 violation (`/work`, `/fr/work`, Grid) | 1440 et 390 : List, Grid, filtre avec et sans JS, vignette au survol, FR | pas de vignette, fondu de la liste | filtres par ancres, pas de bascule Grid |
| S6a | 133 | 137 (+2 à la souris seulement) | 0 violation (`/lab`, `/lab/donut`) | 1440 et 390 : `/lab`, FR, une expérience au repos et en marche, le piano sur mobile, la section 04, la 404 | posters seulement, aucune expérience ne démarre seule | poster, texte et budget |
| S6b | 133 | 145 (+2 à la souris seulement) | 0 violation (`/lab`, `/lab/donut`, `/lab/typeset`) | 1440 et 390 : Typeset, Ink Diffusion sur mobile, `/work#lab`, la Lab note | le relief en fondu, sans Print run | nom encré en CSS, note et Index lisibles |
| S7 | 136 | 155 (+2 ignorés) | 0 violation (`/`, `/fr`) | 1440 et 390 : la pile en cours, les quatre marques tracées, FR, mobile en colonne | marques déjà tracées, pas de pile animée | cartes et marques en SVG statique |
| S11 | 144 | 188 passés, 5 ignorés (souris ou tactile seulement) | 0 violation (footer en fin de page, 404) | 1440 et 390 : footer à 30 %, 60 % et 100 % de l'étirement, glow sous le pointeur, menu ouvert sur le footer, Backstage, 404 EN et FR | pas de relief, glow fixe, plaques fixes | nom à l'encre, pas de bouton Backstage ni de glow, 404 dans les deux langues |
| S10 | 134 | 159 (+2 à la souris seulement) | 0 violation (`#contact`, copié ou non, desktop et mobile ; `/`, `/fr`) | 1440 et 390 : repos, copié, coche à mi-tracé, FR, reduced motion, sans JS | coche sans tracé | lien `mailto:`, CV en liens, phrase sans horloge, pas de « Copy » |
| S8 | 152 | 157 (6 ignorés : desktop seulement ou mobile seulement) | 0 violation (`/`, `/fr`) | 1440 : épinglée à 0, 35, 70 et 100 % ; 390 : carte et colonne ; 1440 reduced motion | colonne, ligne entière, 8 841 km, pas de pin ni de scrubber | jalons et distance en texte, scrubber masqué |
| S9 | 138 | 154 passés (dont 14 de `colophon.spec.ts`), 2 ignorés, 3 en échec sans rapport (note S9 ci-dessous) | 0 violation (`#about`, desktop et mobile) | 1440 et 390 : Colophon EN, FR après 25 flèches, sans JS, reduced motion | stats en fondu, compare sans easing | stats à leur valeur, chiffres du labo, pas de slider |

Note S9 : `/lab`, `/work/salpa` et le gabarit court dépassent 30 s au `goto` sur desktop, parce que l'optimiseur de `next/image` ne finit pas l'AVIF de `public/photo/salpa.png` (1,9 Mo) en 60 s sur cette machine, chargée par d'autres builds en parallèle. Aucun de ces fichiers n'est touché par S9 ; à revérifier sur une machine calme ou en CI.
| S12 | 133 | 157 (+2 à la souris seulement) | 0 violation en Backstage (`/`, `/work`, `/lab`, desktop et mobile) | 1440 et 390 : normal, Backstage, reduced motion, milieu du retournement | fondu croisé de 320 ms au lieu du retournement | thème Backstage appliqué par le script de `<head>` seulement avec JS : sans JS, la page reste en papier |
| S13 | 144 | 152 sur 155 (+12 dans `sound.spec.ts`) ; 3 en échec hors son : `/work/salpa` et `/lab/donut` attendent un `/_next/image` qui ne répond pas sur ce poste | pas de nouvelle passe axe ; toggle `aria-pressed`, nom fixe, focus visible | 1440 et 390 : toggle coupé et allumé, coin sur deux lignes de 320 à 390, `/styleguide#sound` | pas de répétition rapide (350 ms entre deux sons) | toggle masqué |
| Passe de mouvement (D-058) | 194 | 286 passés, 9 ignorés | 0 violation (`/`, `/fr`, pile des Errata comprise) | 1440 : la pile en cours (onglets, feuille qui se pose), un case study avec les images découvertes | rien ne bouge, pile sticky en CSS | texte et images en place, pile sticky |
| S2b | 133 | 143 (+2 à la souris seulement) | inchangé (`/`, `/fr`) | 1440 et 390 : trois positions du pointeur, après scroll, détail des flancs des lettres | scène fixe, lampe en haut à gauche | nom encré en CSS |
| S2c Hero sculpté (D-059) | 204 | 292 passés, 9 ignorés | inchangé (`/`, `/fr`) | 1440 et 390 : au repos, cigogne en battement (4 temps), Backstage, reduced motion | cigogne en vol plané, aucun battement | nom encré en CSS, pas d'atlas |
| Preloader (D-065) | 205 | 319 passés (dont 23 de `pull.spec.ts`), 10 ignorés | 0 violation (`/`, `/fr`) | 1440 et 390 : frottage, retournement en six temps, atterrissage ; Backstage ; WebKit en vidéo | pas de feuille, nom en place | pas de feuille, nom en place |
| Preloader dans le HTML (D-066) | 206 | 325 passés (dont 29 de `pull.spec.ts`), 10 ignorés ; `colophon.spec.ts:56` a échoué une fois sur trois suites complètes, non reproduit en 66 répétitions | 0 violation (`/`, `/fr`) | 1440 en 4G lente, Backstage, WebKit en vidéo | pas de feuille, nom en place | pas de feuille, nom en place |
