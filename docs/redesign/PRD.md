# PRD : refonte RELIEF de nguyen-minh.dev

Ce document suit le gabarit du skill `to-spec`. Les décisions qu'il cite sont détaillées dans [DECISIONS.md](DECISIONS.md), les mesures de départ dans [AUDIT.md](AUDIT.md), la direction artistique dans [ART_DIRECTION.md](ART_DIRECTION.md) et les URL dans [SITEMAP.md](SITEMAP.md). La source d'origine est [BRIEF.md](BRIEF.md).

## Problème

Minh est développeur front-end creative. Il a 4 ans d'expérience en production en France, dont deux comme « Creative Front-End Developer » chez Izhak Interact, et il est maintenant installé à Hanoi et disponible. Son site dit autre chose :
- il se présente comme « Product Engineer » basé à Strasbourg ;
- il annonce « Currently at Izhak Interact » ;
- les crawlers lisent « 0+ CLIENTS ».

Le look aussi pose problème. Le noir, le lime et les wireframes ressemblent à beaucoup d'autres portfolios et ne disent rien de son parcours. Le hero met 5,9 s à afficher son texte sur mobile, et il est vide sans JS.

Un recruteur d'agence creative ne voit ni le niveau de craft ni la rigueur. Un recruteur tech qui arrive depuis le CV full-stack trouve un site lent, qui contredit ce que le CV dit de la performance.

## Solution

Un site clair, éditorial et tactile, « RELIEF, de Gutenberg à Đông Hồ ». Le site est une feuille de papier et une planche gravée, qui relie les deux traditions d'imprimerie du parcours de Minh : Strasbourg et Hanoi.
- **Le hero.** Le nom est embossé dans le papier et révélé par une lumière rasante qui suit le pointeur.
- **Les projets.** Ils apparaissent comme des épreuves qu'on imprime.
- **Les Errata.** Ils racontent ce qu'il a supprimé, reverté ou raté.
- **Le mode Backstage.** Il retourne la planche et montre le moteur, en reprenant l'ancienne DA.

Tout le contenu est en DOM, lisible sans JS, et rapide sur mobile : LCP < 2 s, Lighthouse mobile ≥ 90 en performance et 100 ailleurs. Le site prouve la rigueur d'ingénieur au lieu de l'annoncer.

## User stories

### Recruteur d'agence creative

1. En tant que recruteur d'agence creative, je veux comprendre en quelques secondes qui est Minh et ce qu'il fait (nom, « Creative Developer — Hanoi »), pour décider si je continue.
2. En tant que recruteur d'agence creative, je veux voir dès le hero une interaction que je n'ai jamais vue, pour juger son niveau creative.
3. En tant que recruteur d'agence creative, je veux ouvrir un projet en 2 clics au maximum depuis l'arrivée, pour voir son travail sans chercher.
4. En tant que recruteur d'agence creative, je veux voir pour chaque projet le rôle, l'année, le client et la stack, pour savoir ce qu'il a fait lui-même.
5. En tant que recruteur d'agence creative, je veux voir les projets d'agence en vidéo ou en capture des sites en ligne, crédités « at Izhak Interact », pour juger le rendu réel.
6. En tant que recruteur d'agence creative, je veux lire dans chaque case study les décisions de motion, avec des extraits de code commentés, pour comprendre sa façon de travailler.
7. En tant que recruteur d'agence creative, je veux passer d'un case study au suivant sans revenir à l'accueil, pour enchaîner les projets.
8. En tant que recruteur d'agence creative, je veux un Index complet groupé par année, avec des filtres et leurs compteurs, pour trouver un type de projet précis.
9. En tant que recruteur d'agence creative, je veux copier l'email en 1 clic avec une confirmation visible, pour le contacter tout de suite.
10. En tant que recruteur d'agence creative, je veux télécharger le CV en anglais ou en français en 1 clic, pour le transmettre.
11. En tant que recruteur d'agence creative, je veux savoir s'il est disponible, pour quel type de contrat, et quelle heure il est à Hanoi, pour savoir quand l'appeler.

### Recruteur tech (arrive depuis le CV full-stack)

12. En tant que recruteur tech, je veux retrouver le même nom, la même ville et les mêmes faits que sur le CV, pour faire confiance aux deux documents.
13. En tant que recruteur tech, je veux lire des Errata (ce qu'il a supprimé, reverté ou raté, et ce qu'il en a tiré), pour juger son honnêteté et sa méthode.
14. En tant que recruteur tech, je veux activer un mode Backstage qui montre les fps, les draw calls et la configuration de chaque animation, pour voir ce qu'il maîtrise sous le capot.
15. En tant que recruteur tech, je veux lire comment le site est fait et voir des métriques mesurées dans mon propre navigateur, pour vérifier qu'il tient ce qu'il dit.
16. En tant que recruteur tech, je veux lire le côté ingénierie de FileDrop et d'Our Future (sécurité, tests, supervision), pour juger son travail back-end.
17. En tant que recruteur tech, je veux que chaque chiffre affiché soit réel et sourcé, pour ne pas avoir à le recouper.

### Visiteur sur mobile

18. En tant que visiteur sur mobile en 4G lente, je veux voir le nom et le titre en moins de 2 s, pour ne pas partir avant.
19. En tant que visiteur sur mobile, je veux une page qui ne saute pas pendant le chargement, pour ne pas toucher le mauvais lien.
20. En tant que visiteur sur mobile, je veux que chaque interaction réagisse en moins de 150 ms, pour que le site paraisse direct.
21. En tant que visiteur sur iPhone, je veux que la lumière du relief suive l'orientation du téléphone seulement si j'appuie sur un bouton explicite, sinon qu'elle fasse une orbite lente, pour ne jamais subir une demande de permission surprise.
22. En tant que visiteur sur mobile, je veux un menu utilisable au pouce, pour naviguer d'une main.
23. En tant que visiteur avec un GPU faible, je veux que les effets passent à un palier plus léger plutôt que de ramer, pour garder une page fluide.
24. En tant que visiteur sur mobile, je veux que rien ne tourne quand l'onglet est caché ou la section hors écran, pour préserver ma batterie.
25. En tant que visiteur sur mobile, je veux que l'itinéraire Strasbourg → Hanoi soit une timeline verticale sans pin, pour scroller normalement.
26. En tant que visiteur sur mobile, je veux ne télécharger le WebGL qu'après avoir vu le contenu, pour que mes données servent d'abord au texte.

### Utilisateur clavier ou lecteur d'écran

27. En tant qu'utilisateur clavier, je veux un lien d'évitement vers le contenu, pour ne pas traverser tout le chrome.
28. En tant qu'utilisateur clavier, je veux un focus visible sur chaque élément interactif, pour savoir où je suis.
29. En tant qu'utilisateur clavier, je veux ouvrir et fermer le menu au clavier, avec le focus piégé dedans, `Esc` pour sortir et le focus rendu au bouton, pour ne pas me perdre.
30. En tant qu'utilisateur clavier, je veux déclencher le « click & hold » du hero avec la barre d'espace, pour accéder à la même interaction.
31. En tant qu'utilisateur de lecteur d'écran, je veux que tout le contenu soit en DOM, avec un vrai `<h1>` et le canvas masqué, pour ne rien rater.
32. En tant qu'utilisateur malvoyant, je veux pouvoir zoomer à 200 % sans perte de contenu ni de fonction, pour lire confortablement.
33. En tant qu'utilisateur de souris, je veux voir le curseur système tant que le curseur custom n'est pas prêt, pour ne jamais perdre mon pointeur.
34. En tant qu'utilisateur malvoyant, je veux des contrastes AA, y compris sur les bordures des contrôles, pour distinguer le texte et les boutons.
35. En tant qu'utilisateur de lecteur d'écran, je veux que chaque page déclare sa langue (`en` ou `fr`), pour une prononciation correcte.

### Préférences système et absence de JS

36. En tant que visiteur qui demande moins d'animations, je veux seulement des fondus, sans parallaxe ni spring, et un relief à lumière fixe, pour ne pas être gêné.
37. En tant que visiteur qui demande moins de transparence, je veux des surfaces pleines, pour un texte lisible.
38. En tant que visiteur qui demande plus de contraste, je veux du texte secondaire en encre pleine et des bordures nettes, pour mieux lire.
39. En tant que visiteur sans JS, je veux lire tout le contenu, voir le relief en image statique et suivre tous les liens, pour avoir le site complet.
40. En tant que visiteur, je veux que le son soit coupé par défaut et ne démarre jamais sans une action de ma part, pour ne pas être surpris.
41. En tant que visiteur photosensible, je veux qu'aucun élément ne flashe ni ne clignote, pour naviguer sans risque.

### Membre du jury Awwwards

42. En tant que membre du jury, je veux une matière cohérente, papier, relief et encre, de la première à la dernière page, pour juger un vrai système de design.
43. En tant que membre du jury, je veux au moins trois interactions que je n'ai jamais vues ailleurs, pour noter la créativité. Les candidates : le relief à lumière rasante, l'impression halftone avec défaut de repérage, les marques de correction, le Backstage et l'ASCII vietnamien.
44. En tant que membre du jury, je veux des transitions de page qui gardent la cohérence spatiale : l'image d'un projet s'étend jusqu'au case study, et le retour se fait par le même chemin.
45. En tant que membre du jury, je veux un son discret, parti sur la même frame que l'image, quand je l'active.
46. En tant que membre du jury, je veux une 404 qui fait partie du concept, pour voir le soin jusque dans les marges.
47. En tant que membre du jury, je veux un Press Room où chaque expérience affiche son budget (fps, poids, palier GPU), pour voir la créativité sous contrainte.

### Crawler et moteur de recherche IA

48. En tant que crawler, je veux lire le vrai titre, les vraies stats et tout le texte dans le HTML, pour indexer le bon profil.
49. En tant que crawler, je veux un JSON-LD `Person` et un `CreativeWork` par projet, pour comprendre qui est l'auteur et ce qu'il a fait.
50. En tant que crawler, je veux des hreflang en, fr et x-default et un sitemap à jour sur l'apex, pour indexer chaque langue une seule fois.
51. En tant que crawler, je veux que les anciennes URL redirigent de façon permanente, pour transférer leur historique.
52. En tant que moteur de recherche IA, je veux un `llms.txt` qui résume le profil et pointe vers les pages clés, pour citer Minh correctement.
53. En tant que plateforme sociale, je veux une image OG par page dans la nouvelle DA, pour un aperçu fidèle.

### Minh, qui maintient le site

54. En tant que mainteneur, je veux ajouter un projet en éditant un seul contenu typé, où chaque chiffre porte sa source, pour ne jamais publier un chiffre sans origine.
55. En tant que mainteneur, je veux que tous les easings, durées et springs vivent dans un seul module, pour changer le mouvement du site à un seul endroit.
56. En tant que mainteneur, je veux qu'une clé de traduction manquante casse le build au lieu d'afficher une chaîne vide, pour ne jamais livrer une page à moitié traduite.
57. En tant que mainteneur, je veux que la CI bloque une PR qui dépasse un budget Lighthouse, pour ne pas régresser sans le voir.
58. En tant que mainteneur, je veux des captures de régression en 1440 et 390, normal, Backstage et reduced-motion, pour comparer chaque tranche à la direction artistique.
59. En tant que mainteneur, je veux mesurer chaque feature lourde avant et après, avec les chiffres dans le journal des décisions, pour couper ce qui coûte trop.
60. En tant que mainteneur, je veux garder les événements analytics existants (`case_study_open`, `cv_download`, `contact_click`, `lab_enter`, profondeur de scroll), pour comparer avant et après.
61. En tant que mainteneur, je veux pouvoir ajouter le vietnamien plus tard sans refaire le routing, pour que la porte reste ouverte.
62. En tant que mainteneur, je veux que les expériences du Press Room ne pèsent rien sur la home, pour garder le budget de la page d'accueil.

## Décisions d'implémentation

### Rendu et WebGL

- **Un seul canvas pour tout le site.** Il est persistant, fixé dans le layout racine sous le DOM, masqué aux lecteurs d'écran, et jamais remonté entre deux routes.
- **Un gestionnaire de vues** y enregistre des « vues » liées à des éléments DOM : le hero, les cartes de projets, les cadres de médias.
  - Il lit la position de toutes les vues en un seul passage par frame et suit leurs tailles avec un `ResizeObserver`.
  - Il met en pause ce qui sort de l'écran grâce à un `IntersectionObserver`.
  - Il rend à la demande : la boucle s'arrête quand rien ne bouge.
  - Un onglet caché coupe tout.
- **Le moteur est du WebGL2 brut** (D-011). Le WebGPU brut sert seulement si le prototype B gagne, avec un fallback WebGL2. `three/webgpu` + TSL ne sert qu'au Press Room, chargé au clic.
- **Le pipeline du relief :**
  1. Le texte et les motifs SVG sont dessinés dans un canvas hors écran.
  2. Un champ de distance en est tiré, par JFA ou par flou multi-passes, selon le coût mesuré en Phase 2.
  3. Un profil de biseau en `smoothstep` donne la heightmap.
  4. Le shader en tire des normales par Sobel. Il combine Lambert, un spéculaire doux et une lumière orientée vers le pointeur via un spring. Il simule l'AO à partir de la hauteur, ajoute le grain du papier et un reflet điệp qui dépend de l'angle.
  5. L'uniform `uDepth` règle la profondeur de l'enfoncement.
  6. Le POM n'est activé qu'en palier haut.
- **Les paliers GPU** viennent de detect-gpu, avec des benchmarks servis par le site (D-003) :

  | Palier | Rendu | DPR |
  | --- | --- | --- |
  | Bas | pas de WebGL, image AVIF du relief rendue depuis la même scène | — |
  | Moyen | relief sans POM | 1,5 maximum |
  | Haut | relief avec POM | 2 maximum |

  On descend d'un palier si les fps mesurés passent sous le seuil (50 sur Android milieu de gamme).
- **Le chargement.** Le module WebGL s'importe après le LCP, au premier `requestIdleCallback` ou à la première interaction. WebGL et shaders tiennent dans 200 KB gzip. Le Print run se joue sur place (D-012).

### Mouvement

- **GSAP** (ScrollTrigger, SplitText, Flip, CustomEase) gère le scroll et les timelines.
  - Il est enregistré une seule fois pour toute l'app.
  - Les triggers sont créés en lot, suivis d'un seul `refresh()`. Ça évite les 1 240 recalculs forcés mesurés en Phase 0 (AUDIT §6).
- **Motion** ne sert qu'aux springs d'UI, en import minimal (≈ 9,5 KB gzip contre 42,1 pour l'import complet).
- **Lenis** est synchronisé avec le ticker de GSAP, avec la recette déjà en place dans `LenisProvider`.
- Les easings, les durées et les presets de springs vivent dans un seul module de tokens de mouvement, décrit dans ART_DIRECTION.md.
- **Transitions de page.** Un overlay animé par GSAP Flip, et le canvas persistant porte l'image d'un écran à l'autre (D-001).

### Contenu et i18n

- **L'i18n passe par l'URL** (D-016) : l'anglais à la racine, le français sous `/fr`, les dictionnaires lus côté serveur. Le type du dictionnaire est dérivé de la version anglaise, donc une clé manquante en français casse le build.
- **Le modèle de projet** contient :
  - un slug, un titre, l'année ;
  - le rôle et le crédit (« at Izhak Interact ») ;
  - un type parmi client, perso, engineering, lab et archive ;
  - un gabarit, complet ou court ;
  - des médias crédités ;
  - l'URL du site en ligne ;
  - des chiffres, chacun avec sa source : CV, AUDIT ou mesure.
- **Le case study complet** suit le plan Brief, Craft, Engineering, Numbers, What I'd do differently, puis le projet suivant. La section Numbers n'affiche que des chiffres sourcés.
- **Les faits** viennent uniquement de ce que Minh a écrit (D-007). Les stats valent « 4 · ~60 · 9 ». Our Future n'utilise que des données de démo.
- **La distance Strasbourg → Hanoi** est calculée par un module testé, à partir des coordonnées : ≈ 8 840 km en haversine avec le rayon moyen. Elle n'est jamais saisie à la main.

### SEO, analytics, redirections

- **Les métadonnées :**
  - des métadonnées par route ;
  - un JSON-LD `Person`, avec jobTitle, une adresse à Hanoi, `knowsLanguage` vi, fr et en, et `sameAs` GitHub, LinkedIn et Instagram ;
  - un `CreativeWork` par projet ;
  - hreflang ;
  - un sitemap sur l'apex ;
  - des images OG générées dans la nouvelle DA ;
  - un `llms.txt`.
- **Les événements analytics** de l'ADR-003 sont conservés.
- **Les anciennes routes** redirigent de façon permanente vers les nouvelles (D-017, table dans SITEMAP.md).

### Accessibilité

- Il y a un lien d'évitement, et le focus est visible partout.
- Le menu piège le focus, se ferme avec `Esc` et rend le focus au bouton.
- La barre d'espace déclenche le hold.
- Le zoom reste autorisé.
- Le curseur custom ne s'active qu'avec un pointeur fin et une fois le JS prêt. Il ne remplace jamais le focus.
- Les préférences reduced-motion, reduced-transparency et contrast-more sont prises en charge.
- Le son est coupé par défaut et ne démarre qu'après une interaction.

### Code retiré

R3F, drei, le décor 3D actuel, le code mort, le toggle clair/sombre, l'overlay de bruit animé, la carte de points et les polices `.otf`. La liste complète est dans AUDIT §9.

### Périmètre, classé par priorité

Il n'y a pas de date fixe (D-015). Si le temps manque, on coupe en partant du bas.

| Priorité | Contenu |
| --- | --- |
| Indispensable | chrome (menu, curseur, Print run) ; hero relief ; Proofs avec le handoff et le shader d'impression ; gabarit de case study ; Index avec filtres ; Errata avec les marques de correction ; Route ; Colophon ; Contact ; footer ; 404 « Erratum » ; i18n en/fr ; SEO et JSON-LD ; redirections ; a11y et préférences ; budgets du §9 |
| Souhaitable | mode Backstage ; Press Room élargi (Typeset ASCII, Ink diffusion) ; défilement vers le projet suivant ; Image compare dans le Colophon ; métriques live ; son |
| Bonus | Halftone camera ; Movable type ; palette ⌘K ; easter egg « dong ho » ; titre d'onglet ; yeux de la 404 |
| Pas en v1 | livre d'or ; version vietnamienne |

Les trois interactions inédites qu'exige le critère Creativity sont donc garanties dans les indispensables : le relief à lumière rasante, l'impression halftone avec défaut de repérage et les marques de correction.

## Décisions de test

**Un bon test** vérifie ce que reçoit un visiteur ou un crawler : le HTML servi, ce qui s'affiche, ce qui répond au clavier, ce qui est mesuré. Il ne vérifie pas comment le code y arrive, et il doit pouvoir échouer. On le casse volontairement une fois avant de lui faire confiance, comme sur FileDrop.

Les coutures, validées en Phase 1 (D-020) :

1. **Le site construit en mode prod, piloté par Playwright.**
   - Captures 1440 et 390 en mode normal, Backstage et reduced-motion.
   - axe sur chaque route.
   - Parcours clavier : lien d'évitement, menu, `Esc`, hold à la barre d'espace.
   - Un passage sans JS.
   - Assertions sur le HTML SSR : texte du `<h1>`, valeurs des stats, hreflang, JSON-LD.
   - Le code existant le plus proche, ce sont les scripts de `baseline/scripts/` (Playwright + Chrome for Testing).
2. **Vitest sur les modules purs :**
   - la distance orthodromique ;
   - le passage du palier GPU aux réglages de rendu ;
   - la parité des clés EN et FR ;
   - la table des redirections ;
   - la cohérence des tokens de mouvement.

   Le repo n'a aucun test aujourd'hui : c'est le premier.
3. **Lighthouse CI** dans GitHub Actions, avec des assertions sur les budgets du §9, sur la home, un case study et le Lab. En local, les comparaisons avant/après suivent le protocole A/B de AUDIT §6.1.

Il n'y a pas de tests unitaires sur les composants React ni sur l'intérieur des shaders. Les shaders sont vérifiés par les captures et par l'overlay fps et poids des prototypes.

## Hors périmètre

- Le livre d'or, et tout code côté serveur.
- La version vietnamienne au lancement.
- Un CMS : le contenu reste typé dans le repo.
- Des librairies payantes (Annnimate) ou du code tiers copié sans licence vérifiée.
- De vraies données d'Our Future.
- Un blog.
- La modification des PDF du CV : c'est Minh qui les remplace.
- La redirection `www` vers l'apex : c'est un réglage Vercel, fait par Minh.

## Notes

- **Ce que Minh fournit :**
  - le portrait du Colophon, sinon le sceau NM le remplace ;
  - la vidéo de démo d'Our Future ;
  - les deux PDF publics sans numéro de téléphone ;
  - s'il le souhaite, des faits vrais pour faire d'ART et de SALPA des case studies complets.
- **Code tiers.** Les blocs de bencho.dev et le Gradient ASCII de React Bits ne sont copiés qu'après vérification de leur licence. Ils sont ensuite réécrits avec les tokens et les springs du site.
- **Les risques à mesurer tôt :**
  - l'INP sur un vrai Android milieu de gamme avec le relief interactif (AUDIT §10.4) ;
  - le poids des fichiers de Fraunces avec ses axes ;
  - les diacritiques vietnamiens empilés sur les capitales du hero à une interligne de 0,9 ;
  - le temps de développement du WebGL2 brut.
- **La suite.** La Phase 2 construit trois prototypes de hero sur `/lab/hero-a`, `-b` et `-c`, chacun avec un overlay fps et poids, puis les compare au 🛑 STOP.
