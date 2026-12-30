@AGENTS.md

# Redesign rules

Refonte « RELIEF » sur la branche `redesign/relief`. Source complète : [docs/redesign/BRIEF.md](docs/redesign/BRIEF.md) ; baseline mesurée : [docs/redesign/AUDIT.md](docs/redesign/AUDIT.md). Ces règles résument les sections 5, 8, 9 et 12 du brief. En cas de conflit entre une règle et l'accessibilité ou un budget, **l'a11y et les budgets gagnent**, et on le signale.

## Process (brief §11, §14)

- Une phase à la fois, plan mode avant chaque phase, arrêt à chaque 🛑 STOP. Pas de code de production avant la validation de la Phase 2.
- Commits petits et conventionnels sur `redesign/relief`, sans ligne Co-Authored-By. Claude pousse lui-même les branches de travail. Un push sur `main` déploie la prod sur Vercel, donc il attend un OK explicite. Le hook `.claude/hooks/block-dangerous-git.sh` bloque les push forcés, la suppression de branches distantes, `reset --hard`, `clean -f`, `branch -D` et `checkout .`/`restore .`. Il n'existe que sur `redesign/relief`.
- **Claude ne lance jamais Lighthouse** : ni `lighthouse`, ni les scripts `lh-run`, ni l'outil `lighthouse_audit`, ni Lighthouse CI en local. Minh le lance lui-même. Claude fait tout le reste (tests, axe, poids JS, fps, captures) et laisse les colonnes Lighthouse de `QA.md` vides, à remplir par Minh. La Lighthouse CI de GitHub Actions continue de tourner seule.
- Toute décision va dans `docs/redesign/DECISIONS.md` : alternatives, raison, impact perf mesuré avant/après.
- Demander avant une dépendance de plus de 30 KB gzip, un service payant ou quoi que ce soit côté serveur (Neon, livre d'or).
- Uniquement des faits du CV : aucun chiffre, client, témoignage ou prix inventé. Our Future : données de démo uniquement.
- Tout le texte (EN et FR) passe par le skill humanizer avant validation.

## Direction artistique (§5)

- Concept : Strasbourg (Gutenberg) → Hanoi (estampes de Đông Hồ, papier dó, điệp). Le site est une feuille de papier et une planche gravée. L'ancienne DA (noir, lime, wireframes) devient le mode Backstage.
- Subtil, jamais kitsch : la culture vit dans la matière (papier, relief, encre, sceau, corrections d'imprimeur). Pas de chapeau conique, de dragon, de faux parchemin, ni d'estampe existante reproduite. Motifs SVG originaux. Immersive Garden est la base assumée du style, au plus près (fond plâtre, bas-reliefs 3D en lumière rasante, curseur qui pilote la scène, chrome minimal) : le code, les modèles, les textures et les textes restent les nôtres (D-042).
- Tokens de départ (contraste AA à vérifier avant de figer) : `--paper #eae8e3`, `--paper-raised #f4f3ef`, `--ink #0e0e0c`, `--ink-muted #55544f` (≥ 4.5:1 sur paper), `--rule rgb(14 14 12 / .12)`, `--seal #c2341f` (jamais pour du petit texte), `--backstage-bg #050505`, `--backstage-accent #c8ff00`. `::selection` vermillon sur texte paper. Un seul accent, rare.
- Typo : polices avec support vietnamien **et** licence vérifiés, test `Nguyễn Minh · Hà Nội · Đông Hồ · ở đây ưng ý · Strasbourg`. Serif display (hero, manifestes, titres), sans UI 11-13 px, mono `tabular-nums` pour les chiffres. `next/font`, subsets latin + latin-ext + vietnamese, woff2, seule la display est préchargée.
- Échelle : hero `clamp(3.5rem, 11vw, 13rem)` lh .9 / −0.03em ; H2 `clamp(2.25rem, 5vw, 4.5rem)` lh 1.05 / −0.02em ; body 17-18 px lh 1.5 ; UI 11-12 px uppercase +0.06em.
- Mouvement : tout ce qui bouge a une cause physique (lumière, pression, encre, papier, inertie). Reveals `cubic-bezier(0.16,1,0.3,1)`, pages et menu `cubic-bezier(0.76,0,0.24,1)`, interactif = springs (damping 1.0 par défaut, 0.8 seulement pour flick/throw/release, Motion `bounce: 0`). Durées : micro 100-160 ms, UI 240-400 ms, reveals 700-1100 ms, pages ≤ 900 ms, stagger 40-60 ms. On sort par le chemin d'entrée ; `transform-origin` part du déclencheur.
- Aucune valeur magique dans les composants : easings, durées et springs vivent dans `lib/motion.ts`.

## Stack technique (§8)

- Next.js 16 App Router, React 19, TypeScript strict, Tailwind 4, i18n en/fr. Lire `node_modules/next/dist/docs/` avant d'écrire du code Next.
- GSAP (ScrollTrigger, SplitText, Flip, CustomEase) pour le scroll et les timelines ; Motion uniquement pour les springs UI ; Lenis synchronisé (`lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.add(t => lenis.raf(t * 1000))`, `gsap.ticker.lagSmoothing(0)`).
- Three.js `WebGPURenderer` + TSL avec fallback WebGL2 automatique ; vgpu pour les prototypes de compute. Jamais d'écran « WebGPU not supported » sans fallback.
- Un seul `<canvas>` persistant dans le layout racine, jamais remonté entre les routes. Scene manager à base de « vues » liées au DOM : une lecture `getBoundingClientRect` par frame, `ResizeObserver`, rendu à la demande (le rAF s'arrête quand rien ne bouge), `IntersectionObserver` pour la pause hors écran, tout coupé quand l'onglet est caché.
- Relief sans asset 3D : texte et SVG en canvas offscreen → champ de distance (JFA ou flou multi-passes) → biseau `smoothstep` = heightmap → normales Sobel, Lambert + spéculaire doux, lumière vers le pointeur (spring), AO depuis la hauteur, grain papier, reflet điệp selon l'angle. POM en tier high seulement.
- Chargement : WebGL en import dynamique **après le LCP** (idle ou première interaction). Tiers via `detect-gpu` avec benchmarks auto-hébergés (`benchmarksURL`, pas d'appel à unpkg). DPR `min(dpr, high ? 2 : 1.5)`. Textures KTX2/AVIF, vidéos courtes MP4/WebM avec poster AVIF et `preload="none"` hors écran.
- Transitions de page : `experimental.viewTransition` est déconseillé en prod par la doc de Next 16.2 et React 19.2 stable n'exporte pas `<ViewTransition>` (vérifié en Phase 0). Donc overlay + GSAP Flip, le canvas persistant porte le handoff. À revérifier si Next ou React changent de version.
- Tests : Vitest (logique : distance, tiers, i18n), Playwright (screenshots 1440 et 390, normal / Backstage / reduced-motion), axe, Lighthouse CI dans GitHub Actions.

## Budgets non négociables (§9)

| Métrique | Budget |
| --- | --- |
| LCP mobile (4G lente, mid-tier) | < 2,0 s, et l'élément LCP est du texte |
| CLS | < 0,05 |
| INP | < 150 ms |
| TBT | < 100 ms |
| First-load JS de la home | ≤ la baseline de AUDIT.md |
| WebGL + shaders (après le LCP) | ≤ 200 KB gzip |
| Polices préchargées | ≤ 3 fichiers |
| FPS | 60 desktop moyen, ≥ 50 Android milieu de gamme, sinon on descend de tier |
| Lighthouse mobile (mesuré par Minh) | Perf ≥ 90, A11y / BP / SEO = 100 |

- Chaque feature lourde est mesurée avant et après (chiffres dans DECISIONS.md). Hors budget : on optimise ou on coupe.
- Protocole de mesure : celui de AUDIT.md (build de prod, Chrome for Testing de la même version, médiane de 5 runs, A/B entrelacé). Un delta mobile inférieur à ~200 ms est du bruit.
- A11y : tout le contenu en DOM (le canvas est `aria-hidden`, rien d'important dedans), focus visible, tout au clavier (hold = barre d'espace), zoom autorisé (jamais `user-scalable=0`), contrastes AA, `prefers-reduced-motion` (cross-fades seulement), `prefers-reduced-transparency` (surfaces pleines), `prefers-contrast: more`, pas de flash ni de boucle autour de 0,2 Hz, son coupé par défaut, pas de curseur custom sur touch.
- Le texte du hero doit être visible dans le HTML SSR : jamais masqué en CSS en attendant l'hydratation (cause du LCP mobile de ~6 s dans la baseline).

## Definition of done (§12)

- Les 5 bugs de la section 2 du brief sont corrigés (compteurs SSR, Hanoi, « Previously at Izhak », Next Drop, « Creative Developer »).
- Budgets tenus, mesures dans `docs/redesign/QA.md`.
- Testé sur Chrome, Safari macOS et iOS, Firefox, un Android milieu de gamme ; fallback WebGL2 et tier low vérifiés.
- Testé en reduced-motion, reduced-transparency, contrast-more, no-JS et clavier seul.
- 301 des anciennes routes (`/projects/*`, `/donut`, `/performancetest`) ; anciennes adresses des CV vers À propos (D-067, plus de CV sur le site).
- Une trace Performance de la home **lue**, avec les 3 plus gros coûts du main thread expliqués.
- Auto-évaluation Awwwards notée sur 10 et justifiée avant de présenter : Design 40 %, Usability 30 % (un projet en moins de 2 clics, l'email en 1 clic), Creativity 20 % (au moins 3 interactions jamais vues), Content 10 % (histoires vraies, chiffres réels).
