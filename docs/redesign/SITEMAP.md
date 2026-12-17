# Architecture du site

Ce document décrit la structure du site après la refonte : pages, URL, navigation, langues, redirections, maillage et métadonnées. Il a été préparé avec le skill `site-architecture`. Les décisions qu'il applique sont D-016 (i18n) et D-017 (redirections) dans [DECISIONS.md](DECISIONS.md). Le contenu de chaque page est décrit dans le [PRD](PRD.md), son aspect dans [ART_DIRECTION.md](ART_DIRECTION.md).

## 1. Objectifs de navigation

Le critère Usability pèse 30 % de la note Awwwards. Trois parcours servent de test :

| Parcours | Cible | Chemin |
| --- | --- | --- |
| Voir un projet | 2 clics au plus | une carte des Proofs sur la home (1 clic), ou « See all work → » puis une ligne de l'Index (2 clics) |
| Contacter Minh | 1 clic | « Copy email » dans le Contact, ou le lien email du footer et du menu |
| Récupérer le CV | 1 clic | les liens CV EN et FR du Contact, du footer et du menu |

Le site reste plat : la home, puis deux sections (`/work`, `/lab`) avec leurs pages de détail. Aucune page importante n'est à plus de 2 niveaux de profondeur.

## 2. Arborescence

Les URL françaises sont les mêmes, précédées de `/fr` (§5).

```
Home (/)
├── #foreword          02 Manifesto (Foreword)
├── #work              03 Selected Work (Proofs), alias #projects
├── #lab               04 Press Room (aperçu)
├── #errata            05 Errata
├── #route             06 Route (Itinerary)
├── #about             07 Colophon
└── #contact           08 Contact (Imprint)

Work index (/work)
├── /work/art                    gabarit court
├── /work/wattwiller             case study complet
├── /work/askar                  case study complet
├── /work/brasserie-licorne      case study complet
├── /work/salpa                  gabarit court
├── /work/our-future             case study complet (données de démo)
├── /work/filedrop               case study complet
└── /work/portfolio              case study de la refonte (Phase 7)

Press Room (/lab)
├── /lab/ascii-fluid
├── /lab/physics-particles
├── /lab/flow-field
├── /lab/typeset-ascii           souhaitable
├── /lab/ink-diffusion           souhaitable
├── /lab/webgpu-particles        ancien /performancetest
├── /lab/donut                   ancien /donut
├── /lab/piano                   ancien piano de la 404
├── /lab/halftone-camera         bonus
└── /lab/movable-type            bonus

Routes temporaires, en noindex et retirées avant la prod
├── /lab/hero-a, /lab/hero-b, /lab/hero-c   prototypes de la Phase 2
└── /styleguide                              Phase 3

404 « Erratum » (not-found)

Fichiers
├── /CV_NGUYEN_EN.pdf, /CV_NGUYEN.pdf   adresses inchangées
├── /sitemap.xml, /robots.txt
├── /llms.txt
└── /opengraph-image (une par route)
```

**À valider au STOP de la Phase 2** : les routes de prototypes `/lab/hero-*` restent-elles comme expériences du Press Room, ou disparaissent-elles ?

## 3. La home et ses ancres

| # | Section | Surtitre | `id` | Ancien `id` couvert |
| --- | --- | --- | --- | --- |
| 00 | Print run | — | — | — |
| 01 | Hero | — | `hero` | `hero` |
| 02 | Manifesto | Foreword | `foreword` | — |
| 03 | Selected Work | Proofs | `work` | `projects`, via une ancre alias vide placée en tête de section |
| 04 | Press Room | Press Room | `lab` | `lab` |
| 05 | Errata | Errata | `errata` | — |
| 06 | Route | Itinerary | `route` | — |
| 07 | Colophon | Colophon | `about` | `about` |
| 08 | Contact | Imprint | `contact` | `contact` |
| — | Footer | — | — | — |

Les anciens liens `/#projects`, `/#about`, `/#lab` et `/#contact` continuent donc de mener à la bonne section. Les ancres `services` et `skills` disparaissent avec leurs sections, qui étaient du code mort (AUDIT §2).

## 4. Pages et gabarits

| URL | Gabarit | Indexée | Contenu |
| --- | --- | --- | --- |
| `/` | home | oui | sections 00 à 08, footer |
| `/work` | index | oui | tous les projets groupés par année, filtres avec compteurs |
| `/work/[slug]`, complet | case study | oui | handoff, méta, Brief, Craft, Engineering, Numbers, What I'd do differently, Next proof |
| `/work/[slug]`, court | proof | oui | médias, trois lignes, rôle, année, crédit, lien vers le site, Next proof |
| `/lab` | Press Room | oui | grille d'expériences avec badges, Lab notes |
| `/lab/[slug]` | expérience plein écran | oui | l'expérience chargée au clic, son badge de budget, une note courte, retour au Press Room |
| `/lab/hero-*`, `/styleguide` | outils | **non** | prototypes et design system |
| not-found | Erratum | non | « This page was never printed. », liens vers la home, `/work` et `/lab` |

### Les projets

| Projet | Slug | Année | Filtre Index | Proofs | Gabarit | Source du contenu |
| --- | --- | --- | --- | --- | --- | --- |
| ART | `art` | 2024 | Personal | 1 | court | repo (constants) |
| WATTWILLER | `wattwiller` | 2024 | Client | 2 | complet | case study existant |
| ASKAR | `askar` | 2026 | Client | 3 | complet | case study existant, CV |
| BRASSERIE LICORNE | `brasserie-licorne` | 2025 | Client | 4 | complet | case study existant, CV |
| SALPA | `salpa` | 2025 | Client | 5 | court | repo (constants) |
| OUR FUTURE | `our-future` | 2026 | Personal + Engineering | 6 | complet | nouveau CV, médias de démo fournis par Minh |
| FILEDROP | `filedrop` | 2025 | Engineering | — | complet | case study existant, CV |
| EPIC SAAS | — | 2023 | Engineering | — | ligne seule, lien vers le site | repo |
| GRILLI | — | 2023 | Archive | — | ligne seule, lien vers le site | repo |
| Expériences du Press Room | `/lab/[slug]` | — | Lab | — | expérience | repo |
| Ce site | `portfolio` | 2026 | Personal + Engineering | — | complet, Phase 7 | DECISIONS, AUDIT, QA |

Les filtres de l'Index sont All · Client · Personal · Engineering · Lab · Archive, chacun avec son compteur. Un projet peut appartenir à deux filtres. Le compteur de All compte chaque projet une seule fois.

Confirmé le 17 décembre 2026 :
- ASKAR est classé Client : c'est un site en ligne pour une agence familiale. Le libellé « Personal project » du case study actuel change avec la réécriture.
- Our Future est un side-project commencé en octobre 2026. Il est classé Personal et Engineering.

## 5. Langues

- **L'anglais à la racine, sans préfixe** (`/`, `/work/askar`), le **français sous `/fr`** (`/fr`, `/fr/work/askar`).
- **Le mécanisme.**
  - Les pages vivent sous un segment `[lang]`, générées en statique pour `en` et `fr`.
  - Des rewrites `afterFiles` de `next.config` servent `/…` depuis `/en/…` (D-016).
  - `/en/…` redirige de façon permanente vers l'URL sans préfixe, pour qu'une page n'existe qu'à une seule adresse.
  - Aucun proxy, aucune lecture d'`Accept-Language`, aucune redirection sur `/` (D-016).
- **Le sélecteur EN/FR** est un vrai lien vers la même page dans l'autre langue, avec `hreflang` et `lang` sur le lien. Il garde l'ancre en cours quand il y en a une.
- `<html lang>` vaut `en` ou `fr` selon la page.
- Chaque page déclare ses `alternates.languages` : `en`, `fr` et `x-default`, qui pointe vers l'anglais.
- **Le vietnamien**, s'il arrive après le lancement, prend `/vi` avec le même mécanisme (D-009).
- **Ce qui reste en anglais dans les deux langues** : les noms de projets et les surtitres d'imprimerie (Proofs, Errata, Colophon, Imprint). Ce sont des noms propres du site.
- **La nav, en revanche, se traduit**, parce que le brief la veut en langage clair. En français, elle devient « Projets, Lab, À propos, Contact ». À confirmer en Phase 5, avec les textes.

## 6. Navigation

### Chrome fixe

| Position | Élément | Destination |
| --- | --- | --- |
| Haut gauche | sceau NM | `/` (ou `/fr`) |
| Haut droite | « Menu » | ouvre la feuille du menu |
| Bas gauche | « See all work → » | `/work` |
| Bas droite | horloge de Hanoi, son, EN/FR | — |

Le chrome apparaît sur toutes les pages, sauf les expériences plein écran du Lab, qui gardent seulement le sceau et un « Back to Press Room ».

### Menu

- **Ordre** : Work (`/work`), Lab (`/lab`), About (`/#about`), Contact (`/#contact`).
- Sous les liens : l'email, les CV EN et FR, GitHub, LinkedIn, Instagram.
- Le menu est un `<dialog>` ou son équivalent accessible : focus piégé, `Esc`, et focus rendu au bouton.

### Footer

- Le wordmark embossé.
- Une colonne de liens : Work, Lab, About, Contact.
- Une colonne de contact : email, CV EN, CV FR.
- Les réseaux : GitHub, LinkedIn, Instagram.
- Le bouton Backstage.
- « © {année} Nguyễn Minh · Hanoi ».

### Sans JS

Le menu est remplacé par une nav en liens visibles dans le header. Tous les parcours du §1 fonctionnent sans JS.

## 7. Redirections

Toutes sont permanentes, en 308 avec `permanent: true` (D-017).

| Ancienne URL | Nouvelle URL |
| --- | --- |
| `/projects/:slug` | `/work/:slug` |
| `/donut` | `/lab/donut` |
| `/performancetest` | `/lab/webgpu-particles` |
| `/en` et `/en/:path*` | `/` et `/:path*` |
| `www.nguyen-minh.dev/*` | `nguyen-minh.dev/*`, en 301 dans les réglages de domaine Vercel (fait par Minh, D-013) |

Les adresses suivantes ne changent pas : `/CV_NGUYEN_EN.pdf`, `/CV_NGUYEN.pdf`, `/robots.txt`, `/sitemap.xml`.

La table des redirections est testée par Vitest (D-020) : chaque ancienne URL connue mène à une page qui existe.

## 8. Sitemap et robots

- **`sitemap.xml`** :
  - il liste les vraies URL, dans les deux langues, avec leurs alternates hreflang ;
  - pas d'URL avec un dièse (l'actuel liste `/#about`, `/#projects`…), pas de routes en noindex ;
  - toutes les URL sont sur l'apex ;
  - `lastModified` vient de la date du contenu et non de `new Date()`, qui change à chaque build.
- **`robots.txt`** autorise tout, sauf `/lab/hero-*` et `/styleguide`. Il pointe le sitemap vers l'apex.

## 9. Maillage interne

| De | Vers |
| --- | --- |
| Hero | « See all work → » vers `/work` ; ancres de la home par le menu |
| Proofs | chaque carte vers son `/work/[slug]` ; « See all work → » vers `/work` |
| Case study | « Next proof » vers le projet suivant dans l'ordre des Proofs, le dernier renvoyant au premier ; lien vers `/work` ; lien vers le site en ligne |
| Index | chaque ligne vers sa page ou vers son site (lignes seules) |
| Press Room (home) | chaque expérience vers son `/lab/[slug]` ; « Open the Press Room » vers `/lab` |
| Errata | chaque erratum vers le case study ou la Lab note qui le raconte en détail (FileDrop, Licorne, LazyMotion, TBT de 2 386 à 9 ms) |
| Colophon | `/work/portfolio` (Phase 7), CV |
| 404 | home, `/work`, `/lab` |

## 10. Métadonnées et données structurées

| Page | `<title>` | JSON-LD | Image OG |
| --- | --- | --- | --- |
| Home | « Nguyễn Minh — Creative Developer in Hanoi » | `Person` (jobTitle, adresse à Hanoi, `knowsLanguage` vi/fr/en, `alternateName`, `sameAs`), `WebSite` | papier, nom embossé, sceau |
| `/work` | « Work — Nguyễn Minh » | `CollectionPage` | papier, titre, sceau |
| Case study | « {Projet} — Nguyễn Minh » | `CreativeWork` (auteur `Person`, `dateCreated`, `url` du site) | image du projet en halftone, titre |
| `/lab` et expériences | « Press Room — Nguyễn Minh », « {Expérience} — Press Room » | `CreativeWork` | poster de l'expérience |
| 404 | « Erratum — Nguyễn Minh » | — | — |

- Les métadonnées en FR suivent le même schéma, avec des textes traduits en Phase 5.
- Chaque page a une URL canonique sur l'apex, dans sa langue.
- Le **`llms.txt`** contient le profil en quelques lignes (nom, titre, ville, disponibilité, langues), les liens vers `/work`, les case studies, le CV, et l'email. Il est rédigé avec le skill `ai-seo` en Phase 5.
