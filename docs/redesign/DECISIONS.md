# Journal des décisions

Ce journal garde chaque décision de la refonte RELIEF : son contexte, les options écartées, la raison du choix et son impact sur la performance. Les chiffres de référence viennent de [AUDIT.md](AUDIT.md), mesurés avec le protocole de son §6.1.

Une décision remplacée reste dans le journal. On ajoute une nouvelle entrée et on note « remplacée par D-0xx » dans l'ancienne.

| ID | Décision | Phase | Statut |
| --- | --- | --- | --- |
| [D-001](#d-001) | Transitions de page : overlay + GSAP Flip | 0 | adoptée |
| [D-002](#d-002) | Le texte du hero est visible dans le HTML SSR | 0 | adoptée |
| [D-003](#d-003) | detect-gpu avec des benchmarks auto-hébergés | 0 | adoptée |
| [D-004](#d-004) | Le nom s'écrit « Nguyễn Minh » | 1 | adoptée |
| [D-005](#d-005) | Le site dit « Creative Developer », le CV reste « Full-Stack Engineer » | 1 | adoptée |
| [D-006](#d-006) | Statut : « Previously at Izhak Interact · Available now » | 1 | adoptée |
| [D-007](#d-007) | La source des faits et les trois stats | 1 | adoptée |
| [D-008](#d-008) | Projets d'agence, matière des projets, portrait | 1 | adoptée |
| [D-009](#d-009) | Périmètre v1 : son oui, vietnamien et livre d'or non | 1 | adoptée |
| [D-010](#d-010) | La matière RELIEF est figée, la Phase 2 choisit la technique du hero | 1 | adoptée |
| [D-011](#d-011) | Moteur de rendu : WebGL2 brut, three/webgpu seulement au clic | 1 | adoptée, à mesurer en Phase 2 |
| [D-012](#d-012) | Le « Print run » se joue sur place | 1 | adoptée, l'image du palier low révisée par D-037 |
| [D-013](#d-013) | Hébergement, domaine et comptes inchangés | 1 | adoptée |
| [D-014](#d-014) | Ce qu'on garde de l'ancien site | 1 | adoptée |
| [D-015](#d-015) | Un correctif de contenu sur l'ancien site, pas de date fixe | 1 | adoptée, en ligne |
| [D-016](#d-016) | Schéma d'URL : anglais à la racine, français sous `/fr` | 1 | adoptée, à vérifier en Phase 3 |
| [D-017](#d-017) | Redirections permanentes en 308 | 1 | adoptée |
| [D-018](#d-018) | Polices : Fraunces, Be Vietnam Pro, JetBrains Mono | 1 | proposée, choix final en Phase 2 |
| [D-019](#d-019) | Ajustements des tokens couleur pour l'AA | 1 | adoptée |
| [D-020](#d-020) | Les trois coutures de test | 1 | adoptée |
| [D-021](#d-021) | Deux layouts racines le temps de la refonte | 2 | adoptée, provisoire |
| [D-022](#d-022) | Champ de distance exact (EDT) dans un worker, pas de JFA | 2 | adoptée |
| [D-023](#d-023) | Instances statiques de Fraunces et Newsreader | 2 | adoptée, remplace une partie de D-018 |
| [D-024](#d-024) | Un masque d'encre net à côté du champ de distance | 2 | adoptée |
| [D-025](#d-025) | Prototype B : calcul WebGPU, rendu WebGL2, passage par un canvas hors DOM | 2 | prototype |
| [D-026](#d-026) | Sur écran tactile, un passage de lumière au lieu d'une orbite | 2 | adoptée |
| [D-027](#d-027) | Police display : Fraunces, instance optique 144 | 2 | adoptée |
| [D-028](#d-028) | Finition letterpress par défaut, le blind seulement comme moment | 2 | adoptée |
| [D-029](#d-029) | Hero : prototype A, avec C prêt mais désactivé | 2 | adoptée |
| [D-030](#d-030) | Les tokens dans Tailwind 4 | 3 | adoptée |
| [D-031](#d-031) | Motion seulement pour les gestes, et la correspondance des springs | 3 | révisée par D-033 |
| [D-032](#d-032) | Le grain du papier : une tuile PNG de 3,3 KB | 3 | adoptée |
| [D-033](#d-033) | Pas de Motion dans le site : notre `Spring` pour les gestes | 4 | adoptée |
| [D-034](#d-034) | Le curseur d'encre, et quand il s'efface | 4 | adoptée |
| [D-035](#d-035) | Pas de WebGL sur un rendu logiciel, et un filet pour les appareils lents | 4 | adoptée |
| [D-036](#d-036) | Un seul canvas, ancré dans le document | 4 | adoptée |
| [D-037](#d-037) | Sans WebGL, le nom est imprimé en CSS, pas par une image | 4 | adoptée, révise D-012 |
| [D-067](#d-067) | Le site se repositionne : Web & 3D Engineer, la livraison en preuve, plus de CV | 5 | adoptée, remplace D-005 et D-006 |

---

## D-001

**Transitions de page : overlay + GSAP Flip.** Phase 0, 16 décembre 2026.

- Contexte : le brief (§8) demande les View Transitions si la version installée de Next et de React les supporte de façon stable.
- Constat : la doc de Next 16.2 marque `experimental.viewTransition` comme expérimental et déconseille son usage en production. React 19.2.4 stable n'exporte pas `<ViewTransition>`, et `react.production.js` n'en contient aucune occurrence.
- Options :
  - le flag expérimental de Next ;
  - l'API du navigateur `document.startViewTransition` appelée à la main autour de `router.push`. Il faudrait la synchroniser avec le rendu asynchrone de l'App Router, sans aucun support officiel ;
  - un overlay animé par GSAP Flip, le canvas persistant portant l'image d'un écran à l'autre.
- Décision : overlay + GSAP Flip.
- Raison : c'est la seule option stable aujourd'hui. Elle marche aussi dans les navigateurs sans View Transitions.
- Impact perf : SplitText, Flip et CustomEase ajoutent 14,8 KB gzip à GSAP + ScrollTrigger (58,7 KB contre 43,9, AUDIT §3).
- À revoir quand Next ou React changent de version majeure.

## D-002

**Le texte du hero est visible dans le HTML SSR.** Phase 0.

- Contexte : le LCP mobile est de 5,9 s en local et 5,0 s en prod. L'élément LCP est du texte que le CSS cache (`#hero:not([data-hero-ready]) .hero-anim`) jusqu'à l'hydratation et la timeline GSAP. Sans JS, le hero est vide (AUDIT §6 et §7).
- Décision : aucun texte n'est caché en CSS en attendant le JS. Les animations d'entrée partent de l'état visible. La règle est dans CLAUDE.md.
- Impact perf : c'est le levier principal du LCP. Cible < 2,0 s, mesurée sur les prototypes de Phase 2.

## D-003

**detect-gpu avec des benchmarks auto-hébergés.** Phase 0.

- Contexte : le Lab actuel télécharge les benchmarks de detect-gpu depuis unpkg. C'est une requête vers un tiers à chaque visite.
- Décision : les benchmarks sont servis depuis le site, via l'option `benchmarksURL`.
- Impact perf : une requête tierce en moins. La lib pèse 3,2 KB gzip, et ses benchmarks se chargent après le LCP.
- Complétée par D-035 : detect-gpu ne reconnaît pas tous les rendus logiciels.

## D-004

**Le nom s'écrit « Nguyễn Minh ».** Interview, Q1.

- Contexte : le brief écrit « Nguyễn Minh », le site « Nguyen Minh » et les CV « MINH NGUYEN ».
- Décision : « Nguyễn Minh », avec les diacritiques, partout où le nom s'affiche : hero, `<title>`, footer, image OG, JSON-LD. « Minh Nguyen » et « Nguyen Minh » restent en `alternateName` dans le JSON-LD, pour les recherches sans accents ou dans l'ordre occidental. L'URL et l'email ne changent pas.
- Conséquence : toutes les polices doivent couvrir le vietnamien (D-018).

## D-005

**Le site dit « Creative Developer », le CV reste « Full-Stack Engineer ».** Interview, Q2 puis point A.

- Contexte : la mission n° 2 du brief est le passage de « Product Engineer » à « Creative Developer ». Le CV à jour du 17 décembre 2026 dit « Full-Stack Engineer, TypeScript across the stack » et a retiré la plupart des preuves creative.
- Options :
  - (a) le site reste « Creative Developer », le CV reste un document de candidature full-stack ;
  - (b) le site suit le CV ;
  - (c) un titre hybride « Creative Developer & Engineer ».
- Décision : (a). Ton CV est un document de candidature que tu adaptes au poste visé. Le titre du site, lui, ne change pas.
- Raison : c'était ton titre chez Izhak (« Creative Front-End Developer »). La phrase « From the scroll animation to the cron job. » fait le lien avec le profil full-stack, et les Errata, le Backstage et le Colophon montrent l'ingénieur sans le mettre dans le titre.
- Conséquence : le correctif D-015 affiche « Creative Developer » pendant que tu postules avec un CV full-stack. C'est voulu.

## D-006

**Statut : « Previously at Izhak Interact · Available now ».** Interview, Q3 et point C.

- Contexte : l'alternance chez Izhak s'est terminée en septembre 2026 et le Mastère en octobre. Le nouveau CV dit « Based in Hanoi, available immediately ».
- Décision :
  - la formule sert pour du remote, en CDI comme en freelance ;
  - elle va dans le badge de disponibilité du Contact et dans le Colophon ;
  - le hero dit seulement « Creative Developer — Hanoi ».
- Les PDF : tu remplaces toi-même les deux CV publics, EN et FR, par des versions à jour sans numéro de téléphone. Ils gardent leurs adresses actuelles (`/CV_NGUYEN_EN.pdf`, `/CV_NGUYEN.pdf`).
- Mise à jour du 17 décembre 2026 : les deux PDF de décembre sont en ligne (« Based in Hanoi, available immediately »), mais ils contiennent encore le numéro de téléphone. Ça n'expose rien de plus qu'avant, puisque les anciens PDF l'affichaient déjà. Une version sans numéro reste à exporter.

## D-007

**La source des faits et les trois stats.** Interview, Q4 puis point B.

- Contexte : le site affichait « 20+ CLIENTS », « 3 COUNTRIES » et « 51 000 lignes d'ERP ». Les CV disent « ~60 projets clients » et « 50 000+ lignes ». Le nouveau CV ne mentionne plus certaines preuves creative, qui restent vraies.
- Décision :
  - la source des faits est l'ensemble de ce que tu as écrit toi-même : les deux anciens CV, le nouveau CV, le brief et les case studies du repo ;
  - quand deux versions divergent, la plus récente gagne ;
  - aucun chiffre n'est inventé, et chaque chiffre du site garde sa source dans le modèle de contenu.
- Les stats : « 4 ans en production · ~60 projets clients · 9 sites menés de zéro à la prod ».
- La carte des revendeurs : « 50 000+ lignes » partout, et « 3 countries » disparaît.
- Note : le passage de 55,5 à 1,9 KB gzip du bundle bloquant concerne le starter partagé d'Izhak (CV), pas ce portfolio. Le site l'attribue à Izhak.

## D-008

**Projets d'agence, matière des projets, portrait.** Interview, Q5.

- Contexte : Brasserie Licorne, Wattwiller et Salpa sont des clients d'Izhak. ART et ASKAR sont perso, et Our Future est une app privée.
- Décisions :
  - (a) Projets d'agence : on ne montre que ce qui est public. Des captures et des enregistrements des sites en ligne, crédités « at Izhak Interact ». Pas de Figma ni de code interne, à part de courts extraits. Le case study de Licorne ne décrit plus les faiblesses du code d'un site client en ligne (une clé Google Maps en dur, une vérification de nonce incomplète). C'est fait dans le correctif D-015.
  - (b) ART et SALPA ont une page courte : médias, trois lignes et lien vers le site. Ils ne deviennent des case studies complets que si tu fournis la matière. Our Future devient un case study complet à partir des faits du nouveau CV, avec uniquement des données de démo dans les images, et c'est toi qui enregistres la vidéo de démo.
  - (c) Le Colophon utilise ton portrait si tu en fournis un, sinon le sceau NM.
- Mise à jour du 17 décembre 2026 :
  - ASKAR passe en Client dans l'Index ;
  - Our Future est un side-project commencé en octobre 2026 ;
  - le portrait n'existe pas encore : le Colophon est construit avec le sceau, et le portrait le remplacera quand il arrivera ;
  - la vidéo de démo d'Our Future viendra plus tard : d'ici là, sa carte et son case study utilisent un poster de démo, sans aucune vraie donnée.

## D-009

**Périmètre v1 : son oui, vietnamien et livre d'or non.** Interview, Q6.

- Le son : en dernière tranche de la Phase 4, coupé par défaut, 60 KB au maximum. On le coupe si le temps manque.
- Le vietnamien : pas au lancement. Le routing par langue (D-016) et les polices (D-018) permettent de l'ajouter ensuite sous `/vi`.
- Le livre d'or : coupé en v1. Une version partagée demande un serveur, un rate limit et la modération de dessins anonymes sur un site de recrutement. Une version locale n'aurait pas d'intérêt, puisque chaque visiteur n'y verrait que sa propre signature.
- Impact perf : pas de backend, pas de requête réseau à l'exécution.

## D-010

**La matière RELIEF est figée, la Phase 2 choisit la technique du hero.** Interview, Q7.

- Décision : le papier, l'encre, le sceau vermillon, le vocabulaire d'imprimerie, les tokens, la typo et le mouvement sont figés dans [ART_DIRECTION.md](ART_DIRECTION.md). La Phase 2 compare seulement trois techniques de hero : A (relief à lumière rasante), B (presse d'encre) et C (typeset ASCII).
- Raison : les trois prototypes partagent cette matière. La figer maintenant permet de lancer le design system juste après la Phase 2.

## D-011

**Moteur de rendu : WebGL2 brut, three/webgpu seulement au clic.** Interview, Q8.

- Contexte : le brief (§8) prévoit Three.js `WebGPURenderer` + TSL avec un fallback WebGL2. Le budget WebGL + shaders après le LCP est de 200 KB gzip (§9).
- Mesures (AUDIT §3, esbuild, minifié + gzip) :

  | Option | Poids gzip |
  | --- | --- |
  | `three/webgpu` + TSL, import minimal | 214,4 KB |
  | three + R3F + drei (setup actuel) | 232,9 KB |
  | three WebGL, import minimal | 123,4 KB |
  | WebGL2 brut (estimation) | 10 à 20 KB |

- Options : `three/webgpu` + TSL (hors budget à vide), three WebGL avec `ShaderMaterial`, ogl, WebGL2 brut.
- Décision :
  - le hero et le gestionnaire de vues sont écrits en WebGL2 brut ;
  - du WebGPU brut seulement pour le calcul du prototype B, avec un fallback WebGL2 ;
  - `three/webgpu` et TSL sont réservés aux expériences du Press Room, chargées au clic. Ça garde la preuve « Three.js / TSL / compute » du CV ;
  - R3F et drei sont retirés.
- Raison : le hero RELIEF est un rectangle plein écran avec un shader de heightmap. Il n'a besoin ni de graphe de scène ni de loaders.
- Plan B : ogl, mesuré avant de trancher, si le WebGL2 brut coûte trop de temps de développement.
- Impact perf : à mesurer en Phase 2, sur chaque prototype, avec l'overlay de poids.

## D-012

**Le « Print run » se joue sur place.** Interview, Q11, conflit AUDIT §10.2. Révisé par D-065 : à la première visite, une feuille couvre le hero 1,8 s.

- Contexte : un nouveau visiteur, et donc Lighthouse, arrive toujours avec un `sessionStorage` vide. Un preloader plein écran retarderait le texte du hero pour tout le monde et referait le problème mesuré en Phase 0.
- Décision :
  - Le nom est visible dès le HTML, à l'encre, sans relief. C'est l'élément LCP.
  - Pendant le chargement, un compteur mono `000 → 100`, dans un coin du hero, suit le vrai chargement du relief : le module JS, la police et le champ de distance.
  - À 100, le relief s'enfonce sur le nom déjà affiché (`uDepth` de 0 à 1). Le sceau NM tombe avec un spring (damping 0,8, response 0,3) et l'encre diffuse autour.
  - Le compteur apparaît une fois par session, et pas du tout si le chargement dure moins de ~400 ms.
  - La page reste utilisable pendant le chargement.
  - En reduced-motion, un fondu. En low tier et sans JS, pas de compteur, et une image statique du relief. Révisé par D-037 : le nom est imprimé en CSS.
- Impact perf : le Print run ne touche pas au LCP par construction. À vérifier en Phase 2 avec Lighthouse mobile.

## D-013

**Hébergement, domaine et comptes inchangés.** Interview, Q9.

- On garde Vercel et nguyen-minh.dev, et l'apex reste l'adresse canonique.
- Aujourd'hui, `www` répond 200, ce qui crée du contenu dupliqué. Tu ajoutes la redirection 301 de `www` vers l'apex dans les réglages de domaine Vercel au moment de la mise en prod.
- `robots.txt` pointe vers l'apex : c'est corrigé dans D-015.
- Annnimate et Mobbin : pas de compte. Ce sont des références visuelles, on n'en importe ni code ni asset.

## D-014

**Ce qu'on garde de l'ancien site.** Interview, Q10.

- On garde :
  - « From the scroll animation to the cron job. », en ouverture du Manifesto ;
  - les expériences du Lab, déplacées dans le Press Room, y compris le piano de la 404, le donut et les particules WebGPU ;
  - le texte des 4 case studies, réécrit dans le nouveau gabarit ;
  - l'ancienne DA, qui devient le mode Backstage.
- Le reste part, comme prévu dans AUDIT §9 : le marquee, le glitch, le starfield, les wireframes R3F, le toggle clair/sombre et la carte Next Drop.

## D-015

**Un correctif de contenu sur l'ancien site, pas de date fixe.** Interview, Q12.

- Contexte : la refonte va prendre plusieurs semaines. Pendant ce temps, le site en prod dit « Strasbourg », « Currently at Izhak », « Product Engineer » et « 0+ CLIENTS », alors que tu cherches du travail.
- Décision : un correctif de contenu, sur la branche `fix/content-hanoi` partie de `main`, en deux commits :
  - les compteurs rendent leur vraie valeur dans le HTML ;
  - Hanoi, Izhak au passé, le titre « Creative Developer », les stats du CV, « 50,000+ », la carte Next Drop retirée, l'année du footer calculée au build, les faiblesses du code client retirées du case study Licorne, et `robots.txt` qui pointe vers l'apex.
- Mis en ligne le 17 décembre 2026 : à ta demande, j'ai fusionné la branche dans `main` et poussé moi-même, avec un troisième commit qui remplace les deux CV.
- Calendrier : pas de date fixe. Le [PRD](PRD.md) classe chaque feature par priorité pour qu'on sache quoi couper.
- Vérifié : build de prod OK ; le HTML servi ne contient plus « Product Engineer », « Currently at » ni « NEXT DROP » ; les stats valent 4, ~60 et 9 dès le SSR ; captures 1440 et 390 sans débordement, en EN et en FR.

## D-016

**Schéma d'URL : anglais à la racine, français sous `/fr`.** Phase 1, en écrivant [SITEMAP.md](SITEMAP.md).

- Contexte : l'i18n actuelle est purement côté client, sans URL par langue ni hreflang (AUDIT §4).
- Options :
  - un proxy qui lit `Accept-Language` et redirige `/` vers `/en` ou `/fr`, comme le guide i18n de Next 16. La redirection coûte un aller-retour réseau avant le HTML, et le proxy s'exécute à chaque requête ;
  - les deux langues préfixées (`/en`, `/fr`), avec le même problème de redirection sur `/` ;
  - une langue stockée dans un cookie, invisible pour les moteurs de recherche.
- Décision :
  - les pages vivent sous un segment `[lang]`, générées en statique pour `en` et `fr` ;
  - des rewrites `beforeFiles` de `next.config` servent l'anglais à la racine, sans préfixe ;
  - `/en/*` redirige vers l'URL sans préfixe ;
  - hreflang en, fr et x-default ;
  - le sélecteur de langue est un vrai lien.
- Raison : aucune redirection à l'entrée, et des pages qui restent statiques.
- À vérifier en Phase 3 : la sortie de build doit montrer les pages comme statiques avec les rewrites.
- Vérifié en Phase 3, par un spike jetable (Next 16.2.2, Turbopack, build de prod, Chrome 159), rien de commité :
  - `app/[lang]` avec `generateStaticParams` et `dynamicParams = false`, plus `work` et `work/[slug]` : le build les montre en SSG (●), par exemple `/en/work/askar` et `/fr/work/askar` ;
  - servies par `next start`, `/`, `/work`, `/work/askar`, `/fr`, `/fr/work` et `/fr/work/wattwiller` répondent 200 avec `x-nextjs-cache: HIT`, `x-nextjs-prerender: 1` et `s-maxage=31536000`, avec le bon `<html lang>` ;
  - `/en` et `/en/work/askar` répondent 308 vers `/` et `/work/askar` ; une URL inconnue répond 404 ;
  - navigation client de `/` à `/work`, puis vers `/fr/work`, `/fr`, `/fr/work/askar`, retour arrière, puis vers `/` et `/work/askar` : aucun rechargement de document, `<html lang>` suit, la barre d'adresse garde l'URL sans préfixe, aucune réponse 4xx.
- Piège trouvé : les rewrites `beforeFiles` passent avant les fichiers de `public/`. Sans exclusion, `/photo/askar.png` serait réécrit en `/en/photo/askar.png` et renverrait 404. La règle retenue :
  - `{ source: '/', destination: '/en' }` ;
  - `{ source: '/:path((?!fr(?:/|$)|en(?:/|$)|_next/)(?!.*\\.[a-zA-Z0-9]+$).+)', destination: '/en/:path' }`, qui laisse passer `_next`, les URL déjà préfixées et tout chemin qui finit par une extension (images, CV). Un slug de page ne peut donc pas finir par une extension, par exemple `.js` ;
  - avec cette règle, `/file.txt` et `/photo/grain.png` répondent 200.
- Révisé en Phase 4 (tranche S0) : les rewrites passent en `afterFiles`, testés dans le même spike puis dans le site.
  - Pourquoi : `afterFiles` s'applique après les fichiers de `public/` et les routes statiques, mais avant les routes dynamiques. Les images, les CV, `/sitemap.xml`, `/robots.txt` et les pages legacy statiques (`/donut`, `/performancetest`) sont servis tels quels, sans liste d'extensions à maintenir. `/work` atteint quand même `[lang]` sous la forme `/en/work`, et non `[lang] = "work"`.
  - Ce qu'il faut encore exclure : les routes legacy **dynamiques**. Tant que `app/(legacy)/projects/[slug]` existe (jusqu'à S4), `/projects/askar` serait sinon réécrit en `/en/projects/askar`, une 404.
  - La règle, dans `lib/routing.ts`, utilisée par `next.config.ts` et testée par Vitest : `{ source: '/', destination: '/en' }` et `{ source: '/:path((?!(?:en|fr|projects)(?:/|$)).+)', destination: '/en/:path' }`. Le pattern n'exclut que des segments entiers : `/french` ou `/projectsx` restent réécrits.
  - Vérifié en build de prod : `/`, `/fr`, `/styleguide`, `/CV_NGUYEN_EN.pdf`, `/projects/askar`, `/donut` et `/performancetest` répondent 200 ; `/en` et `/en/styleguide` répondent 308 ; `/nope`, `/fr/nope` et `/fr/styleguide` répondent 404 (e2e `routing.spec.ts`).
  - Les pages outils (`/styleguide`, `/lab/hero-*`) n'existent qu'en anglais : sous `/fr`, elles renvoient 404.
- Reste à vérifier sur la preview Vercel : que le CDN sert ces pages en statique de la même façon.

## D-017

**Redirections permanentes en 308.** Phase 1.

- Contexte : le brief demande des 301 pour les anciennes routes. Dans `next.config`, `permanent: true` émet un 308, qui garde la méthode HTTP. Google traite le 308 comme un 301.
- Décision : les redirections de `next.config` en 308. Si un code 301 exact devient nécessaire, `vercel.json` sait le produire.
- Impact perf : aucun, la redirection se fait au niveau du routage Vercel.

## D-018

**Polices : Fraunces, Be Vietnam Pro, JetBrains Mono.** Phase 1, proposée.

- Contexte : toutes les polices doivent couvrir le vietnamien et avoir une licence vérifiée (brief §5.3).
- Vérifié dans les données de `next/font` (`font-data.json`, Next 16.2.2) :

  | Police | Sous-ensemble vietnamien | Licence | Retenue |
  | --- | --- | --- | --- |
  | Fraunces | oui (axes opsz, wght, SOFT, WONK) | OFL | display, recommandée |
  | Newsreader | oui (axes opsz, wght) | OFL | display, en réserve |
  | Playfair Display | oui | OFL | non, trop vue |
  | Instrument Serif | **non** | OFL | exclue |
  | PP Editorial New | à vérifier | payante | exclue |
  | Be Vietnam Pro | oui (graisses statiques) | OFL | UI |
  | Inter Tight | oui | OFL | non, Be Vietnam Pro suffit |
  | Geist, Geist Mono | **non** | OFL | exclues |
  | JetBrains Mono | oui | OFL | mono |

- Décision proposée : Fraunces pour le display, Be Vietnam Pro pour l'UI, JetBrains Mono pour le mono.
- Raison : les empattements doux de Fraunces gardent du volume quand on les embosse, alors que les déliés fins d'une serif à fort contraste disparaissent dans le relief. Be Vietnam Pro a été dessinée pour le vietnamien.
- Le choix final se fait en Phase 2, sur le shader de relief, avec Newsreader en comparaison.
- Préchargement : dans `next/font`, l'option `subsets` décide des fichiers préchargés. Seule la display est préchargée, en `latin` et `vietnamese`, soit 2 fichiers pour un budget de 3. L'italique est déclaré à part avec `preload: false`. Remplacé par D-023 : un seul fichier statique préchargé.
- Impact perf : poids des fichiers à mesurer en Phase 2. Les axes chargés sont limités au strict nécessaire.

## D-019

**Ajustements des tokens couleur pour l'AA.** Phase 1.

- Mesuré (WCAG 2.x, luminance relative) :

  | Paire | Contraste |
  | --- | --- |
  | ink sur paper | 15,78 |
  | ink-muted sur paper | 6,20 |
  | seal sur paper | 4,51 |
  | paper sur seal | 4,51 |
  | paper-raised sur seal | 4,97 |
  | rule (ink à 12 %) sur paper | 1,28 |
  | ink à 50 % sur paper / paper-raised | 3,46 / 3,52 |
  | accent Backstage sur fond Backstage | 17,24 |

- Décisions :
  - `::selection` met le texte en `--paper-raised` sur `--seal` (4,97), pas en `--paper` (4,51, trop juste) ;
  - `--seal` ne sert jamais pour du texte courant. Il est réservé au sceau, à la sélection, aux marques de correction et aux textes de 24 px et plus ;
  - `--rule` sert uniquement pour des filets décoratifs ;
  - un nouveau token `--control-border: rgb(14 14 12 / .5)` borde les pills, les champs et les boutons secondaires (3,46:1, WCAG 1.4.11) ;
  - `prefers-contrast: more` passe `--ink-muted` à `--ink`, et `--rule` et `--control-border` à `--ink`.

## D-020

**Les trois coutures de test.** Phase 1, validées avec ce plan.

- Couture 1, la plus haute : le site construit en mode prod, piloté par Playwright.
  - Captures 1440 et 390 en mode normal, Backstage et reduced-motion.
  - axe sur chaque route.
  - Parcours clavier : skip link, piège à focus du menu, `Esc`, hold à la barre d'espace.
  - Un passage sans JS.
  - Assertions sur le HTML SSR : h1, stats, hreflang, JSON-LD.
- Couture 2 : Vitest sur les modules purs.
  - la distance orthodromique ;
  - le passage du palier GPU aux réglages de rendu ;
  - la parité des clés EN/FR ;
  - la table des redirections ;
  - les tokens de mouvement.
- Couture 3 : Lighthouse CI avec assertions de budget, dans GitHub Actions. En local, le protocole A/B de AUDIT §6.1.
- Pas de tests unitaires sur les composants React ni sur l'intérieur des shaders.

## D-021

**Deux layouts racines le temps de la refonte.** Phase 2, 17 décembre 2026.

- Contexte : le layout racine de l'ancien site impose à toutes les routes le preloader, le curseur custom (avec `cursor: none`), Lenis, le bruit animé et le préchargement des polices Monument. Des prototypes rendus dessous auraient hérité de ce poids, et leurs mesures auraient été fausses.
- Options :
  - un layout racine commun réduit au minimum, avec les providers de l'ancien site déplacés plus bas. Les variables de police et les classes posées sur `<body>` par l'ancien layout auraient changé de place, avec un risque de régression sur le site en ligne ;
  - désactiver les providers selon le chemin. Ça marche, mais c'est du bricolage, et le JS de l'ancien site resterait chargé ;
  - un projet séparé pour les prototypes. Il faudrait un second outil de build.
- Décision : deux groupes de routes, chacun avec son layout racine. `app/(legacy)/` contient l'ancien site sans changer aucune URL, et `app/(relief)/` contient les prototypes. Une URL qui ne correspond à aucun des deux n'a plus de layout pour sa 404 : `experimental.globalNotFound` est activé, et `app/global-not-found.tsx` reprend la 404 piano de l'ancien site avec sa propre feuille de style, sans police `next/font` et avec le curseur système.
- Piège rencontré : Next embarque `global-not-found` dans chaque page comme limite de 404. Tout ce que ce fichier importe arrive donc sur toutes les routes. Une première version importait le `globals.css` de l'ancien site, qui partage un chunk CSS avec les polices Monument, et `/lab/hero-a` préchargeait un `.otf` Monument. D'où la feuille `app/global-not-found.css`, limitée à Tailwind et au fond de la 404.
- L'image Open Graph passe dans `app/(legacy)/` : à la racine, elle s'appliquait aussi aux prototypes, avec une URL en `localhost`. Dans un groupe de routes, Next ajoute un suffixe à son URL (`/opengraph-image-1bp4ei`). Les balises de l'ancien site pointent dessus toutes seules, mais l'URL de l'image change au prochain déploiement de `main`, et les réseaux sociaux la rechargeront.
- Raison : les prototypes sont mesurés sans rien de l'ancien site. Le site final aura de toute façon besoin de `global-not-found`, puisque son layout racine sera `app/[lang]/layout.tsx` (D-016). Le flag est marqué expérimental dans Next 16.2.2. Si une version le casse, la 404 des URL inconnues est la seule chose touchée.
- Vérification : le build de prod donne les mêmes routes qu'avant. La home, `/projects/askar`, `/donut` et `/performancetest` servis en local ont le même statut, le même titre et le même rendu qu'en prod. La 404 rend le même écran au pixel près, avec un titre plus juste (« Page introuvable ») et le curseur système à la place du curseur custom.
- Impact perf : aucun sur l'ancien site, qui charge exactement les mêmes fichiers. Le passage d'un groupe à l'autre recharge la page entière, ce qui ne gêne pas tant que les prototypes restent sous `/lab/hero-*`.
- Durée : jusqu'à la Phase 4, quand le nouveau site remplace `(legacy)`.

## D-022

**Champ de distance exact (EDT) dans un worker, pas de JFA.** Phase 2.

- Contexte : le relief a besoin d'une distance au bord des lettres pour dessiner le biseau. Le brief propose le jump flooding (JFA) sur GPU ou un flou multi-passes.
- Options :
  - JFA : rapide sur GPU, mais il demande des render targets float, qui manquent ou se comportent mal sur une partie des GPU mobiles, et il donne une distance approchée ;
  - flou multi-passes : simple, mais le profil dépend du rayon de flou, et les déliés fins disparaissent ;
  - EDT exact (Felzenszwalb et Huttenlocher), en JavaScript, dans un Web Worker.
- Décision : l'EDT, avec la gestion de la couverture partielle des pixels de bord (comme `tiny-sdf`). Le résultat part au GPU dans une texture RG16F : le nom dans un canal, les motifs dans l'autre. Sans worker, le calcul passe sur le thread principal.
- Mesuré sur `/lab/hero-a` (build de prod, Chrome for Testing 159, Apple M5, 1440×900, palier mid, champ de 864×540, 3 runs) :
  - rasterisation sur le thread principal : 8 à 12 ms ;
  - EDT dans le worker : 28 à 34 ms ;
  - relief prêt 142 à 188 ms après le début de la navigation, LCP (le texte) à 36-48 ms.
- Mesuré en trace sur `/lab/hero-a` avec le profil mobile d'AUDIT §6.1 (390×844, 4G lente, CPU ×4) : l'EDT prend 13 ms dans le worker, mais le worker lui-même mettait 1,16 s à démarrer, parce qu'il charge ses chunks Turbopack l'un après l'autre (562 ms d'aller-retour chacun). Créé au premier calcul, après la rasterisation, il retardait le relief d'autant.
- Correctif : le worker démarre en même temps que la détection du GPU (`prewarmField`), sauf avec Save-Data ou `?tier=low`, et il est arrêté si le palier est bas. Relief prêt à 6,25 s → 5,07-5,11 s après la navigation (3 traces). Le LCP ne bouge pas (1,38 s, le texte).
- Raison : la distance est exacte, aucune extension WebGL n'est requise, et le thread principal ne porte que la rasterisation. À revoir si un Android milieu de gamme dépasse ~150 ms dans le worker.
- Impact perf : aucun travail long sur le thread principal. Le code (moteur et worker) tient dans les 13 KB gzip du moteur.

## D-023

**Instances statiques de Fraunces et Newsreader.** Phase 2. Remplace la partie « Préchargement » de D-018.

- Contexte : le relief dessine le nom dans un canvas 2D. Chrome y dessine les polices variables à leur instance par défaut, sans tenir compte de l'axe optique ni de la graisse demandée. Pour Fraunces, l'instance par défaut est opsz 9 et wght 900 : les lettres du relief sortaient bien plus grasses que le texte HTML.
- Options :
  - garder la police variable et dessiner le canvas avec une autre fonte : les deux rendus ne se superposent plus ;
  - instancier la police : une seule graisse, un seul réglage optique, figés dans le fichier.
- Décision : deux fichiers statiques générés avec fontTools (`varLib.instancer` puis `pyftsubset`), servis par `next/font/local` :
  - Fraunces opsz 144, wght 500, SOFT 0, WONK 0 : 23,6 KB en woff2, préchargé ;
  - Newsreader opsz 72, wght 500 : 37,8 KB, pas préchargé (comparaison seulement).
  - Les commandes et la liste des caractères sont dans `app/(relief)/fonts/README.md`. Les licences OFL sont copiées à côté, sans nom de police réservé.
- Avant, avec `next/font/google` : 2 fichiers préchargés (latin et vietnamien) pour 86,8 KB. Après : 1 fichier de 23,6 KB.
- Vérifié : le masque d'encre du canvas et le texte HTML se superposent, à un demi-pixel CSS près sur les bords.
- Ce qu'on perd : l'axe optique automatique et les autres graisses de Fraunces. Si la Phase 3 a besoin d'une autre graisse, on génère une seconde instance.

## D-024

**Un masque d'encre net à côté du champ de distance.** Phase 2.

- Contexte : le champ de distance est calculé à 0,6 de la résolution sur le palier mid. L'encre tirée de ce champ arrondissait les déliés et les empattements, et la pulsation d'encre après un hold bavait.
- Décision : la rasterisation dessine aussi un masque R8 à la résolution de rendu (blanc sur noir, glyphe par glyphe aux positions mesurées dans le DOM). Le masque sert à l'encre, le champ de distance sert au relief. Le mur du biseau est surtout à l'intérieur de la lettre (de −0,8 à +0,2 fois la largeur du biseau), pour ne pas épaissir le nom.
- Impact perf : une texture R8 de la taille du canvas (2160×1350 sur le palier mid, environ 2,9 Mo de mémoire GPU), envoyée une fois par construction.

## D-025

**Prototype B : calcul WebGPU, rendu WebGL2, passage par un canvas hors DOM.** Phase 2, prototype.

- Contexte : le plan prévoyait la diffusion de l'encre en WebGPU (WGSL) avec un repli WebGL2. Le rendu du hero reste en WebGL2 brut (D-011), et un contexte WebGPU ne partage aucune texture avec un contexte WebGL.
- Options :
  - tout rendre en WebGPU quand il existe, donc porter le shader de relief en WGSL et dupliquer le runtime : deux moteurs à maintenir ;
  - relire l'état de la simulation en JavaScript (`mapAsync`) puis l'envoyer à WebGL : une copie par image à travers le thread principal ;
  - dessiner l'état dans un petit canvas WebGPU hors du DOM (8 bits, à la taille de la grille) et laisser WebGL l'importer avec `texImage2D` : le navigateur fait la copie côté GPU.
- Décision pour le prototype : la troisième option. La même physique tourne en WGSL (compute) et en GLSL (ping-pong RGBA16F). `?sim=webgl2` force le repli. Sans WebGPU ni `EXT_color_buffer_float`, B se rend comme A, sans diffusion.
- Vérifié : les deux chemins donnent la même image, diffusion coupée comme active (captures comparées à l'œil sur Chrome 159, Apple M5).
- Impact perf, mesuré (Chrome 159, Apple M5, 60 Hz) :
  - 60 fps sur les deux chemins, en 1440×900 comme en 390×844, CPU ×1 et ×4 ;
  - simulation : 0,03 à 0,07 ms de CPU par image en WebGPU, 0,04 ms en WebGL2, pendant les deux secondes où le papier est humide ;
  - poids : le moteur de B pèse 18,9 KB gzip, contre 13,6 KB pour A. Le chunk de calcul WebGPU (1,6 KB) n'est chargé que si `navigator.gpu` existe ;
  - pas encore mesuré sur un Android milieu de gamme. Le détail est dans PROTOTYPES.md.
- Si B est retenu : la physique est simple et la grille petite (476×297 au palier mid en 1440×900), donc le repli WebGL2 seul suffirait sans doute. On garderait WebGPU seulement si un appareil réel montre un gain.

## D-026

**Sur écran tactile, un passage de lumière au lieu d'une orbite.** Phase 2.

- Contexte : sans survol, la lampe ne peut pas suivre le pointeur. Le plan proposait le gyroscope sur bouton explicite, sinon une orbite lente.
- Options :
  - une orbite continue : la boucle de rendu ne s'arrête jamais, donc le GPU travaille tant que la page est ouverte, ce qui chauffe le téléphone et vide la batterie, pour un mouvement sans cause physique ;
  - un seul passage lent de la lampe après l'impression (spring `lightSweep`, 2,4 s), puis la lampe se fige ;
  - rien.
- Décision : un passage, puis le bouton « Light with tilt » qui demande le gyroscope (permission iOS comprise). En reduced-motion, ni passage ni bouton.
- Raison : le rendu à la demande reste à l'arrêt au repos, le passage montre une fois que la lumière est vivante, et le gyroscope n'est jamais demandé sans geste de l'utilisateur.

## D-027

**Police display : Fraunces, instance optique 144.** Phase 2, validée le 17 décembre pour le hero A (D-029). Complète D-018 et D-023.

- Contexte : D-018 laissait le choix entre Fraunces et Newsreader jusqu'au test sur le relief.
- Mesuré sur le prototype A (captures dans `prototypes/font-*.jpg` et `prototypes/caps-*.jpg`) :

  | | Fraunces (opsz 144, 500) | Newsreader (opsz 72, 500) |
  | --- | --- | --- |
  | Fichier woff2 | 23,6 KB, préchargé | 37,8 KB |
  | « Nguyễn » en 1440 / 390 | 585 px / 207 px | 691 px / 244 px |
  | Capitales sur plusieurs lignes à 0,9 | les accents frôlent la ligne du dessus | ils la chevauchent |

- Décision proposée : Fraunces.
- Raison : le fichier préchargé est plus léger, et les accents passent à l'interligne du hero.
- Limite : à l'optique 144, les déliés sont fins et leur relief reste plat sur téléphone. L'argument de D-018 sur le volume des empattements vaut surtout pour les optiques basses. Une instance à l'optique 72 est à tester en Phase 3 si ça gêne.
- Conséquence : l'interligne de 0,9 reste réservé au nom, dont le seul accent empilé est sur la première ligne. Les autres titres vietnamiens en capitales auront besoin de plus d'interligne, à régler en Phase 3 avec le même test.
- Impact perf : aucun par rapport à D-023, c'est déjà le fichier préchargé.

## D-028

**Finition letterpress par défaut, le blind seulement comme moment.** Phase 2, validée le 17 décembre : letterpress dans le hero (D-029), le blind ne reste que dans l'overlay du Lab. Conflit entre la direction artistique et l'a11y, signalé comme le demande le brief.

- Contexte : ART_DIRECTION propose deux finitions pour le relief. Le blind est l'embossage sans encre, comme chez IG ; le letterpress garde l'encre au fond du creux. Une fois le relief prêt, le texte HTML devient transparent, donc ce qu'on voit du nom est le canvas.
- Mesuré sur A en 1440, en comparant la face des lettres au papier :
  - en blind : 1,27:1 avec la lampe au repos, 2,46:1 au mieux avec la lampe basse. Seuls les flancs à l'ombre atteignent 4,6 à 5,2:1 ;
  - en letterpress : la face reste en encre, soit environ 15,6:1 avec les tokens.
- Le nom est du grand texte, dont le seuil est 3:1. Le blind ne l'atteint pas sur la face des lettres.
- Décision proposée :
  - letterpress par défaut ;
  - le blind seulement pendant l'appui, ou jamais ;
  - letterpress forcé sous `prefers-contrast: more`.
- Impact perf : aucun, c'est un uniforme du shader.

## D-029

**Hero : prototype A, avec C prêt mais désactivé.** Phase 2, choix du 17 décembre au STOP.

- Contexte : trois prototypes mesurés dans PROTOTYPES.md. Ma recommandation était A avec l'encre de B pendant le Print run.
- Choix :
  - A : lumière rasante, letterpress, Fraunces, điệp actif ;
  - C, le nom composé en caractères, avec Newsreader et l'impression pâle dessous. Il reste dans le code, désactivé, et on l'active quand on veut ;
  - B n'est pas retenu pour le hero. Il reste sur `/lab/hero-b`.
- Mise en œuvre : `lib/relief/hero.ts` tient les deux réglages, tous deux vérifiés par TypeScript.
  - Une seule ligne choisit le hero ; celle de C est en commentaire juste en dessous.
  - Pour passer à C, il faut aussi inverser le `preload` de Fraunces et de Newsreader dans `app/(relief)/layout.tsx`, parce que `next/font` n'accepte que des valeurs littérales. Le texte du LCP est alors en Newsreader, qui doit être le fichier préchargé.
  - La police est posée sur la section du hero dès le HTML serveur. Le nom ne change donc jamais de police après le chargement, et le relief reprend celle du texte.
  - `/lab/hero` affiche le hero tel que le fichier le règle.
- Vérifié (build de prod, Chrome 159) :
  - avec A : Fraunces dans le HTML serveur, un seul fichier préchargé, relief prêt, aucune erreur ;
  - avec C activé le temps du test : Newsreader dans le HTML serveur et préchargé, deux passes de rendu, 48 caractères, option d'impression pâle présente, aucune erreur.
- Impact perf : celui de A dans PROTOTYPES.md (moteur 13,6 KB). Si C est activé, son moteur fait 16,1 KB, il charge 22 KB de JetBrains Mono pour l'atlas, et la police préchargée passe de 23,6 à 37,8 KB.

## D-030

**Les tokens dans Tailwind 4, limités au groupe `(relief)`.** Phase 3.

- Contexte : le brief impose Tailwind 4, déjà installé pour l'ancien site et la 404. En Phase 2, `relief.css` portait les tokens en CSS brut.
- Options :
  - garder du CSS brut avec des variables. Rien à apprendre, mais chaque composant réécrit ses propres règles ;
  - une feuille Tailwind globale qui scanne tout le projet. Les classes de l'ancien site partiraient avec chaque page de la refonte ;
  - une feuille Tailwind propre au layout `(relief)`, qui ne scanne que les fichiers de la refonte.
- Décision : la troisième option, `app/(relief)/tokens.css`.
  - `@import 'tailwindcss' source(none)`, puis `@source` sur `components/primitives`, `components/relief` et `app/(relief)`.
  - Le bloc `@theme` vide la palette par défaut (`--color-*: initial`), ainsi que les tailles de texte, les rayons et les ombres. Seules les valeurs de la charte restent utilisables.
  - Le mouvement n'est pas recopié. `cssMotionVars()` de `lib/motion.ts` pose les variables sur `<html>`, et `@theme inline` les expose (`ease-reveal`, `duration-(--motion-ui)`).
  - `lib/design/tokens.ts` garde les couleurs et l'échelle typo pour le styleguide et les tests. `tokens.test.ts` casse si les deux fichiers divergent, et `contrast.test.ts` casse si une paire sort de l'AA, Backstage compris.
  - Backstage remplace les variables sous `[data-theme='backstage']`. Avec `prefers-contrast: more`, `ink-muted`, `rule` et `control-border` passent à `ink`, et le grain disparaît.
  - Les primitives prennent leurs transitions dans trois utilitaires (`press`, `ink-line`, `serif`), sans JavaScript.
- Impact perf (build de prod, gzip -9) :
  - CSS des pages `(relief)` : 2,9 KB avant, 4,6 KB avec les tokens, 7,3 KB avec les primitives et le styleguide (30,5 KB brut). Le budget de la phase était de 10 KB ;
  - le détail de `tokens.css` compilé : 2,5 KB pour les tokens et la base, 1,7 KB pour les primitives, 0,9 KB pour les classes propres au styleguide. Elles partiront avec la page ;
  - JS de `/lab/hero` : 147,5 KB référencés par le HTML, comme avant ; 161,2 KB au chargement contre 161,1 ;
  - non-régression : captures de `/lab/hero*` en 1440 et 390, tier normal et low, avant et après la migration. 0,025 % de pixels différents au plus, pour un bruit mesuré à 0,022 % (les chiffres fps de l'overlay).

## D-031

**Motion seulement pour les gestes, et la correspondance des springs.** Phase 3.

- Contexte : ART_DIRECTION §7 demandait de vérifier en Phase 3 comment nos presets (damping, response) se traduisent dans l'API de Motion.
- Vérifié dans les sources de framer-motion 12.38 installé (`motion-dom/dist/es/animation/generators/spring.mjs`) : avec `visualDuration` et `bounce`, Motion calcule `stiffness = (2π / (visualDuration × 1,2))²` et `damping = 2 × (1 − bounce) × √stiffness`, pour une masse de 1. Donc `response = visualDuration × 1,2` et `damping ratio = 1 − bounce`.
- Décision :
  - `toMotion(preset)` passe `stiffness` et `damping` directement, sans passer par `bounce`. Par exemple `default` donne 322,3 et 35,9, `release` 246,7 et 25,1, `seal` 438,6 et 33,5 ;
  - un test Vitest intègre l'équation de Motion et retrouve `lib/relief/spring.ts` à deux décimales près ;
  - les primitives n'utilisent pas Motion : press, trait d'encre et ombre passent par des transitions CSS sur les tokens. Motion reste pour les composants à geste de la Phase 4 (feuille du menu, label du curseur, drag).
- Impact perf : aucun JS ajouté par les primitives aux pages qui ne s'en servent pas. `/styleguide` charge 153,9 KB, dont un chunk de 10,9 KB qui lui est propre : ses trois îlots (thème, spring, pills), l'îlot vidéo de MediaPlane et le code client de `next/image`. La page est temporaire.

## D-032

**Le grain du papier : une tuile PNG de 3,3 KB.** Phase 3.

- Contexte : le shader du hero dessine un grain de ±1,1 %. Le reste de la page, en DOM, a besoin du même papier.
- Options :
  - un filtre SVG `feTurbulence` : rien à télécharger, mais il est recalculé au rendu et coûte cher au scroll sur certains navigateurs ;
  - une image AVIF ou WebP : pas plus légère qu'une palette 4 bits à cette taille ;
  - une tuile PNG à palette, générée par script.
- Décision : `scripts/make-paper-grain.mjs` (Node et zlib, sans dépendance) génère `public/textures/paper-grain.png`, déterministe. 96 × 96 px, palette 4 bits, 7 niveaux d'alpha, ±1,1 % comme le shader, 3 297 octets. Elle est posée sur `body` via `--paper-grain`. Elle ne bouge jamais, et elle disparaît en Backstage et en contraste renforcé.
- Impact perf : une requête de 3,3 KB, mise en cache. Lighthouse sur `/styleguide`, qui l'affiche partout : Perf 100, A11y 100, BP 100 en mobile et desktop, LCP 908 ms en mobile, CLS 0.
- Raccord avec le shader, vérifié en 1440 et 390 avec le contraste poussé à ×12 : le ton moyen est le même, mais le canvas fait disparaître sa texture sur ses derniers pixels avant que le grain CSS commence. On voit une bande lisse d'environ 40 px entre les deux. Au contraste réel, l'écart est de ±1,1 %. À corriger dans la tranche hero de la Phase 4 : rendre le bas du canvas transparent pour laisser passer le grain de la page, ou faire dessiner la même tuile au shader.

## D-033

**Pas de Motion dans le site : notre `Spring` pour les gestes.** Phase 4, tranche S1. Révise D-031.

- Contexte : D-031 réservait Motion aux composants à geste de la Phase 4 : la feuille du menu, le label du curseur, le drag.
- Mesuré (rolldown, minifié, gzip -9, framer-motion 12.38) :
  - `animate` de `framer-motion/dom`, un spring en JS sur un élément : 23,9 KB ;
  - la variante « mini » (`framer-motion/dom/mini`), qui passe par WAAPI : 3,6 KB. En revanche, quand la cible change à chaque `pointermove`, elle relance une animation au lieu de garder la vélocité ;
  - `lib/relief/spring.ts` avec les presets de `lib/motion.ts` : 0,77 KB. Il garde la vélocité quand la cible change, et le hero l'utilise déjà.
- Décision :
  - le curseur et tout geste futur (drag, release) utilisent `Spring` ;
  - le menu n'a besoin d'aucun spring : un `<dialog>` natif, animé en CSS (`@starting-style`, `transition-behavior: allow-discrete`) avec l'easing `page` et la durée `sheet` (0,6 s) ;
  - Motion n'entre que si un geste le justifie, mesure à l'appui. `toMotion()` et son test restent pour ce cas.
- Impact perf de la tranche S1 (build de prod, Chrome for Testing 159) :
  - JS de la home référencé par le HTML : 149,9 → 155,3 KB (menu, lien de langue, curseur) ;
  - Lighthouse mobile : 100 / 100 / 100 / 100, LCP 753 ms comme en S0, TBT 3 ms.
- Piège trouvé : `chrome.css`, importé par le layout `(site)`, devenait une deuxième feuille de style bloquante. Le LCP mobile simulé passait de 753 à 902 ms, de façon reproductible. Importé depuis le layout racine, il rejoint le même fichier que les tokens et le LCP revient à 753 ms. Règle pour les tranches suivantes : les styles d'une section importés par une page restent séparés, ceux du chrome et de la home vont dans la feuille racine.

## D-034

**Le curseur d'encre, et quand il s'efface.** Phase 4, tranche S1.

- Contexte : le brief veut un point d'encre de 8 px qui se déforme en label (« View », « Drag », « Hold »), désactivé sur touch et jamais à la place du focus (§6, §14). Masquer le curseur système peut gêner : un curseur agrandi dans les réglages du système ne se voit plus.
- Décision :
  - le point n'existe qu'avec `(hover: hover) and (pointer: fine)`, après l'hydratation ;
  - il ne s'affiche pas sous `prefers-reduced-motion`, `forced-colors` ni `prefers-contrast: more`, où le curseur système reste ;
  - le curseur système n'est masqué (`cursor: none`) que tant qu'une souris bouge. Un `pointermove` venu d'un doigt ou d'un stylet le rend, ce qui couvre les écrans hybrides ;
  - les champs gardent leur curseur texte, et le menu ouvert rend le curseur système, puisque la couche du dessus (top layer) passe au-dessus du point ;
  - position sur le spring `move`, ouverture du label sur `default`, rAF seulement pendant le mouvement ;
  - le label vient de `data-cursor` : le hero dit « Hold » (« Maintenir ») une fois le relief prêt.
- Impact perf : 0,77 KB pour `Spring`, déjà présent dans le chunk du hero. Aucun rAF au repos.

## D-035

**Pas de WebGL sur un rendu logiciel, et un filet pour les appareils lents.** Phase 4, tranche S1. Complète D-003.

- Contexte : la première CI de S1 a mesuré un TBT de 62 s, pour un score Perf de 64 à 67.
  - Le runner Linux n'a pas de GPU : Chrome y dessine avec SwiftShader, sur le CPU.
  - detect-gpu ne bloque que la chaîne « google swiftshader ». ANGLE sous Linux l'écrit autrement, detect-gpu répondait `FALLBACK`, et notre `resolveTier` donnait le palier mid.
  - Le relief tournait donc à une image par seconde. Sur mobile, le passage de lumière gardait la boucle en vie pendant une minute.
  - En S0, une erreur de police arrêtait le relief avant WebGL et cachait le problème.
  - Les visiteurs dont le GPU est sur liste noire, ou qui ont coupé l'accélération matérielle, sont dans le même cas.
- Options :
  - compter sur detect-gpu, qui ne reconnaît pas les chaînes actuelles ;
  - `failIfMajorPerformanceCaveat`, déjà demandé, mais Chrome rend quand même un contexte SwiftShader ;
  - reconnaître nous-mêmes les rendus logiciels, avant que la page crée son contexte.
- Décision :
  - `isSoftwareRenderer` (`lib/relief/tier.ts`) reconnaît SwiftShader, llvmpipe, softpipe, lavapipe, le Basic Render Driver de Windows et le rendu logiciel d'Apple. Ces machines ont le palier low : le nom reste en encre dans le DOM, et le sceau s'affiche sans animation.
  - La chaîne du renderer est lue dans un worker, sur un `OffscreenCanvas` de 1 × 1 (`lib/relief/engine/probe.ts`). Sur SwiftShader, créer le premier contexte bloque le thread principal 940 ms, contre 3 ms sur Metal. Dans un worker, la page ne le sent pas.
  - Le worker démarre depuis un Blob, sans requête : un worker du bundle charge ses chunks l'un après l'autre (D-022).
  - Si le worker ne répond pas (pas de WebGL2 dans `OffscreenCanvas`, Safari 16), on reprend l'ancien chemin, et la chaîne du contexte de la page est vérifiée à son tour. S'il ne répond pas en 4 s, le palier est low.
  - Le dernier filet couvre les appareils que le palier juge mal. Après trois images de suite à plus de 250 ms d'intervalle, le relief rend la main au texte, sans erreur dans la console. La session s'en souvient (`sessionStorage`) : la page suivante ne réessaie pas. Un palier forcé dans l'URL (`?tier=`) coupe ce filet, pour les mesures.
- Vérifié en local :
  - Chrome forcé sur SwiftShader : relief `off` tout de suite, aucune tâche longue, aucune erreur ;
  - un GPU réel déguisé en GPU inconnu, avec 300 ms par draw call : le filet se déclenche après cinq images et la page revient au texte.
- Impact perf (build de prod, Chrome for Testing 159, Lighthouse mobile) :
  - avec SwiftShader et la vérification dans le thread principal : TBT 1 300 ms, Perf 75. Avec le worker : TBT 8 à 18 ms, Perf 100 ;
  - avec Metal, rien ne bouge : LCP 753 ms, TBT 1 à 5 ms. La sonde prend 7 à 17 ms avant le démarrage du relief ;
  - JS : rien de plus dans le HTML (155,3 KB), 0,6 KB de plus après le chargement, dans le chunk du relief.

## D-036

**Un seul canvas, ancré dans le document.** Phase 4, tranche S2. Précise le §8 du brief.

- Contexte : le brief veut un seul canvas persistant, des vues liées au DOM, une lecture de rect par frame et un rendu à la demande. Le plan de la Phase 4 le disait « fixe ».
  - Un canvas `position: fixed` doit être redessiné à chaque frame de scroll.
  - Quand le scroll est natif (tactile, reduced-motion), le compositeur déplace le texte avant que le thread principal ait redessiné. Le relief traîne alors d'une frame derrière le sceau et le rôle, qui sont dans le DOM.
- Options :
  - un canvas fixe, redessiné à chaque scroll : en retard d'une frame sur mobile et en reduced-motion, et un rendu par frame de scroll ;
  - Lenis `syncTouch`, pour que tout le scroll passe par JS : c'est du scroll-jacking sur mobile, interdit par le brief ;
  - un canvas ancré dans le document, plus haut que l'écran d'un quart de viewport au-dessus et au-dessous. Il défile avec la page et ne bouge que près de ses bords.
- Décision : le canvas ancré (`lib/stage/`).
  - `body` est le bloc conteneur d'une couche `.stage` de la taille de la page, en `overflow: clip`, sous tout le reste (`--z-canvas`). Le canvas y fait 150 lvh, jamais plus que la page, et se place par `translate3d`.
  - Sa position vient d'un calcul pur et testé (`anchor.ts`) : il bouge quand la moitié d'une marge est consommée, et il est redessiné dans la même frame.
  - Chaque vue est liée à un élément du DOM : un `getBoundingClientRect` par frame et par vue, un `IntersectionObserver` pour l'allumer, un `ResizeObserver` pour la redessiner. La page et 100lvh sont observés pour la taille du canvas.
  - Le scroll seul ne dessine rien. Une frame part quand une vue la demande, tant qu'une vue bouge, ou quand le canvas doit bouger. Rien ne tourne quand l'onglet est caché.
  - Le canvas est créé une fois, hors de l'arbre React. Il survit au changement de langue, ce que l'e2e vérifie.
  - Le contexte est transparent. Chaque vue dessine dans son rectangle (le viewport GL), et son fondu d'entrée passe par un blend à alpha constant. Les variantes changent à peine : `drawFullscreen` vise le rectangle de la vue, et C décale `gl_FragCoord`.
  - Le raccord de D-032 est réglé : le shader lit la tuile de grain de la page à la même position du document (`uDoc`), composée comme CSS la compose. Le grain traverse le bord du hero sans bande. Seule la dent du papier, visible en lumière rasante, s'efface sur les 140 derniers px ; au contraste réel, l'écart reste sous un niveau de gris.
  - Sous `forced-colors`, pas de WebGL : la palette du système remplace la nôtre, et le nom reste lisible dans ses couleurs.
  - Les filets de D-035 (rendu logiciel, DPR, images trop lentes) passent au stage.
- Impact (build de prod, Chrome for Testing 159) :
  - JS : 155,3 KB référencés par le HTML, inchangé ; 220,0 KB après le chargement (+1,7 KB). Le moteur (stage, runtime, variante A, shaders) pèse 13 KB gzip. Avec detect-gpu (3,2 KB) et sa table (8,4 KB), environ 25 KB pour un budget de 200 KB ;
  - Lighthouse mobile : 100 dans les quatre catégories, LCP 752 ms sur le `<h1>`, TBT 1 à 3 ms. Avec SwiftShader : 100, TBT 15 à 35 ms ;
  - fps, sur Mac M (Metal), en rendu continu non plafonné : 445 fps en 1440 à DPR 2 en high (2,2 ms de CPU par frame), environ 700 en mid. Un Android milieu de gamme reste à mesurer en Phase 6 ;
  - rendu identique aux captures d'avant la migration : écart moyen de 1,4 niveau sur 255 (le grain vient maintenant de la tuile), et 0,002 à 0,008 % des pixels à plus de 8 niveaux (l'horloge) ;
  - mémoire : le canvas fait au plus 1,5 fois l'écran. En 1440 × 900 à DPR 2 en high, 2880 × 2700 sur une page longue, environ 31 MB. La home d'aujourd'hui, d'un seul écran, reste à 2880 × 1800.

## D-037

**Sans WebGL, le nom est imprimé en CSS, pas par une image.** Phase 4, tranche S2. Révise D-012.

- Contexte : D-012 et le plan prévoyaient une image statique du relief pour le palier low et sans JS.
- Ce qui coince avec une image :
  - plus grande que le texte, elle devient l'élément LCP dès qu'elle arrive, et une image de fond compte aussi. C'est ce que D-002 évite ;
  - elle doit tomber pile sur le texte à toutes les largeurs. Le nom suit `clamp(3.5rem, 11vw, 13rem)`, et le rendu de la police varie d'un système à l'autre : un pixel de décalage dédouble les lettres ;
  - il faudrait la retirer en contraste renforcé et en couleurs forcées.
- Décision : deux `text-shadow` en `em`. Un liseré clair sous chaque trait, le bord du papier qui prend la lumière, et une ombre légère au-dessus. Ils s'appliquent sans JS (`html:not(.js)`) et quand le relief s'efface (`data-relief="off"`). Le sceau s'affiche alors posé, sans sa chute.
- Impact : 0 octet, aucune requête, rien ne change pour le LCP. L'effet suit le texte à toutes les tailles, et `forced-colors` le retire de lui-même.

## D-038

**Les Proofs : impression en trame, révélation à l'encre, handoff sans Flip.** Phase 4, tranche S3. Applique le §03 du brief.

- **L'impression** (`lib/proofs/`). Chaque photo des Proofs a une vue sur le stage (D-036), dessinée par un seul shader.
  - Deux plaques en trame, l'encre à 45° et le vermillon à 15°, imprimées par multiplication sur le papier relevé. La taille de chaque point vient de la photo sous son centre.
  - À l'entrée dans l'écran, les cellules passent à la photo chacune à son moment, en 1,1 s : l'image sèche au lieu de glisser. Une carte déjà imprimée dans l'onglet revient directement en photo.
  - Au survol (souris seulement), les plaques se décalent selon la vitesse du pointeur, jusqu'à 6 px, et se recalent sur le spring `release`. Un peu de trame revient sous le pointeur.
  - La feuille se courbe avec la vitesse du scroll, mesurée sur `scrollY` : ça marche avec Lenis comme sans. Le papier de la page apparaît là où elle se soulève.
  - La parallaxe (trois profondeurs, 0, 6 et 12 % de l'écart au centre de l'écran) est écrite dans le `step` des vues, avant la lecture des rects. Le DOM et l'image bougent dans la même frame. Une vue peut maintenant demander à être redessinée à chaque scroll (`View.scroll`).
  - La photo est décodée et réduite à la taille de la boîte par `createImageBitmap`, hors du thread principal. Donner l'`<img>` à `texImage2D` la décodait sur le thread principal : jusqu'à 0,9 s de blocage mesuré en 390 px.
  - Sans WebGL (palier low, rendu logiciel), la parallaxe reste, sur sa propre boucle. Sous reduced motion : ni impression ni parallaxe, la photo du DOM telle quelle. Sans JS : les `<img>` et les liens.
- **Le Foreword.** Le texte est complet dans le HTML. Seules les lignes encore sous le pli à l'hydratation sont masquées, puis révélées à l'entrée dans l'écran.
  - Le masque est un sprite de 16 étapes de bruit coupé à un seuil qui monte (`public/textures/ink-mask.png`, 7,9 KB, généré par `scripts/make-ink-mask.mjs`), joué en `steps()` sur `mask-position`. Aucun filtre SVG animé.
  - SplitText découpe les lignes une fois la page au repos, avec un décalage de 50 ms. Il est retiré après la révélation, et le DOM redevient celui du serveur. Son option `aria` par défaut posait un `aria-label` sur un `<p>`, ce qu'axe refuse : elle est à `none`.
- **Le handoff** (`lib/handoff.ts`). Au clic, la boîte de la carte est copiée dans une feuille fixe. La route change dessous, puis la feuille vole jusqu'au hero de `/work/[slug]`, sur la courbe `page` en 0,9 s. Le retour, par le lien ou par le bouton Back du navigateur, refait le chemin inverse jusqu'à la carte, au scroll où la home a été quittée.
  - Pas de plugin Flip : un seul élément va d'un rect à un autre. Une courbe de Bézier résolue à la main (`lib/easing.ts`, testée) et une boucle rAF suffisent. Le module part avec la home, il reste petit et sans GSAP.
  - C'est l'événement `onNavigate` de `next/link` qui lance la copie : il ne part que pour une navigation client. Un clic avec modificateur ou un nouvel onglet ouvre la page normalement.
  - Le Back du navigateur : le `popstate` arrive avant que Next ne rende la page précédente, donc le hero est encore là pour être copié. Le retour ne part que si l'adresse est celle de la home.
  - Sous reduced motion, pas de feuille : la page change.
- **Ce qui n'a pas marché.** `getImageProps` pour se passer du runtime de `next/image` (≈ 5 KB) : l'entrée `next/image` importe aussi le composant client, donc le runtime part quand même. On garde `<Image>`.
- **Impact** (build de prod, Chrome for Testing 159) :
  - JS : 163,6 KB référencés par le HTML (+8,3 KB, voir QA), 241,7 KB après le chargement. Le shader d'impression pèse 4,9 KB gzip, SplitText 3,4 KB.
  - Lighthouse mobile : 100 dans les quatre catégories sur `/` et `/fr`, LCP 753 ms, toujours le `<h1>`, TBT 3 à 8 ms. `/work/askar` : 100, LCP 1 128 ms.
  - fps, sur Mac M (Metal), fenêtre visible, scroll de 1 500 px/s à travers les Proofs avec le pointeur qui balaie les cartes : 120 fps stables (l'écran est à 120 Hz) en 1440 et en 390, aussi au ralenti CPU ×4. Pire frame 9,4 ms, 0,2 ms de CPU par frame pour le stage.
  - Mesuré au passage : le stage calculait le débit sur la dernière seconde en mélangeant plusieurs séries de frames, avec les pauses entre elles. Avec les Proofs, qui dessinent en séries courtes, le filet de D-035 baissait le DPR sans raison. Le débit se mesure maintenant dans chaque série.

## D-039

**Les case studies : deux gabarits, des cadres en CSS, des extraits déjà cités, l'ancienne route retirée.** Phase 4, tranche S4. Applique le §/work/[slug] du brief et le §4 du SITEMAP.

- **Le contenu** (`content/case-studies.ts`). Les quatre case studies de l'ancien site (Askar, Brasserie Licorne, FileDrop, Wattwiller) passent dans le modèle typé, rangés dans les sections du gabarit : brief, pour qui, métier, ingénierie, laissé de côté, chiffres, ce que je mesurerais, ce que je ferais autrement. Le texte n'est pas réécrit (Phase 5). Our Future est écrit d'après le CV de décembre 2026 seulement, sans image de l'app (D-008). Un test vérifie qu'il y a un case study pour chaque projet au gabarit complet, et seulement pour eux, avec du texte dans les deux langues. Les chiffres restent dans `content/projects.ts`, chacun avec sa source, affichée sous le chiffre.
- **Les extraits de code.** Seulement les fragments que les case studies citaient déjà : la correspondance par préfixe de Licorne (PHP), la règle cassée exprès de FileDrop, le balisage d'un gabarit Wattwiller. Aucun extrait n'est reconstitué de mémoire. Des extraits plus longs viendront des dépôts en Phase 5.
- **Les cadres.** Les médias sont posés dans un cadre en relief fait de deux ombres internes et d'une ombre portée en CSS (`work.css`), pas dans une vue du stage. Une vue « cadre » coûterait une texture par image pour un relief que l'ombre rend déjà à l'arrêt, et rien n'y bouge. Le hero garde son plan pour le handoff (D-038). En contraste renforcé et en couleurs forcées, le cadre devient une bordure.
- **Next proof.** Un lien vers le projet suivant dans l'ordre des Proofs, le dernier menant au premier. Sous le lien, une barre d'encre se remplit au scroll par une animation CSS pilotée par le scroll (`animation-timeline: view()`), sans script, et simplement tracée là où le navigateur ne la gère pas ou sous reduced motion. Le passage automatique au scroll et le rubber-band sont reportés : ils prennent la main sur le scroll, ce que le brief interdit hors geste explicite, et le lien fait déjà le travail en un clic.
- **L'ancienne route.** `/projects/:slug` redirige en 308 vers `/work/:slug`, testé en Vitest et en e2e. `app/(legacy)/projects`, `components/case-study/` et `lib/case-studies.ts` sont supprimés. La liste des routes legacy dynamiques des rewrites disparaît avec eux.
- **Le SEO.** Un `CreativeWork` par page (créateur : la `Person` de la home), une carte OG par projet, générée par `scripts/make-og.mjs` depuis la page elle-même (36 à 79 KB).
- **Impact** (build de prod, Chrome for Testing 159) :
  - JS : la home ne change pas (163,6 KB référencés par le HTML). Un case study : 160,4 KB référencés, 220,6 KB après le chargement.
  - Lighthouse mobile : 100 dans les quatre catégories sur `/`, `/work/askar`, `/work/brasserie-licorne`, `/fr/work/our-future`, `/work/salpa`. LCP : la photo du hero, 1 278 ms en médiane sur Askar, 1 577 ms sur Licorne ; 753 ms sur Our Future, dont le hero est du texte. TBT ≤ 4 ms, CLS ≤ 0,003.

## D-040

**L'Index : filtres en ancres `:target`, FLIP écrit à la main, images créées à la demande.** Phase 4, tranche S5. Applique le §/work du brief et le §4 du SITEMAP.

- **Les filtres sans JS.** Chaque pill est un lien vers une ancre en tête de liste (`/work#client`). Tant que cette ancre est la `:target`, `work.css` masque les lignes et les années des autres types (`:has(#client:target)`). La page reste une seule page statique par langue, et l'adresse d'un filtre se partage.
  - Alternatives écartées : `?type=client` rend la page dynamique ; `/work/client` entre en collision avec `/work/[slug]`, qui est en `dynamicParams = false`.
  - Avec le JS, l'îlot reprend les mêmes liens : `data-filter` sur la racine, `aria-current`, l'adresse mise à jour par `replaceState`, une région live qui annonce le nombre de projets, et la page ne bouge pas. Lenis glisse vers toute ancre cliquée, même si le clic est `preventDefault` (`anchors: true`). Le clic d'un filtre s'arrête donc à son lien (`stopPropagation`).
  - Lab n'a pas encore de pill : sa liste est vide jusqu'à ce que le Press Room rejoigne l'Index (S6a). Le CSS de Lab est déjà là.
- **Grid / List.** La bascule a besoin du JS, donc ses boutons ne s'affichent qu'avec lui. Le passage d'une disposition à l'autre et chaque filtre déplacent les lignes de leur ancienne place à la nouvelle (FLIP : mesurer, changer, mesurer, animer l'écart en `translate`), sur `ease.reveal` en `duration.ui`. Les lignes qui apparaissent arrivent en fondu. On anime les titres d'année et les lignes, jamais les sections : une ligne dans une section déplacée bougerait deux fois. Pas de plugin Flip, pour la même raison que D-038 : un `translate` par élément suffit. Sous reduced motion, un fondu court de la liste.
- **La vignette.** À la souris, en List seulement, la photo du projet survolé suit le pointeur sur le spring `move`. Elle penche avec la vitesse horizontale, jusqu'à 5°, et se pose dans le cadre en relief des case studies. Aucune image cachée n'est dans le HTML. Le serveur écrit sur chaque ligne les sources optimisées de sa photo (`getImageProps`), et l'îlot crée l'`<img>` au premier survol, ou au passage en Grid. Une première version mettait des `<Image>` lazy dans des boîtes masquées. Sans JS, Chrome ignore `loading="lazy"` et chargeait les 16 photos cachées : la CI, à froid, dépassait les 30 s du test. Elle est absente sous reduced motion, en contraste renforcé et en couleurs forcées.
  - Une première version importait `next/image` et `content/projects` dans l'îlot, ce qui embarquait le texte de tous les projets. Les filtres passent maintenant en prop (−3,3 KB).
- **Deux clics.** « See all work → », puis une ligne. Testé en e2e sur desktop et mobile. Les projets sans page (Epic SaaS, Grilli) ouvrent leur site dans un nouvel onglet, avec l'indication lue par les lecteurs d'écran.
- **Impact** (build de prod, Chrome for Testing 159) :
  - JS : la home référence toujours 163,6 KB dans son HTML. Après le chargement : 248,9 KB (+7,1 KB). C'est le préchargement de `/work` par le lien du chrome, maintenant que la page existe. `/work` : 159,1 KB référencés, 227,7 KB chargés.
  - Lighthouse mobile : 100 dans les quatre catégories sur `/work`, `/fr/work` et `/`. LCP 752 ms (le `<h1>`), TBT ≤ 7 ms, CLS ≤ 0,001.

## D-041

**Le Press Room : des expériences chargées au clic, sur papier, avec leur facture ; `(legacy)` supprimé.** Phase 4, tranche S6a. Applique le §04 du brief et le §2 du SITEMAP.

- **Une page par expérience, rien sur la home.** `/lab` liste les six expériences, `/lab/[slug]` en montre une, les deux en SSG. Chaque page porte un poster (une image de l'expérience) et un bouton « Run the experiment ». Le code de l'expérience n'est importé qu'au clic (`lib/lab/registry.ts`, un `import()` par slug). La section 04 de la home ne montre que trois posters et un lien : aucun script. Une seule expérience tourne à la fois : un module garde celle qui tourne et l'arrête si une autre démarre, et elle se met en pause hors écran et quand l'onglet est caché. Sans JS, on voit le poster, le texte et le budget.
- **Le contrat d'une expérience.** `mount(container, { palette, tier, words })` rend `{ pause, resume, destroy }` (`lib/lab/types.ts`). Les six anciennes expériences (AsciiFluid, PhysicsParticles, GenerativeFlowField, CrystalCanvas, la page de test WebGPU, le piano de l'ancienne 404) y passent, en palette papier : fond `paper`, encre `ink`, le vermillon du sceau en rare accent. Les disques de Physics Particles portent les outils tirés des stacks des projets, à la place des étiquettes de l'ancienne version. Le zoom à la molette est retiré partout : la molette fait défiler la page. Le piano lit `e.code`, donc la rangée du milieu marche en AZERTY comme en QWERTY. La page de test WebGPU perd son bloom et son compteur de fps : le badge remplace le compteur.
  - Le piano était cadré sur deux touches. Le vieux code faisait `scene.add(light).position.set(-5, 3, 5)` : `add()` rend la scène, donc la scène entière était décalée vers la caméra. La lumière est placée à part, et la caméra recule à 13,5 pour que les 18 touches tiennent dans le cadre.
- **Le badge.** fps, KB et palier, mesurés, jamais estimés. KB : le JS gzip chargé après le clic. fps : médiane sur 10 s, fenêtre visible. Sur un Mac Apple silicon à écran 120 Hz, Chrome 159, toutes tiennent les 120 fps de l'écran, et la page le dit.

  | Expérience | KB après le clic | fps | Palier |
  | --- | --- | --- | --- |
  | ASCII Fluid | 4,9 | 120 | low |
  | Physics Particles | 31,3 | 120 | low |
  | Flow Field | 5,8 | 120 | low |
  | Crystal Morphing | 286,2 | 120 | mid |
  | WebGPU Particles | 285,9 | 120 | high |
  | Piano | 187,2 | 120 | mid |

  - **Hors budget, signalé.** Crystal Morphing et WebGPU Particles chargent `three/webgpu`, 286 KB gzip, au-dessus des 200 KB du §9 pour le WebGL. Ce budget vise le WebGL du site, chargé après le LCP sur chaque page. Ici, il ne se charge que sur la page de l'expérience, quand le visiteur clique, et le badge affiche le chiffre. Je le garde, avec D-011. L'autre voie serait de les récrire en WebGL brut, à faire seulement si tu le demandes.
- **Les posters.** `scripts/make-lab-posters.mjs` lance chaque expérience dans Chrome, attend, et capture la scène en JPEG 1584 × 990 (31 à 160 KB). `next/image` les sert en AVIF à la bonne taille.
- **`(legacy)` supprimé.** Plus aucune route, composant ou police de l'ancien site : `app/(legacy)`, `components/{providers,layout,ui,analytics,sections}`, les anciens composants du lab, les polices PP (7 fichiers OTF), la carte en points et les SVG de démarrage. `/donut` et `/performancetest` redirigent en 308 vers `/lab/donut` et `/lab/webgpu-particles`. La 404 globale devient une page papier simple, en attendant S11.
  - Dépendances retirées : `@react-three/fiber`, `@react-three/drei`, `next-themes`, `svg-dotted-map`, `framer-motion`, `tailwind-merge`, `clsx`. `@types/matter-js` passe en dev, et `@types/three` arrive en dev (il venait de R3F).
- **Impact** (build de prod, Chrome for Testing 159) :
  - Build : 48 fichiers JS, 2 684 KB bruts, 796 KB gzip, CSS 22 KB gzip avant ; 50 fichiers, 2 602 KB, 769 KB gzip, CSS 10 KB gzip après. Les six expériences y sont incluses. `node_modules` : 609 Mo → 481 Mo.
  - Home : 163,7 KB référencés par le HTML, 249,0 KB au `load` (+0,1 KB). `/lab` : 157,4 KB référencés, 232,6 KB au `load`. `/lab/donut` : 159,9 KB, puis 232,6 KB.
  - Lighthouse mobile : 100 dans les quatre catégories sur `/`, `/lab`, `/fr/lab`, `/lab/donut` et `/lab/ascii-fluid`. Le LCP de `/lab` et des pages d'expérience est le poster : 2 056 ms en lazy, 1 053 ms une fois préchargé (`preload` de `next/image`, le premier poster seulement). Sur `/lab`, les cartes étaient des `<h3>` sous le `<h1>` (A11y 98) : elles sont des `<h2>` sur cette page.

## D-042

**Press Room, suite : B et C deviennent des expériences, les particules partent, Lab rejoint l'Index ; Immersive Garden suivi au plus près.** Phase 4, tranche S6b, 19 décembre 2026.

- **Les particules WebGPU sont retirées.** Ta décision après D-041 : Crystal Morphing reste avec ses 286 KB au clic, WebGPU Particles part. `/performancetest` redirige maintenant vers `/lab`. `/lab/webgpu-particles` n'a existé que sur la branche, donc pas de redirection pour elle.
- **B et C, des reliefs.** `/lab/ink-diffusion` (B) et `/lab/typeset` (C) tournent sur le moteur du hero, sur le canvas du site, et pas dans une scène à part : leur page montre le nom en relief dans un cadre, sous le titre de l'expérience (le nom y est un `<p>`, le `<h1>` est le titre). Ils se chargent après la page, comme sur la home, et sans JS ou en palier low le nom reste encré en CSS. Le panneau de prototype (`PrototypeOverlay`, `ProtoNotes`) et les pages `/lab/hero-b` et `/lab/hero-c` sont supprimés, ainsi que `/lab/hero` du `robots.txt`.
  - Coût propre, en plus de ce que toute page charge après le `load` : Ink Diffusion 26,4 KB gzip, Typeset 23,6 KB. Les deux tiennent 120 fps (écran 120 Hz). `three/webgpu` n'est chargé nulle part sans clic (D-011) : Ink Diffusion parle à WebGPU directement.
- **La Lab note LazyMotion**, sur `/lab#lazymotion`, avec les chiffres de l'audit de juin 2026 (`PERF_AUDIT_RESULTS.md`, retiré du dépôt depuis) : 328 → 336 KB gzip, annulé. Les Errata (S7) y renverront.
- **Lab dans l'Index.** Les sept expériences ont leur ligne sous 2026 et le filtre Lab (7), avec leur poster en vignette. All passe de 9 à 16 lignes. Le modèle de l'Index devient `content/work-index.ts` : une ligne vient d'un projet ou d'une expérience.
- **Immersive Garden.** La règle « on ne clone rien d'Immersive Garden » avait été ajoutée par erreur, d'après toi. Le style d'Immersive Garden est donc suivi au plus près : fond plâtre, bas-reliefs 3D en lumière rasante, curseur qui pilote la scène. Leur code, leurs modèles, leurs textures et leurs textes ne sont pas repris : ce sont leurs œuvres, et ce site doit tenir par lui-même. CLAUDE.md et ART_DIRECTION sont à jour. Le hero en 3D fera l'objet de sa propre tranche.

## D-044

**Les Errata : quatre cartes empilées, une correction d'imprimeur tracée sur chaque titre.** Phase 4, tranche S7 (issue #9), 20 décembre 2026.

- **Ce que c'est.** La section 05 de la home, après le Press Room. Les quatre errata du brief, dans son ordre, chacun en trois temps : ce que je pensais, ce qui s'est passé, ce que j'en ai tiré. Chaque carte renvoie à la page qui raconte l'histoire en entier : l'étude de cas Licorne (les 1 501 lignes), la nouvelle Lab note `/lab#decorative-map` (TBT de 2 386 à 9 ms), la Lab note LazyMotion, l'étude de cas FileDrop (le test de sécurité).
- **Les faits.** Uniquement ceux du brief, des études de cas, de la note LazyMotion et de `PERF.md` (commit `b2029ba`, septembre 2026, retiré du dépôt depuis) pour la carte décorative : 1 881 cercles, 79 % du DOM, tâche de 2 485 ms, TBT desktop 2 386 → 9 ms, mobile 9 755 → 448 ms, 2 392 → 560 éléments. Un test Vitest vérifie que chaque lien vise une étude de cas ou une note qui existe.
- **Les marques.** Un deleatur (barré qui finit en boucle) sur « 1,501 lines » et « LazyMotion », un barré sur « my JavaScript », un caret sous « never » : quelque chose manquait, le passage en rouge. SVG en vermillon (`--color-seal`, jamais du texte), `aria-hidden`. Elles sont déjà tracées dans le HTML du serveur : sans JS et sous reduced motion, elles sont là. Avec JS, celles sous la ligne de flottaison sont effacées puis tracées par `stroke-dashoffset` à l'entrée, en `duration.reveal` et `ease.reveal`, la boucle du deleatur `proofMarks.followOn` (0,5 s) après son trait. `vector-effect: non-scaling-stroke` est écarté : avec lui, Chrome pose les tirets en pixels d'écran et `pathLength` ne couvre plus le tracé.
- **La pile.** `position: sticky`, chaque carte s'arrête 1,25 rem plus bas que la précédente et la suivante la recouvre. Seulement si l'écran fait au moins 48 rem de large et 46 rem de haut, pour qu'une carte entière tienne ; ailleurs, une simple colonne. Pas de script de scroll.
- **Écarté.** Les marques posées sur des mots qui passent à la ligne (le SVG se déformerait) : chaque phrase marquée est en `white-space: nowrap` et courte. Un Depth Stack avec mise à l'échelle des cartes recouvertes : il faudrait un script de scroll ou les scroll-driven animations, pour un gain faible.
- **Impact** (build de prod, Chrome for Testing 159, A/B contre `b3be931`, mêmes scripts) :
  - JS de la home : +0,3 KB gzip au `load` (161,6 → 161,9 KB avec ce script, l'îlot ErrataMarks).
  - HTML de la home : 11,5 → 16,0 KB gzip (le texte des cartes, deux fois : dans le HTML et dans le payload RSC).
  - Lighthouse mobile : 100 partout sur `/` et `/fr`, 5 runs chacun. **LCP 753 → 903 ms**, toujours le `<h1>`. Les +150 ms sont un aller-retour simulé de Lighthouse : le document dépasse la première fenêtre TCP (≈ 14,6 KB), et le simulateur attend tout le document. Dans un vrai navigateur, le `<h1>` est dans les premiers paquets. Sous le budget de 2,0 s ; le footer et le menu à venir ajouteront eux aussi du HTML. Signalé, pas corrigé : couper du texte réel pour repasser sous la fenêtre serait contraire au brief.

## D-045

**Le footer : le nom qui s'étire au bout de la page.** Phase 4, tranche S11 (en partie), 20 décembre 2026.

- **Ce que c'est.** Le mécanisme du footer de normalisboring.es, sans leur marque, leur texte, leur police ni leur code : « NGUYỄN MINH » en capitales Fraunces, sur toute la largeur, et chaque lettre s'allonge vers le bas, chacune de sa propre longueur (la deuxième le plus, certaines presque pas), à mesure que la page arrive au bout. Le mot vient de SITEMAP §6 et de l'issue #13 (« wordmark géant »). Au-dessus, à droite : les pages, l'email, les CV EN et FR. En bas : « © {année} Nguyễn Minh · Hanoi » et GitHub, LinkedIn, Instagram. Monté dans le layout `(site)`, sous `<main>`, sur toutes les pages.
- **Comment (révisé le 21 décembre, après comparaison avec la référence).** Une lettre qui s'étire est dessinée trois fois, avec un `clip-path` : le glyphe au-dessus d'une bande fine, qui ne bouge pas ; la bande, étirée en `scaleY` depuis son bord haut ; et le glyphe sous la bande, descendu de la même longueur en `translateY`. La bande est choisie lettre par lettre, à une hauteur où chaque bord qui la traverse est vertical : chaque glyphe a été dessiné à 1000 px sur un canvas, et on garde la plus longue suite de lignes dont l'alpha varie de 6/255 au plus. Les lignes sont identiques, donc l'étirement donne des barres droites et parallèles, sans marche. G s'étire par ses flancs à mi-hauteur, U par ses fûts juste au-dessus de la panse, Y par son fût, Ễ par son fût entre les bras, I et H par leurs fûts. N et M ne bougent pas : une diagonale traverse chacune de leurs lignes (la première version coupait toutes les lettres à la même hauteur et faisait des escaliers sur N, M et Ễ). Les longueurs sont très différentes d'une lettre à l'autre, et les plus longues dépassent la place réservée sous le nom : elles sont coupées là, comme dans la référence qui sort de l'écran. Le bas du glyphe démarre 0,03 em au-dessus de la bande et recouvre la jonction : sur téléphone, la bande du U fait moins d'un pixel et laissait un trait clair. Un seul paramètre bouge : `--stretch` sur le `<p>`, écrit par un ScrollTrigger (de l'entrée du nom dans l'écran jusqu'au bas de la page), que Lenis pilote comme partout. GSAP n'est chargé qu'à l'approche du footer. Bandes, longueurs, allongement max (2,2 em desktop, 3,6 em téléphone), place réservée (1,6 et 2,8 em) et easing sont dans `lib/motion.ts` (`footerStretch`).
- **Le point rond sur le I.** C'est le curseur d'encre du site (D-034), un point de 8 px qui suit la souris : il passait sur le I au moment de la capture. Rien dans le footer ne dessine de point.
- **Alternatives écartées.**
  - `scaleY` de la lettre entière depuis le haut : les empattements et le tilde deviennent des pavés, et l'œil lit une déformation plutôt qu'une lettre qui s'allonge.
  - Étirer toute la moitié basse : même défaut sur les pieds, mais plus discret ; moins proche de la référence.
  - SVG ou canvas : un rendu en plus et du texte qui n'est plus du texte, pour le même résultat.
  - CSS scroll-driven animations (`animation-timeline`) : zéro JS, mais pas dans tous les navigateurs visés, et pas sur la même horloge que Lenis et le reste du site.
  - `will-change: transform` sur les copies : refusé. Le compositeur étirerait la bande en bitmap (×40) : marches sur les diagonales de N et M, et bord flou en bas de la bande. Sans lui, Chrome repeint le texte vectoriel à chaque frame, dans une zone petite.
- **Accessibilité et repli.** Le nom est lu une fois, en `lang="vi"`, par un `<span class="sr-only">` ; les lettres visibles sont `aria-hidden`. Le serveur envoie l'état final (étiré) : c'est ce qu'on voit sans JS et en reduced-motion, sans aucun mouvement. Le footer réserve la place de la plus longue lettre et `overflow-y: clip` garde le reste : la hauteur de la page ne change jamais (vérifié en e2e). Le focus visible est celui du site.
- **Pas encore fait (S11).** Le relief embossé du wordmark (vue « texte en relief » sur le canvas), le gradient ASCII vietnamien sous le curseur et le bouton Backstage (S12) restent à faire. Le chrome fixe du bas passe sur les lettres pendant le scroll ; à la fin, il tombe dans la bande réservée sous la ligne du ©.
- **Impact** (build de prod, Chrome for Testing 159, gzip des scripts référencés par le HTML) :
  - Home : 200,6 → 201,4 KB (+0,8 KB). `/work` : 197,4 → 198,4 KB. HTML de la home : 11,3 → 12,0 KB gzip. Aucune dépendance ajoutée.
  - Lighthouse mobile sur `/` (un run) : Perf 96, A11y 100, BP 100, SEO 100, CLS 0, TBT 0 ms.
  - Scroll à travers le footer, 1440 × 900 : médiane 16,7 ms par frame, p95 16,8 ms, CPU ×1 et ×4.

## D-046

**Le menu devient un tiroir à droite qui pousse la page.** Demande du 20 décembre 2026, d'après le comportement du menu d'inversa.com (le geste seulement : ni leur texte, ni leur logo, ni leurs couleurs, ni leur code).

- **Le geste.** « Menu » ouvre un panneau sur le bord droit, large de la moitié de la fenêtre à partir de 768 px et de toute la largeur en dessous. Au même moment, la page, le chrome fixe et le calque du canvas (`.stage`) glissent vers la gauche de la largeur du panneau. Le bord du panneau suit le bord de la page, et son contenu prend 30 % de retard (`drawer.lag`) : il paraît découvert, comme s'il était sous la page depuis le début. La page poussée s'assombrit (`--drawer-dim`, encre à 40 %), un filet `--color-rule` marque la jointure. « Menu » s'efface et « Close » apparaît à la même place, dans le panneau. On ferme par « Close », Échap ou un clic sur la page assombrie, et tout revient par le même chemin.
- **Le contenu.** Les quatre liens en Fraunces, empilés, de 44 px sur téléphone jusqu'à 136 px, avec leur numéro en mono. Puis l'email, les deux CV et les autres sites en mono 12 px, et une ligne `© année Nguyễn Minh · Hanoi`. Aucun nouveau texte : tout vient de `lib/i18n` et de `content/site.ts`.
- **Panneau `--paper-raised` plutôt qu'encre.** ART_DIRECTION §3 donne `--paper-raised` au menu, et un panneau noir se confondrait avec le mode Backstage. La page assombrie à côté suffit à faire du panneau la surface éclairée.
- **Le mouvement.** Tout part de l'état `[open]` du `<dialog>` en CSS : `translate` seulement, sur `ease.page`, en `duration.drawer` (0,8 s, nouveau token qui remplace `sheet`). Pas de GSAP : les transitions CSS démarrent dans la même frame pour la page et le panneau, et il n'y a rien à charger. Au repos, la page est en `translate: none`, donc elle ne devient jamais un bloc conteneur pour ses enfants fixes quand le menu est fermé.
  - **Le canvas.** `lib/stage/stage.ts` mesurait les vues en `r.left + scrollX`. Avec le calque poussé, ce calcul aurait compté le décalage deux fois. Il mesure maintenant depuis le calque (`r.left - host.left`), ce qui revient au même au repos et reste juste pendant la poussée. Une lecture de `getBoundingClientRect` de plus par frame, et seulement quand le stage dessine.
- **Accessibilité.** Le `<dialog>` modal garde ce qu'il donnait déjà : piège du focus, page inerte, Échap, retour du focus sur le bouton. Le bouton porte `aria-expanded` et `aria-controls`. Lenis est arrêté par `lib/scroll-lock` et la position de scroll ne bouge pas ; `scrollbar-gutter: stable` évite que la page s'élargisse quand sa barre disparaît. En reduced-motion, rien ne pousse : le panneau apparaît en fondu de 200 ms. En reduced-transparency et en contraste renforcé, le voile devient encre pleine. Sans JS, la nav visible du header reste.
- **Alternatives écartées.** Garder la feuille qui tombe du haut (D-033) : c'est ce que la demande remplace. Pousser un seul conteneur qui envelopperait tout le site : il faudrait déplacer le chrome fixe et le canvas dedans, et un `transform` sur un ancêtre casse tous les `position: fixed`. Un panneau posé par-dessus sans pousser : le geste demandé est justement la poussée.
- **Impact** (build de prod, gzip des scripts et feuilles référencés par le HTML) :
  - Home : JS 200,6 KB avant, 200,6 KB après (660,2 → 660,3 KB bruts). CSS 9,9 → 10,5 KB. HTML 71,6 → 72,8 KB (le nouveau balisage du panneau). `/work` : JS 197,4 KB des deux côtés.
  - Tests : e2e 147 passés, 2 ignorés (desktop et mobile). Vitest 133 passés.

## D-047

**Footer en relief, glow ASCII vietnamien, bouton Backstage, relief du menu et 404 « Erratum ».** Phase 4, tranche S11 (issue #13), 21 décembre 2026. La branche contient aussi le footer qui s'étire (D-045, PR #29) et le tiroir à droite (D-046, PR #30).

- **Le wordmark en relief.** Une vue de plus sur le canvas partagé (`lib/relief/footer.ts`), chargée après le `load`, à l'idle, quand le footer approche. Le même shader que le hero, avec trois options ajoutées à `RELIEF_GLSL` sans rien changer pour le hero : `RAISED` (la plaque sort du papier au lieu d'y entrer : le hero est pressé, le footer embossé), `EDGE_FADE` (fibres, dent et nacre s'effacent sur les quatre bords, la vue ne touche pas les bords de la page) et `FIELD_WARP`.
  - **Étirement et relief ensemble.** Le champ de distance est construit une seule fois, sur le nom sans étirement. Le shader fait l'étirement à l'envers : pour chaque pixel, il cherche où il était sur la lettre normale, avec les mêmes bandes par lettre, les mêmes longueurs et le même `--stretch` que le CSS (`lib/footer/stretch.ts`, testé). Rien n'est recalculé au scroll : une frame redessinée, 0,1 à 0,7 ms de CPU. `ReliefScene.buildFrom` sépare la construction du relief de la rastérisation du hero.
  - Écarté : reconstruire le champ à chaque pas de scroll (un worker et une SDF par frame), ou un relief fixe à l'état final (il ne suivrait plus l'étirement).
  - Palier low, pas de WebGL, reduced motion, contraste renforcé ou échec : les lettres d'encre du DOM restent, comme avant.
- **Le glow ASCII.** Des lueurs dessinées en voyelles vietnamiennes (`a ă â đ e ê o ô ơ u ư`, de la plus simple à la plus chargée) derrière le nom, à l'encre à 20 %. L'idée vient du Gradient ASCII de React Bits (licence MIT + Commons Clause, vérifiée) ; le code est écrit de zéro, rien n'est copié. Texte du DOM, une ligne par rangée, construit côté client à l'approche du footer : rien dans le HTML du serveur, rien sans JS. Avec une souris, le pointeur éclaire les lettres autour de lui, et le bouger les brouille 12 fois par seconde sur une tache de 120 px, puis elles reviennent en 0,9 s ; seules les rangées touchées sont réécrites, et la boucle s'arrête quand tout est revenu. Tactile et reduced motion : le glow fixe. Hors écran : en pause. Valeurs dans `lib/motion.ts` (`footerAscii`).
  - Écarté : le glow dans le shader du footer (il disparaîtrait en palier low, alors qu'ART_DIRECTION le garde fixe sur mobile) ; un second `<canvas>` 2D (la règle du canvas unique).
- **Le chrome du bas.** Quand les grandes lettres passent sous « See all work » et l'horloge, ces deux coins s'effacent (`html[data-footer-under]`, opacité et `visibility`), puis reviennent quand les lettres sont passées. Un lien qui a le focus reste visible. Le footer glisse maintenant avec la page quand le tiroir s'ouvre (`.site-footer` ajouté aux calques poussés).
- **Le bouton Backstage.** Dans la ligne du ©. `lib/backstage.ts` ne fait que poser `data-theme="backstage"` sur `<html>` et le garder dans `localStorage` (`relief:backstage`), avec un événement `backstagechange` pour ce qui lit les couleurs hors CSS (le relief du footer relit son papier et son encre). Le choix gardé est rétabli à l'hydratation : un flash est possible, la tranche S12 (#14) ajoutera le script avant peinture, la touche B et le vrai mode. Sans JS, le bouton est caché.
- **Relief des liens du menu.** Le tiroir est dans le top layer, au-dessus du canvas partagé : le relief y est fait en CSS. Le lien survolé sort du papier, éclairé depuis le pointeur : un liseré clair du côté de la lumière, une ombre de contact et une ombre portée chaude de l'autre côté, et un pixel de soulèvement. `Menu.tsx` écrit seulement la direction de la lumière (`--lamp-x`, `--lamp-y`). Clavier : lumière en haut à gauche. Reduced motion : la lumière sans le soulèvement ni la transition. Contraste renforcé : rien.
- **La 404 « Erratum ».** « This page was never printed. » imprimé en trois plaques mal repérées (gris, vermillon, encre en `multiply` par-dessus), que la souris écarte un peu plus (6 px au plus, `erratum` dans `lib/motion.ts`). Liens vers la home, `/work` et `/lab`. Une seule page statique pour les deux langues : le serveur ne peut pas les distinguer ici, donc les deux sont dans le HTML et une ligne de script montre le français sous `/fr`. Sans JS, les deux s'affichent. Toujours sans `next/font` ni feuilles du site (D-021). Les yeux d'encre (bonus) ne sont pas faits.
- **Impact** (build de prod, Chrome for Testing 159, gzip des scripts référencés par le HTML) :
  - Home : 200,9 → 203,6 KB (+2,7 KB : glow, bouton, garde du chrome). Le relief du footer est un chunk à part de 13,0 KB gzip, chargé après le `load`, quand le footer approche : dans le budget WebGL de 200 KB. CSS 10,8 → 11,2 KB. 404 : 181,1 KB de JS (le runtime de Next, inchangé), HTML 1,6 → 2,6 KB.
  - Scroll à travers le footer, 1440 × 900, relief actif : médiane 16,6 ms par frame, p95 17,7 ms. Pointeur qui bouge sur le footer : 60 fps, 0,1 ms de CPU par frame pour le stage.
  - Tests : Vitest 144, e2e 188 passés et 5 ignorés (souris ou tactile seulement). Lighthouse : à mesurer par toi.
## D-048

**La vitrine sans couture : une liste en parallaxe sur trois plans, un changement de page qu'on ne sent pas, et une boucle qui ramène aux Proofs.** Référence : thomasmonavon.com. Étend D-038 et D-039 sans les réécrire.

- **La liste en parallaxe** (`lib/proofs/parallax.ts`). Chaque Proof a trois plans, calculés à partir d'une seule mesure de la carte :
  - la carte et son titre, à sa profondeur sur le mur (0, 6 ou 12 %, inchangé) ;
  - la boîte du média, qui traîne derrière le titre (3,5 % de l'écart au centre, 12 px au plus, moins que l'espace au-dessus du titre) ;
  - la photo, agrandie de 12 % et qui glisse dans sa boîte, sur tous les écrans (sur mobile, c'est le seul plan qui bouge).
  - Seuls la `<figure>` et la photo bougent dans la carte : une transformation sur un parent du titre rétrécirait le `::after` du lien, donc la zone cliquable de la carte.
  - Le shader d'impression reçoit le même cadrage (`uPan`), donc la trame et la photo du DOM sont coupées pareil. La parallaxe démarre à l'hydratation, sans attendre le stage, pour qu'une feuille qui revient se pose là où la carte va rester. Une seule instance par carte, partagée par la boucle simple et les vues du stage.
- **Le changement de page** (`lib/handoff.ts`). Au clic : le média et le titre sont copiés dans des feuilles fixes, et un voile du papier de la page couvre le reste (0,3 s, courbe `page`). La route change sous le voile, donc le saut de scroll et la nouvelle mise en page ne se voient jamais. Puis le média vole jusqu'au hero, le titre jusqu'au `<h1>`, et le voile se lève (0,6 s). Le tout tient dans `duration.page`.
  - Le titre : au départ, une copie du texte de la carte ; à l'atterrissage, elle est remplacée par une copie du `<h1>` réduite sur la place du titre de départ (FLIP), qui arrive nette dans la typo exacte de la page. Si les deux textes n'ont pas la même forme (un retour à la ligne), le titre fait un fondu au lieu de voler.
  - La cible est relue à chaque frame : un scroll ou la parallaxe pendant le vol ne la décalent pas. Le cadrage de la photo dans la feuille rejoint celui de la cible.
  - La molette et le toucher sont retenus pendant le changement, puis jusqu'à ce que la molette se taise (1,5 s au plus) : l'inertie ne fait pas défiler la nouvelle page au-delà de sa carte. Capture sur `window`, avant Lenis.
  - Le focus va au `<h1>` de la case study, ou au lien de la carte au retour. L'anneau n'apparaît que si le changement est parti du clavier (`focusVisible`). L'annonceur de route de Next lit le titre de la page.
  - Toujours des liens : `onNavigate` de `next/link` lance la sortie puis `router.push`. Un clic avec modificateur, un nouvel onglet ou l'absence de JS donnent une navigation normale. Sous reduced motion : pas de feuilles, le voile fait un fondu de 0,2 s.
- **La boucle** (`components/work/LoopBack.tsx`, `NextProof`). Sous le Next proof, une piste de 1,6 hauteur d'écran : la photo du projet suivant monte et grandit, une barre d'encre se remplit. Arrivé au bout par la molette, le toucher ou le pointeur, une attente de 0,45 s (la fin de la barre), puis la photo et le titre volent jusqu'à leur carte sur la home, centrée, à l'adresse `/#proof-<suivant>`. Une entrée d'historique : Back ramène à la fin de la case study.
  - Jamais au clavier : une touche annule, End ou Espace ne déclenchent rien. Remonter ou Échap annulent aussi. Après un Back qui restaure le scroll au bout de la piste, rien ne part tant que le lecteur n'est pas remonté sous 90 %.
  - La piste est `aria-hidden` et masquée sans JS et sous reduced motion. Les liens restent : le projet suivant, « All Proofs » (même trajet, en un clic) et « All work ».
  - D-039 avait reporté le passage automatique parce qu'il prend la main sur le scroll. Ici, il ne part qu'au bout d'un geste explicite, s'annule, et a toujours son lien : c'est ce qui le rend acceptable.
- **Alternatives écartées.**
  - `experimental.viewTransition` / `<ViewTransition>` : déconseillé en prod par Next 16.2, et absent de React 19.2 stable (CLAUDE.md).
  - GSAP Flip : deux éléments à déplacer d'un rect à un autre, une boucle rAF et WAAPI suffisent ; le module part avec la home et reste sans GSAP.
  - Naviguer tout de suite et animer par-dessus l'ancienne page : la nouvelle page apparaît d'un coup sous la feuille, c'est la coupure qu'on veut cacher. On attend 0,3 s que le voile couvre, ce qui reste sous les 150 ms d'INP (le voile peint dès la première frame).
  - Une boucle vers `/work` : la home montre les Proofs avec leurs photos, la feuille a une carte où se poser.
- **Impact** (build de prod, Chrome for Testing 159, Mac M, écran 120 Hz) :
  - JS référencé par le HTML, gzip, mesuré sur `.next` : `/` 200,6 → 203,2 KB (+2,6) ; `/work/askar` 198,8 → 202,0 KB (+3,2) ; `/work` inchangé (197,5). Aucune dépendance ajoutée.
  - fps pendant le scroll de la liste, le changement de page, la piste et l'atterrissage : 118 à 120 en moyenne (l'écran est à 120 Hz). Pire frame 16,7 ms au changement de route, 34 ms une fois au moment du `push` de la boucle.
  - LCP : toujours le texte du `<h1>` sur `/`. CLS ≤ 0,0002 sur `/` et `/work/askar` (1440 et 390), la piste est sous le pli et masquée quand elle ne sert pas.
  - e2e : 155 tests verts, dont `e2e/showcase.spec.ts` (parallaxe, focus, boucle à la molette, clavier sans effet, Back sans redéclenchement, reduced motion, sans JS).
- **À noter pour le footer.** La boucle se déclenche à la fin de sa piste, quoi qu'il y ait après. Si le footer « Boring » passe dans le layout, il faudra soit l'omettre sur les case studies, soit mettre la piste après lui.
## D-049

**Le Contact : l'adresse est le bouton, le CV à un clic, sans livre d'or.** Phase 4, tranche S10, 20 décembre 2026.

- **L'email.** L'adresse en grande serif est un vrai lien `mailto:`. Avec JS, un clic simple la copie : `press` à 0,97, la coche se trace en `duration.ui` sur l'easing des reveals, et une région `aria-live="polite"` lit « Email address copied ». « Copy » revient après `copyFeedback.hold` (2,4 s, dans `lib/motion.ts`) et la coche repart par le même chemin. Un clic avec Cmd, Ctrl, Shift ou Alt garde le comportement du lien. Si le presse-papiers manque ou refuse, la messagerie s'ouvre. Un lien « Open in your mail app » reste à côté pour ceux qui la préfèrent.
  - Options écartées : un `<button>` à côté de l'adresse en texte (deux cibles pour une même action, et rien sans JS) ; un `<button>` seul (sans JS, plus d'email du tout).
  - Sans JS, le libellé « Copy » est masqué (`html:not(.js)`), et le texte pour lecteur d'écran « (Copy) » n'est rendu qu'après l'hydratation : le lien ne promet pas une copie qu'il ne peut pas faire.
  - En reduced motion, la coche est là d'un coup (ART_DIRECTION §8).
- **Le CV.** Deux liens directs vers les PDF (D-006), celui de la langue de la page en premier, avec le style `outline` de `Button` (`buttonClasses`, exporté pour l'occasion).
- **L'horloge.** « It's 22:19 in Hanoi. I usually reply within 24 hours. » La phrase du brief §08. `useHanoiTime` est sorti de `HanoiClock` et sert aux deux. Avant l'hydratation et sans JS, la phrase devient « I live in Hanoi (GMT+7). » : jamais de `--:--` dans une phrase. Le délai de 24 heures vient du brief, pas du CV : à confirmer.
- **Le badge** reprend D-006 mot pour mot, avec un point vermillon, le seul accent de la section (un point, pas du texte). En français : « Auparavant chez Izhak Interact · Disponible dès maintenant ». Sous l'horloge, « Remote, full-time or freelance. », d'après D-006.
- **Analytics.** `contact_click` porte maintenant `method: 'copy' | 'mailto'` au lieu de `'email'`, pour distinguer la copie de l'ouverture de la messagerie. `cv_download` porte la langue du CV. Le suivi passe par deux îlots : `CopyEmail` et `TrackedLink`, un `<a>` qui envoie un événement au clic. Le reste de la section est du HTML serveur.
- **Pas de livre d'or** (D-009).
- **Impact** (build de prod, gzip des scripts référencés par le HTML de la home, A/B contre `redesign/relief`) : 200,1 KB avant, 200,8 KB après (+0,7 KB), sur `/` comme sur `/fr`. Ce compte gzip chaque fichier au niveau 9 ; il diffère de la colonne « JS HTML » de QA.md, mais l'écart A/B est le même. Aucune requête réseau de plus. Lighthouse : à lancer par toi.
## D-050

**06 Route : Strasbourg → Hanoï, épinglée en `position: sticky`, avancée par ScrollTrigger.** Phase 4, tranche S8, 21 décembre 2026.

- **La distance est calculée.** `lib/geo/distance.ts` (haversine sur la sphère de rayon moyen IUGG, 6 371,0088 km, testée sur l'équateur, les antipodes, Paris-Londres) donne 8 841 km entre les centres de Strasbourg (48°35′N 7°45′E) et de Hanoï (21°01′42″N 105°51′15″E), cohérent avec le ≈ 8 840 km du PRD. `content/route.ts` arrondit, la page n'a aucun chiffre écrit à la main.
- **La ligne.** Un grand cercle (interpolation sphérique, 65 points) sur une équirectangulaire de parallèle standard au milieu du cadre, avec une grille de 10° en un seul `path`. Pas de côtes. Le SVG fait 7 éléments ; la limite de 200 points est dans `lib/geo/route.ts`, testée en Vitest et en e2e.
- **Les jalons** viennent du CV de décembre 2026 seulement, chacun avec sa source : BUT MMI (sept. 2021, Strasbourg), BDR Thermea (sept. 2022, « France » : le CV ne donne pas la ville), Viettel Network (avr. 2024, Hanoï), Izhak Interact et Ynov (sept. 2024, Strasbourg), Hanoï (2026, sans mois : le CV dit seulement « Based in Hanoi »).
- **Le pin.** Alternatives : `pin: true` de ScrollTrigger, ou `position: sticky` + ScrollTrigger pour la progression. Choix : sticky. Le pin de ScrollTrigger enveloppe la section dans un `pin-spacer` que React ne connaît pas et ajoute sa hauteur après coup ; le sticky laisse le DOM tel que le serveur l'a rendu, et la page garde une hauteur réelle : molette, trackpad, clavier (Espace, PageDown, flèches) et ancres traversent la section comme les autres, avec Lenis ou sans. La section grandit (`--route-length` = écran + 1,5 px de scroll par px de déplacement latéral, au moins 1,6 écran) une fois la page au repos ; si elle est au-dessus de l'écran à ce moment, la page défile d'autant dans la même frame, donc pas de décalage visible.
- **Le scrubber** (`<input type="range">`, pouce de 22 px dans une cible de 44 px) déplace le scroll de la page, pas les jalons : tout ce qui bouge le scroll bouge la même chose. Au clavier il va de jalon en jalon (flèches, PageUp/Down, Home, End), avec `aria-valuetext`. Il n'existe qu'en mode épinglé : sur téléphone la colonne se parcourt au doigt, un curseur hors de l'écran n'aiderait pas.
- **Les horloges.** Les décalages sont lus dans les données de fuseau du navigateur (`lib/geo/time.ts`) : Strasbourg est UTC+1 l'hiver et UTC+2 l'été, le brief disait UTC+1 → UTC+7. L'horloge de la ville du jalon en cours passe à l'encre.
- **Téléphone, reduced motion, sans JS.** La colonne du serveur : la ligne entière, la distance finale, les jalons le long d'un filet. Sur téléphone sans reduced motion, la ligne et les km se jouent une fois (1,1 s, courbe `reveal`) quand la carte entre.
- **Impact** (build de prod, Chrome for Testing 159, A/B sur ce worktree) : JS référencé par le HTML de la home, 205 076 → 206 884 octets gzip (+1,8 KB : `RouteMotion` et `RouteClocks`). GSAP et ScrollTrigger sont ceux que `ScrollProvider` charge déjà après le `load`. Traversée à la molette avec Lenis, headless 1440 × 900 : 60 fps, frame max 16,8 ms, aucune frame > 20 ms. Lighthouse : à mesurer par toi.
## D-051

**Le Colophon : le sceau à la place du portrait, un About tiré du CV, des métriques mesurées chez le visiteur, l'ancien site face au nouveau.** Phase 4, tranche S9, issue #11. Applique le §07 du brief, la ligne 07 d'ART_DIRECTION §8 et D-007, D-008.

- **Section 07, ancre `#about`** (SITEMAP §3), après le Press Room. Les tranches 05 Errata et 06 Route s'inséreront avant elle.
- **Le sceau NM tient lieu de portrait** (D-008, mise à jour du 17 décembre), avec la légende « My seal, until there is a portrait. ». Le portrait en halftone et relief reste à faire quand la photo existera.
- **L'About** : quatre paragraphes à la première personne, uniquement des faits du CV de décembre 2026 et du brief §1 (Strasbourg puis Hanoï, Izhak Interact jusqu'en septembre 2026, BDR Thermea, BUT MMI, master Ynov, trois langues, disponible en remote). Passés au skill humanizer, sans tiret cadratin. Lien vers le CV de la langue de la page.
- **Les stats « 4 · ~60 · 9 »** viennent de `content/site.ts` (D-007) et sont dans le HTML serveur à leur valeur. Le « rolling counter » ne compte jamais depuis 0 : `StatRoll` descend sous la ligne de base un chiffre encore sous la ligne de flottaison à l'hydratation, puis le remonte à son entrée dans le viewport (`duration.reveal`, `ease.reveal`, `duration.stagger` entre les trois). Reduced motion : fondu. Sans JS : texte simple.
- **« Set in / Built with / Printed at ».** Polices et stack réelles (`app/[lang]/layout.tsx`, `package.json`). « Printed at » affiche dans le HTML serveur les chiffres du dernier passage en labo de QA.md (S6b : LCP 753 ms, 247,6 KB chargés ; 60 fps est le budget, pas une mesure), comme le veut ART_DIRECTION pour le no-JS. Côté client, `PrintedAt` les remplace par ceux du visiteur :
  - fps : `requestAnimationFrame` compté par fenêtres d'une seconde, seulement quand la section est à l'écran ; un trou de plus de 500 ms (onglet caché) relance la fenêtre au lieu de compter des images lentes. Un écran 120 Hz affiche 120.
  - LCP : `onLCP` de `web-vitals` 6.2.3 avec `reportAllChanges`.
  - JS : somme des `encodedBodySize` des scripts de Resource Timing (compressés, chaque URL une fois), en KB de 1 024 octets comme QA.md.
  - Une valeur que le navigateur ne sait pas mesurer garde la valeur labo, suivie de « (lab) ». Les chiffres ne sont pas une live region : ils changent chaque seconde.
- **`web-vitals` : 3,3 KB gzip pour le paquet entier, 1,9 KB pour le chunk qui ne contient que `onLCP`** (`lib/colophon/vitals.ts`). Sous les 30 KB, donc ajouté sans demander. Il ne se charge qu'après le `load`, un moment idle, et quand la section approche du viewport : jamais sur le chemin du LCP. Un e2e vérifie qu'aucun script référencé par le HTML ne contient `largest-contentful-paint`. Alternative écartée : `useReportWebVitals` de Next, qui importe sa copie de web-vitals en statique dans le bundle de la page.
- **Image compare : deux vraies captures, 1440 × 900.** L'ancien site : `docs/redesign/baseline/screens/old-home-1440.jpg`, la capture de l'audit du 16 décembre (AUDIT.md). Le nouveau : le haut de la home du build de `redesign/relief` au 20 décembre, relief prêt, capturé dans Chrome for Testing 159. Si le hero change, la capture est à refaire. Le contrôle est un `<input type="range">` natif étiré sur les images : flèches, Page Up/Down, Home/End, `aria-valuetext` « 40% old site », et son pouce fait la largeur de la poignée pour se saisir au doigt (`touch-action: pan-y` laisse le défilement vertical à la page). Pas d'easing sur la ligne, donc rien à réduire. Sans JS, la séparation reste au milieu et l'input n'est pas rendu.
- **Impact** (build de prod, gzip -9 des scripts référencés par le HTML de `/`, A/B contre le build de la base `origin/redesign/relief`) : 205 076 → 206 563 octets, **+1,5 KB** (les trois îlots client). Après le `load`, quand la section approche : +1,9 KB (web-vitals). Les deux captures passent par `next/image` en lazy. Lighthouse non lancé (tu le lances toi-même).
## D-052

**Le mode Backstage : l'ancienne DA en vue de debug, appliquée avant la première peinture, retournée comme une plaque.** Phase 4, tranche S12 (#14). Applique le §9 d'ART_DIRECTION et la section Backstage du brief.

- **Activation.** Touche `B` (sauf si le focus est dans un champ, ou avec Ctrl, Cmd, Alt, ou en répétition) ou un bouton `aria-pressed`. `lib/backstage.ts` exporte `toggleBackstage()`, `isBackstage()`, `setBackstage()` et `backstageScript`, pour que le bouton du footer (S11, #13) appelle la même fonction. Le footer n'est pas encore sur `redesign/relief` : en attendant, le bouton est dans le chrome, en bas à droite (sur une ligne à lui sous 768 px). À retirer du chrome quand S11 sera fusionnée.
- **Pas de flash au rechargement.** Le choix est gardé dans `localStorage` (`relief:backstage`). Le petit script inline qui ajoutait déjà la classe `js` dans `<head>` pose aussi `data-theme="backstage"` sur `<html>`, avant toute peinture. Il n'y a pas de CSP sur le site ; le script reste inline comme celui de la classe `js`. Le test e2e lit le thème et la couleur du fond au premier `requestAnimationFrame` : `backstage` et `rgb(5, 5, 5)`.
- **Le retournement de plaque.** API View Transitions du DOM (`document.startViewTransition`), pas l'option `experimental.viewTransition` de Next ni le `<ViewTransition>` de React (cf. CLAUDE.md, toujours vrai). La page entière tourne sur son axe vertical : l'ancienne face part de 0 à 180°, la nouvelle arrive de −180 à 0°, `backface-visibility: hidden`, `ease.page`, `duration.page` (900 ms), le dessous de la plaque en `#050505`. En sortant de Backstage, la plaque tourne dans l'autre sens (on sort par le chemin d'entrée). Sous reduced motion, fondu croisé natif en `duration.ui` (320 ms). Sans View Transitions, le thème change d'un coup.
  - Piège rencontré : attendre un `requestAnimationFrame` dans le callback de la transition la fait expirer (aucune frame ne tourne pendant la mise à jour du DOM). Le canvas partagé dessine le nouveau thème dans la frame qui capture la nouvelle image.
  - Alternatives écartées : un calque plein écran qui balaie la page (on ne voit pas la page se retourner), ou une rotation CSS du `<body>` (casse le `position: fixed` du chrome et coûte un repaint complet).
- **L'aspect.** Les tokens `[data-theme='backstage']` existaient déjà. S'y ajoutent, dans `tokens.css` pour qu'ils soient là dès la première peinture : le texte `.ui` en JetBrains Mono, la grille 12 colonnes (4 sous 768 px) en filets lime à 15 % au-dessus de la page sans capter le pointeur, un filet lime à 40 % autour des blocs de `<main>` (couche `base`, pour que les outlines des utilitaires et l'anneau de focus gagnent), l'anneau de focus lime.
- **Le relief en lignes de niveau.** Le même shader (`shaders/relief.ts`), avec `uBackstage` et `uAccent` : au lieu d'éclairer la heightmap, il la dessine. Lignes de niveau de l'empreinte tous les quarts de profondeur, contour du nom, anneaux de distance tous les 18 px autour du nom, motifs, et une grille de 32 px poussée par la pente. L'appui du doigt déforme la grille en direct. La branche sort avant l'ombre portée, donc Backstage coûte moins cher que le rendu normal. Les Proofs relisent leurs couleurs au changement de thème (impression lime et encre claire sur `#111`).
- **HUD et étiquettes.** `lib/backstage/tools.ts`, chargé seulement au premier passage en Backstage (ou au chargement d'une page déjà en Backstage) : 7,2 KB gzip. HUD en mono 11 px, en haut à droite (en bas sous 768 px) : fps de la page, fps du canvas et son état, draw calls, triangles, textures vivantes, tas JS (Chrome seulement, sinon « n/a »), palier et DPR. Il ne démarre jamais le canvas : `currentStage()` le lit seulement s'il existe. Les compteurs viennent de `createGL`, qui enveloppe `drawArrays`, `drawElements`, `createTexture` et `deleteTexture` du contexte. Au survol d'un élément animé (ou au focus, pour le clavier), une étiquette affiche sa config, lue dans `lib/motion.ts`, par exemple `raking light · spring.light · damping 1 · response 0.5s`. HUD et étiquette sont `aria-hidden` : ils décrivent l'état de la page, ce n'est pas du contenu, et un texte qui change deux fois par seconde serait du bruit pour un lecteur d'écran.
- **Contrastes.** axe (WCAG 2.2 AA) sans violation en Backstage sur `/`, `/work` et `/lab`, desktop et mobile. `ink-muted` en Backstage (`rgb(240 237 232 / .57)`) donne environ 5,9:1 sur `#050505` et sur `#111`.
- **Impact** (build de prod, gzip des scripts référencés par le HTML de `/`, même méthode avant et après) : 204 879 → 205 656 octets, soit +0,8 KB (le script inline, `lib/backstage.ts`, les deux composants et la touche B). Aucun script de plus au premier chargement (11 avant, 11 après). Les 7,2 KB du HUD ne se chargent qu'en Backstage. Lighthouse non lancé (tu le lances toi-même).
## D-053

**Le son : coupé par défaut, synthétisé en Web Audio, chargé seulement quand on l'allume.** Phase 4, tranche S13 (#15). Applique le §10 de ART_DIRECTION.

- **Le toggle.** « Sound » (« Son » en FR) en bas à droite, entre l'horloge et la langue. Un `<button aria-pressed>` dont le nom ne change pas : l'état passe par `aria-pressed`, et à l'écran par un petit carré, plein quand le son est allumé. Il marche au clavier (Espace, Entrée). Le choix est gardé dans `localStorage` (`sound` = `on`). Sans JS, le bouton ne servirait à rien : il est masqué. Sous 40rem, le coin passe sur deux lignes (l'horloge au-dessus, son et langue en dessous), sinon il chevauchait « Voir tous les projets → » en FR.
- **Rien ne charge avant l'activation.** `lib/sound/index.ts` part avec le chrome (≈ 1 KB gzip). Il garde l'état et expose `play(name)`, qui ne fait rien tant que le son est coupé : n'importe quelle feature peut l'appeler sans vérifier. Le synthé (`engine.ts` et `voices.ts`, 1,5 KB gzip) n'est importé qu'au premier clic sur le toggle. L'`AudioContext` est créé dans le clic lui-même, avant l'import, parce que Safari ne le démarre que dans un geste. Si le son était resté allumé à la visite précédente, le toggle s'affiche allumé, mais rien ne charge avant le premier `pointerdown` ou `keydown`. Total du son : ≈ 2,5 KB, loin des 60 KB.
- **Pas d'échantillon.** Chaque son est fait de quelques couches de bruit filtré ou d'oscillateurs courts, avec une attaque rapide et une décroissance exponentielle. Les valeurs sont dans `lib/sound/voices.ts`. À chaque lecture, les fréquences bougent de quelques pour cent au hasard, pour que deux sons de suite ne soient pas identiques. À valider à l'écoute (D-037) :

  | Son | Où | Comment |
  | --- | --- | --- |
  | `paper` | le menu qui entre et qui sort, ouvrir ou quitter un case study | bruit en passe-bande qui descend de 2,6 kHz à 900 Hz en 0,42 s, et 9 grains de bruit de 12 ms vers 5,2 kHz (les fibres qui craquent) |
  | `brush` | une carte survolée à la souris (Proofs, Index, Lab) | bruit en passe-bande de 3,8 à 2,6 kHz, 0,1 s, très bas |
  | `press` | appuyer sur la planche du hero (pointeur ou Espace) | sinus de 110 à 52 Hz sur 0,26 s (le coup sourd) et un bruit en passe-bas de 50 ms (le feutre) |
  | `release` | relâcher la planche | bruit en passe-haut qui monte de 1,4 à 2,6 kHz, attaque lente, et 3 grains |
  | `seal` | le sceau qui tombe à la fin du premier tirage | sinus de 150 à 70 Hz sur 0,16 s et un claquement de bois (bruit en passe-bande à 1,8 kHz, Q 3, 30 ms) |
  | `type` | un bouton ou un filtre pressé, un lien survolé (à 40 %), la main sur le relief Typeset | un clic de bruit au-dessus de 3 kHz (8 ms), une résonance triangle vers 1,5 kHz (45 ms) et un corps sinus vers 420 Hz |

  Pour écouter : `/styleguide#sound`. Chaque bouton allume le son et joue le sien, avec sa recette et sa durée.
- **Son et image sur la même frame.** `play()` démarre au `currentTime` du contexte, dans l'événement ou le tick qui lance l'image : `showModal()` du menu, `startHandoff`, `pressDown` et `pressUp` du relief, la frame où le ressort du sceau touche le papier. Les boutons, les filtres et les liens passent par une délégation dans le synthé (`pointerdown`, `pointerover`, et `click` sans pointeur pour le clavier), donc leurs composants ne connaissent pas le son. Un élément qui fait son propre son porte `data-sound="none"`.
- **Répétitions.** Un même son attend au moins 50 ms (`type`) à 400 ms (`seal`) avant de rejouer. En reduced motion, c'est 350 ms pour tous. Rien ne boucle, donc aucun battement autour de 0,2 Hz. Onglet caché : le contexte est suspendu et `play()` ne fait rien.
- **Le piano du Press Room** garde son propre contexte : c'est un instrument qu'on lance soi-même, le toggle ne le coupe pas.
- **Impact** (build de prod, gzip des scripts référencés par le HTML, A/B contre `redesign/relief`) : `/` +1,0 KB, `/work` +0,9 KB, `/lab` +0,9 KB, `/lab/typeset` +1,0 KB. C'est le toggle et `lib/sound/index.ts`. Le chunk du synthé n'est demandé qu'après l'activation (vérifié en e2e). Lighthouse : à mesurer de ton côté.

## D-054

**Intégration des PR #28 à #38 sur une seule branche (`relief/preview-all`).** Phase 4. Les tranches ont été faites en parallèle ; leur réunion a demandé ces choix.

- **Ordre de la home** : 05 Errata, 06 Route, 07 Colophon, 08 Contact. Les D-NEXT-* deviennent D-045 à D-053 dans l'ordre du fichier (D-043 reste au hero, PR #27).
- **Backstage** : un seul module, celui de S12 (#36), avec le script avant la première peinture, la touche B et le retournement de la planche. Le bouton du pied de page (#37) devient `BackstageToggle` ; le bouton temporaire du chrome est retiré. Le relief du pied de page reçoit `accent` et `backstage`, donc il passe en contours lime comme le hero. Les libellés du HUD pointent `duration.drawer` (le menu n'est plus une feuille).
- **Son** : le menu tiroir (#30) joue `paper` à l'ouverture et à la fermeture ; la transition de page le joue dans `leave()`, donc aussi pour le retour en boucle.
- **Lenis et la transition de page** : sur un case study, la molette laisse à Lenis une cible lointaine. Après le changement de route, Lenis ramenait la home vers cette cible, 3 600 px sous la carte visée. Quand la transition retient la molette, elle émet `handoff:hold`, et ScrollProvider fixe la cible de Lenis là où est la page (`scrollTo` immédiat). Pas `lenis.stop()` : son `overflow: hidden` retirerait la barre de défilement pendant le vol.
- **La Route qui grandit** : la section s'allonge de sa longueur épinglée après `load`. Si elle est au-dessus de l'écran, la page doit défiler d'autant. L'ancrage de défilement de Chrome faisait parfois déjà cette correction, et la page sautait deux fois (≈ 830 px, test du Colophon instable 7 fois sur 16). Désormais la correction se mesure sur l'élément qui suit la section, tout de suite puis à la frame suivante : on ne corrige que ce qui a vraiment bougé, avec ou sans ancrage (Safari n'en a pas).
- **Colophon** : la note sous les chiffres change de texte quand les mesures arrivent. Sur mobile, elle passait d'une à deux lignes et la page grandissait de 15 px. L'autre texte occupe maintenant la même cellule en `::after`, invisible et non lu, donc la hauteur ne bouge plus.
- **Vérifié** : `tsc` propre, Vitest 187/187, Playwright 280 réussis et 9 ignorés (souris seule ou tactile seul), aucun échec. Les échecs « load qui n'arrive jamais » vus en cours de route venaient de l'encodage AVIF de `/_next/image` sous charge, pas du code.

## D-055

**Retours de Minh sur la preview combinée (21/12/2026).**

- **Portrait** : la photo LinkedIn de Minh remplace le sceau dans le Colophon (fin de D-008). JPEG de 1000 × 1500, 67 KB, métadonnées de l'appareil retirées ; `next/image` le sert en AVIF à la taille de la colonne, en lazy (sous la ligne de flottaison, aucun effet sur le LCP). Le sceau est tamponné sur son coin, comme sur un tirage.
- **Bouton Copier** : la pilule faisait la largeur de « ✓ Copied » même en affichant « Copy ». CopyEmail mesure les deux libellés une fois les polices chargées, et la pilule passe de l'un à l'autre sur `duration.ui` / `ease.reveal` (instantané en reduced motion).
- **Fin d'un case study** : continuer à défiler ouvre maintenant le projet suivant (comme thomasmonavon.com), l'image et le titre volant vers son hero, au lieu de revenir à la liste sur la home. Le lien « Selected works » garde le retour à la home, à ce projet.
- **« Proofs » disparaît du texte visible** : « Works » en EN, « Projets » en FR (« Back to the works », « Next work », « Projet suivant », « Keep scrolling for the next work »). Les ancres deviennent `#work-<slug>`. Les noms internes du code (`Proofs.tsx`, `data-proof`) ne changent pas, personne ne les voit.
- **Physics Particles de retour** : la physique était déjà celle de l'ancien site (mêmes rayons, lancer, explosion, inclinaison), mais elle n'apparaissait qu'en petite image fixe. Elle tourne de nouveau en grand, en tête du Press Room, aux couleurs du papier. `ExperimentPlayer` gagne `autostart` : démarrage une fois à l'écran, après `load` et un moment idle, jamais en reduced motion ni en Save-Data, sans prendre le focus. Matter.js (31 KB) n'arrive donc qu'après le LCP de /lab.
- **Vérifié** : `tsc` propre, Vitest 187/187, Playwright 286 réussis et 9 ignorés.

## D-056

**Les questions ouvertes de la preview, tranchées par Claude à la demande de Minh (21/12/2026).**

- **Lueur de lettres du pied de page** : trop chargée, elle disputait le nom. Encre de 0,2 à 0,12, et les trois foyers sont plus petits (rayons de 0,14 / 0,18 / 0,10 à 0,09 / 0,12 / 0,07). Le brouillage sous la souris ne change pas.
- **G et I coupés à l'étirement maximal** : on garde. C'est ce que fait la référence (Boring) : les lettres les plus longues filent sous le bord, et la page ne change jamais de hauteur.
- **« Je réponds en général sous 24 heures »** : retiré en EN et en FR. Le CV ne le dit pas, et la règle est de n'écrire que des faits du CV.
- **Point de départ du comparateur ancien / nouveau site** : 50 %, comme aujourd'hui. Les deux captures sont visibles à parts égales dès l'arrivée, et c'est la valeur qu'on attend d'un comparateur.
- **Décalage horaire de Strasbourg** : en direct (`Intl`, heure d'été comprise), comme aujourd'hui. Un UTC+1 fixe serait faux la moitié de l'année.
- **Ville de BDR Thermea** : la ligne du CV ne nomme que le pays (« BDR Thermea France »). On garde le pays seul.
- **Pied de page sur les case studies** : on garde le défilement qui enchaîne les projets. Le pied de page reste dans la page, après la piste, et on l'atteint au clavier (Fin), par les liens et en reduced motion, où la piste est masquée.

## D-057

**Le globe de /performancetest revient, sous le nom Flow Globe (`/lab/flow-globe`).** Minh l'a redemandé le 21/12/2026, ce qui annule le retrait de D-041.

- **Ce qui revient** : le champ de flux de l'ancienne page `/performancetest`. 3 072 traînées de 80 points (245 760 points) suivent un bruit de curl dans une sphère, avec un bloom sur un fond de nuit. Il tourne lentement et se fait tourner à la souris. Le look de nuit est gardé : c'est une pièce de labo dans son propre cadre, et c'est ce que Minh a demandé.
- **Backend** : WebGPU si le navigateur l'a, sinon WebGL2 (les compute passent en transform feedback). Testé dans Chrome for Testing 159 sans écran : WebGPU dessine, et avec `navigator.gpu` masqué, WebGL2 dessine le même globe. Jamais d'écran « non supporté » : en cas d'échec, le lecteur garde l'image fixe avec sa phrase.
- **Chargement** : sur sa page seulement, en `autostart` (après `load` et un moment idle, jamais en reduced motion ni en Save-Data). `three/webgpu` pèse environ 287 KB gzip, au-dessus des 200 KB du §9. Même exception que D-011 et D-041 : rien de tout ça ne se charge sur les autres pages.
- **Redirection** : `/performancetest` mène de nouveau au globe (308 vers `/lab/flow-globe`).
- **À confirmer par Minh** : les 120 fps affichés sur la carte. Un Chrome sans écran ne limite pas les images à l'écran et n'attend pas le GPU, donc je n'ai pas pu les mesurer. À vérifier sur le Mac à 120 Hz, dans le même protocole que les autres pièces.
- **Vérifié** : `tsc` propre, Vitest 187/187, Playwright 61/61 sur le labo, l'index et le routage (2 ignorés), images à 1440 et 390.

## D-058

**Passe de mouvement du site et pile des Errata (22/12/2026).** Minh voulait les animations de texte et les boutons magnétiques de l'ancien site, et une entrée des Errata plus soignée que la carte qui monte.

- **Ce qui bouge, et pourquoi** :
  - Les titres et les lignes display montent hors de leur propre ligne, comme des caractères poussés dans la forme (SplitText, lignes masquées, 50 ms entre deux lignes, `ease.reveal`). Le masque déborde de 0,14 em pour ne jamais couper un accent vietnamien.
  - Les grands paragraphes serif prennent l'encre du Foreword.
  - Les images encadrées se découvrent par le bas, comme une feuille qu'on décolle de la planche.
  - Les contrôles `data-magnet` penchent vers la souris sur un ressort (amortissement 1), leur libellé un peu plus loin que leur forme (10 px et 6 px au plus), et retombent sur le ressort de relâche.
  - Les posters du Lab cèdent de 3° au plus du côté du pointeur.
  - Les libellés UI (`Sorts`) roulent lettre par lettre au survol.
  - Tous les réglages sont dans `lib/motion.ts` (`rise`, `magnet`, `magnetSpring`, `press3d`, `sortRoll`, `errataPile`).
- **Pile des Errata** : chaque feuille arrive inclinée de 9° vers l'arrière, et se pose à plat au fil du défilement (ScrollTrigger sur l'horloge de Lenis, rien n'est minuté). Son ombre se resserre et son texte s'encre entre 30 et 80 % de sa course. Les feuilles dessous reculent de 3,5 % chacune et leur contenu s'efface. Il ne reste que leur ligne de label, comme des onglets. La marque de correction se trace quand la feuille est posée (`errata:settled`). Le focus dans une feuille couverte la ramène dessus.
- **Contraste** : le contenu à demi encré (0,32 dans le premier jet) échouait au contraste AA d'axe. Le contenu passe donc de 0 à l'encre pleine, et la ligne de label reste à l'encre pleine.
- **Chargement** : tout arrive après `load` et un moment idle, jamais avant le LCP. À la première page, seul ce qui est sous la ligne de flottaison est armé : rien de visible ne disparaît après la peinture. Après une navigation, la nouvelle page est armée avant d'être peinte. La cible du handoff, son titre, le hero, les éléments avec leur propre mouvement et le texte qu'un composant met à jour ne sont jamais touchés. Rien en reduced motion, ni au toucher pour le magnet et la pression. Sans le script, ou sur un écran court, la pile reste la pile sticky en CSS, avec les mêmes onglets.
- **Poids** :
  - Le JS référencé par le HTML de la home passe de 213,3 à 215,0 KB gzip (+1,7 KB : SiteMotion, ErrataPile, Sorts), sous la baseline de 240 KB.
  - Le module de la passe pèse 5,5 KB gzip, chargé à l'idle. GSAP et SplitText étaient déjà chargés.
  - Lighthouse reste à mesurer par Minh.
- **Vérifié** : `tsc` propre, Vitest 194/194 (dont 7 pour `lib/motion-pass/math.ts`), Playwright 286 réussis et 9 ignorés, axe compris. Le passage d'un case study au suivant réussit 10 fois sur 10 (desktop et mobile).
## D-043

**Le hero en profondeur : un mur de plâtre, le nom en caractère encré, vu en 3D depuis le curseur.** Phase 4, tranche S2b (issue #25), 20 décembre 2026. Remplace le relief rasant de D-029 sur la home ; A reste dans le code.

- **Ta demande.** Un hero « plus wow », avec un fond 3D dans le style d'Immersive Garden et un effet au curseur. Tu as choisi une scène de relief profonde, où le curseur pilote la 3D, plutôt qu'un champ de particules ou un objet sculpté (three.js, ≈ 130 KB).
- **Ce que c'est.** Une variante D du moteur de relief, sur le même canvas.
  - Une passe de cuisson, une fois par taille, écrit dans une texture RGBA16F le caractère (le nom en relief, face plate, épaule arrondie, depuis le champ de distance existant), les plis du plâtre (bandes en biais courbées par un bruit à deux octaves, des crêtes étroites et du plâtre plat entre elles, tenus à l'écart du nom et effacés vers le bas) et les marques d'imprimeur, creusées.
  - Le rendu suit, pour chaque pixel, le rayon depuis un œil placé au-dessus du mur, à travers le relief (parallax occlusion mapping). Le pas est linéaire, puis 5 pas de dichotomie : les flancs des lettres tombent juste, sans marches. L'œil penche vers le pointeur (spring de la lampe) : on voit les côtés des lettres et des plis bouger. Un point à hauteur 0 est vu à sa place, donc le bas de la vue reste raccord avec le papier de la page (D-032).
  - La lampe suit le pointeur, plus basse que dans A, avec des ombres portées marchées vers elle. Le départ de chaque pixel est décalé au hasard, sinon les pas dessinent des copies de chaque lettre en bandes. L'encre n'est que sur la face du caractère, et elle suit les lettres quand l'œil penche.
  - Les plis gonflent sous le pointeur (+55 % sur un rayon de 16 % de la largeur). Ils montent à l'entrée (le Print run), s'enfoncent de 80 % quand le hero sort par le scroll, et l'œil remonte. Un appui enfonce le mur.
  - Pas de modèle ni d'image : 4,1 KB gzip de code, chargé après le `load` comme A.
- **Paliers.** High : 32 pas, 12 pas d'ombre. Mid : 16 et 6. Low et sans JS : le nom encré en CSS, comme avant. Sous reduced motion, la scène est fixe : la lampe reste en haut à gauche, rien ne suit le curseur, pas d'enfoncement au scroll.
- **Écarté.** 40 pas en high : 83 fps en 1920 × 1080 à DPR 2, minimum 42. Les premiers plis (5 octaves de bruit, ombres fortes) ressemblaient à un relief de carte, pas à du plâtre.
- **Impact** (build de prod, Chrome for Testing 159, Mac Apple silicon à écran 120 Hz) :
  - fps, pointeur en mouvement 10 s, médiane : 122 en 1440 × 900 à DPR 2 (high), 123 (mid), 97 en 1920 × 1080 à DPR 2 (high), minimum 88.
  - JS de la home : 162,3 KB référencés (inchangé), 251,4 KB au `load` (+3,8 KB).
  - Lighthouse mobile : 100 partout sur `/` et `/fr`, LCP 753 ms, toujours le `<h1>`.

## D-066

**L'intro part avec le HTML, plus avec React (23/12/2026).** Trouvé en rejouant D-065 sur la prod, juste après son déploiement.

- **Symptôme.** Sur nguyen-minh.dev, l'intro ne jouait en entier que 7 fois sur 12 premières visites (Chrome et WebKit). Les autres fois, la feuille s'effaçait sans se retourner, ou n'apparaissait pas.
- **Causes.**
  - Le script de l'intro était un fichier à part, demandé par le hero une fois React démarré. En ligne, React arrive 97 à 459 ms après le premier rendu ; il fallait encore un aller-retour, et passé 0,6 s le CSS retire la feuille. En local, tout tenait dans ce délai.
  - Deux visites n'ont jamais montré la feuille. L'explication probable, déduite et non observée : le navigateur classait la connexion « 3g » au moment du premier script.
- **Correctif.** Le script est écrit dans la page, juste après la feuille (`PullScript`), et démarre au premier rendu. React retrouve l'intro en cours (`window.__pull`) et lui passe les étapes du relief. `scripts/build-pull.mjs` le compile depuis `lib/pull/` ; un test Vitest échoue si le fichier généré n'est plus à jour. La 3G joue l'intro aussi, 2G et économie de données restent exclues.
- **Le compteur** suit d'abord la page (peinte 10, polices 20, chargée 30), puis le relief (40 à 100).
- **Le bord de l'encre** est une image de 3 Ko. Sur une connexion lente elle arrivait après la main, et l'encre apparaissait d'un coup. Elle est demandée dès la tête du HTML, seulement quand l'intro va jouer ; en attendant, l'encre a un bord doux.
- **Alternatives écartées.**
  - Allonger le délai de 0,6 s : la feuille resterait plus longtemps immobile, et le total passerait les 2 s de §14.
  - Précharger le fichier : il dépendrait toujours de React.
- **Mesures.** Build de prod local, Chrome for Testing.
  - Intro complète 28 fois sur 28 : sans limite, 4G lente, et 3G avec CPU ×4. En 3G, React arrive 3,7 s après le premier rendu et la feuille est déjà posée.
  - LCP mobile, CPU ×4, passages alternés : 80 ms avec la feuille, 112 sans ; en 4G lente, 592 et 600 ms. Temps bloquant médian : 9 et 4 ms ; en 4G lente, 17 et 14 ms.
  - Retournement : une image à 27 ms sur 4 passages, les autres sous 24 ms.
  - Poids gzip par rapport à D-065 : HTML +3,7 Ko, JS du HTML −0,5 Ko, et le fichier de l'intro (2,3 Ko) disparaît. Les 3,7 Ko sont payés à chaque chargement de l'accueil, même quand l'intro ne joue pas.
- **Dépendance.** `rolldown` (dev seulement), déjà installé par Vitest, est déclaré à sa version exacte.
- Pas testé : Firefox, un vrai iPhone, un vrai Android. Lighthouse : à mesurer par Minh. À rejouer sur la prod après le déploiement.

## D-065

**Le preloader : la feuille frottée au dos, puis retournée (22/12/2026).** Demande de Minh : un preloader de niveau Awwwards, dans le style du site. Révise D-012, qui avait écarté le plein écran. Le chargement de son script est révisé par D-066.

- **L'idée.** Une estampe de Đông Hồ se tire en posant la feuille sur le bloc encré et en la frottant au dos. On voit donc d'abord le dos : le nom à l'envers, en relief à blanc. La main passe, l'encre traverse le papier. La feuille se décolle par la droite, se cintre, se retourne au-dessus du bloc sombre et se pose : le nom est à l'endroit, au pixel près là où la page l'affiche. Le relief le presse, le sceau tombe (inchangés), et les quatre coins reviennent.
- **Durée.** 0,9 s de frottage et 0,9 s de retournement depuis le premier rendu, soit 1,8 s, le plafond du brief (§00) ; §14 interdit plus de 2 s. Une fois par session, seulement sur l'accueil ouvert en haut de page.
- **Le compteur ne ment pas.** Chaque étape réelle du relief est un coup de main, et le chiffre la suit. Si le temps est écoulé avant 100, l'encre finit son passage, la feuille se retourne, et le compteur continue dans le hero jusqu'au vrai 100.
- **Jamais dans le passage.** Une touche, un clic, la molette ou un défilement l'efface en 0,16 s. Pas de feuille en reduced motion, en couleurs forcées, en économie de données, sur une connexion lente, avec `?tier=low` ou sans JS. Si le script n'arrive pas, le CSS retire la feuille seul après 0,9 s ; si l'intro plante, elle s'efface.
- **Technique** (`lib/pull/`, `app/[lang]/pull.css`). Du DOM et du CSS, pas de second contexte WebGL : la feuille est coupée en 18 lamelles (10 sur mobile), leurs positions sont calculées d'avance (`sheetFrames`, testé) et jouées par le compositeur, donc sans à-coup pendant que le relief se compile. Les mots des copies sont du contenu CSS : le texte de la page ne contient le nom qu'une fois.
- **Alternatives écartées.**
  - Garder le compteur sur place (D-012) : juste pour les chiffres, mais ce n'est pas un preloader.
  - Une carte plate qui pivote : le retournement de Backstage le fait déjà, et le papier ne plie pas.
  - Une feuille en WebGL : un second canvas, ou attendre celui du site, qui n'est pas toujours prêt.
- **Conflit signalé.** CLAUDE.md veut le nom visible dès le HTML. Il l'est, et il est peint, mais une feuille le couvre 1,8 s à la première visite. Le LCP ne le voit pas, car il compte le nom en relief du premier rendu. L'indice de vitesse de Lighthouse, lui, devrait monter : Lighthouse arrive toujours avec une session vide.
- **Safari et Chrome ne trient pas pareil.** Safari ordonne les calques par leur centre et cachait le bloc sous du noir : la face opposée y est masquée par `backface-visibility`. Chrome, avec la même règle, ne peint cette face qu'au milieu du retournement et perd 50 à 70 ms : la règle est réservée à Safari. À vérifier en vidéo, car les captures d'écran de WebKit aplatissent la 3D.
- **Perf.** Build de prod local.
  - LCP mobile, CPU ×4, 10 passages alternés : 100 ms avec la feuille, 108 sans, élément texte. Une première version donnait le LCP au masque d'encre, 200 à 300 ms plus tard ; un test l'interdit.
  - Temps bloquant médian : 1 ms avec, 0 sans. CLS ≤ 0,0002.
  - Retournement : aucune image au-dessus de 24 ms dans Chrome (1440, et 390 en CPU ×4), 19 ms au pire dans WebKit.
  - Poids gzip : JS du HTML 219,8 → 220,2 Ko, HTML +1,5 Ko, CSS +1,0 Ko. L'intro (2,3 Ko) et son masque (2,9 Ko) ne se chargent que lorsqu'elle joue.
- Pas testé : Firefox, un vrai iPhone, un vrai Android. Lighthouse : à mesurer par Minh.

## D-064

**Le titre reste lisible quand il passe sur la photo (22/12/2026).** Demande de Minh : faire passer le titre devant la photo pendant la transition.

- **Constat.** Il y était déjà. En encre noire sur une photo presque noire (Askar), on ne le voyait pas.
- **Choix.** Le titre en vol est fusionné en `difference` (`lib/handoff.ts`). Sa couleur est calculée pour redonner exactement l'encre sur le papier (`differenceInk`, `lib/proofs/geometry.ts`, testé) : rien ne change au départ ni à l'arrivée, et il devient clair là où il passe sur une photo sombre, à la limite exacte de la photo. Vaut dans les deux sens, pour la boucle et en Backstage.
- **Alternatives écartées.** Une deuxième copie du titre en papier, découpée par la photo : illisible sur les photos claires (Brasserie Licorne, Salpa) ou mixtes (ART). Un simple changement de couleur en cours de route : faux d'un côté du bord de la photo.
- **Limite.** Sur une photo de ton moyen (le ciel de Wattwiller), le titre prend une teinte brune et contraste moins, pendant moins de 0,3 s.
- **Perf.** Chrome : inchangé (pire image 17-25 ms, déjà le cas avant). WebKit, A/B entrelacé, 13 passages avec et 12 sans : 8 images sur 467 au-dessus de 20 ms avec la fusion, 5 sur 431 sans ; une image isolée à 45 ms sur un passage avec, 29 ms au pire sur la série longue.
- Lighthouse : à mesurer par Minh.

## D-063

**L'accueil anglais répond par ses données aux navigations internes, plus par sa page HTML (22/12/2026).** Trouvé en rejouant sur la prod le parcours de D-062.

- **Symptôme.** Sur nguyen-minh.dev, tout lien interne vers `/` rechargeait la page entière : pas de transition, pas de photo qui revient à sa carte. Seul le retour par l'historique y échappait, parce qu'il ne redemande rien. D'où le constat de Minh : fluide en revenant d'un projet ouvert depuis l'accueil, pas après la boucle. `/fr` n'était pas touché.
- **Cause.** `/` est réécrit vers `/en` (D-016). Juste avant les réécritures `afterFiles`, le constructeur de Vercel ramène `/index.rsc` à `/` ; la réponse est donc le HTML de `/en`, et 404 pour les préchargements. Le routeur de Next reçoit du HTML et recharge la page. `next start` ne le montre pas : ni les tests ni les mesures locales ne pouvaient le voir.
- **Correctif.** La réécriture de `/` passe en `beforeFiles` (`homeRewrites`, `lib/routing.ts`), avant cette conversion. Les autres restent en `afterFiles`.
- **Alternatives écartées.** Un `proxy.ts` ajouterait une fonction devant l'accueil, donc du temps avant le LCP. Une vraie page à la racine demanderait un second layout racine.
- **Vérifié** avec `vercel build` en local, puis en simulant ses règles de routage : l'ancienne configuration redonne les réponses de la prod (HTML, 404), la nouvelle sert `/en.rsc` et ses segments. Un test Vitest garde la règle en `beforeFiles`.
- **Leçon.** Après un déploiement, rejouer les transitions sur la prod elle-même.

## D-062

**Le retour à l'accueil après la boucle, un lien retour dans la Press Room, l'ordre des expériences (22/12/2026).** Retours de Minh sur la prod.

- **Retour après la boucle.** Ouvrir un projet puis revenir était fluide ; passer au projet suivant par le défilement, puis revenir, ne l'était pas. Trois causes, propres à ce parcours :
  - *Le projet suivant s'ouvrait en bas de sa page* après un défilement rapide (`scrollY` 6274 au lieu de 0, Chrome et WebKit). Au changement de page, on demandait à Lenis d'aller là où la page était déjà ; au bout de la boucle, c'était déjà sa cible, donc il ignorait la demande et son élan entraînait la nouvelle page. Il est maintenant arrêté puis relancé (`ScrollProvider`).
  - *La photo repassait en trame juste après s'être posée.* La carte d'un projet ouvert par la boucle n'avait jamais été imprimée, et D-061 avait repoussé l'impression après l'atterrissage. Une carte déjà visible en photo n'est plus réimprimée ; celles qui restent à venir s'impriment toujours en entrant (`lib/proofs/print.ts`).
  - *Le cadrage de la photo sautait de 18,5 px à l'atterrissage.* Il visait la parallaxe d'avant le recentrage de la page. Il suit maintenant la photo de la carte (`lib/handoff.ts`) ; écart mesuré : 0.
- **Press Room.** Un lien « ← Back to the home page » / « ← Retour à l'accueil » en haut de `/lab`, vers la section 04 de l'accueil.
- **Ordre.** Crystal Morphing, Flow Globe et Flow Field d'abord. L'ordre vient de `content/lab.ts`, donc il vaut aussi pour `/lab`, les numéros des pages d'expérience et le filtre Lab de l'Index : un numéro désigne partout la même expérience.
- Tests ajoutés : défilement rapide dans la boucle, retour à la carte, lien retour, ordre des trois expériences.
- Lighthouse : à mesurer par Minh.

## D-061

**Retour au hero précédent, transitions des case studies sans à-coups, pas de footer sous la boucle (22/12/2026).** Retours de Minh sur la prod.

- **Hero.** Minh préfère la version d'avant D-059 : on revient au nom en relief sous la lumière rasante (variante A, D-029), tel qu'en prod à `04256e1`. La variante D, l'atlas sculpté et `scripts/sculpt/` sont retirés. D-059 reste au journal, et son code reste dans l'historique (`03e2ed8`).
- **« Back to the works » saccadait.** La trace d'un clic montrait trois blocs du main thread, pendant que la photo volait :
  - la passe de mouvement de D-058 découpait toute la home avec SplitText : 145 ms, en relisant la mise en page après chaque titre découpé ;
  - l'impression des cartes réduisait ses photos avec `createImageBitmap` depuis l'`<img>`, ce que Chrome fait sur le main thread : 88 ms ;
  - la première image du relief du hero : 134 ms.
- **Correctifs.**
  - `settled()` (`lib/handoff.ts`) attend la fin d'un changement de page. Le relief du hero, la scène des cartes et l'envoi de leurs photos l'attendent.
  - La passe de mouvement lit toutes les boîtes avant de découper, découpe tout de suite ce qui est près de l'écran, et le reste par tranches pendant les temps morts, une fois le changement de page atterri.
  - Les photos des cartes sont décodées et réduites depuis le fichier (cache HTTP), donc hors du main thread.
- **Mesure** (build de prod, Chrome for Testing 159, écran 120 Hz, 1440 × 900 à DPR 2, 3 passages) :
  - « Back to the works » : pire image 133-167 ms → 25-34 ms ; tâches longues 130-151 ms → aucune ;
  - boucle vers le projet suivant : pire image 42-50 ms → 9 ms, aucune image au-dessus de 20 ms.
- **Footer.** Là où la boucle tourne, elle est la fin de la page : le footer n'y est plus affiché, donc on ne l'aperçoit plus en continuant à défiler. Sans JS et en reduced motion, la boucle est cachée et le footer reste. Le menu garde ses liens (email, réseaux, CV) ; Backstage reste sur la touche B.
- Lighthouse : à mesurer par Minh.

## D-060

**Our Future montre ses vraies captures, avec les détails privés floutés (22/12/2026).** Minh a envoyé trois captures de l'app : le bureau, la liste d'envies et Cắm Hoa. La règle de D-008 (données de démo seulement) cède sur ce point, à la demande de Minh, qui a choisi le flou plutôt que des captures de démo.

- **Flouté** : sur le bureau, les avatars, le texte de la note, le post-it et la photo du restaurant ; sur la liste d'envies, les avatars. Les produits et les prix des envies restent visibles. Cắm Hoa n'a rien de personnel et reste tel quel.
- **Fichiers** : PNG de 2000 px de large, palette quantifiée, sans métadonnées (1,17 Mo, 260 KB, 244 KB). `next/image` les sert en AVIF à la taille du cadre.
- **Texte** : le brief du case study dit maintenant que les captures sont réelles, avec les visages, les notes et les photos personnelles floutés (EN et FR).

## D-059

**Le hero sculpté : des bas-reliefs de plâtre modelés pour le site, et une cigogne qui bat des ailes (22/12/2026).** Phase 4, suite de S2b (PR #27). Remplace les motifs dessinés en Canvas 2D de D-043, qui se lisaient comme des découpes embossées. Minh a choisi « plâtre sculpté » (le plus proche d'Immersive Garden).

- **D'où viennent les formes.** D-042 veut nos propres modèles, donc pas de modèles CC0 téléchargés. `scripts/sculpt/` modèle chaque motif en champ de hauteur à partir de volumes arrondis : ellipsoïdes, tubes et plumes posées les unes sur les autres. Les plumes se chevauchent, le cou se fond dans le poitrail. Le résultat est un atlas de 2048 × 1720 (`public/hero/sculpt.avif`, 86 KB) : la hauteur en R, l'ombre de contact en G, tramées avant l'arrondi à 8 bits. Le manifeste typé est écrit dans `lib/relief/variants/d/atlas.ts`.
- **Les motifs.** Une cigogne d'Alsace en vol vers l'est, avec ses deux ailes à part, une branche de hoa sữa, une feuille de bananier (26 nervures douces, deux déchirures) et du riz. Placés par `layout.ts` (testé) : sur écran large, le nom à gauche et la cigogne au-dessus de la moitié droite ; sur téléphone, la cigogne au-dessus du nom, la feuille et le riz en dessous. Aucun motif ne touche le nom, à aucune position d'aile.
- **Rendu.** La passe de cuisson lit l'atlas aux places de la mise en page, au lieu de gonfler des dômes. La vue garde la marche en profondeur de D-043, avec quatre changements :
  - une lumière enveloppée (le plâtre diffuse), la lumière directe ne donnant qu'un rendu métallique ;
  - des ombres portées dont le bord s'adoucit avec la distance ;
  - un départ de marche décalé par pixel, contre les bandes sur les flancs des lettres ;
  - la hauteur du nom moyennée sur 8 points, contre l'escalier du champ de distance sur les diagonales.
- **La cigogne bat des ailes.** Quand le pointeur s'approche, elle se réveille (ressort `storkWake`, amortissement 1) : les deux ailes tournent autour de l'épaule à 1,2 battement par seconde, et le corps monte un peu à chaque coup d'aile. Elle se rendort quand le pointeur s'éloigne. Pendant le battement, la cuisson ne refait que le rectangle de la cigogne (scissor). En reduced motion, elle reste en vol plané.
- **Arrivée.** L'atlas se charge avec la variante, après le `load`. Les sculptures sortent du plâtre quand il arrive (ressort `sculptRise`). Avant, le mur reste nu. Sans JS et en palier low, le nom encré en CSS reste tel quel.
- **Backstage.** Les courbes de niveau des sculptures et du nom, en lime.
- **Impact** (build de prod, Chrome for Testing 159, Mac à écran 120 Hz, pointeur en mouvement 8 s, passage sur la cigogne compris) :
  - fps : 120 en 1440 × 900 à DPR 2 en high (min 111) et en mid ; 87,6 en 1920 × 1080 à DPR 2 en high (min 84), contre 97 avant. C'est sous les 120 Hz de l'écran mais au-dessus du budget de 60.
  - JS du HTML de la home : 215,0 → 215,1 KB. Chunk de la variante : 18,9-19,3 → 19,5-19,9 KB gzip. Atlas : +86,4 KB après le `load`.
  - Lighthouse : à mesurer par Minh.
- **Vérifié** : `tsc` propre, Vitest 204/204 (dont 10 pour la mise en page), Playwright 292 réussis et 9 ignorés. Captures à 1440 et 390 : au repos, en battement, Backstage, reduced motion.

## D-067

**Le site se repositionne : « Web & 3D Engineer », la livraison en preuve, plus de CV (30/12/2026).** Demande de Minh. Remplace D-005 (« Creative Developer ») et D-006 (« Available now », les deux PDF).

- **Le message** : Minh construit des produits web et 3D, et sait aussi cadrer et livrer un projet avec des clients. Le site ne dit plus qu'il cherche un poste. Il ne lui donne pas non plus de titre de gestion de projet.
- **Hero** : le rôle, puis une phrase. La feuille de la presse (D-065) porte les deux, pour que le nom reste au même endroit au retournement.
- **Section 03, « How I deliver »** : quatre points, chacun avec sa preuve. Les sections suivantes passent de 04 à 09. Le hero reste le 01 sans numéro affiché.
- **Projets** : Askar, Brasserie Licorne, Our Future, Wattwiller, Salpa, ART. Chaque étude commence par le rôle, le problème et le résultat. Salpa et ART n'ont que le rôle : aucun fait écrit pour le reste.
- **FileDrop** : « Additional case study », hors des projets choisis. Son lien retour mène à `/work` : l'ancre `#work-filedrop` n'existait pas.
- **Les CV** : retirés à la demande de Minh, PDF compris (ils portaient son numéro de téléphone). Les deux adresses redirigent en 308 vers la section À propos. Les chiffres tirés du CV gardent leur source dans le code, mais la page ne la montre plus. L'événement `cv_download` disparaît.
- **« ~60 projets clients »** devient « projets sur le starter partagé », ce que dit la source.
- **Fin du master** : octobre ou novembre selon les documents, donc « à l'automne » en attendant la réponse de Minh.
- **Retour vers une carte** : le centrage lisait la position de la carte avec son décalage de parallaxe et la posait 140 à 285 px trop bas (déjà vrai avant, visible avec le nouvel ordre). `lib/handoff.ts` lit maintenant la position de mise en page.
- **LCP** : sur mobile, l'élément LCP peut être la phrase du hero au lieu du nom. C'est du texte du premier rendu, vérifié par `pull.spec.ts`.
- **Impact perf** : une section de HTML statique en plus, un îlot client en moins (`TrackedLink`), aucune dépendance. Lighthouse à mesurer par Minh.
