// ─── Case studies ─────────────────────────────────────────────────────────────
// Decision-first structure: problem → for whom → decisions made and why →
// what I chose not to do → what I'd measure → what I'd redo differently.
// Rendered at /projects/[slug].

import type { Locale } from '@/lib/i18n/dictionaries'

export interface CaseStudyDecision {
  decision: Record<Locale, string>
  why: Record<Locale, string>
}

export interface CaseStudyNotDone {
  choice: Record<Locale, string>
  reason: Record<Locale, string>
}

export interface CaseStudyStat {
  value: string
  label: Record<Locale, string>
}

export interface CaseStudy {
  slug: string
  title: string
  titleStroke: string
  year: string
  client: Record<Locale, string>
  role: Record<Locale, string>
  stack: string[]
  color: string
  image: string
  /** Extra gallery shots beyond `image` (which always fills slot 01). Up to
   *  2 — any missing slot falls back to a placeholder tile. Put files in
   *  public/photo/ and reference them here as '/photo/filename.png'. */
  gallery?: string[]
  liveUrl: string | null
  metaDescription: string

  // ── 01 — The problem ────────────────────────────────────────────────────
  problem: Record<Locale, string[]>
  forWho: Record<Locale, string>

  // ── 02 — Decisions made, and why ────────────────────────────────────────
  decisions: CaseStudyDecision[]

  // ── 03 — What I chose not to do ─────────────────────────────────────────
  notDone: CaseStudyNotDone[]

  // ── 04 — What I'd measure ───────────────────────────────────────────────
  wouldMeasure: CaseStudyStat[]
  wouldMeasureBody: Record<Locale, string>

  // ── 05 — What I'd redo differently ──────────────────────────────────────
  wouldRedo: Record<Locale, string>
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'askar',
    title: 'ASKAR',
    titleStroke: 'CASE STUDY',
    year: '2026',
    client: { en: 'Personal project', fr: 'Projet personnel' },
    role: { en: 'Product scoping & lead front-end', fr: 'Cadrage produit & lead front-end' },
    stack: ['Next.js 16', 'React 19', 'Sanity CMS', 'GROQ', 'i18n'],
    color: '#c8ff00',
    image: '/photo/askar.png',
    gallery: ['/photo/askar-2.png', '/photo/askar-3.png'],
    liveUrl: 'https://askar-site.vercel.app/',
    metaDescription:
      'How I scoped a site for a Kyrgyz family trekking agency losing 40-60% of each booking to platforms, and built a content layer that keeps working when the CMS does not.',

    problem: {
      en: [
        "A family-run trekking agency in Kyrgyzstan was losing 40-60% of every booking to OTA platforms (Kalpak, Indy Guide, GetYourGuide). Askar is the guide, Aizhan handles contacts and bookings, and the rest of the family runs logistics, yurts and horses. Their site was a generic Wix template with a \"built on Wix\" banner, leftover Russian text nobody had cleaned up, tours with no listed price, and no way to actually book.",
        "The obvious answer was a booking site. Before writing any code I scored nine risks by criticality, and the two highest weren't technical: R4 (\"stale content: wrong prices or currency\") at 16/25 and R3 (\"poor conversion: visitors who never get in touch\") at 15/25. Both come down to trust. A family about to wire money to a stranger for a multi-week trek abroad hesitates because they don't know the seller, and a payment form does nothing about that.",
      ],
      fr: [
        "Une agence de trek familiale au Kirghizistan perdait 40 à 60 % de chaque réservation au profit des plateformes OTA (Kalpak, Indy Guide, GetYourGuide). Askar est le guide, Aizhan gère les contacts et les réservations, le reste de la famille s'occupe de la logistique, des yourtes et des chevaux. Leur site était un template Wix générique : bannière « built on Wix », restes de texte en russe jamais nettoyés, des tours sans prix, et aucun moyen de réserver vraiment.",
        "La réponse évidente, c'était un site de réservation. Avant d'écrire du code, j'ai coté neuf risques par criticité, et les deux plus élevés n'étaient pas techniques : R4 (« contenu obsolète : prix ou devises faux ») à 16/25 et R3 (« mauvaise conversion : visiteurs qui ne prennent jamais contact ») à 15/25. Les deux reviennent à la confiance. Une famille qui doit virer de l'argent à un inconnu pour un trek de plusieurs semaines à l'étranger hésite parce qu'elle ne connaît pas le vendeur, et un formulaire de paiement n'y change rien.",
      ],
    },
    forWho: {
      en: "Askar and Aizhan, who run a small agency themselves and wanted the customer relationship back without pretending to be a bigger company. Four personas set the scope. Tom is a budget backpacker afraid of being scammed abroad. Lena, a solo photographer, wants good photos and the horse-riding difficulty before she books. Marc and Léa have never ridden a horse and need reassurance in their own language and currency. Dmitry is an experienced rider who wants elevation profiles and group size, not marketing copy.",
      fr: "Askar et Aizhan, qui font tourner une petite agence eux-mêmes et voulaient récupérer la relation client sans se faire passer pour une plus grosse entreprise. Quatre personas ont fixé le périmètre. Tom, routard au budget serré, a peur de se faire arnaquer à l'étranger. Lena, photographe en solo, veut de belles images et connaître la difficulté à cheval avant de réserver. Marc et Léa ne sont jamais montés à cheval et ont besoin d'être rassurés dans leur langue et leur devise. Dmitry, cavalier expérimenté, veut un profil d'élévation et la taille du groupe, pas du texte marketing.",
    },

    decisions: [
      {
        decision: {
          en: 'No online payment. Booking goes through a pre-filled WhatsApp link.',
          fr: 'Pas de paiement en ligne. La réservation passe par un lien WhatsApp pré-rempli.',
        },
        why: {
          en: "A payment form doesn't fix a trust problem. It adds a second thing to trust: first the site, then the transaction. Every \"Book\" button on the tours page opens WhatsApp with the message already written (\"Hi! I'm interested in the 3-day tour…\"), so the family can answer questions, sound like people, and close the sale the way this kind of purchase usually gets closed. Email and phone links are there for anyone who avoids WhatsApp.",
          fr: "Un formulaire de paiement ne règle pas un problème de confiance. Il ajoute une deuxième chose à laquelle faire confiance : d'abord le site, ensuite la transaction. Chaque bouton « Réserver » de la page des tours ouvre WhatsApp avec le message déjà écrit (« Hi! I'm interested in the 3-day tour… »). La famille peut répondre aux questions, parler comme des gens normaux, et conclure la vente comme ce genre d'achat se conclut d'habitude. Des liens mailto et tel restent là pour ceux qui évitent WhatsApp.",
        },
      },
      {
        decision: {
          en: 'A content layer that degrades field by field: Sanity CMS first, static JSON if no project ID is configured, English when a translation is missing.',
          fr: "Une couche de contenu qui se dégrade champ par champ : le CMS Sanity d'abord, du JSON statique si aucun identifiant de projet n'est configuré, l'anglais quand une traduction manque.",
        },
        why: {
          en: "A missing field, or a CMS that can't be reached at all, should never take a page down. If `NEXT_PUBLIC_SANITY_PROJECT_ID` is unset, the Sanity client is `null` and the app reads the JSON files in `src/i18n/messages/` instead, so the site runs even with no CMS configured. That matters for a family with no technical staff, who might misconfigure something or forget to renew it.",
          fr: "Un champ manquant, ou un CMS complètement injoignable, ne doit jamais faire tomber une page. Si `NEXT_PUBLIC_SANITY_PROJECT_ID` n'est pas défini, le client Sanity vaut `null` et l'app lit les fichiers JSON de `src/i18n/messages/` à la place : le site tourne même sans CMS configuré. Ça compte pour une famille sans personne de technique, qui peut mal configurer quelque chose ou oublier un renouvellement.",
        },
      },
      {
        decision: {
          en: "11 languages, fully localized: every tour, review and page section is translated, not only the UI strings. Prices show in 11 currencies through the native `Intl.NumberFormat` API, with no third-party library.",
          fr: "11 langues, entièrement localisées : chaque tour, avis et section de page est traduit, pas seulement l'interface. Les prix s'affichent en 11 devises via l'API native `Intl.NumberFormat`, sans bibliothèque tierce.",
        },
        why: {
          en: "For Marc and Léa, the blocker was language and price, not the tour. Someone who can't read the itinerary or work out the cost in their own currency won't write to a stranger to ask. `en.json` alone is 582 lines of actual content. The currency values themselves are hardcoded (see \"what I'd redo\"), a call I made to fit the time budget, not a technical limit.",
          fr: "Pour Marc et Léa, le frein était la langue et le prix, pas le tour lui-même. Quelqu'un qui ne peut pas lire l'itinéraire ni comprendre le prix dans sa devise n'écrira pas à un inconnu pour demander. Le seul fichier `en.json` fait 582 lignes de vrai contenu. Les valeurs de devise, elles, sont codées en dur (voir « ce que je referais ») : un choix fait pour tenir le budget temps, pas une limite technique.",
        },
      },
      {
        decision: {
          en: 'One aggregated GROQ projection (`ALL_CONTENT_QUERY`), fetched once with 60-second revalidation and a `sanity` cache tag, instead of separate queries on each page.',
          fr: "Une seule projection GROQ agrégée (`ALL_CONTENT_QUERY`), récupérée une fois avec une revalidation de 60 secondes et un tag de cache `sanity`, au lieu de requêtes séparées sur chaque page.",
        },
        why: {
          en: "Every page needs part of the same shared content: nav, footer, locale strings, homepage sections. Fetching it once avoids duplicate CMS calls on each route and gives every consumer the same data shape. With the cache tag, an edit in Sanity Studio can invalidate exactly that content instead of waiting for a fixed TTL to expire.",
          fr: "Chaque page a besoin d'une partie du même contenu partagé : nav, footer, chaînes de langue, sections de la home. Le récupérer une fois évite des appels CMS en double sur chaque route, et tout le code reçoit la même forme de données. Grâce au tag de cache, une modification dans le Studio Sanity invalide précisément ce contenu, sans attendre l'expiration d'un TTL fixe.",
        },
      },
    ],

    notDone: [
      {
        choice: {
          en: 'No online payment integration (see decisions above).',
          fr: "Pas d'intégration de paiement en ligne (voir décisions ci-dessus).",
        },
        reason: {
          en: "It would have solved a problem the client didn't have. R3 and R4 in the risk register are about trust and stale content, and a payment integration would have left both exactly where they were.",
          fr: "Ça aurait résolu un problème que le client n'avait pas. R3 et R4 dans le registre des risques portent sur la confiance et le contenu obsolète, et une intégration de paiement les aurait laissés exactement où ils étaient.",
        },
      },
      {
        choice: {
          en: 'No custom booking backend, no database, no transactional system at all.',
          fr: 'Aucun backend de réservation sur mesure, aucune base de données, aucun système transactionnel.',
        },
        reason: {
          en: "The feasibility review found the remaining risk was functional, not technical: the family already uses WhatsApp, email and phone every day. A reservation database would have been one more system to maintain, for a booking volume that a very small business with no marketing staff doesn't have yet.",
          fr: "L'avis de faisabilité a conclu que le risque restant était fonctionnel, pas technique : la famille utilise déjà WhatsApp, l'email et le téléphone tous les jours. Une base de réservations aurait été un système de plus à maintenir, pour un volume qu'une TPE sans équipe marketing n'a pas encore.",
        },
      },
      {
        choice: {
          en: "Prices are versioned in code and can't be edited from the CMS.",
          fr: 'Les prix sont versionnés dans le code et ne se modifient pas depuis le CMS.',
        },
        reason: {
          en: "Everything else in the content architecture can be edited by a non-technical owner, with the CMS→JSON fallback catching failures field by field. Prices are the exception. I left them out of the CMS to fit the project's 36 person-day budget, not because of a technical constraint, and it breaks the architecture's own rule: the client can't change a price without asking me to ship code. R4 (stale content, 16/25) stays open for the field that changes most often.",
          fr: "Tout le reste de l'architecture de contenu est modifiable par un propriétaire non technique, avec le repli CMS→JSON qui rattrape les échecs champ par champ. Les prix font exception. Je les ai laissés hors du CMS pour tenir le budget de 36 jours-homme, pas pour une raison technique, et ça casse la règle de l'architecture elle-même : le client ne peut pas changer un prix sans me demander de livrer du code. R4 (contenu obsolète, 16/25) reste ouvert pour le champ qui change le plus souvent.",
        },
      },
    ],

    wouldMeasure: [
      {
        value: '—',
        label: { en: 'WHATSAPP CLICK-THROUGH', fr: 'CLICS VERS WHATSAPP' },
      },
      {
        value: '≥99.9%',
        label: { en: 'UPTIME TARGET (SET PRE-LAUNCH)', fr: 'CIBLE DE DISPONIBILITÉ (FIXÉE AVANT LANCEMENT)' },
      },
      {
        value: '<2.5s',
        label: { en: 'LCP TARGET', fr: 'CIBLE LCP' },
      },
    ],
    wouldMeasureBody: {
      en: "The site doesn't carry real booking traffic yet, so these are the metrics I'd track once it does. I don't have results. The control table from the scoping phase already lists them: WhatsApp click-through against total visits, LCP under 2.5s in Speed Insights, and uptime from an external monitor. It also sets a 3-5% conversion target, marked as a number to check with the client. Click-through on its own wouldn't tell me much, though. Without the share of those conversations that turn into bookings, it says nothing about whether the trust hypothesis (R3/R4) was right.",
      fr: "Le site n'a pas encore de vrai trafic de réservation, donc ce sont les métriques que je suivrais une fois que ce sera le cas. Je n'ai pas de résultats. Le tableau d'indicateurs du cadrage les liste déjà : taux de clic vers WhatsApp rapporté aux visites, LCP sous 2,5 s dans Speed Insights, et disponibilité via un moniteur externe. Il fixe aussi une cible de conversion de 3 à 5 %, notée comme un chiffre à valider avec le client. Le taux de clic seul ne dirait pas grand-chose : sans la part de ces conversations qui finissent en réservation, il ne dit rien sur la justesse de l'hypothèse de confiance (R3/R4).",
    },

    wouldRedo: {
      en: "I'd make prices editable in the CMS through a structured, validated field rather than free text, like every other piece of content. Right now the client has to message me to change a price. That brings back the dependency the project was meant to remove, and it's exactly the failure R4 was scored against.",
      fr: "Je rendrais les prix modifiables dans le CMS avec un champ structuré et validé plutôt que du texte libre, comme le reste du contenu. Aujourd'hui, le client doit m'écrire pour changer un prix. Ça recrée la dépendance que le projet devait supprimer, et c'est précisément le risque contre lequel R4 avait été coté.",
    },
  },
  {
    slug: 'brasserie-licorne',
    title: 'BRASSERIE LICORNE',
    titleStroke: 'CASE STUDY',
    year: '2025',
    client: {
      en: 'Agency client · Izhak Interact',
      fr: 'Client agence · Izhak Interact',
    },
    role: {
      en: 'Front-end & data pipeline',
      fr: 'Front-end & pipeline de données',
    },
    stack: ['PHP', 'WordPress', 'WP-Cron', 'Leaflet', 'CSV processing'],
    color: '#7b61ff',
    image: '/photo/licorne.png',
    gallery: ['/photo/licorne-2.png', '/photo/licorne-3.png'],
    liveUrl: 'https://www.brasserielicorne.com/',
    metaDescription:
      'Turning 51,000+ denormalized CSV rows into 2,250 linked, geolocated retailer records for an industrial brewery, in cron batches capped at 40 seconds, after reverting a fragile ERP integration.',

    problem: {
      en: [
        "An industrial brewery in Alsace (190 employees, 750,000 hL a year, the Licorne brand, part of the KarlsBräu group) wanted thousands of points of sale on its WordPress site, filterable by product. They live in a custom \"revendeur\" (retailer) post type with no archive, queried entirely through custom WP_Query calls instead of WordPress's native archive system.",
        "The data came from the supplier's ERP (Solvnet) as two denormalized CSVs: 19,696 rows for CHR (cafés, hotels, restaurants) and 31,418 rows for GMS (large retail). Each row is one (retailer, product) pair, so a single retailer can span dozens of consecutive rows. Neither file fit in a single HTTP request. Products were named in free text with no identifier shared between systems, and the source data had no coordinates at all.",
      ],
      fr: [
        "Une brasserie industrielle alsacienne (190 salariés, 750 000 hL par an, marque Licorne, groupe KarlsBräu) voulait afficher plusieurs milliers de points de vente sur son site WordPress, filtrables par produit. Ils sont stockés dans un type de contenu personnalisé « revendeur », sans archive, interrogé uniquement par des requêtes WP_Query sur mesure plutôt que par le système d'archive natif de WordPress.",
        "La donnée sortait de l'ERP du fournisseur (Solvnet) en deux CSV dénormalisés : 19 696 lignes pour le CHR (cafés, hôtels, restaurants) et 31 418 lignes pour la GMS (grandes surfaces). Chaque ligne correspond à un couple (revendeur, produit), donc un même revendeur peut s'étaler sur des dizaines de lignes consécutives. Aucun des deux fichiers ne tenait dans une seule requête HTTP. Les produits étaient nommés en texte libre, sans identifiant commun entre les systèmes, et la source ne contenait aucune coordonnée géographique.",
      ],
    },
    forWho: {
      en: 'A marketing team that needed the retailer map to work without ever touching a database or a WP-Cron schedule. They get an admin screen with an upload button and a "delete all retailers" reset, and nothing else.',
      fr: "Une équipe marketing qui voulait que la carte des revendeurs marche sans jamais toucher à une base de données ni à une planification WP-Cron. Elle a un écran d'administration avec un bouton d'upload et un bouton « supprimer tous les revendeurs », rien d'autre.",
    },

    decisions: [
      {
        decision: {
          en: "Aggregate at parse time and deduplicate on two levels using the client's external key (`reseller_id`), never a content hash.",
          fr: "Agrégation au moment du parsing et dédoublonnement à deux niveaux sur la clé externe du client (`reseller_id`), jamais sur un hash du contenu.",
        },
        why: {
          en: "This is how 19,696 + 31,418 raw rows become 2,250 distinct retailers. Within a file, the first row for an ID creates the record and every later row with that ID only adds its product to a running list. Across imports, one SQL query with two INNER JOINs loads every existing retailer once per run, so the plugin knows whether to create or update without sending one query per row.",
          fr: "C'est comme ça que 19 696 + 31 418 lignes brutes deviennent 2 250 revendeurs distincts. Dans un même fichier, la première ligne d'un identifiant crée l'enregistrement, et les suivantes avec le même identifiant ajoutent seulement leur produit à une liste. D'un import à l'autre, une seule requête SQL avec deux INNER JOIN charge tous les revendeurs existants une fois par exécution : le plugin sait s'il doit créer ou mettre à jour sans lancer une requête par ligne.",
        },
      },
      {
        decision: {
          en: 'Batches of 300 rows, run by a WP-Cron job that reschedules itself with a 40-second budget per run. The parsed CSV and the existing-retailer index are passed between runs through transients.',
          fr: "Des lots de 300 lignes, traités par une tâche WP-Cron qui se replanifie elle-même avec un budget de 40 secondes par exécution. Le CSV parsé et l'index des revendeurs existants passent d'une exécution à l'autre via des transients.",
        },
        why: {
          en: "The whole import can't fit in one request or one cron run without hitting PHP's execution limits. Splitting it into chunks and saving progress between runs makes it resumable, and `spawn_cron()` forces the next run so the job doesn't wait for visitors to trigger WP-Cron. There's no `set_time_limit()` and no raised `memory_limit` anywhere: the chunking is what keeps each run under the ceiling.",
          fr: "L'import complet ne tient pas dans une requête ou une exécution cron sans dépasser les limites d'exécution de PHP. Le découper et sauvegarder la progression entre les exécutions le rend reprenable, et `spawn_cron()` force l'exécution suivante pour que la tâche n'attende pas qu'un visiteur déclenche WP-Cron. Il n'y a aucun `set_time_limit()` ni `memory_limit` relevé dans le code : c'est le découpage qui garde chaque exécution sous le plafond.",
        },
      },
      {
        decision: {
          en: 'Product matching by tokenized, normalized string comparison with a prefix fallback, and geocoding that never overwrites an existing coordinate.',
          fr: "Correspondance produit par comparaison de chaînes tokenisées et normalisées, avec repli par préfixe, et un géocodage qui n'écrase jamais une coordonnée existante.",
        },
        why: {
          en: "Free-text labels like \"Licorne Black - 50 cl\" and \"Licorne Black - 75 cl\" can't be joined on an exact match. The resolver strips accents, lowercases, splits on separators, then matches by equality or by prefix (`strpos($inputToken, $mappedToken) === 0`) against a per-segment mapping field on each product. Once a retailer has been geocoded, a `meta_query` only picks rows with a missing latitude or longitude for another pass, so re-running the import can't replace a correct coordinate with a worse one.",
          fr: "Des libellés en texte libre comme « Licorne Black - 50 cl » et « Licorne Black - 75 cl » ne se joignent pas par correspondance exacte. Le résolveur retire les accents, passe en minuscules, découpe sur les séparateurs, puis compare par égalité ou par préfixe (`strpos($inputToken, $mappedToken) === 0`) avec un champ de correspondance par segment sur chaque produit. Une fois un revendeur géocodé, une `meta_query` ne reprend que les lignes sans latitude ou longitude, donc relancer l'import ne peut pas remplacer une bonne coordonnée par une moins bonne.",
        },
      },
      {
        decision: {
          en: 'A Leaflet map with canvas-rendered clustering (`preferCanvas: true`, `chunkedLoading: true`). Filtering and free-text search run entirely in the browser against `data-*` attributes.',
          fr: 'Une carte Leaflet avec des clusters rendus sur canvas (`preferCanvas: true`, `chunkedLoading: true`). Le filtrage et la recherche texte tournent entièrement dans le navigateur, sur des attributs `data-*`.',
        },
        why: {
          en: "All 2,250 retailers go into the page HTML once, through two unpaginated `get_posts()` calls lightened with `no_found_rows` and `update_post_term_cache => false`. They become Leaflet markers on mount and get filtered in memory: toggling a product or type filter calls `addLayer`/`removeLayer` on markers that are already loaded. Filters never hit the server, and the cost is a heavier first page load.",
          fr: "Les 2 250 revendeurs sont injectés une fois dans le HTML de la page, via deux appels `get_posts()` sans pagination, allégés avec `no_found_rows` et `update_post_term_cache => false`. Ils deviennent des marqueurs Leaflet au montage et sont filtrés en mémoire : activer ou retirer un filtre produit ou type appelle `addLayer`/`removeLayer` sur des marqueurs déjà chargés. Les filtres ne sollicitent jamais le serveur, en échange d'un premier chargement plus lourd.",
        },
      },
    ],

    notDone: [
      {
        choice: {
          en: "Reverted the automated integration with the supplier's API: about 1,500 lines removed thirteen days after shipping it.",
          fr: "Retrait de l'intégration automatique avec l'API du fournisseur : environ 1 500 lignes supprimées treize jours après la mise en ligne.",
        },
        reason: {
          en: "The first version pulled retailer exports straight from the Solvnet ERP API. It worked on paper, but the export was asynchronous and its response time wasn't documented. In a single afternoon (12:02 to 16:32) the retry delay before downloading a finished export was recalibrated four times while chasing an `ErrorNoneFileForExecId` error, and a debug script turned up testing the same call with SSL verification disabled. That's an unstable integration, not a one-off bug. Going back to manual CSV upload, while keeping the parsing, dedup and geocoding pipeline built for the automated version, replaced a fragile dependency on an undocumented third-party API with a simple human step: someone exports the file from the ERP and uploads it. I think it's the best decision in the project, and it was a rollback.",
          fr: "La première version récupérait les exports revendeurs directement depuis l'API de l'ERP Solvnet. Sur le papier ça marchait, mais l'export était asynchrone et son temps de réponse n'était pas documenté. En un seul après-midi (de 12h02 à 16h32), le délai avant de télécharger un export prêt a été recalibré quatre fois pour traquer une erreur `ErrorNoneFileForExecId`, et un script de debug testait le même appel avec la vérification SSL désactivée. C'est une intégration instable, pas un bug ponctuel. Revenir à un upload CSV manuel, en gardant le pipeline de parsing, de dédoublonnement et de géocodage construit pour la version automatique, a remplacé une dépendance fragile à une API tierce non documentée par une étape humaine simple : quelqu'un exporte le fichier depuis l'ERP et le dépose. Je pense que c'est la meilleure décision du projet, et c'est un retour en arrière.",
        },
      },
      {
        choice: {
          en: 'No automated tests on the parsing, dedup and geocoding pipeline, and no monitoring on the cron itself.',
          fr: 'Aucun test automatisé sur le pipeline de parsing, de dédoublonnement et de géocodage, et aucune supervision du cron.',
        },
        reason: {
          en: "It was agency work on a fixed budget. I checked the pipeline by hand against the real CSVs before shipping, and added a diagnostic panel, visible only to admins, that lists every product with its resolved retailer count right in the map template. For a one-off import script that's a fair trade-off. It stops being fair once the supplier changes its export format and nothing catches it, which already happened once: the header validation had to be rewritten mid-project when the source format changed.",
          fr: "C'était du travail d'agence à budget fixe. J'ai vérifié le pipeline à la main sur les vrais CSV avant la mise en production, et ajouté un panneau de diagnostic, visible des seuls administrateurs, qui liste chaque produit avec son nombre de revendeurs directement dans le template de la carte. Pour un script d'import ponctuel, c'est un compromis acceptable. Il ne l'est plus le jour où le fournisseur change son format d'export sans que rien ne le détecte, et c'est déjà arrivé une fois : il a fallu réécrire la validation des en-têtes en cours de projet quand le format source a changé.",
        },
      },
    ],

    wouldMeasure: [
      {
        value: '2,250',
        label: {
          en: 'DISTINCT RETAILERS RESOLVED',
          fr: 'REVENDEURS DISTINCTS RÉSOLUS',
        },
      },
      {
        value: '<40s',
        label: { en: 'PER-BATCH CRON BUDGET', fr: 'BUDGET CRON PAR LOT' },
      },
      {
        value: '—',
        label: {
          en: 'GEOCODING FAILURE RATE',
          fr: "TAUX D'ÉCHEC DE GÉOCODAGE",
        },
      },
    ],
    wouldMeasureBody: {
      en: "There's no dashboard on this pipeline. Its correctness was checked once, by hand, against the real data, and nobody tracks it over time. If I instrumented it, I'd start with the geocoding failure rate. Never overwriting an existing coordinate is safe, but it also means a retailer that failed to geocode once stays off the map for good, unless someone spots it in the admin diagnostic panel.",
      fr: "Ce pipeline n'a pas de tableau de bord. Sa justesse a été vérifiée une fois, à la main, sur la vraie donnée, et personne ne la suit dans le temps. Si je l'instrumentais, je commencerais par le taux d'échec de géocodage. Ne jamais écraser une coordonnée existante est sûr, mais un revendeur dont le géocodage a échoué une fois reste hors de la carte pour de bon, sauf si quelqu'un le repère dans le panneau de diagnostic admin.",
    },

    wouldRedo: {
      en: "I'd write tests for the deduplication and product matching from the start instead of relying on a manual check against the source CSVs. A prefix-match resolver looks correct until two products with a shared prefix (\"Slash Mangue\" and \"Slash Mangue Passion\") silently grab each other's rows. I'd also fix the AJAX endpoints that check a nonce without first making sure one was sent (`isset()` missing before `wp_verify_nonce()`), rotate the Google Maps key that is hardcoded in an admin template visible to the client, and put a monitor on the cron, as I later did on FileDrop.",
      fr: "J'écrirais des tests sur le dédoublonnement et la correspondance produit dès le départ, au lieu de me fier à une vérification manuelle sur les CSV source. Un résolveur par préfixe a l'air correct jusqu'au jour où deux produits qui partagent un préfixe (« Slash Mangue » et « Slash Mangue Passion ») se volent leurs lignes sans que personne ne le voie. Je corrigerais aussi les points d'entrée AJAX qui vérifient un nonce sans s'assurer qu'il a été envoyé (`isset()` manquant avant `wp_verify_nonce()`), je changerais la clé Google Maps codée en dur dans un template d'administration visible côté client, et je mettrais une sonde sur le cron, comme je l'ai fait plus tard sur FileDrop.",
    },
  },
  {
    slug: 'filedrop',
    title: 'FILEDROP',
    titleStroke: 'CASE STUDY',
    year: '2025',
    client: { en: 'Personal project', fr: 'Projet personnel' },
    role: {
      en: 'Maintainer · audit, security & ops',
      fr: 'Mainteneur · audit, sécurité & exploitation',
    },
    stack: ['Next.js 14', 'Firebase', 'Clerk', 'Vitest', 'GitHub Actions'],
    color: '#0061ff',
    image: '/photo/dropbox.png',
    gallery: ['/photo/dropbox-2.png', '/photo/dropbox-3.png'],
    liveUrl: 'https://nguyen-minh-dropbox-clone.vercel.app/',
    metaDescription:
      'FileDrop started from a tutorial. This case study covers what came after: a cross-user isolation bug I had introduced myself, fixed with 7 tests I proved by breaking them on purpose, and production monitoring whose alerts I tested end to end.',

    problem: {
      en: [
        // Honesty clause required by the brief: stated up front, not buried.
        "FileDrop started as a tutorial project (Josh tried coding, late 2023): a personal file storage app with drag-and-drop upload, listing, rename, download and delete. This case study is about what I did in July and August 2026, when I audited it the way I'd take over someone else's product at a new job: work out the decisions baked into the code, decide which ones still hold, and fix what is actually broken.",
        "The worst thing the audit found was a security hole I had created myself during an earlier certification pass. The Firebase security rules required `request.auth.uid`, but authentication went through Clerk and nothing connected the two, so every Firestore request arrived anonymous. The repo had no `firebase.json` and no `.firebaserc`, which meant the rules were files in the codebase that had never been deployed. And my own certification write-up stated, in writing, that access control (OWASP A01) was handled.",
      ],
      fr: [
        "FileDrop est parti d'un projet-tutoriel (Josh tried coding, fin 2023) : une application de stockage de fichiers perso, avec dépôt par glisser-déposer, liste, renommage, téléchargement et suppression. Cette étude de cas porte sur ce que j'ai fait en juillet et août 2026, quand je l'ai audité comme je reprendrais le produit de quelqu'un d'autre en arrivant dans une boîte : retrouver les décisions inscrites dans le code, voir lesquelles tiennent encore, et corriger ce qui est vraiment cassé.",
        "Le plus grave, c'était une faille de sécurité que j'avais moi-même créée lors d'une passe de certification précédente. Les règles de sécurité Firebase exigeaient `request.auth.uid`, mais l'authentification passait par Clerk et rien ne reliait les deux : chaque requête Firestore arrivait anonyme. Le dépôt n'avait ni `firebase.json` ni `.firebaserc`, donc les règles étaient des fichiers dans le code, jamais déployés. Et mon propre dossier de certification affirmait par écrit que le contrôle d'accès (OWASP A01) était traité.",
      ],
    },
    forWho: {
      en: "Anyone checking whether I can find and close a real security hole in code I wrote myself while believing it was fine. It's also my answer to feedback from a scale-up engineer who screens candidates: side projects matter less than showing you can read inherited decisions, justify priorities and stay pragmatic. Auditing my own old work made me do all three.",
      fr: "Quiconque veut savoir si je sais trouver et refermer une vraie faille dans du code que j'ai écrit en le croyant correct. C'est aussi ma réponse au retour d'un ingénieur de scale-up qui fait passer des entretiens : les side projects comptent moins que la capacité à lire des décisions héritées, justifier des priorités et rester pragmatique. Auditer mon ancien travail m'a obligé à faire les trois.",
    },

    decisions: [
      {
        decision: {
          en: "A server-side Clerk → Firebase token bridge (`POST /api/firebase-token`) instead of Clerk's official Firebase JWT template.",
          fr: "Un pont de jeton Clerk → Firebase côté serveur (`POST /api/firebase-token`) au lieu du gabarit JWT Firebase officiel de Clerk.",
        },
        why: {
          en: "Clerk's built-in `integration_firebase` JWT template is deprecated and can't be enabled on new applications anymore, so building on it would have been a dead end. A route reads the Clerk session on the server (`auth()`), and only then asks the Firebase Admin SDK to mint a custom token with that Clerk user ID as the Firebase `uid`. The client never sends an identifier, so it can't request a token for someone else, and the existing `users/{userId}/files` paths keep working with no data migration.",
          fr: "Le gabarit JWT `integration_firebase` de Clerk est déprécié et ne peut plus être activé sur une nouvelle application : construire dessus menait à une impasse. Une route lit la session Clerk côté serveur (`auth()`), et c'est seulement après qu'elle demande au SDK Firebase Admin de générer un jeton personnalisé avec cet identifiant Clerk comme `uid` Firebase. Le client n'envoie jamais d'identifiant, il ne peut donc pas demander un jeton au nom de quelqu'un d'autre, et les chemins `users/{userId}/files` existants continuent de marcher sans migration de données.",
        },
      },
      {
        decision: {
          en: '7 isolation tests against the Firestore emulator. To check them, I replaced the ownership rule with `allow read, write: if true` and watched 5 of the 7 fail.',
          fr: "7 tests d'isolation sur l'émulateur Firestore. Pour les vérifier, j'ai remplacé la règle de propriété par `allow read, write: if true` et regardé 5 des 7 passer au rouge.",
        },
        why: {
          en: "You can't trust a security test you've never seen fail. Mine had been read, judged correct, and never run against a real check. The seven scenarios cover both directions: user A can read and write their own space, user A is refused on user B's files, and an unauthenticated request is refused outright. When I put the bug back on purpose, 5 tests failed and 2 passed. The two that passed check unauthenticated requests, which an ownership rule doesn't affect. That run is how I know the suite catches the bug it was written for.",
          fr: "On ne peut pas se fier à un test de sécurité qu'on n'a jamais vu échouer. Les miens avaient été relus, jugés corrects, et jamais exécutés contre une vraie vérification. Les sept scénarios couvrent les deux sens : l'utilisateur A lit et écrit dans son propre espace, A est refusé sur les fichiers de B, et une requête non authentifiée est refusée d'office. Quand j'ai remis le bug exprès, 5 tests ont échoué et 2 sont passés. Ces deux-là vérifient les requêtes non authentifiées, qu'une règle de propriété ne touche pas. C'est ce passage qui me dit que la suite attrape bien le bug pour lequel elle a été écrite.",
        },
      },
      {
        decision: {
          en: 'A `/api/health` endpoint that checks three critical dependencies in parallel (config, Firebase identity signing, Storage bucket reachability), each capped at 5s, and returns 200 or 503. A scheduled probe calls it and sends an alert.',
          fr: "Un point d'entrée `/api/health` qui vérifie trois dépendances critiques en parallèle (configuration, signature d'identité Firebase, accès au bucket Storage), chacune plafonnée à 5 s, et renvoie 200 ou 503. Une sonde planifiée l'appelle et envoie une alerte.",
        },
        why: {
          en: "The identity check doesn't stop at pinging Firebase. It signs a real token for a reserved test UID, because Firebase can be reachable and still fail to authenticate if the service key has been revoked, and only the real operation shows that. A 401 or 403 from the Storage bucket counts as healthy (the service answered and refused an anonymous request); only a 404 or a 5xx counts as down. Treating \"refused\" as \"broken\" would page someone on every normal day. I tested the whole chain by removing `FIREBASE_PRIVATE_KEY` from the environment: the probe went from 200 to 503, and the alert fired with the missing variable named.",
          fr: "La vérification d'identité ne se contente pas de pinguer Firebase. Elle signe un vrai jeton pour un UID de test réservé, parce que Firebase peut être joignable et pourtant échouer à authentifier si la clé de service a été révoquée, et seule l'opération réelle le montre. Un 401 ou un 403 du bucket Storage est considéré comme sain (le service a répondu, il a refusé une requête anonyme) ; seuls un 404 ou un 5xx comptent comme une panne. Confondre « refusé » et « cassé » déclencherait une alerte tous les jours. J'ai testé toute la chaîne en retirant `FIREBASE_PRIVATE_KEY` de l'environnement : la sonde est passée de 200 à 503, et l'alerte est partie en nommant la variable manquante.",
        },
      },
    ],

    notDone: [
      {
        choice: {
          en: 'No data migration alongside the auth bridge fix.',
          fr: "Aucune migration de données en même temps que la correction du pont d'authentification.",
        },
        reason: {
          en: 'Migrating stored records while also changing the authorization model doubles what can go wrong during a security fix. Bridging the two identity systems at the token level closed the isolation hole without touching a single stored record.',
          fr: "Migrer les enregistrements en même temps qu'on change le modèle d'autorisation double ce qui peut casser pendant un correctif de sécurité. Relier les deux systèmes d'identité au niveau du jeton a fermé la faille sans toucher un seul enregistrement.",
        },
      },
      {
        choice: {
          en: "Didn't run `npm audit fix --force`, which proposed downgrading `firebase-admin` from v14 to v10 to silence a moderate `uuid` advisory.",
          fr: "Pas de `npm audit fix --force`, qui proposait de rétrograder `firebase-admin` de la v14 à la v10 pour faire taire un avis modéré sur `uuid`.",
        },
        reason: {
          en: "The automatic fix would have rolled back four major versions of the SDK that issues the identity tokens, the most security-sensitive part of the system, to clear a minor transitive advisory. Applying it blindly would have bought a cosmetic fix with a real regression. What I took from it: read any proposed fix flagged `isSemVerMajor` before applying it, because the flag can hide a regression as well as a breaking change.",
          fr: "Le correctif automatique aurait fait reculer de quatre versions majeures le SDK qui émet les jetons d'identité, la partie la plus sensible du système, pour régler un avis transitif mineur. L'appliquer sans regarder aurait payé un correctif cosmétique avec une vraie régression. Ce que j'en retiens : un correctif proposé marqué `isSemVerMajor` se lit avant de s'appliquer, parce que ce drapeau peut cacher une régression autant qu'un changement cassant.",
        },
      },
      {
        choice: {
          en: "Tested the upgrade to Next.js 16 / React 19 in an isolated copy of the repo, confirmed it fixes 21 of 26 known vulnerabilities, and didn't ship it.",
          fr: "Montée vers Next.js 16 / React 19 testée dans une copie isolée du dépôt : elle corrige 21 des 26 vulnérabilités connues, et je ne l'ai pas livrée.",
        },
        reason: {
          en: "Type checking, the full test suite and the production build all passed on the upgrade. None of that covers how React 19 behaves at runtime on the real user flows (drag-and-drop upload, modals), and this project has no staging environment, so production would be the only place to find out. The vulnerabilities left open target request rewriting, middleware and Server Actions, which this project doesn't use, so the real exposure is much lower than the raw count suggests. The upgrade is waiting on a staging environment. I haven't dropped it.",
          fr: "Le typage, toute la suite de tests et le build de production passent sur la montée de version. Rien de tout ça ne couvre le comportement de React 19 à l'exécution sur les vrais parcours (dépôt glisser-déposer, modales), et le projet n'a pas de préproduction : le seul endroit pour le vérifier serait la production. Les vulnérabilités restantes visent la réécriture de requêtes, le middleware et les Server Actions, que ce projet n'utilise pas, donc l'exposition réelle est bien plus faible que le décompte brut. La montée de version attend qu'une préproduction existe. Je ne l'ai pas abandonnée.",
        },
      },
    ],

    wouldMeasure: [
      {
        value: '5/7',
        label: {
          en: 'ISOLATION TESTS CAUGHT THE REGRESSION',
          fr: 'TESTS AYANT DÉTECTÉ LA RÉGRESSION',
        },
      },
      {
        value: '42',
        label: {
          en: 'AUTOMATED TESTS IN CI (UP FROM 26)',
          fr: 'TESTS AUTOMATISÉS EN CI (CONTRE 26 AVANT)',
        },
      },
      {
        value: '3/3',
        label: { en: 'DEPENDENCIES UNDER 200/503 CONTRACT', fr: 'DÉPENDANCES SOUS CONTRAT 200/503' },
      },
    ],
    wouldMeasureBody: {
      en: "This personal project has zero users, so the proof here isn't usage data. It's verification I did on purpose: pulling the service key to confirm the alert fires, and breaking the ownership rule to confirm 5 of 7 tests catch it. I did define a product north star: the number of users who come back on a later day to download a file they dropped in an earlier session, over a trailing 7 days. It has an instrumented event (`file_downloaded` with `sameSession` and `fileAgeHours` properties) and a kill threshold set in advance: fewer than 5 distinct users doing that over 30 days means the product solves no real problem. I haven't looked at that number yet, because there is no real traffic to look at.",
      fr: "Ce projet perso n'a aucun utilisateur, donc la preuve ici n'est pas de la donnée d'usage. Ce sont des vérifications faites exprès : retirer la clé de service pour confirmer que l'alerte part, et casser la règle de propriété pour confirmer que 5 des 7 tests l'attrapent. J'ai quand même défini une north star produit : le nombre d'utilisateurs qui reviennent un autre jour télécharger un fichier déposé lors d'une session précédente, sur 7 jours glissants. Elle a un événement instrumenté (`file_downloaded` avec les propriétés `sameSession` et `fileAgeHours`) et un seuil d'arrêt fixé à l'avance : moins de 5 utilisateurs distincts sur 30 jours veut dire que le produit ne résout aucun vrai problème. Je n'ai pas encore regardé ce chiffre, faute de vrai trafic.",
    },

    wouldRedo: {
      en: "If I started over, I'd use one identity system for both authentication and data authorization from day one: Firebase Auth alone, or Clerk with a database that reads its session directly. The token bridge works, but it only exists because two systems were glued together after the fact. I also wouldn't have left sharing out. Auditing the tutorial's decisions, I found no sharing at all, on a storage product whose homepage literally promised \"securely collaborate\". Sharing is the one growth channel a storage product has, and leaving it out was the inherited decision with the biggest consequences.",
      fr: "Si je recommençais, je prendrais un seul système d'identité pour l'authentification et l'autorisation des données dès le premier jour : Firebase Auth seul, ou Clerk avec une base qui lit directement sa session. Le pont de jeton fonctionne, mais il n'existe que parce que deux systèmes ont été collés ensemble après coup. Je n'aurais pas non plus laissé le partage de côté. En auditant les décisions du tutoriel, je n'ai trouvé aucun partage, sur un produit de stockage dont la page d'accueil promettait littéralement « securely collaborate ». Le partage est le seul canal de croissance d'un produit de stockage, et son absence était la décision héritée la plus lourde de conséquences.",
    },
  },
  {
    slug: 'wattwiller',
    title: 'WATTWILLER',
    titleStroke: 'CASE STUDY',
    year: '2024',
    client: {
      en: 'Agency client · Izhak Interact',
      fr: 'Client agence · Izhak Interact',
    },
    role: {
      en: 'Front-end & motion architecture',
      fr: 'Front-end & architecture motion',
    },
    stack: ['Web Components', 'GSAP', 'ScrollTrigger', 'Lenis', 'Taxi.js'],
    color: '#00c2a8',
    image: '/photo/wattwiller.png',
    gallery: ['/photo/wattwiller-2.png', '/photo/wattwiller-3.png'],
    liveUrl: 'https://www.wattwiller.com/',
    metaDescription:
      "An animation layer built as custom elements (<c-title>, <c-media>, <c-desc> and more), used 90+ times across 32 templates. Each one tears down its own GSAP and ScrollTrigger work on disconnect, so page transitions without reloads don't leak.",

    problem: {
      en: [
        "A WordPress theme with 32 PHP templates needed the same scroll and entrance animations everywhere, without each template author wiring GSAP timelines by hand and cleaning up listeners and ScrollTrigger instances on every page. It also had to work with SPA-style page transitions: Taxi.js swaps the `<body>` content instead of reloading the page, which makes cleanup much more important.",
        "At this scale, the usual failure is leftover listeners and ScrollTrigger instances from a page you already left, still running against DOM nodes that no longer exist. Without a lifecycle mechanism, each internal navigation would leak one more animation loop, and the site would get slower the longer someone stayed on it.",
      ],
      fr: [
        "Un thème WordPress de 32 gabarits PHP avait besoin des mêmes animations de scroll et d'entrée partout, sans que chaque auteur de gabarit câble des timelines GSAP à la main et nettoie les écouteurs et les instances ScrollTrigger sur chaque page. Il fallait aussi que ça marche avec des transitions de page façon SPA : Taxi.js remplace le contenu du `<body>` au lieu de recharger la page, ce qui rend le nettoyage bien plus important.",
        "À cette échelle, le problème habituel, ce sont des écouteurs et des instances ScrollTrigger d'une page déjà quittée qui continuent de tourner sur des nœuds DOM disparus. Sans mécanisme de cycle de vie, chaque navigation interne laisserait fuir une boucle d'animation de plus, et le site ralentirait à mesure qu'on y reste.",
      ],
    },
    forWho: {
      en: 'The other front-end developers on the codebase, who needed to add animation to a new template without learning the cleanup rules every scroll-triggered animation needs.',
      fr: "Les autres développeurs front-end du projet, qui devaient pouvoir ajouter de l'animation à un nouveau gabarit sans apprendre les règles de nettoyage qu'exige chaque animation pilotée par le scroll.",
    },

    decisions: [
      {
        decision: {
          en: 'The animation layer is a set of native custom elements (`<c-title>`, `<c-paragraph>`, `<c-desc>`, `<c-content>`, `<c-media>`, `<c-translation>`, `<c-medias>`, `<c-faq>`, `<c-description>`, `<c-path>`: 10 files, built on the `piecesjs` micro-library) instead of a shared JS utility function.',
          fr: "La couche d'animation est un ensemble d'éléments personnalisés natifs (`<c-title>`, `<c-paragraph>`, `<c-desc>`, `<c-content>`, `<c-media>`, `<c-translation>`, `<c-medias>`, `<c-faq>`, `<c-description>`, `<c-path>` : 10 fichiers, sur la micro-bibliothèque `piecesjs`) plutôt qu'une fonction utilitaire JS partagée.",
        },
        why: {
          en: "A custom element has a lifecycle, `mount()`/`unmount()` mapped to the native `connectedCallback`/`disconnectedCallback`, and a utility function doesn't. Wrapping existing HTML in a tag (`<h2><c-title>…</c-title></h2>`) lets the browser say when to start the animation and when to tear it down. A template author turns animation on by wrapping markup, without importing or calling anything.",
          fr: "Un élément personnalisé a un cycle de vie, `mount()`/`unmount()` branchés sur les natifs `connectedCallback`/`disconnectedCallback`, ce qu'une fonction utilitaire n'a pas. En enveloppant du HTML existant dans une balise (`<h2><c-title>…</c-title></h2>`), c'est le navigateur qui indique quand lancer l'animation et quand la démonter. Un auteur de gabarit active l'animation en enveloppant son markup, sans rien importer ni appeler.",
        },
      },
      {
        decision: {
          en: "Every element kills its own GSAP tweens and ScrollTrigger instances in `unmount()`, without exception. That's what makes Taxi.js transitions without a full reload workable.",
          fr: 'Chaque élément tue ses propres tweens GSAP et instances ScrollTrigger dans `unmount()`, sans exception. C\'est ce qui rend possibles les transitions Taxi.js sans rechargement complet.',
        },
        why: {
          en: "Without that rule, moving between templates without a hard reload would leak one ScrollTrigger per page visited, each still pointing at a detached DOM node. The memory and performance cost only shows up after several navigations, so testing one page at a time wouldn't catch it. Site.js destroys and recreates the shared `Partials` controller on every `NAVIGATE_END`, and each web component cleans up on its own disconnection, so the two never need to coordinate.",
          fr: "Sans cette règle, passer d'un gabarit à l'autre sans rechargement ferait fuir un ScrollTrigger par page visitée, chacun pointant encore vers un nœud DOM détaché. Le coût en mémoire et en performance n'apparaît qu'après plusieurs navigations, donc tester une page à la fois ne le verrait pas. Site.js détruit et recrée le contrôleur `Partials` partagé à chaque `NAVIGATE_END`, et chaque composant web se nettoie à sa propre déconnexion, sans coordination entre les deux.",
        },
      },
      {
        decision: {
          en: 'One central `requestAnimationFrame` loop (`Site.js`) drives both Lenis smooth scrolling and `ScrollTrigger.update()`, connected through `ScrollTrigger.scrollerProxy` because Lenis replaces native scrolling.',
          fr: "Une seule boucle `requestAnimationFrame` centrale (`Site.js`) pilote le scroll fluide de Lenis et `ScrollTrigger.update()`, reliés par `ScrollTrigger.scrollerProxy` puisque Lenis remplace le scroll natif.",
        },
        why: {
          en: "ScrollTrigger expects `window.scrollY` to move natively, but Lenis keeps its own virtual scroll position. `scrollerProxy` gives ScrollTrigger a function that returns Lenis's `store.smoothScroll.scroll` value instead. The 90+ component instances don't each run their own RAF loop: one shared loop advances Lenis, then tells ScrollTrigger to re-evaluate every active trigger. Cost still grows with the number of animated sections on a page, but the shared work happens once per frame instead of once per component.",
          fr: "ScrollTrigger s'attend à ce que `window.scrollY` avance nativement, alors que Lenis tient sa propre position de scroll virtuelle. `scrollerProxy` fournit à ScrollTrigger une fonction qui renvoie la valeur `store.smoothScroll.scroll` de Lenis à la place. Les 90+ instances de composants n'ont pas chacune leur boucle RAF : une boucle partagée fait avancer Lenis, puis demande à ScrollTrigger de réévaluer chaque trigger actif. Le coût augmente toujours avec le nombre de sections animées sur la page, mais le travail commun se fait une fois par frame au lieu d'une fois par composant.",
        },
      },
      {
        decision: {
          en: 'Shipped as a small set of reusable components, used 90+ times across 32 templates. GSAP is kept for cases that need its sequencing engine, and binary hover and menu states use plain CSS transitions.',
          fr: "Livré comme un petit ensemble de composants réutilisables, utilisé plus de 90 fois dans 32 gabarits. GSAP est réservé aux cas qui ont besoin de son moteur de séquençage, et les états binaires de hover et de menu passent par de simples transitions CSS.",
        },
        why: {
          en: "I built it as a component library rather than a one-off effect so it could be reused everywhere: a template author drops in the element and gets the teardown for free. The header that hides and shows on scroll and the mobile menu use a CSS `transition` on `transform`, driven by JS class toggles. A two-state animation with no scroll scrubbing or complex sequencing doesn't need GSAP, and shared `cubic-bezier` custom properties keep those CSS transitions consistent with the GSAP ones without duplicating the easing.",
          fr: "J'en ai fait une bibliothèque de composants plutôt qu'un effet ponctuel pour pouvoir la réutiliser partout : un auteur de gabarit pose l'élément et obtient le démontage sans rien faire. Le header qui se masque et réapparaît au scroll et le menu mobile utilisent en revanche une `transition` CSS sur `transform`, déclenchée par des bascules de classe en JS. Une animation à deux états, sans scrub ni séquençage complexe, n'a pas besoin de GSAP, et des variables CSS `cubic-bezier` partagées gardent ces transitions cohérentes avec celles de GSAP sans dupliquer l'easing.",
        },
      },
    ],

    notDone: [
      {
        choice: {
          en: 'No central animation registry or global timeline manager.',
          fr: "Aucun registre d'animation centralisé ni gestionnaire de timeline global.",
        },
        reason: {
          en: "A central manager would need every template to register and unregister with it correctly, which brings back the coordination problem the per-element teardown avoids. With teardown local to each element, there's nothing shared to fall out of sync.",
          fr: "Un gestionnaire central exigerait que chaque gabarit s'y inscrive et s'en désinscrive correctement, ce qui ramène le problème de coordination que le démontage par élément évite. Avec un démontage local à chaque élément, rien de partagé ne peut se désynchroniser.",
        },
      },
      {
        choice: {
          en: "Didn't apply `prefers-reduced-motion` consistently. The parallax components (`<c-media>`, `<c-translation>`) respect it; the text-reveal components (`<c-title>`, `<c-paragraph>`, `<c-content>`, `<c-desc>`) and the SVG path drawing (`<c-path>`) don't.",
          fr: "`prefers-reduced-motion` n'est pas appliqué partout. Les composants de parallaxe (`<c-media>`, `<c-translation>`) le respectent ; les composants de révélation de texte (`<c-title>`, `<c-paragraph>`, `<c-content>`, `<c-desc>`) et le tracé SVG (`<c-path>`) non.",
        },
        reason: {
          en: "Under time pressure, I guarded the parallax first because it seemed the most likely to cause vestibular discomfort, and left the text reveals alone as lower risk. That reasoning doesn't hold up: a visitor with reduced motion turned on still gets letters flying in one by one on every heading. I wouldn't defend it, but I know exactly where it is.",
          fr: "Pressé par le temps, j'ai protégé la parallaxe en premier parce qu'elle me semblait la plus susceptible de provoquer un inconfort vestibulaire, et laissé les révélations de texte de côté, jugées moins risquées. Ce raisonnement ne tient pas : un visiteur qui a activé la réduction de mouvement voit quand même les lettres arriver une par une sur chaque titre. Je ne le défendrais pas, mais je sais exactement où c'est.",
        },
      },
    ],

    wouldMeasure: [
      {
        value: '90+',
        label: { en: 'USES ACROSS THE SITE', fr: 'UTILISATIONS SUR LE SITE' },
      },
      {
        value: '32',
        label: {
          en: 'TEMPLATES ADOPTING IT',
          fr: 'GABARITS ADOPTANT LA COUCHE',
        },
      },
      {
        value: '10',
        label: {
          en: 'DISTINCT C-* COMPONENTS SHIPPED',
          fr: 'COMPOSANTS C-* DISTINCTS LIVRÉS',
        },
      },
    ],
    wouldMeasureBody: {
      en: "In production I'd track the number of listener and ScrollTrigger instances after navigating through several templates in a row without a reload. That directly tests whether the teardown rule holds across the whole site, beyond the templates it was first tested on. `page-transition.js` also has a documented `destroy()` method that nothing in the codebase ever calls, and a leak count would tell me right away whether that matters.",
      fr: "En production, je suivrais le nombre d'instances d'écouteurs et de ScrollTrigger après avoir traversé plusieurs gabarits d'affilée sans rechargement. C'est le test direct de la règle de démontage sur tout le site, au-delà des gabarits sur lesquels elle a d'abord été testée. `page-transition.js` a aussi une méthode `destroy()` documentée que rien n'appelle dans le code, et un compteur de fuites dirait tout de suite si c'est un problème.",
    },

    wouldRedo: {
      en: "I'd write an automated test that mounts and unmounts every template in a loop and checks that the ScrollTrigger and listener count goes back to zero each time. Right now the teardown rule is enforced by convention and code review, and nothing would catch a regression the next time someone adds a template. I'd also fix the header's scroll-direction listener. It reads native `window.scrollY` instead of the Lenis-driven `store.currentScroll` that the rest of the code treats as the source of truth. It works today because Lenis lets native scroll advance alongside it, but it's the one place that ignores the project's own convention.",
      fr: "J'écrirais un test automatisé qui monte et démonte chaque gabarit en boucle et vérifie que le nombre d'instances ScrollTrigger et d'écouteurs revient à zéro à chaque fois. Aujourd'hui, la règle de démontage repose sur la convention et la revue de code, et rien n'attraperait une régression la prochaine fois que quelqu'un ajoute un gabarit. Je corrigerais aussi l'écouteur de direction de scroll du header, qui lit le `window.scrollY` natif au lieu du `store.currentScroll` piloté par Lenis, que le reste du code traite comme source de vérité. Ça marche aujourd'hui parce que Lenis laisse le scroll natif avancer en parallèle, mais c'est le seul endroit qui ignore la convention du projet.",
    },
  },
]

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((cs) => cs.slug === slug)
}

export function getNextCaseStudy(slug: string): CaseStudy {
  const index = CASE_STUDIES.findIndex((cs) => cs.slug === slug)
  return CASE_STUDIES[(index + 1) % CASE_STUDIES.length]
}
