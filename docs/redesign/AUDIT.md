# AUDIT — Phase 0 de la refonte RELIEF

16 décembre 2026, branche `redesign/relief`, commit de départ `2fc2405`. Tous les chiffres viennent de mesures faites ce jour-là, avec la méthode décrite en §6.1. Les données brutes sont dans [baseline/data/](baseline/data/), les scripts dans [baseline/scripts/](baseline/scripts/) et les captures de l'ancien site dans [baseline/screens/](baseline/screens/).

## En bref

1. **Le LCP mobile de la home est de 5,9 s en local et de 5,0 s en prod**, pour un budget de 2,0 s. Le réseau et le serveur n'y sont pour rien (TTFB 4 ms). L'élément LCP est du texte du hero que le CSS cache (`#hero:not([data-hero-ready]) .hero-anim { visibility: hidden }`) jusqu'à ce que React hydrate, que GSAP soit importé et que la timeline d'entrée le révèle. C'est la même cause que dans `PERFORMANCE.md` (septembre), toujours pas corrigée.
2. **Sans JS, le hero est vide** : nom, sous-titre, CTA et lien CV sont invisibles (capture [old-home-1440-nojs.jpg](baseline/screens/old-home-1440-nojs.jpg)). Sur desktop sans JS, le curseur disparaît aussi (`body { cursor: none }` sans le curseur custom).
3. **Les 5 bugs listés en section 2 du brief sont confirmés** dans le HTML servi, et deux autres textes sont touchés : le paragraphe About (« I live in Strasbourg… and work as a developer at IZHAK ») et la carte « 20+ CLIENTS ».
4. **Le budget WebGL de 200 KB gzip est incompatible avec `three/webgpu` + TSL** demandé en §8 du brief : la version la plus minimale pèse déjà 214 KB gzip à elle seule. Ce conflit est à trancher en Phase 1 (§10).
5. **Côté JS, la home charge 514 KB gzip sans aucune interaction**, dont 240 KB référencés par le HTML et environ 240 KB de three + R3F + drei pour le décor 3D du hero, chargés dès l'hydratation.
6. **Lighthouse local** : home mobile 78, desktop 98 ; A11y 100, SEO 100. BP 96 en local à cause d'un faux problème (le script Vercel Analytics renvoie 404 hors de Vercel) ; **BP 100 en prod**.
7. **INP en labo** : 96 ms en mobile (CPU ×4) et 48 ms en desktop, sous le budget de 150 ms. Les pires interactions sont le switch de langue et le toggle de thème.

---

## 1. Setup effectué

| Élément | Résultat |
| --- | --- |
| Branche | `redesign/relief` créée depuis `main` (`2fc2405`) |
| `apple-design` (emilkowalski/skills) | installé dans `.claude/skills/` |
| mattpocock/skills | `grill-me`, `grilling`, `to-spec`, `to-tickets`, `tdd`, `codebase-design`, `git-guardrails-claude-code` (voir les écarts ci-dessous) |
| marketingskills | `product-marketing`, `copywriting`, `copy-editing`, `seo-audit`, `schema`, `ai-seo`, `site-architecture`, `cro` |
| humanizer | déjà installé (plugin `humanizer@humanizer` 4.0.0, scope user) |
| MCP | `vgpu`, `playwright` et `chrome-devtools` ajoutés en scope local à ce projet. Ils répondent tous les trois, mais ne seront utilisables qu'à la **prochaine session** |
| git-guardrails | hook PreToolUse dans `.claude/settings.json` + `.claude/hooks/block-dangerous-git.sh`. Testé : `git push` est bloqué (exit 2), `git commit` passe |

**Écarts par rapport au brief :**

- Les skills mattpocock ont été renommés. `to-prd` s'appelle maintenant **`to-spec`**, `to-issues` s'appelle **`to-tickets`**, et `design-an-interface` n'existe plus : son successeur est **`codebase-design`**. J'ai aussi installé `grilling`, que `grill-me` utilise.
- `grill-me`, `to-spec` et `to-tickets` ont `disable-model-invocation: true` : c'est **toi qui dois les lancer** (`/grill-me`, etc.). Autre point : `to-spec` et `to-tickets` publient par défaut vers un tracker d'issues. Pour obtenir `PRD.md` en fichier local, il faudra le leur préciser.
- L'audit de sécurité de skills.sh classe `to-tickets`, `grilling`, `product-marketing` et `seo-audit` en risque Snyk « MEDIUM ». J'ai relu ce qui s'exécute : deux scripts (`ai-seo/scripts/check-ai-crawlers.mjs`, `cro/scripts/screen-counts.mjs`) qui ne font du réseau que si on leur passe une URL, et rien d'autre d'exécutable.
- Le hook git-guardrails bloque **tout** `git push`, y compris sur `redesign/relief`. C'est voulu : les pushs restent de ton côté.
- `chrome-devtools-mcp` cherche un Chrome installé et il n'y en a pas sur cette machine (seulement Arc et Safari). J'ai installé **Chrome for Testing 159.0.8154.107** dans `~/.cache/chrome-for-testing/`. Si le MCP ne trouve pas de navigateur, il faudra lui passer ce chemin en option.
- Je n'ai pas utilisé le plan mode pour cette phase, qui n'écrit aucun code de production. Je l'utiliserai à partir de la Phase 1, comme le demande §11.

---

## 2. Routes et composants

### 2.1 Routes

| Route | Rendu | Contenu | Dans la refonte |
| --- | --- | --- | --- |
| `/` | statique | Navbar, Hero (R3F), Marquee, Projects, About, Lab, Contact | réécrite |
| `/projects/[slug]` | SSG ×4 | `askar`, `brasserie-licorne`, `filedrop`, `wattwiller` | → `/work/[slug]`, 301 |
| `/donut` | statique | cristal WebGPU (TSL), aucun fallback | → `/lab/[slug]` ou 301 |
| `/performancetest` | statique | flow field WebGPU compute (3 072 traînées, 245 760 vertices) | → `/lab/[slug]` ou 301 |
| `not-found` | statique | piano three.js jouable, **en français uniquement** | → 404 « Erratum » |
| `/opengraph-image` | edge, dynamique | OG noire et lime, « Product Engineer » | nouvelle OG |
| `/robots.txt`, `/sitemap.xml` | statiques | voir §8 | à corriger |
| `/CV_NGUYEN_EN.pdf`, `/CV_NGUYEN.pdf` | fichiers publics | CV EN et FR | à conserver (et à mettre à jour, §11) |
| `/fonts/*.otf` | fichiers publics | polices PP servies **en clair** | à retirer de `public/` |

Hors routes, il y a deux prototypes autonomes à la racine du repo : `3d/` (scène WebGPU) et `piano.html`. Ils ne sont pas servis.

### 2.2 Composants

Les 8 sections de la home sont toutes des Client Components (`'use client'`), donc tout l'arbre s'hydrate. `app/page.tsx` est le seul composant serveur.

| Zone | Fichiers utilisés | Code mort (importé nulle part) |
| --- | --- | --- |
| Layout | `layout.tsx`, `fonts.ts`, providers Theme / Locale / Loader / Lenis, `CustomCursor` | — |
| Home | `Navbar`, `Hero` (+ `three/Scene`, `ParticleField`, `FloatingGeometry`), `MarqueeText`, `Projects` (+ `TiltCard`), `About` (+ `SplitText`, `CountUp`), `LabSection`, `Contact` (+ `ContactMap`, `StaticDottedMap`, `GlitchText`) | `Services.tsx`, `Skills.tsx` |
| Case study | `CaseStudyClient`, `CaseStudyStarfield` | `CaseStudyTransition.tsx` |
| Lab | `AsciiFluid`, `PhysicsParticles`, `GenerativeFlowField`, `useLabCanvas` | `FluidShader.ts` |
| UI / hooks | `MagneticButton`, `LanguageToggle`, `ThemeToggle`, `useScrollProgress`, `useActiveSection` | `DottedMap.tsx`, `NoiseBg.tsx`, `useMousePosition.ts` |
| Données | `constants.ts`, `case-studies.ts` (62 KB, 4 case studies EN et FR), `i18n/dictionaries.ts`, `generated/dotted-map.ts` (100 KB) | `BIO`, `TECH_STACK`, `SKILLS` dans `constants.ts` |
| `public/` | photos, CV, polices | `next.svg`, `vercel.svg`, `file.svg`, `globe.svg`, `window.svg` (restes de create-next-app) |

---

## 3. Dépendances et poids

Poids mesuré avec esbuild en min + gzip -9, react et next exclus, imports identiques à ceux de l'app (script [dep-weights.mjs](baseline/scripts/dep-weights.mjs)). La colonne « Chargé » indique ce qu'on observe réellement dans le navigateur (§6.3).

| Dépendance | Version | gzip | Chargé | Décision proposée |
| --- | --- | --- | --- | --- |
| next / react / react-dom | 16.2.2 / 19.2.4 | ≈ 116 KB de framework (chunks react-dom 69 KB + router 47 KB) | toutes les routes | garder |
| three | 0.183.2 | 180 KB (namespace) · 123 KB (WebGL minimal) | home (hero), 404 (piano), /donut, /performancetest | voir §10.1 |
| three/webgpu + three/tsl | (three) | 274 KB (namespaces) · **214 KB (minimal)** | /donut, /performancetest | voir §10.1 |
| @react-three/fiber + drei (+ three) | 9.5.0 / 10.7.7 | **233 KB** | home, dès l'hydratation | retirer (canvas persistant unique) |
| gsap + ScrollTrigger | 3.14.2 | 44 KB | toutes les routes (via LenisProvider) | garder |
| + SplitText + Flip + CustomEase | — | 59 KB au total | — | ajouts prévus par le brief (+15 KB) |
| lenis | 1.3.21 | 4,9 KB | toutes les routes | garder (la synchro du brief §8 est déjà en place) |
| framer-motion | 12.38.0 | 42 KB avec `motion.*` · **9,5 KB** avec `useSpring` + `useMotionValue` seuls | toutes les routes | passer au paquet `motion` (`motion/react`), springs uniquement |
| matter-js | 0.20.0 | 27 KB | Lab, au clic | garder pour le Lab (et Movable type) |
| detect-gpu | 5.0.70 | 3,2 KB + **benchmarks téléchargés depuis unpkg.com** | Lab | garder, auto-héberger les benchmarks |
| simplex-noise | 4.0.3 | 0,7 KB | Lab | garder |
| next-themes | 0.4.6 | 1,5 KB | toutes les routes | remplacer par le toggle Backstage (ou le garder comme moteur, à décider en Phase 3) |
| @vercel/analytics | 2.0.1 | 2 KB | toutes les routes | garder (ADR-003) |
| clsx + tailwind-merge | 2.1.1 / 3.5.0 | 8,1 KB | via `cn()`, utilisé seulement par `GlitchText` et `DottedMap` (mort) | retirer si `cn()` ne sert plus |
| svg-dotted-map | 2.0.1 | — | build uniquement (+ `DottedMap.tsx` mort) | retirer avec la carte du Contact |
| @types/matter-js | 0.20.2 | — | rangé à tort dans `dependencies` | passer en devDependencies |
| tailwindcss, typescript | 4, 5 | — | build | garder |

Polices : 7 fichiers `.otf` (pas de woff2), 3 graisses de Monument préchargées et Neue Machina Regular dans la chaîne critique (CSS → police). En tout, **155 KB de polices** transférés sur la home. Ces fichiers sont aussi téléchargeables en clair sur `/fonts/*.otf`. Pour des polices Pangram Pangram, c'est probablement contraire à leur licence ; la refonte les remplace de toute façon.

Images : `public/photo` pèse 27 MB en PNG source (`wattwiller.png` fait 7,2 MB, `licorne-2.png` 6,3 MB). next/image les sert en AVIF, donc la home ne transfère que 121-142 KB d'images. Le premier rendu de chaque taille coûte en revanche un encodage côté serveur (voir le run 1 des case studies, §6.2).

---

## 4. Setup i18n

- Un dictionnaire côté client (`lib/i18n/dictionaries.ts`), sans routing. `LocaleProvider` démarre en `en`, puis bascule après le montage selon `localStorage`, sinon selon `navigator.language`.
- Conséquences :
  - le HTML servi est **toujours en anglais**, avec `<html lang="en">` codé en dur. La version FR n'est donc jamais indexable, et aucun `hreflang` n'est possible ;
  - un navigateur en français re-rend tout l'arbre juste après l'hydratation ;
  - les deux dictionnaires (EN et FR) partent dans le bundle client de toutes les routes, dans un chunk de 42,5 KB avec le code des sections.
- Les case studies stockent leurs textes en `Record<Locale, string>` dans `case-studies.ts`.
- Le brief exige `hreflang` et un FR complet. Il faut donc des URLs par langue : le défaut que je proposerai en Phase 1 est EN sur `/` et FR sur `/fr/...`, rendus en SSR (guide `internationalization.md` de Next 16).

---

## 5. Setup WebGL / WebGPU actuel

| Endroit | Techno | Tiers / pause | Remarques |
| --- | --- | --- | --- |
| Hero (home) | R3F + drei, WebGL : starfield + 4 wireframes (torus knot, icosaèdre, octaèdre, tore), lumières lime et violette | `frameloop` always/never selon `IntersectionObserver` et visibilité de l'onglet ; DPR `[1, 1.5]` ; `AdaptiveDpr` | chargé via `next/dynamic` **dès l'hydratation**, pas après le LCP ; ≈ 240 KB gzip ; tourne en continu tant qu'il est à l'écran |
| Lab (home) | Canvas 2D : ASCII Fluid, Physics Particles (Matter.js), Generative Flow Field (simplex) | init quand on approche de la section, pause hors écran et onglet caché ; `detect-gpu` → ×0,3 particules si tier < 2 | bonne discipline de cycle de vie, à réutiliser ; `detect-gpu` interroge unpkg.com à l'exécution |
| `/donut` | `three/webgpu` + TSL, `WebGPURenderer` | — | si `navigator.gpu` manque, affiche « WebGPU not supported » au lieu d'utiliser le fallback WebGL2 que `WebGPURenderer` sait faire tout seul |
| `/performancetest` | `three/webgpu`, compute TSL, bloom | — | même absence de fallback ; source maps manquantes pour le gros JS first-party, ce qui coûte des points en BP |
| 404 | `three` (WebGLRenderer) + Web Audio | — | 180 KB de three sur une page d'erreur |
| Case study | `CaseStudyStarfield`, Canvas 2D | respecte reduced-motion | — |

**Faut-il garder ce setup ?** Non, pour la home. Le brief demande un seul canvas persistant avec un scene manager, ce que R3F ne fait pas sans y embarquer tout son runtime (233 KB). Le pattern de cycle de vie du Lab (pause, visibilité, tier GPU, import au besoin) est en revanche exactement la base du scene manager : on le garde. Côté moteur de rendu, voir §10.1.

**View Transitions** : la doc de Next 16.2.2 présente `experimental.viewTransition` comme expérimental et le déconseille en production, et React 19.2.4 stable n'exporte pas `<ViewTransition>` (vérifié dans `node_modules`). Le plan B du brief s'applique donc : overlay + GSAP Flip, et c'est le canvas persistant qui porte le handoff.

---

## 6. Baseline de performance

### 6.1 Méthode

- Build de prod `next build` (Turbopack), servi par `next start -p 3111` en local. La prod Vercel est mesurée à part.
- **Chrome for Testing 159.0.8154.107**, headless, une instance neuve par run (cache froid). Lighthouse **13.8.0** : mobile par défaut (throttling simulé, 4G lente, CPU ×4) et `--preset=desktop`.
- Home : 5 runs mobile et 5 desktop. Autres routes : 3 et 3. Les runs sont entrelacés pour répartir la dérive de la machine. Je donne la médiane, avec min-max entre parenthèses quand ça varie.
- Machine : Apple M5, 10 cœurs. Charge moyenne entre 1,3 et 2,7 pendant les runs, avec un pic à 8 en toute fin de campagne.
- Le protocole de `PERF.md` reste valable : **un delta mobile de moins de ~200 ms est du bruit**, et toute comparaison A/B doit être entrelacée.
- Ces chiffres **ne se comparent pas** à ceux de `PERFORMANCE.md` (septembre). Lighthouse et Chrome ont changé de version depuis, et leurs courbes de score avec.
- Le script `/_vercel/insights/script.js` renvoie 404 hors de Vercel. C'est la seule cause du BP 96 en local.

### 6.2 Lighthouse

**Local**

| Route | Form factor | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | SI |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | mobile | **78** | 100 | 96 | 100 | 904 | **5 896** (5 891-5 964) | 39 (32-49) | 0 | 2 672 |
| `/` | desktop | 98 | 100 | 96 | 100 | 244 | 1 141 | 0 | 0 | 507 |
| `/projects/askar` | mobile | 100 (85-100) | 100 | 96 | 100 | 904 | 1 279 (1 279-4 308) | 2 | 0 | 2 412 |
| `/projects/askar` | desktop | 100 | 100 | 96 | 100 | 244 | 364 | 0 | 0 | 642 |
| `/projects/wattwiller` | mobile | 99 (83-99) | 100 | 96 | 100 | 904 | 1 954 (1 953-4 613) | 4 | 0 | 2 567 |
| `/projects/wattwiller` | desktop | 100 | 100 | 96 | 100 | 244 | 583 | 0 | 0 | 641 |
| `/projects/brasserie-licorne` | mobile | 99 (83-99) | 100 | 96 | 100 | 903 | 1 578 (1 578-4 610) | 4 | 0 | 2 608 |
| `/projects/brasserie-licorne` | desktop | 100 | 98 | 96 | 100 | 244 | 464 | 0 | 0 | 661 |
| `/projects/filedrop` | mobile | 100 (84-100) | 100 | 96 | 100 | 903 | 1 428 (1 428-4 459) | 4 | 0 | 2 615 |
| `/projects/filedrop` | desktop | 100 | 100 | 96 | 100 | 244 | 404 | 0 | 0 | 667 |
| `/donut` | mobile | 83 (82-94) | 100 | 96 | 100 | 754 | 754 | **670** (269-680) | 0,001 | 2 779 |
| `/donut` | desktop | 100 | 100 | 96 | 100 | 203 | 203 | 31 | 0 | 589 |
| `/performancetest` | mobile | 98 (82-99) | 100 | 96 | 100 | 753 | 753 | 130 (67-648) | 0,002 | 2 767 |
| `/performancetest` | desktop | 100 | 100 | 96 | 100 | 203 | 203 | 0 | 0 | 593 |

Les temps sont en millisecondes.

- Case studies : le run 1 mobile est lent (LCP 4,3-4,6 s) parce que `next start` encode les images AVIF à la première demande. Les runs 2 et 3, cache serveur chaud, sont représentatifs.
- Le 98 en A11y sur certains runs de case study vient de l'audit `skip-link`, déclenché par le lien `/#projects`. C'est un faux positif intermittent de Lighthouse : la cible est sur une autre page.
- `/donut` et `/performancetest` ont un TBT très instable en mobile (de 67 à 680 ms), à cause de l'initialisation WebGPU.

**Prod (https://nguyen-minh.dev, 3 runs, Vercel Analytics bloqué pour ne pas compter de fausses visites)**

| Route | Form factor | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | mobile | **81** | 100 | **100** | 100 | 1 132 | **5 006** (4 953-5 027) | 36 (30-57) | 0 |
| `/` | desktop | 99 | 100 | 100 | 100 | 327 | 958 | 0 | 0 |

**Élément LCP de la home** : `<span>` « PRODUCT ENGINEER », le label du hero, qui porte la classe `.hero-anim`. Lighthouse relève aussi :

- 150 ms de CSS render-blocking (8,3 KB) ;
- 14 KB de polyfills legacy dans le chunk framework ;
- 165 KB de JS inutilisé au chargement ;
- un échec bf-cache non actionnable (« CacheLimitPrunedOnCriticalMemoryPressure »).

### 6.3 JS par route

Next 16 a retiré « First Load JS » de la sortie de `next build` (guide `upgrading/version-16.md`), donc la mesure se fait dans le navigateur. Il s'agit d'octets gzip transférés depuis `next start`, mesurés en desktop avec le cache désactivé (script [measure.mjs](baseline/scripts/measure.mjs) en mode `js`).

| Route | Référencé par le HTML (≈ ancien « First Load JS ») | Chargé sans interaction (load + 4 s) | Après un scroll complet |
| --- | --- | --- | --- |
| `/` | **239,9 KB** (12 fichiers) | **514,3 KB** (18) | 547,7 KB (23) |
| `/projects/*` (×4, identiques) | 214,4 KB (11) | 298,3 KB (16) | 298,3 KB |
| `/donut` | 206,0 KB (11) | 570,4 KB (21) | 570,4 KB |
| `/performancetest` | 207,3 KB (11) | 573,5 KB (22) | 573,5 KB |
| 404 | 199,6 KB (10) | 423,6 KB (15) | 423,6 KB |

**Composition de la home au chargement** : framework (react-dom 69 KB + router 47 KB), code des sections + dictionnaires (42,5 KB), **three + R3F (≈ 236 KB, chargés dès l'hydratation)**, GSAP + ScrollTrigger (≈ 44 KB, chunks lazy), et le reste en petits chunks.

**Baseline de référence pour le budget « First-load JS ≤ baseline » (§9 du brief)** : **240 KB gzip** référencés par le HTML de la home. Je suivrai aussi le total chargé sans interaction, **514 KB**, dans lequel les ≤ 200 KB de WebGL post-LCP doivent tenir. Le « 328 KB » cité dans l'histoire du LazyMotion venait de la sortie de build de l'époque : la méthode est différente, donc le chiffre n'est pas comparable.

### 6.4 INP (labo)

Mesuré avec web-vitals 6.2.3 (build attribution) sur des interactions réelles de la home : switch FR puis EN, toggle de thème aller-retour, CTA du hero, scroll jusqu'au Lab, deux onglets du Lab, 3× Tab. Mobile = 390×844 en tactile avec CPU ×4 et 4G lente ; desktop = 1440×900 sans throttling. 3 runs chacun.

| Profil | INP (runs) | Médiane | Pire interaction |
| --- | --- | --- | --- |
| Mobile | 104 / 88 / 96 ms | **96 ms** | switch FR (délai 47 + traitement 41 + présentation 16) ; toggle de thème (présentation 52-59 ms) |
| Desktop | 64 / 48 / 48 ms | **48 ms** | switch FR (traitement 19-39 ms) |

- Le switch de langue re-rend tout l'arbre.
- Le toggle de thème déclenche une transition CSS de 0,5 s sur `html.theme-ready body *`, c'est-à-dire sur tous les éléments de la page.
- Il n'y a pas de données terrain : CrUX demanderait d'envoyer le domaine à l'API PageSpeed, et le site a sans doute trop peu de trafic pour y figurer. Je peux le tenter si tu es d'accord.
- Un M5 bridé ×4 reste plus rapide qu'un Android milieu de gamme. Le vrai test de l'INP se fera sur un appareil en Phase 6.

### 6.5 Trace Performance de la home (lue)

Trace de la home en mobile (390×844, CPU ×4, 4G lente, Chrome 159), du chargement jusqu'à 6 s après le `load`. Le résumé est dans [trace-summary.json](baseline/data/trace-summary.json) ; la trace brute fait 130 MB et n'est pas commitée (voir §12 pour la régénérer).

| Phase | Main thread occupé | Long tasks | Blocage |
| --- | --- | --- | --- |
| 0 → FCP (1 572 ms) | 123 ms | 1 | 10 ms |
| FCP → LCP (6 943 ms) | **1 866 ms** | 4 | 156 ms |
| Après le LCP (6,1 s de page immobile) | 1 485 ms, soit **≈ 245 ms par seconde** | 0 | 0 |

Il y a trois candidats LCP, tous du texte : 1 572 ms (petit texte), 5 913 ms, puis 6 943 ms (10 836 px²). Les deux derniers arrivent avec la timeline GSAP d'entrée du hero.

**Les 3 plus gros coûts du main thread :**

1. **L'hydratation de React sur un arbre 100 % client.** ≈ 1,0 s de temps propre de script est attribué au chunk react-dom, dont 757 ms passent dans la fonction `O`. J'ai vérifié dans le chunk minifié qu'il s'agit de `performWorkUntilDeadline`, la boucle du scheduler React (juste à côté de `shouldYieldToHost`), comme l'avait trouvé `PERF.md`. React y exécute le rendu et les effets de toutes les sections, et ces effets lancent les imports dynamiques de GSAP et de three. **Levier** : passer les sections en Server Components, avec des îlots clients ciblés.
2. **Les `ScrollTrigger.refresh()` répétés.** Chaque section importe GSAP + ScrollTrigger dans son propre `useEffect`, crée ses triggers et relance un refresh complet. Dans le chunk GSAP, la fonction `tB` est bien `refresh()` (`isRefreshing`, `refreshInit`, `trigger.refresh()` en boucle). Résultat : **1 240 recalculs style + layout forcés (190 ms)**, regroupés dans trois long tasks de 146, 81 et 78 ms entre 5,7 et 6,9 s, juste avant que le texte du LCP s'affiche. **Levier** : un seul enregistrement GSAP au niveau de l'app, des triggers créés en lot, un seul refresh.
3. **La boucle d'animation permanente.** Une fois la page immobile, elle consomme encore ≈ 245 ms de main thread par seconde sous CPU ×4 :
   - callbacks rAF : 112 ms/s, dont la boucle R3F (310 ms sur 6 s) et le ticker GSAP pour Lenis ;
   - mises à jour du compositeur : 48 ms/s ;
   - recalculs de style : 40 ms/s, dus à l'overlay de bruit (`.noise::after` de 400 % × 400 % animé à 2 Hz), au `animate-ping` du badge et à l'indicateur de scroll.

   **Levier** : rendu à la demande (§8 du brief), animations CSS coupées quand elles sont hors écran ou en reduced-motion.

Côté réseau, avec la 4G lente simulée par Lighthouse (1,6 Mbit/s), il faut ≈ 2,6 s rien que pour télécharger les 514 KB de JS. Or le texte du LCP attend une partie de ce JS (GSAP) pour devenir visible. C'est ce qui porte le LCP à 5,9 s, alors que le temps CPU seul n'en explique qu'une partie.

---

## 7. Vérification des 5 bugs du brief (section 2)

Vérifiés sur le HTML servi par `next start` (ce que voient les crawlers et le no-JS) et dans le code.

| # | Bug | Statut | Où |
| --- | --- | --- | --- |
| 1 | Compteurs à 0 en SSR | **Confirmé** : le HTML contient « 0 + YRS EXP 0 + CLIENTS 0 COUNTRIES ». `CountUp` rend `0{suffix}` et n'anime la valeur qu'au scroll | [CountUp.tsx:58](../../components/ui/CountUp.tsx#L58) |
| 2 | « Strasbourg, moving to Hanoi » / « © 2026 · Strasbourg » | **Confirmé, et plus large que prévu** : « I live in Strasbourg, France » (About), `basedIn`, footer EN et FR, meta description, mots-clés, `PERSONAL_INFO.location`, `BIO`. Le « © 2026 » est codé en dur | [dictionaries.ts:120](../../lib/i18n/dictionaries.ts#L120), [:189-191](../../lib/i18n/dictionaries.ts#L189-L191), [:220](../../lib/i18n/dictionaries.ts#L220), [:289-291](../../lib/i18n/dictionaries.ts#L289-L291), [layout.tsx:25](../../app/layout.tsx#L25), [constants.ts:5](../../lib/constants.ts#L5) |
| 3 | « Currently at Izhak Interact » | **Confirmé**, et aussi dans About : « work as a developer at IZHAK INTERACT » | [Hero.tsx:350](../../components/sections/Hero.tsx#L350), [dictionaries.ts:112](../../lib/i18n/dictionaries.ts#L112), [:120](../../lib/i18n/dictionaries.ts#L120) |
| 4 | Carte « Next Drop / WIP / SOON » avec image placeholder | **Confirmé** (`upcoming.png`, 891 KB en source) | [constants.ts:142-156](../../lib/constants.ts#L142-L156) |
| 5 | « Product Engineer » partout | **Confirmé** : 6 occurrences dans le texte visible et 23 dans le HTML (title, OG, Twitter, siteName, mots-clés, hero, marquee, payload RSC), plus l'OG image | [layout.tsx:20-64](../../app/layout.tsx#L20-L64), [page.tsx:17](../../app/page.tsx#L17), [opengraph-image.tsx:43](../../app/opengraph-image.tsx#L43), [constants.ts:3](../../lib/constants.ts#L3), [dictionaries.ts:105](../../lib/i18n/dictionaries.ts#L105) |

---

## 8. Autres problèmes trouvés

**Performance et rendu**

1. Le hero est masqué en CSS jusqu'à l'hydratation (`.hero-anim`). C'est la cause du LCP et du hero vide sans JS ([globals.css](../../app/globals.css), règle `#hero:not([data-hero-ready]) .hero-anim`).
2. three + R3F (≈ 236 KB) se chargent dès l'hydratation pour un décor, au lieu d'attendre après le LCP.
3. `useScrollProgress` fait un `setState` à chaque événement scroll (re-render de la Navbar).
4. La transition de thème s'applique à `body *` : tous les éléments transitionnent leurs couleurs.
5. La home inline en SSR une carte SVG de 110 KB (`lib/generated/dotted-map.ts`), ce qui donne un HTML de 181 KB brut (21 KB gzip).

**Accessibilité**

6. Deux `<h1>` (« NGUYEN » et « MINH ») avec un `aria-label` posé sur le `h1`, et chaque lettre dans son propre span.
7. Aucun style de focus défini, et pas de skip link.
8. Avec `body { cursor: none }` sur desktop, si le JS ne charge pas ou pas encore, il n'y a plus de curseur du tout.
9. `prefers-reduced-motion` n'est géré que dans 5 composants (Hero, Marquee, case study). Ne le respectent pas : l'overlay de bruit (2 Hz), `GlitchText` (animation infinie), le ping du badge, Lenis, la scène R3F, et les reveals d'About, Projects, Lab et Contact.
10. Sur mobile, il n'y a pas de navigation : les liens sont masqués sous `md` et « Hire me » sous `sm`. Seuls EN/FR et le thème restent visibles.
11. La 404 est uniquement en français.

**SEO**

12. Pas de JSON-LD.
13. `robots.ts` pointe le sitemap sur `www.` alors que les canonicals sont sur l'apex, et `www.nguyen-minh.dev` répond 200 au lieu de rediriger en 301.
14. Le sitemap liste des ancres (`/#about`, etc.), que les moteurs ignorent, et met `lastModified: new Date()` à chaque build.
15. L'OG image est en runtime edge, ce qui désactive sa génération statique (warning au build).

**Robustesse**

16. `detect-gpu` télécharge ses benchmarks depuis unpkg.com à l'exécution : c'est une requête tierce, qui casse hors ligne et sous une CSP stricte.
17. /donut et /performancetest n'ont aucun fallback WebGL2, et leurs source maps manquent (BP < 100 quand on les mesure).
18. 14 KB de polyfills legacy dans le chunk framework (cible browserslist par défaut).

---

## 9. Ce qu'on garde, ce qu'on jette, ce qu'on migre

### Garder

- La config Next (`turbopack.root`, AVIF, `minimumCacheTTL`), TypeScript strict, Tailwind 4.
- `LenisProvider` : c'est déjà exactement la synchro Lenis + ScrollTrigger + ticker du brief §8.
- Le contrat de cycle de vie du Lab (pause sur `IntersectionObserver` et visibilité, tier GPU, imports au besoin). Il devient la base du scene manager.
- L'instrumentation analytics (ADR-003 : `case_study_open`, `cv_download`, `contact_click`, `lab_enter`, scroll depth).
- Le modèle de données des case studies, orienté décisions, et le contenu des 4 case studies (à re-rédiger dans le nouveau gabarit : Brief / Craft / Engineering / Numbers / What I'd do differently).
- Les CV, les photos sources, les correctifs SEO récents (`metadataBase`, canonical par route sur l'apex).
- Les docs `PERF.md`, `PERFORMANCE.md`, les ADR et `POSITIONNEMENT.md` : ce sont les sources des Errata et des Lab notes (TBT 2 386 → 9 ms, LazyMotion, les reverts mesurés). Je propose de les déplacer dans `docs/archive/` en Phase 3, sans rien supprimer.

### Migrer (réécrire dans la nouvelle DA)

| Ancien | Nouveau |
| --- | --- |
| `/projects/[slug]` | `/work/[slug]` + 301 |
| `/donut`, `/performancetest` | `/lab/[slug]` en plein écran, avec fallback WebGL2 + 301 |
| Lab Canvas 2D (3 expériences) | Press Room en palette claire, avec badges fps / KB / tier. La grille de chaleur d'`AsciiFluid` est une bonne base pour le Typeset ASCII vietnamien |
| Piano de la 404 | une expérience du Press Room (chargée au clic) ; la 404 devient « Erratum » |
| `CountUp` | Rolling counter, avec la vraie valeur en SSR |
| `CustomCursor` | point d'encre de 8 px avec les springs d'Emil, natif sur touch, curseur système visible tant que le JS n'est pas prêt |
| i18n client | i18n par URL, en SSR, avec hreflang |
| Ancienne DA (noir, lime, wireframes R3F) | tokens et rendu du mode Backstage (wireframe dessiné par le shader de relief) |
| OG image noire et lime | OG `next/og` papier, relief et sceau |
| `ContactMap` (carte de points) | la leçon des 1 881 nœuds sert la section Route (≤ 200 nœuds) |

### Jeter

- Le hero R3F (`three/Scene`, `ParticleField`, `FloatingGeometry`), `@react-three/fiber` et `@react-three/drei`.
- Le code mort : `Services`, `Skills`, `DottedMap`, `NoiseBg`, `useMousePosition`, `CaseStudyTransition`, `FluidShader`, `BIO`, `TECH_STACK` et `SKILLS`.
- Le marquee de mots-clés, `GlitchText`, l'overlay de bruit animé, le toggle clair/sombre, la barre de progression en `setState`, la transition de couleurs globale.
- `ContactMap`, `StaticDottedMap`, `lib/generated/dotted-map.ts` et `svg-dotted-map`.
- La carte « Next Drop » et `upcoming.png` ; les SVG de create-next-app.
- `public/fonts/*.otf`, ainsi que `3d/` et `piano.html` à la racine.
- `clsx` et `tailwind-merge`, si `cn()` ne sert plus.

---

## 10. Conflits entre le brief et les budgets ou l'a11y (à trancher en Phase 1)

Le brief dit que les budgets et l'a11y gagnent. Voici les points où ça coince déjà.

### 10.1 `three/webgpu` + TSL contre le budget WebGL de 200 KB

`WebGPURenderer` + un node material + TSL, dans la version la plus minimale, pèse **214 KB gzip** avant même la moindre ligne de shader. Même three en WebGL minimal pèse 123 KB. Le hero RELIEF se résume à un quad plein écran avec un shader de heightmap. Options :

- **A.** WebGL2 brut pour le hero et le scene manager, environ 10-20 KB : GLSL, champ de distance calculé à l'offscreen, une passe de rendu. `three/webgpu` est réservé aux expériences du Press Room, chargées au clic, donc hors du budget du chargement. C'est ma recommandation.
- **B.** Une micro-lib comme ogl, de l'ordre de 10 à 25 KB : à mesurer avant de choisir.
- **C.** three en WebGL classique, avec `ShaderMaterial` : ≈ 123 KB. Ça tient dans le budget, mais sans WebGPU ni TSL.

Dans tous les cas, vgpu peut servir à prototyper les shaders de compute (diffusion d'encre) en Phase 2, avec leur fallback.

### 10.2 Le preloader « Print run » contre le LCP < 2 s

Lighthouse et les vrais nouveaux visiteurs arrivent toujours avec un `sessionStorage` vide : ils voient donc **toujours** le preloader. Si le preloader recouvre le hero ou retarde l'apparition de son texte, il reproduit exactement le problème actuel (LCP à 5,9 s). Pour tenir le budget, deux contraintes :

- le texte du hero est peint visible dès le HTML ;
- le preloader est une couche non bloquante, en CSS, qui démarre sans JS et ne gate pas le LCP. Ou bien on le réserve aux visites où le relief est déjà en cache.

À prototyper et mesurer en Phase 2.

### 10.3 Les animations d'entrée contre le LCP et le no-JS

Le nom embossé et le manifeste doivent exister et être visibles dans le HTML SSR, puis s'animer **depuis** cet état visible. Masquer quoi que ce soit en CSS en attendant le JS est exclu. Cette règle est ajoutée à CLAUDE.md.

### 10.4 Le budget INP sur un appareil réel

Le labo donne 96 ms en mobile simulé. Le relief interactif (click & hold, lumière au pointeur) ajoute du travail par frame. Il faudra le mesurer sur un vrai Android milieu de gamme avant de figer les effets.

---

## 11. Écarts à confirmer avec toi (brief, CV, repo)

J'ai lu `public/CV_NGUYEN_EN.pdf`, la version EN du CV présente dans le repo. Elle ne colle pas au brief sur plusieurs points :

- **Disponibilité.** Le CV du repo dit « Relocating to Hanoi, Vietnam - available from mid-October 2026 ». Le brief cite « Based in Hanoi, available immediately ». Le CV en ligne est donc probablement à remplacer, et peut-être aussi la version FR.
- **Titre.** Le CV dit « Product-minded Frontend / Full-Stack Engineer ». Faut-il l'aligner sur « Creative Developer » ?
- **Stats.** Le site affiche « 20+ CLIENTS » alors que le CV dit « ~60 client projects » (9 sites possédés de bout en bout). Le label vient aussi du dictionnaire (« CLIENTS »), alors que `constants.ts` dit « PROJECTS ». « 3 COUNTRIES » est ambigu (France, Vietnam, et Kyrgyzstan via ASKAR ? Pays-Bas via l'équipe BDR ?). Ces trois stats doivent venir du CV.
- **ERP.** Le site et le brief disent « 51 000 lignes d'ERP », le CV dit « 50,000+ denormalised CSV rows ». Il faut choisir une formulation.
- **Contenu du CV absent du brief, utilisable :**
  - la mission freelance Hasu No Hana (Lighthouse 95, +20 % de trafic organique en 3 mois) ;
  - le système de particules WebGPU compute de `/performancetest` (3 072 traînées, 245 760 vertices) ;
  - la réécriture d'un effet curseur `mousemove` en boucle rAF amortie chez Izhak.
- **Nom.** Le CV dit « MINH NGUYEN », le site « Nguyen Minh », sans diacritiques. C'est la question 1 de la Phase 1.
- **Case studies.** Elles existent pour ASKAR, Brasserie Licorne, FileDrop et Wattwiller. **ART, SALPA et OUR FUTURE n'ont aucun contenu**, alors que le brief les place en 1re, 5e et 6e position. Pour Our Future, il faudra des captures de démo.

---

## 12. Refaire les mesures

```bash
# 1. Outils (versions figées)
cd docs/redesign/baseline/scripts && npm i
# Navigateur : la même version que la baseline
npx @puppeteer/browsers install chrome@159.0.8154.107 --path ~/.cache/chrome-for-testing

# 2. Build de prod
cd ../../../.. && npm run build && npx next start -p 3111 &

# 3. Mesures
cd docs/redesign/baseline/scripts
node lh-run.mjs ./out/lh http://localhost:3111 /:5:5 /projects/askar:3:3   # Lighthouse
node lh-summary.mjs ./out/lh ./out/lh-summary.json                          # médianes + diagnostics
node measure.mjs ./out http://localhost:3111 js       # JS par route
node measure.mjs ./out http://localhost:3111 inp      # INP labo
node measure.mjs ./out http://localhost:3111 trace    # trace home (≈ 130 MB)
node analyze-trace.mjs ./out/home-mobile-trace.json   # lecture de la trace
PROJECT_DIR="$(cd ../../../.. && pwd)" node dep-weights.mjs   # poids des dépendances
# Prod : BLOCK='*/_vercel/insights/*' node lh-run.mjs ./out/lh-prod https://nguyen-minh.dev /:3:3
```

`out/` et `node_modules/` sont ignorés par git.
