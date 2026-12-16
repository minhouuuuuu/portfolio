## 0. Ton rôle et la mission

Tu es à la fois **directeur artistique** et **creative developer senior**, au niveau des studios qui gagnent des Site of the Day sur Awwwards. Tu travailles sur mon portfolio Next.js existant.

**Mission :**

1. Passer d'un thème sombre (lime sur noir) à un **thème clair, éditorial et tactile**, avec Immersive Garden (immersive-g.com) comme base.
2. Repositionner mon profil de « Product Engineer » vers **« Creative Developer »**, sans perdre ce qui me distingue : la rigueur d'ingénieur (perf, sécurité, tests, mesure).
3. Ajouter des sections nouvelles et des animations **inédites**, pas un catalogue d'effets déjà vus partout.

**Critère de réussite :** un site capable de décrocher un Site of the Day sur Awwwards (le jury pondère Design 40 %, Usability 30 %, Creativity 20 %, Content 10 %) **et** qui reste rapide : Lighthouse mobile ≥ 90 en perf, 100 en accessibilité, bonnes pratiques et SEO.

La créativité ne doit jamais coûter l'utilisabilité. Une animation qui ralentit, cache le contenu ou casse le clavier est un bug.

---

## 1. Qui je suis (contexte à intégrer dans tout le site)

- **Nguyễn Minh** (orthographe avec diacritiques à confirmer avec moi). Vietnamien, 8 ans en France (Strasbourg), **maintenant basé à Hanoi**, disponible immédiatement, remote partout.
- **4 ans d'expérience en production en France.**
  - **Creative Front-End Developer** (alternance 2 ans) chez **Izhak Interact**, agence à Strasbourg, sept. 2024 → sept. 2026. C'est mon meilleur argument pour le virage creative dev : c'était littéralement mon titre.
  - Front-End Developer & Test Engineer chez **BDR Thermea** (alternance 2 ans, 2022-2024). Migration d'un portail de diagnostic vers React, 17 écrans designés puis codés.
  - Stage Full-Stack chez **Viettel Network**, Hanoi (avr.-mai 2024).
- **Formation** : Master « Expert en Développement Logiciel », Ynov Strasbourg (2024-2026) ; BUT MMI, Université de Strasbourg (2021-2024).
- **Langues** : vietnamien natif, français courant, anglais professionnel.

**Preuves « creative » :**

- Wattwiller : une couche d'animation en Custom Elements utilisée 90+ fois sur 32 templates, où chaque élément nettoie ses instances GSAP/ScrollTrigger quand il sort.
- Salpa et Brasserie Licorne : sites d'agence animés avec GSAP. Pour la Brasserie, une carte des revendeurs construite à partir de 51 000 lignes d'ERP, soit 2 250 points géolocalisés.
- ART : étude de direction artistique sur la typo et le scroll (GSAP, Lenis).
- ASKAR : site en 11 langues avec de la 3D, Lenis et Framer Motion.
- Le Lab actuel (ASCII Fluid, Physics Particles, Generative Flow Field) : il met en pause hors écran et réduit le nombre de particules sur les GPU faibles. Le site utilise aussi WebGPU, Three.js et Canvas 2D.
- Our Future : une app « bureau macOS » qui se transforme en home screen iPhone. Elle est privée, donc **on ne montre que des données de démo**.

**Preuves « engineering » (mon edge, à mettre en scène et pas à cacher) :**

- TBT passé de **2 386 ms à 9 ms**, en lisant la trace plutôt qu'en croyant l'outil. Le coupable était une carte SVG décorative de 1 881 nœuds sous la ligne de flottaison.
- Bundle render-blocking passé de **55,5 KB à 1,9 KB gzip (−97 %)**. Lighthouse a11y à 100.
- J'ai testé LazyMotion, le first-load JS est passé de 328 à 336 KB gzip, **j'ai reverté**.
- J'ai **supprimé 1 501 lignes** de ma propre intégration API 13 jours après l'avoir shippée, parce qu'elle était trop fragile.
- J'ai validé des tests de sécurité **en cassant volontairement la règle** d'abord. Un test qu'on n'a jamais vu échouer ne prouve rien.

**Positionnement visé :** _creative developer avec une colonne vertébrale d'ingénieur._ La phrase actuelle « From the scroll animation to the cron job. » est bonne : garde-la, ou propose mieux.

---

## 2. État actuel du site (audit déjà fait, à vérifier dans le code)

- Next.js 16 (Turbopack), i18n en/fr. Sections : `#hero`, `#projects`, `#about`, `#lab`, `#contact`.
- **DA actuelle** : fond `#050505`, texte `#F0EDE8`, accent lime `#C8FF00`. Polices Monument (display) et PP Neue Machina (mono). Wireframes 3D lime (torus knot, sphère), starfield, ticker de mots-clés.
- **Routes à préserver** (ou rediriger en 301 si elles changent) : `/projects/askar`, `/projects/filedrop`, `/projects/brasserie-licorne`, `/projects/wattwiller`, `/donut`, `/performancetest`, `/CV_NGUYEN_EN.pdf`.
- **Bugs et incohérences repérés :**
  1. Le HTML servi affiche « 0+ YRS EXP / 0+ CLIENTS / 0 COUNTRIES ». Les compteurs sont initialisés à 0 côté serveur, donc les crawlers et le no-JS voient 0. → Rendre les vraies valeurs en SSR et n'animer que côté client, à l'entrée dans le viewport.
  2. Le site dit « Strasbourg, moving to Hanoi » et le footer « © 2026 · Strasbourg », alors que le CV dit « Based in Hanoi, available immediately ». → Passer à Hanoi.
  3. Le hero dit « Currently at Izhak Interact », mais l'alternance est finie depuis sept. 2026. → « Previously at Izhak Interact · Available now » (à confirmer avec moi).
  4. La section « Next Drop / WIP / SOON » n'a qu'une image placeholder. → À remplacer.
  5. « Product Engineer » apparaît partout (meta, OG, hero, mots-clés). → « Creative Developer ».

---

## 3. Les références et ce que tu dois en retenir

WebFetch ne te montre pas le WebGL. Voici ce que j'ai observé en vrai, plus les liens à lire toi-même.

### 3.1 immersive-g.com, LA base

Immersive Garden, studio parisien, élu Studio of the Year aux Awwwards 2024. Leur site a été Site of the Day en janvier 2025 et il est fait en Nuxt + three.js.

**Ce que j'ai observé :**

- **Couleurs** : fond gris plâtre `#E8E8E8`, texte presque noir `#030303`, texture de mur à peine perceptible.
- **Typo** : une serif éditoriale (PS Times) en grand corps pour les phrases-manifestes, une Helvetica Neue minuscule pour toute l'UI. Pas de titres qui hurlent, beaucoup de vide.
- **Preloader** : logo, tagline et compteur 0 → 100.
- **UI fixe ultra-minimale** : « Menu » en haut à droite, « See all projects » en bas à gauche, un petit indicateur en bas à droite, un toggle son Off/On.
- **Signature visuelle** : des **bas-reliefs en plâtre blanc** (feuilles, fleurs, mains) qui émergent du mur en WebGL pendant le scroll, en lumière rasante.
- **Projets** : des médias (vidéo, image) en cartes flottantes décalées sur le mur, avec de la parallaxe. À côté, une phrase en serif et des tags de type (« Web Experience », « E-Shop », « Corporate »).

**À lire :**

- https://www.awwwards.com/sites/immersive-garden-website : les « elements » recensés sont Rapid Scroll feature, Menu Transition, Projects Listing, Bas-relief et Contact.
- https://www.awwwards.com/case-study-immersive-gardens-new-website.html : regarde surtout leur fonction « backstage ».

**À NE PAS copier :**

- Leur viewport bloque le zoom (`user-scalable=0`), c'est mauvais pour l'a11y.
- Aucun asset, modèle 3D, code ou texte. On reprend un langage, on ne fait pas un clone.

### 3.2 dqnamo.com

- Fond blanc cassé (~`#FCFCFC`), Inter, wordmark en blackletter (Pirata One), JetBrains Mono.
- **Timeline chronologique inversée**, groupée par année, avec des **pills de filtres qui affichent leur compteur** (Everything / Projects 55 / Jobs 8 / Experiments 16 / Essays / Micro exits).
- **Dock flottant** en bas, façon macOS.
- Ton candide et autodérisoire, qui assume les échecs. → À reprendre pour mes sections Index et Errata.

### 3.3 Emil Kowalski, skill `apple-design`

Il fait foi pour toute la motion. Les règles clés :

- **Réponse** : feedback au pointer-down (par ex. `scale(0.97)` en 100 ms ease-out), jamais de latence artificielle.
- **Interruptibilité** : animer depuis la valeur affichée, jamais bloquer l'input pendant une transition, pas de transitions ou keyframes CSS pour ce qui suit un geste.
- **Springs** :
  - damping 1.0 par défaut (pas d'overshoot), ~0.8 seulement pour flick, throw et release ;
  - valeurs : move 1.0 / 0.4, rotation 0.8 / 0.4, drawer 0.8 / 0.3 ;
  - dans Motion, `bounce: 0` par défaut.
- **Physique du geste** : passer la vélocité au spring au relâchement, projeter le momentum, rubber-banding (constante 0.55).
- **Fluidité** : n'animer que `transform` et `opacity`, passer par `requestAnimationFrame`, `will-change` seulement après mesure.
- **Matériaux** : `backdrop-filter: blur(20px) saturate(180%)`, fond `rgba(255,255,255,.6)`, bord haut clair. Ne jamais empiler deux surfaces translucides claires.
- **Accessibilité** :
  - `prefers-reduced-motion` : uniquement des cross-fades ;
  - `prefers-reduced-transparency` : surfaces pleines ;
  - `prefers-contrast: more` : fonds quasi pleins et bordures nettes.
- **Typo** : grands titres en tracking ≈ −0.02em et line-height ≈ 1.05, body autour de 1.5.

### 3.4 bencho.dev/blocks

43 blocs React interactifs gratuits, avec leur source. Où les utiliser :

| Bloc                                       | Usage chez moi                                      |
| ------------------------------------------ | --------------------------------------------------- |
| Rolling counter                            | stats (corrige le bug des « 0+ »)                   |
| Image compare                              | ancien site sombre vs nouveau site clair (Colophon) |
| Time scrubber                              | itinéraire Strasbourg → Hanoi                       |
| Image accordion / Tilt card                | Index des projets                                   |
| ASCII wake / Particles                     | Press Room                                          |
| Eye tracker                                | page 404                                            |
| Signature pad                              | livre d'or du contact                               |
| Liquid toggle                              | switch EN/FR et son                                 |
| Magnifying dock                            | nav mobile et Press Room                            |
| Slingshot / Glass bubble / Magnetic select | playground                                          |

Copie la source, puis **réécris-la à ma DA** (tokens, springs d'Emil). Rien n'est importé tel quel.

### 3.5 reactbits.dev, Gradient ASCII

Des lueurs dégradées dessinées en caractères ASCII, qui se brouillent sous le curseur.

- Install : `npx shadcn@latest add @react-bits/GradientASCII-TS-TW`. Si le registry n'est pas reconnu, ajoute-le dans `components.json` en suivant leur doc.
- **Version claire** : caractères à l'encre sur papier.
- **Twist inédit** : remplacer la rampe classique ` .:-=+*#%@` par des **lettres vietnamiennes** (`a ă â đ e ê o ô ơ u ư`), de la plus légère à la plus chargée en diacritiques.

### 3.6 annnimate.com

Librairie GSAP (React, Vue, HTML) de 187 composants. Payante, avec un Starter Pack gratuit de 22 composants et un serveur MCP pour Claude Code.

- Sers-t'en comme **vocabulaire d'effets** : Gooey Preloader, Shape Reveal, Split Reveal, Word Stream, Section Stack, Depth Stack, Image Handoff, Mask Slider, Wipe Transition, Bend Slider, Horizon Gradient, Condensation, Card Transition, Focus Tiles.
- Si je te dis que j'ai un compte, branche leur MCP. Sinon, recrée les effets toi-même, **sans copier leur code**.

### 3.7 vgpu.sh

Librairie WebGPU pensée pour les agents (vercel-labs/vgpu).

- `pnpm add vgpu` et `npx vgpu examples`.
- MCP hébergé en lecture seule : `claude mcp add --transport http vgpu https://vgpu.sh/api/mcp`.
- Doc : https://vgpu.sh/llms.txt
- Utilise-la pour prototyper les shaders (relief, diffusion d'encre, halftone). **Fallback WebGL2 obligatoire.**

### 3.8 mobbin.com

Bibliothèque d'écrans d'apps réelles, avec un MCP sur les plans Pro et Team. Elle sert pour les patterns standards : menu, filtres, formulaire, structure de case study. Si j'y ai accès, branche le MCP. Sinon, travaille avec les patterns que tu connais.

### 3.9 Skills de workflow

- **mattpocock/skills** : `grill-me`, `to-prd` (ou `write-a-prd` selon la version), `to-issues` (ou `prd-to-issues`), `tdd`, `design-an-interface`, `git-guardrails-claude-code`. Vérifie quels noms sont installés.
- **blader/humanizer** : TOUT le texte du site (EN et FR) passe dedans avant validation.
- **coreyhaines31/marketingskills** :
  - `product-marketing` d'abord, pour créer le doc de contexte que les autres skills lisent ;
  - puis `copywriting`, `copy-editing`, `seo-audit`, `schema`, `ai-seo`, `site-architecture`, `cro`.

---

## 4. Phase 0 : setup et audit

```bash
git checkout -b redesign/relief

# Skills
npx skills add https://github.com/emilkowalski/skills --skill apple-design
npx skills@latest add mattpocock/skills      # ou : /plugin install mattpocock-skills
npx skills add coreyhaines31/marketingskills -a claude-code --skill product-marketing copywriting copy-editing seo-audit schema ai-seo site-architecture cro
# Humanizer (dans une session Claude Code) :
#   /plugin marketplace add blader/humanizer
#   /plugin install humanizer@humanizer

# MCP
claude mcp add --transport http vgpu https://vgpu.sh/api/mcp
claude mcp add playwright -- npx @playwright/mcp@latest          # pour te voir rendre le site
claude mcp add chrome-devtools -- npx chrome-devtools-mcp@latest # pour lire les traces de perf
```

**Puis :**

1. Lis tout le repo. Écris `docs/redesign/AUDIT.md` avec :
   - les routes et composants existants ;
   - les dépendances et leur poids ;
   - le setup i18n ;
   - le setup WebGL/WebGPU actuel ;
   - ce qu'on garde, ce qu'on jette et ce qu'on migre.
2. **Mesure la baseline** : Lighthouse mobile et desktop, first-load JS par route, LCP, CLS, INP, TBT. Lis aussi une trace Performance de la home. Tout va dans `AUDIT.md`, parce qu'on comparera après.
3. Vérifie les 5 bugs listés en section 2.
4. Ajoute dans `CLAUDE.md` une section « Redesign rules » qui résume les sections 5, 8, 9 et 12, pour que ces règles tiennent d'une session à l'autre.

**🛑 STOP** : montre-moi l'audit.

---

## 5. Direction artistique : « RELIEF, de Gutenberg à Đông Hồ »

### 5.1 Le concept (pourquoi c'est moi et pas un template)

Ma trajectoire relie **deux traditions d'imprimerie** :

- **Strasbourg**, où Gutenberg a mené ses premières recherches sur l'imprimerie dans les années 1430-1440 ;
- **Hanoi**, à côté du village de **Đông Hồ** et de ses estampes populaires gravées sur bois, imprimées sur **papier dó** enduit de **điệp** (poudre de coquillage qui scintille).

Le web, c'est mon atelier d'impression. Le site devient une feuille de papier et une planche gravée :

| Matière                                     | Rôle dans le site                                                                                                                                                                               |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Papier / plâtre** (base Immersive Garden) | Le fond. Gris chaud, grain très subtil.                                                                                                                                                         |
| **Relief** (gaufrage)                       | Mon nom et des motifs originaux sont _embossés_ dans le papier et révélés par une **lumière rasante pilotée par le curseur**. C'est notre équivalent des bas-reliefs d'IG, mais sans modèle 3D. |
| **Encre**                                   | Noir d'encre pour le texte, **vermillon** pour le sceau (le monogramme « NM » en cachet rouge).                                                                                                 |
| **Điệp**                                    | Un reflet nacré qui n'apparaît que dans les shaders, sous la lumière.                                                                                                                           |
| **Épreuves, corrections, errata**           | Le vocabulaire des sections.                                                                                                                                                                    |
| **Backstage**                               | L'envers du décor. **L'ancienne DA (noir + lime + wireframes) devient le mode debug.** L'ancien site n'est pas effacé : il devient les coulisses du nouveau.                                    |

**Règle d'or : subtil, jamais kitsch.** Les références culturelles vivent dans la **matière** (papier, relief, encre, sceau, corrections d'imprimeur), jamais dans des illustrations clichés : pas de chapeau conique, pas de dragon, pas de faux parchemin. Les motifs en relief sont **originaux**, dessinés en SVG dans l'esprit de la gravure sur bois. Pas de reproduction d'estampes existantes.

> Pendant la Phase 2, tu prototypes 3 variantes de hero (voir section 11). RELIEF est ma direction recommandée, mais si une autre variante est plus forte, défends-la.

### 5.2 Tokens couleur (point de départ, **vérifie chaque contraste AA** avant de figer)

```css
--paper: #eae8e3; /* fond, plâtre chaud */
--paper-raised: #f4f3ef; /* cartes, menu, surfaces levées */
--ink: #0e0e0c; /* texte principal */
--ink-muted: #55544f; /* texte secondaire, doit passer 4.5:1 sur --paper */
--rule: rgb(14 14 12 / 0.12);
--seal: #c2341f; /* vermillon : sceau, sélection, marques de correction. Pas pour du petit texte */
--backstage-bg: #050505; /* ancienne DA, mode Backstage uniquement */
--backstage-accent: #c8ff00;
```

`::selection` en vermillon avec le texte en paper. Un seul accent : le vermillon est rare, donc précieux.

### 5.3 Typographie

Les polices **doivent supporter le vietnamien**. Teste-les avec : `Nguyễn Minh · Hà Nội · Đông Hồ · ở đây ưng ý · Strasbourg`.

| Rôle          | Candidates (vérifie le support du vietnamien **et la licence**)                              | Usage                                                               |
| ------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Display serif | Fraunces, Newsreader, Instrument Serif, Playfair Display, PP Editorial New (licence payante) | hero, phrases-manifestes, titres de projets                         |
| Sans UI       | Be Vietnam Pro (conçue pour le vietnamien), Inter Tight, Geist                               | UI 11-13 px, labels, nav                                            |
| Mono          | Geist Mono, JetBrains Mono                                                                   | annotations techniques, chiffres de perf, horloges (`tabular-nums`) |

Échelle fluide :

- hero : `clamp(3.5rem, 11vw, 13rem)`, lh 0.9, tracking −0.03em ;
- H2 serif : `clamp(2.25rem, 5vw, 4.5rem)`, lh 1.05, −0.02em ;
- body : 17-18 px, lh 1.5 ;
- UI : 11-12 px en uppercase, +0.06em.

Auto-héberge les polices avec `next/font` (subsets latin, latin-ext et vietnamese), et ne précharge que la display.

### 5.4 Langage de mouvement

- **Tout ce qui bouge a une cause physique** : la lumière, la pression, l'encre, le papier, l'inertie. Rien ne bouge pour bouger.
- **Easings** :
  - reveals : `cubic-bezier(0.16, 1, 0.3, 1)` (expo-out) ;
  - transitions de page et de menu : `cubic-bezier(0.76, 0, 0.24, 1)` ;
  - tout ce qui est interactif : les springs d'Emil.
- **Durées** :
  - micro : 100-160 ms ;
  - UI : 240-400 ms ;
  - reveals : 700-1 100 ms ;
  - transitions de page ≤ 900 ms ;
  - stagger de 40-60 ms par ligne.
- **Cohérence spatiale** : on sort par le chemin d'entrée, et le `transform-origin` part du déclencheur.
- Centralise tout dans `lib/motion.ts` (easings, durées, presets de springs). Aucune valeur magique dans les composants.

---

## 6. Architecture de l'information

**La nav reste en langage clair** (Work, Lab, About, Contact), parce que l'utilisabilité pèse 30 %. Le vocabulaire d'imprimerie vit dans les surtitres numérotés, par ex. `03 — Proofs` au-dessus de « Selected Work ».

### Home (dans l'ordre)

| #   | Section       | Surtitre print | Résumé                                                                        |
| --- | ------------- | -------------- | ----------------------------------------------------------------------------- |
| 00  | Preloader     | Print run      | compteur 000 → 100 réel, puis « pressage » et coup de sceau                   |
| 01  | Hero          | —              | nom embossé, lumière rasante au curseur, chrome minimal façon IG              |
| 02  | Manifesto     | Foreword       | 2-3 phrases en serif qui disent mon positionnement, reveal par masque d'encre |
| 03  | Selected Work | Proofs         | 5-6 projets en cartes flottantes sur le mur, parallaxe, shader « impression » |
| 04  | Press Room    | Press Room     | le Lab, élargi en playground                                                  |
| 05  | Errata        | Errata         | ce que j'ai supprimé, reverté ou raté, et ce que j'en ai appris               |
| 06  | Route         | Itinerary      | Strasbourg → Hanoi, timeline au scroll                                        |
| 07  | Colophon      | Colophon       | about, stack, « comment ce site est fait », métriques live                    |
| 08  | Contact       | Imprint        | CTA, email, horloge de Hanoi, livre d'or                                      |
| —   | Footer        | —              | wordmark géant en relief, Gradient ASCII vietnamien, toggle Backstage         |

### Pages

- `/work` : Index complet, avec un toggle Grid/List et des filtres.
- `/work/[slug]` : template de case study. Les anciennes `/projects/*` redirigent en 301.
- `/lab` (Press Room complète) et `/lab/[slug]` (chaque expérience en plein écran). `/donut` et `/performancetest` sont intégrées au Lab ou redirigées.
- `not-found` : la 404 « Erratum ».

### Ordre des projets (repositionnement creative)

1. **ART** (typo + scroll)
2. **WATTWILLER** (architecture de motion)
3. **ASKAR** (3D, 11 langues)
4. **BRASSERIE LICORNE** (carte de 2 250 points + GSAP)
5. **SALPA** (éditorial + GSAP)
6. **OUR FUTURE** (bureau macOS → home iPhone ; vidéo et captures **avec données de démo uniquement**)

Ensuite, dans l'Index seulement : **FileDrop** et **Epic SaaS** sous un filtre « Engineering », **Grilli** sous « Archive ».

---

## 7. Spécifications section par section

Pour chaque section : desktop, mobile, `reduced-motion`, no-JS.

### 00 — Preloader « Print run »

- Le compteur `000 → 100` en mono suit **la vraie progression** des assets critiques. Pas de faux timer.
- À 100, la planche « presse » le papier : l'uniform `uDepth` du relief anime de 0 à 1 et le nom apparaît embossé. Le **sceau vermillon NM** tombe avec un spring (damping 0.8, response 0.3) et l'encre se diffuse légèrement autour du cachet.
- Affiché **une seule fois par session** (sessionStorage), **1,8 s max**, et sauté si tout est déjà en cache.
- Reduced motion : simple fondu.

### 01 — Hero

- Plein écran sur `--paper`. « NGUYỄN MINH » est embossé dans le papier en WebGL, avec dessous « Creative Developer — Hanoi ».
- **La lumière rasante suit le curseur** à travers un spring. Le relief et les micro-motifs SVG originaux autour du nom révèlent leurs volumes au passage de la lumière. Le điệp scintille par endroits.
- **Click & hold** : la zone sous le pointeur s'enfonce progressivement. Au relâchement, retour en spring **avec la vélocité**, et une empreinte d'encre très légère qui s'efface en 2-3 s.
- **Chrome fixe façon IG** :
  - en haut à gauche : sceau NM ;
  - en haut à droite : « Menu » ;
  - en bas à gauche : « See all work → » ;
  - en bas à droite : `HAN 22:19 GMT+7` (horloge live), toggle son, EN/FR.
- **Mobile** : la lumière suit l'orientation de l'appareil après permission sur iOS (bouton explicite, jamais de prompt automatique), sinon elle fait une orbite lente.
- **Accessibilité** : le `<h1>` est un **vrai texte DOM** et le canvas est `aria-hidden`. Le LCP doit être le texte, pas le canvas.
- **Low tier, reduced motion et no-JS** : une image statique AVIF du relief, rendue depuis la même scène et commitée dans le repo.

### 02 — Manifesto

- 2-3 phrases en serif display. Le reveal se fait **par masque d'encre** : un `mask-image` avec une texture de bruit qu'on anime, l'effet d'une encre absorbée par le papier.
- SplitText par lignes, stagger de 50 ms. Coût GPU minimal, aucun filtre SVG animé en continu.

### 03 — Selected Work « Proofs »

- Des cartes média décalées sur le mur, à la IG, chacune avec son **plan WebGL synchronisé au DOM**. Parallaxe à 2-3 profondeurs.
- **Shader « mise sous presse »** :
  - à l'entrée dans le viewport, l'image apparaît d'abord en **trame halftone** (deux couleurs : encre et vermillon), puis les points se résolvent en photo couleur ;
  - au survol, un léger **défaut de repérage** façon risographie : les plaques de couleur se décalent selon la vélocité du pointeur, puis se recalent en spring ;
  - au scroll rapide, une **courbure** (bend) proportionnelle à la vélocité de Lenis.
- **Click** : _Image Handoff_. Le plan s'étend jusqu'au hero du case study pendant que la route change en dessous (GSAP Flip ou View Transitions, voir section 8). Cohérence spatiale : le retour se fait par le même chemin.
- À côté de chaque carte : phrase en serif, rôle, année, tags type IG.
- Mobile : pile verticale, même effet d'impression déclenché au scroll.

### `/work` — Index

- Une liste façon dqnamo, groupée par année, avec des **pills de filtres et leurs compteurs** : All · Client · Personal · Engineering · Lab · Archive.
- Toggle Grid/List animé avec Flip.
- Survol d'une ligne : une vignette suit le curseur en spring et apparaît en relief.

### `/work/[slug]` — Case study

1. Hero issu du handoff, puis une grille de méta (rôle, année, client, stack, liens).
2. Les sections : **The brief**, **The craft** (décisions de motion, avec des extraits de code commentés), **The engineering** (perf, robustesse), **The numbers** (uniquement des chiffres réels), **What I'd do differently**.
3. Les médias sont montés dans des cadres en relief.
4. En fin de page, **« Next proof »** : on continue de scroller et ça passe au projet suivant, avec une barre de progression d'encre et un rubber-band si on remonte.

### 04 — Press Room (Lab)

- Une grille d'expériences live, chacune avec un **badge de budget** : fps mesurés, poids KB, tier GPU.
  - Les 3 existantes, migrées en palette claire : ASCII Fluid, Physics Particles, Flow Field.
  - **Typeset ASCII** : le Gradient ASCII avec la rampe de lettres vietnamiennes.
  - **Ink diffusion** : simulation de diffusion d'encre sur papier en compute WebGPU (vgpu), fallback WebGL2.
  - **Halftone camera** (opt-in, webcam traitée localement, rien n'est envoyé).
  - **Movable type** (_Could_) : on attrape des caractères mobiles avec une physique 2D, on compose un mot, on appuie sur « Print » et il s'imprime en relief sur le papier. Chargé **uniquement au clic** sur l'expérience.
- Une seule expérience animée à la fois. Les autres sont en pause et affichent un poster.
- « Lab notes » : de courtes notes d'ingénierie, à commencer par l'histoire du revert de LazyMotion.

### 05 — Errata

- Des cartes empilées (Section Stack / Depth Stack). Chaque erratum suit la même structure : _Ce que je pensais → Ce qui s'est passé → Ce que j'en ai tiré_.
  1. « I deleted 1,501 lines 13 days after shipping them. »
  2. « The profiler blamed my JavaScript. It was a decorative map. » (2 386 → 9 ms)
  3. « LazyMotion made my bundle bigger, so I reverted it. »
  4. « A security test I'd never seen fail proved nothing. »
- **Signature inédite** : quand une carte entre, des **marques de correction d'imprimeur** (deleatur, caret d'insertion, barré) se dessinent au trait vermillon, en SVG `stroke-dashoffset`.

### 06 — Route (Strasbourg → Hanoi)

- Une section épinglée en scroll horizontal. **Une seule ligne SVG** relie Strasbourg à Hanoi sur une projection minimale, **≤ 200 nœuds** : on n'oublie pas la leçon des 1 881 nœuds.
- Un compteur de km en `tabular-nums`, qui va jusqu'à la **distance orthodromique calculée** à partir des coordonnées (ne l'invente pas).
- Deux horloges : UTC+1 → UTC+7.
- Les jalons viennent du CV (BUT MMI 2021, BDR Thermea 2022, Viettel 2024, Izhak et Ynov 2024, Hanoi 2026), avec le Time scrubber de bencho pour naviguer au doigt.
- Mobile : timeline verticale, sans pin.

### 07 — Colophon (About)

- Un portrait (que je te fournirai) **traité en halftone et en relief**.
- Le texte « about » est court, précis et à la première personne.
- **« Set in … / Built with … / Printed at 60 fps »** : les polices, la stack et des **métriques live** mesurées dans le navigateur du visiteur avec `web-vitals` (FPS, LCP, poids JS).
- **Image compare** : l'ancien site sombre à gauche, le nouveau à droite.
- Les stats avec le Rolling counter, rendues en SSR avec leurs vraies valeurs.

### 08 — Contact « Imprint »

- Une grande phrase en serif. L'email se copie au clic avec un feedback spring (scale 0.97 au press, check animé).
- `It's 22:19 in Hanoi. I usually reply within 24h.` (horloge live), badge de disponibilité, réseaux, CV en EN et FR.
- **Livre d'or « Leave your mark »** (_Could_) : le visiteur signe avec le Signature pad et sa signature est **pressée en relief** sur un mur partagé.
  - Backend Neon avec rate limit, modération et aucune donnée personnelle.
  - **Demande-moi avant** de créer quoi que ce soit côté serveur.
  - Plan B : une version purement locale.

### Footer

- Le wordmark géant embossé.
- Le Gradient ASCII vietnamien, qui se brouille sous le curseur.
- Le bouton **Backstage**.
- © avec l'année calculée dynamiquement, « Hanoi ».

### Mode Backstage (signature engineering)

- On l'active avec la touche `B` ou le bouton du footer, et ça persiste dans `localStorage`.
- Une transition de « retournement de plaque » bascule les tokens vers l'**ancienne DA** (noir, lime) :
  - le relief s'affiche en **wireframe lime** ;
  - une grille de colonnes et les outlines des blocs DOM apparaissent ;
  - un HUD affiche fps, draw calls, triangles, textures et heap (si disponible) ;
  - au survol d'un élément animé, une étiquette donne sa config (`spring · damping 1.0 · response 0.4`).
- C'est le moment où un recruteur comprend que je sais ce qui se passe sous le capot.

### Menu

- Une nouvelle feuille de papier glisse **par-dessus** la page, avec une ombre portée qui donne la profondeur.
- Liens en grande serif. Au survol, le projet ou la section correspondante émerge en relief.
- Fermeture par le même chemin. Focus trap, `Esc`, et retour du focus au bouton.

### Curseur

- Un point d'encre de 8 px qui se déforme en label (« View », « Drag », « Hold ») avec des springs.
- **Désactivé sur touch**, et jamais à la place du focus clavier.

### 404 « Erratum »

- « This page was never printed. »
- Les plaques de couleur sont volontairement mal repérées, et deux yeux d'encre suivent le curseur (Eye tracker revisité).

### Son (Off par défaut)

- Toggle « Sound Off / On » façon IG.
- Bruitages : froissement de papier, coup de presse sourd, clac de caractère. **≤ 60 KB au total**, en Web Audio, jamais avant une interaction.
- Son et image partent **sur la même frame** (Emil : harmony).

### Petits délices (_Could_)

- Quand l'onglet est caché, le titre devient « ← come back, the ink is drying ».
- Une palette `⌘K` pour la navigation rapide.
- Un easter egg : taper « dong ho » passe le site en mode estampe, avec la palette réduite à 4 tons.

---

## 8. Stack et architecture technique

- **Base existante** : Next.js 16 App Router, React 19, TypeScript strict, Tailwind (garde la version en place), i18n en/fr.
- **Animation** :
  - GSAP (ScrollTrigger, SplitText, Flip, CustomEase ; tous les plugins sont gratuits aujourd'hui) pour le scroll et les timelines ;
  - Motion (`motion/react`) **uniquement** pour les springs UI ;
  - Lenis pour le smooth scroll, synchronisé avec `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add(t => lenis.raf(t * 1000))` et `gsap.ticker.lagSmoothing(0)`.
- **3D** : Three.js avec `WebGPURenderer` et TSL, plus un **fallback WebGL2 automatique** (ou le setup actuel s'il est meilleur, à justifier dans l'audit). vgpu sert aux prototypes de compute.
- **Un seul `<canvas>` persistant**, fixé dans le layout racine, qui **ne se remonte jamais** entre les routes. Un _scene manager_ y enregistre des « vues » liées à des éléments DOM :
  - une lecture de `getBoundingClientRect` par frame (pas de layout thrash), `ResizeObserver` ;
  - **rendu à la demande** : le rAF s'arrête quand rien ne bouge ;
  - `IntersectionObserver` pour mettre en pause ce qui est hors écran ;
  - l'onglet caché coupe tout.
- **Technique du relief** (aucun asset 3D à produire) :
  1. Dessiner le texte et les motifs SVG dans un canvas offscreen (blanc sur noir).
  2. En tirer un champ de distance (JFA ou flou multi-passes), puis un profil de biseau via `smoothstep` : c'est la heightmap.
  3. Dans le shader : normales calculées par Sobel, Lambert et spéculaire doux, lumière orientée vers le pointeur (spring), AO simulée à partir de la hauteur, grain papier, reflet điệp en fonction de l'angle.
  4. Parallax occlusion mapping **uniquement en tier high**.
- **Chargement** :
  - le WebGL est en import dynamique **après le LCP** (`requestIdleCallback` ou première interaction) ;
  - tiers GPU via `detect-gpu` (low, mid, high) ;
  - DPR plafonné : `min(devicePixelRatio, high ? 2 : 1.5)` ;
  - textures en KTX2 ou AVIF, vidéos en boucles MP4/WebM courtes avec poster AVIF, `preload="none"` hors écran.
- **Transitions de page** : View Transitions API si la version de Next et de React installée le supporte de façon stable (`experimental.viewTransition`), sinon un overlay avec GSAP Flip. Dans les deux cas, le canvas persistant porte le handoff.
- **Tests** : Vitest pour la logique (calcul de distance, tiers, parsing i18n), Playwright pour des screenshots de régression visuelle (1440 et 390, mode normal et Backstage, reduced-motion), axe pour l'a11y. Lighthouse CI dans GitHub Actions.

---

## 9. Budgets (non négociables)

| Métrique                               | Budget                                                                           |
| -------------------------------------- | -------------------------------------------------------------------------------- |
| LCP mobile (4G lente, mid-tier)        | < 2,0 s, et c'est du texte                                                       |
| CLS                                    | < 0,05                                                                           |
| INP                                    | < 150 ms                                                                         |
| TBT                                    | < 100 ms (je suis déjà passé de 2 386 à 9 ms une fois, ne me fais pas régresser) |
| First-load JS de la home               | ≤ la baseline mesurée en Phase 0                                                 |
| WebGL + shaders (chargés après le LCP) | ≤ 200 KB gzip                                                                    |
| Polices                                | ≤ 3 fichiers préchargés                                                          |
| FPS                                    | 60 sur desktop moyen, ≥ 50 sur Android milieu de gamme, sinon on descend de tier |
| Lighthouse mobile                      | Perf ≥ 90, A11y / BP / SEO = 100                                                 |

**Règle** : chaque feature lourde est **mesurée avant et après**, avec les chiffres dans `DECISIONS.md`. Si elle dépasse le budget, on l'optimise ou on la coupe, comme pour LazyMotion.

**Accessibilité :**

- tout le contenu est en DOM, rien d'important n'est dans un canvas ;
- focus visible ;
- toutes les interactions sont accessibles au clavier, y compris le hold (barre d'espace) ;
- zoom autorisé ;
- contrastes AA ;
- support complet de `prefers-reduced-motion`, `prefers-reduced-transparency` et `prefers-contrast` ;
- pas de boucle autour de 0,2 Hz, pas de flash de luminosité ;
- son coupé par défaut.

---

## 10. Copy, i18n et SEO

- **Ton** : candide, précis, chiffré, des phrases courtes, de l'humour sec. Je parle de ce que j'ai fait et mesuré.
  - Interdits : « passionate », « crafting seamless experiences », « elevate », « cutting-edge », les groupes de trois forcés, les punchlines creuses.
- **Process** :
  1. `product-marketing` (le contexte) ;
  2. `copywriting` (2 à 3 versions par bloc) ;
  3. `humanizer` ;
  4. `copy-editing`.
     Je valide chaque bloc. **Uniquement des faits du CV**, aucun chiffre, client ou témoignage inventé.
- **i18n** : EN en principal, FR complet, et du vietnamien en Phase 2 si je dis oui. Ça sert aussi à tester les polices.
- **SEO** :
  - `title` : « Nguyễn Minh — Creative Developer in Hanoi » ;
  - JSON-LD `Person` (jobTitle, address Hanoi, knowsLanguage vi/fr/en, sameAs GitHub, LinkedIn et Instagram) et `CreativeWork` par projet ;
  - hreflang, sitemap, et des OG images générées par `next/og` dans la nouvelle DA (papier, relief, sceau) ;
  - un `llms.txt` (skill `ai-seo`).

**Liens actuels :**

- github.com/minhouuuuuu
- linkedin.com/in/nguyen-minh-dev
- instagram.com/nguyen\_\_minh
- minhstrasbourg@gmail.com

---

## 11. Process, phases et checkpoints

| Phase | Contenu                                                                                                                                                                                                                                                                                                | Livrable                                                                             | Checkpoint                        |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ | --------------------------------- |
| **0** | Setup, audit, baseline perf, règles dans CLAUDE.md                                                                                                                                                                                                                                                     | `AUDIT.md`                                                                           | 🛑 STOP                           |
| **1** | `grill-me` : **12 questions max**, en commençant par celles de la section 13. Puis `to-prd` et `site-architecture`.                                                                                                                                                                                    | `PRD.md`, `ART_DIRECTION.md` (moodboard textuel, tokens, type, motion), `SITEMAP.md` | 🛑 STOP                           |
| **2** | **3 prototypes de hero** sur `/lab/hero-a`, `-b` et `-c`, chacun avec un overlay fps et poids : **A — Relief à lumière rasante** (recommandé) · **B — Presse d'encre** (diffusion WebGPU sur papier, puis le nom qui « s'imprime ») · **C — Typeset ASCII** (rampe de lettres vietnamiennes et relief) | prototypes + vidéos courtes capturées avec Playwright                                | 🛑 STOP, je choisis               |
| **3** | Design system : tokens, échelle typo, `lib/motion.ts`, primitives (Button, Link, Tag, Pill, Card, MediaPlane), page `/styleguide`                                                                                                                                                                      | styleguide                                                                           | 🛑 STOP                           |
| **4** | Construction en **tranches verticales** via `to-issues`, dans cet ordre : chrome (menu, curseur, preloader) → hero → Proofs avec le handoff → template de case study → Index → Press Room → Errata → Route → Colophon → Contact → Footer et 404 → Backstage → son                                      | une PR par tranche                                                                   | point rapide après chaque tranche |
| **5** | Copy EN et FR (section 10)                                                                                                                                                                                                                                                                             | textes validés                                                                       | 🛑 STOP                           |
| **6** | QA (section 12)                                                                                                                                                                                                                                                                                        | rapport `QA.md`                                                                      | 🛑 STOP                           |
| **7** | Preview Vercel → ma review → prod. Puis le case study de la refonte elle-même (`/work/portfolio`), avec les chiffres avant/après                                                                                                                                                                       | site en ligne                                                                        | —                                 |

**Règles de travail :**

- Plan mode avant chaque phase.
- Commits petits et conventionnels sur `redesign/relief`. **Jamais** de push sur `main` ni de déploiement en prod sans mon OK (installe `git-guardrails-claude-code`).
- `docs/redesign/DECISIONS.md` : pour chaque décision, les alternatives, la raison et l'impact perf mesuré.
- **Auto-contrôle visuel** : après chaque tranche, screenshots Playwright en 1440 et 390, à comparer avec `ART_DIRECTION.md`. Corrige avant de me montrer.
- Demande-moi avant d'ajouter une dépendance de plus de 30 KB gzip ou un service payant.
- Si une instruction de ce brief entre en conflit avec l'accessibilité ou les budgets, **les budgets et l'a11y gagnent**. Signale-le-moi.

---

## 12. Definition of done et auto-évaluation Awwwards

**Technique :**

- [ ] Les 5 bugs de la section 2 sont corrigés.
- [ ] Tous les budgets de la section 9 sont tenus, avec les mesures dans `QA.md`.
- [ ] Testé sur Chrome, Safari macOS, Safari iOS, Firefox et un Android milieu de gamme. Le fallback WebGL2 et le mode low tier sont vérifiés.
- [ ] Testé en reduced-motion, reduced-transparency, contrast-more, no-JS et à la navigation clavier seule.
- [ ] Les redirections 301 des anciennes routes fonctionnent. Le CV se télécharge en EN et FR.
- [ ] Une trace Performance de la home a été **lue** (pas seulement le score Lighthouse), avec les 3 plus gros coûts du main thread expliqués.

**Auto-évaluation** (note chaque critère sur 10 et justifie, avant de me présenter le résultat) :

- **Design (40 %)** : cohérence de la matière papier-relief-encre, hiérarchie typo, rythme et vide.
- **Usability (30 %)** : on trouve un projet en moins de 2 clics, l'email en 1 clic, rien ne bloque.
- **Creativity (20 %)** : au moins 3 interactions qu'on n'a jamais vues ailleurs (relief en lumière rasante, impression halftone avec défaut de repérage, Backstage, marques de correction, ASCII vietnamien).
- **Content (10 %)** : histoires vraies, chiffres réels, ton humain.

---

## 13. Questions à me poser en Phase 1 (grill-me)

1. Mon nom : « Nguyễn Minh » avec diacritiques ? Partout, ou seulement dans le hero ?
2. Titre : « Creative Developer » seul, ou « Creative Developer & Engineer » ?
3. Ai-je le droit de montrer les projets d'agence d'Izhak (vidéos, captures) ? Lesquels ?
4. As-tu une photo portrait de moi pour le Colophon ?
5. Son : oui ou non ?
6. Ai-je un compte Annnimate ou Mobbin à brancher ?
7. Ajoute-t-on une version vietnamienne ?
8. Livre d'or : backend Neon partagé, version locale, ou on le coupe ?
9. La direction RELIEF te parle, ou tu veux voir d'abord les 3 prototypes ?
10. « Previously at Izhak · Available now » : c'est juste ?
11. Hébergement et domaine inchangés (Vercel, nguyen-minh.dev) ?
12. Y a-t-il quelque chose de l'ancien site auquel je tiens absolument ?

---

## 14. Interdits

- ❌ Cloner Immersive Garden (assets, modèles, code, textes, mise en page à l'identique).
- ❌ Utiliser du code Annnimate ou d'une autre lib payante sans licence.
- ❌ Inventer des chiffres, des clients, des témoignages ou des récompenses.
- ❌ Montrer des données réelles de l'app privée Our Future.
- ❌ Un scroll-jacking qui casse la molette, le trackpad, le clavier ou les ancres.
- ❌ `user-scalable=0`, un curseur custom sur écran tactile, un preloader à chaque navigation ou de plus de 2 s.
- ❌ Mettre du texte important uniquement dans un canvas.
- ❌ Des clichés culturels (chapeau conique, dragon, faux parchemin) ou la reproduction d'estampes existantes.
- ❌ Ajouter un effet parce qu'il est cool. Chaque effet doit servir le concept ou le contenu, sinon on le coupe.

---

_Commence par la Phase 0. Pas de code de production avant que j'aie validé la Phase 2._
