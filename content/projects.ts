import type { Lang } from '@/lib/i18n/config'

// The projects of the site (SITEMAP §4), one typed record each. Pages read
// them from here; the long case-study text joins this model in slice S4.
//
// Facts come only from what Minh wrote (D-007): the CVs, the brief and the
// case studies of the repo. Every number carries its source. Our Future's
// screenshots are real, with private details blurred (D-060).

export type Localized = Record<Lang, string>

/** Where a fact comes from. */
export interface Source {
  doc: 'cv-2026-12' | 'case-study' | 'decision'
  /** The section, line or decision id, precise enough to find it again. */
  at: string
}

export interface Figure {
  /** One number, or a range. */
  value: number | readonly [number, number]
  prefix?: string
  suffix?: string | Localized
  label: Localized
  source: Source
}

export type ProjectType = 'client' | 'personal' | 'engineering' | 'archive'

/**
 * How the project is shown: a full case study, a short page (media, three
 * lines, link), or a single row of the Index that links to the live site.
 */
export type Template = 'full' | 'short' | 'row'

export interface Media {
  src: string
  alt: Localized
}

export interface Project {
  slug: string
  title: string
  year: number
  types: readonly ProjectType[]
  template: Template
  /** Place in the Proofs on the home, 1 to 6, in the order of D-067. */
  proof?: number
  role: Localized
  /** Agency work is credited to the agency (D-008). */
  credit?: Localized
  /** One line each at the top of the case study; left out where no fact is written down (D-067). */
  problem?: Localized
  result?: Localized
  summary: Localized
  /** The serif sentence beside the card in the Proofs. */
  line?: Localized
  stack: readonly string[]
  url: string | null
  media: readonly Media[]
  figures: readonly Figure[]
  /** Last change to this project's content, for the sitemap (ISO date). */
  updated: string
}

const izhak: Localized = { en: 'at Izhak Interact', fr: 'chez Izhak Interact' }

function shots(base: string, count: number, site: string): Media[] {
  return Array.from({ length: count }, (_, i) => ({
    src: `/photo/${base}${i === 0 ? '' : `-${i + 1}`}.png`,
    alt: {
      en: `Screenshot ${i + 1} of ${site}`,
      fr: `Capture ${i + 1} de ${site}`,
    },
  }))
}

export const projects: readonly Project[] = [
  {
    slug: 'art',
    title: 'ART',
    year: 2024,
    types: ['personal'],
    template: 'short',
    proof: 6,
    role: { en: 'Creative R&D', fr: 'R&D créative' },
    summary: {
      en: 'Personal art direction study where typography and scroll animation are the whole subject.',
      fr: 'Étude de direction artistique perso, où la typographie et l’animation au scroll sont le sujet à part entière.',
    },
    line: {
      en: 'A study where the typography and the scroll animation are the whole subject.',
      fr: 'Une étude où la typo et l’animation au scroll sont tout le sujet.',
    },
    stack: ['Next.js', 'GSAP', 'Lenis'],
    url: 'https://nguyen-minh-fashion.vercel.app',
    media: shots('art', 1, 'the ART site'),
    figures: [],
    updated: '2026-12-30',
  },
  {
    slug: 'wattwiller',
    title: 'WATTWILLER',
    year: 2024,
    types: ['client'],
    template: 'full',
    proof: 4,
    role: { en: 'Front-end & motion architecture', fr: 'Front-end & architecture motion' },
    credit: izhak,
    problem: { en: 'Other developers had to add animation to new templates without learning the cleanup rules it needs.', fr: 'Les autres développeurs devaient pouvoir animer un nouveau gabarit sans apprendre les règles de nettoyage que ça demande.' },
    result: { en: '10 custom elements, used 90+ times across 32 templates.', fr: '10 éléments personnalisés, utilisés plus de 90 fois dans 32 gabarits.' },
    summary: {
      en: 'Animation layer written as custom elements and used 90+ times across 32 templates. Each element cleans up its own GSAP and ScrollTrigger instances when it leaves the page.',
      fr: 'Couche d’animation écrite en éléments personnalisés, utilisée plus de 90 fois dans 32 gabarits. Chaque élément nettoie ses propres instances GSAP et ScrollTrigger quand il quitte la page.',
    },
    line: {
      en: 'One animation layer, used more than 90 times across 32 templates.',
      fr: 'Une couche d’animation, utilisée plus de 90 fois dans 32 gabarits.',
    },
    stack: ['Web Components', 'GSAP', 'ScrollTrigger', 'Lenis', 'Taxi.js'],
    url: 'https://www.wattwiller.com/',
    media: shots('wattwiller', 3, 'the Wattwiller site'),
    figures: [
      {
        value: 90,
        suffix: '+',
        label: { en: 'Uses across the site', fr: 'Utilisations sur le site' },
        source: { doc: 'case-study', at: 'wattwiller' },
      },
      {
        value: 32,
        label: { en: 'Templates using it', fr: 'Gabarits qui l’utilisent' },
        source: { doc: 'case-study', at: 'wattwiller' },
      },
      {
        value: 10,
        label: { en: 'Custom elements shipped', fr: 'Éléments personnalisés livrés' },
        source: { doc: 'case-study', at: 'wattwiller' },
      },
    ],
    updated: '2026-12-30',
  },
  {
    slug: 'askar',
    title: 'ASKAR',
    year: 2026,
    // A live site for a family tour operator: a client (D-008, 17 Dec).
    types: ['client'],
    template: 'full',
    proof: 1,
    role: { en: 'Product scoping & lead front-end', fr: 'Cadrage produit & lead front-end' },
    problem: { en: 'A family trekking agency in Kyrgyzstan lost 40 to 60% of each booking to platforms, and its old site had no way to book.', fr: 'Une agence de trek familiale au Kirghizistan perdait 40 à 60 % de chaque réservation en commissions, et son ancien site ne permettait pas de réserver.' },
    result: { en: 'A live site in 11 languages, with booking over WhatsApp. It has no booking figures to show yet.', fr: 'Un site en ligne en 11 langues, avec réservation par WhatsApp. Il n’a pas encore de chiffres de réservation à montrer.' },
    summary: {
      en: 'Site for a family trekking agency in Kyrgyzstan: 11 languages, prices in 11 currencies, and booking over WhatsApp so the family stops paying platform commissions.',
      fr: 'Site pour une agence de trek familiale au Kirghizistan : 11 langues, prix en 11 devises, et réservation par WhatsApp pour que la famille arrête de payer des commissions aux plateformes.',
    },
    line: {
      en: 'Bookings over WhatsApp, so a family agency stops paying commissions.',
      fr: 'Des réservations par WhatsApp, pour qu’une agence familiale arrête de payer des commissions.',
    },
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'Sanity CMS'],
    url: 'https://askar-site.vercel.app/',
    media: shots('askar', 3, 'the Askar site'),
    figures: [
      {
        value: [40, 60],
        suffix: { en: '%', fr: '\u202f%' },
        label: { en: 'Of each booking lost to platforms', fr: 'De chaque réservation perdus en commissions' },
        source: { doc: 'cv-2026-12', at: 'Askar, first bullet' },
      },
      {
        value: 11,
        label: { en: 'Locales', fr: 'Langues' },
        source: { doc: 'cv-2026-12', at: 'Askar, second bullet' },
      },
      {
        value: 3839,
        label: { en: 'Localized strings', fr: 'Textes traduits' },
        source: { doc: 'cv-2026-12', at: 'Askar, second bullet' },
      },
      {
        value: 36,
        label: { en: 'Person-days estimated', fr: 'Jours-homme estimés' },
        source: { doc: 'cv-2026-12', at: 'Askar, first bullet' },
      },
    ],
    updated: '2026-12-30',
  },
  {
    slug: 'brasserie-licorne',
    title: 'BRASSERIE LICORNE',
    year: 2025,
    types: ['client'],
    template: 'full',
    proof: 2,
    role: { en: 'Front-end & data pipeline', fr: 'Front-end & pipeline de données' },
    credit: izhak,
    problem: { en: 'The retailer map had to come out of 50,000+ rows of ERP exports, for a marketing team that never touches a database.', fr: 'Tirer la carte des revendeurs de plus de 50 000 lignes d’export ERP, pour une équipe marketing qui ne touche jamais à une base de données.' },
    result: { en: '2,250 linked retailers on the map, updated by uploading a CSV.', fr: '2 250 revendeurs reliés sur la carte, mise à jour par simple envoi d’un CSV.' },
    summary: {
      en: 'Site for an Alsatian brewery with 150 years of history. Besides the GSAP animations, I built the retailer map: 50,000+ rows of ERP exports turned into 2,250 geolocated points of sale.',
      fr: 'Site d’une brasserie alsacienne vieille de 150 ans. En plus des animations GSAP, j’ai construit la carte des revendeurs : plus de 50 000 lignes d’export ERP transformées en 2 250 points de vente géolocalisés.',
    },
    line: {
      en: '50,000+ rows of ERP exports, turned into a map of 2,250 retailers.',
      fr: 'Plus de 50 000 lignes d’export ERP, devenues une carte de 2 250 revendeurs.',
    },
    stack: ['PHP', 'WordPress', 'WP-Cron', 'Leaflet', 'GSAP'],
    url: 'https://www.brasserielicorne.com/',
    media: shots('licorne', 3, 'the Brasserie Licorne site'),
    figures: [
      {
        value: 50000,
        suffix: '+',
        label: { en: 'CSV rows imported', fr: 'Lignes CSV importées' },
        source: { doc: 'cv-2026-12', at: 'Izhak Interact, first bullet' },
      },
      {
        value: 2250,
        label: { en: 'Linked retailer records', fr: 'Revendeurs reliés' },
        source: { doc: 'cv-2026-12', at: 'Izhak Interact, first bullet' },
      },
      {
        value: 40,
        suffix: '\u00a0s',
        label: { en: 'Budget of each cron batch', fr: 'Budget de chaque lot cron' },
        source: { doc: 'cv-2026-12', at: 'Izhak Interact, first bullet' },
      },
    ],
    updated: '2026-12-30',
  },
  {
    slug: 'salpa',
    title: 'SALPA',
    year: 2025,
    types: ['client'],
    template: 'short',
    proof: 5,
    role: { en: 'Front-end', fr: 'Front-end' },
    credit: izhak,
    summary: {
      en: 'Website for a catering company, built at the agency. Editorial layout with GSAP scroll animations.',
      fr: 'Site d’un traiteur, réalisé en agence. Mise en page éditoriale et animations au scroll avec GSAP.',
    },
    line: {
      en: 'An editorial layout for a caterer, animated on scroll.',
      fr: 'Une mise en page éditoriale pour un traiteur, animée au scroll.',
    },
    stack: ['PHP', 'Tailwind', 'GSAP'],
    url: 'https://salpa-restauration.fr/',
    media: shots('salpa', 1, 'the Salpa site'),
    figures: [],
    updated: '2026-12-30',
  },
  {
    slug: 'our-future',
    title: 'OUR FUTURE',
    year: 2026,
    types: ['personal', 'engineering'],
    template: 'full',
    proof: 3,
    role: { en: 'Full-stack', fr: 'Full-stack' },
    problem: { en: 'Two people wanted a calendar, notes, savings, photos and restaurants in one private app.', fr: 'Réunir le calendrier, les notes, l’épargne, les photos et les restaurants de deux personnes dans une seule app privée.' },
    result: { en: 'In production use by both, with 241 automated tests.', fr: 'Utilisée en production par les deux, avec 241 tests automatisés.' },
    summary: {
      en: 'A private planning app for two people: a dozen apps in a macOS-style desktop that turns into an iPhone home-screen web app, on one generic data layer.',
      fr: 'Une app de planification privée, pour deux personnes : une douzaine d’apps dans un bureau façon macOS qui devient une web app d’écran d’accueil sur iPhone, sur une seule couche de données générique.',
    },
    line: {
      en: 'A dozen apps for two people, on one data layer.',
      fr: 'Une douzaine d’apps pour deux personnes, sur une seule couche de données.',
    },
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'PostgreSQL (Neon)', 'Cloudflare R2'],
    // Private app: no link. Its screenshots are real, with faces, notes and
    // personal photos blurred (D-060, replacing the demo-data rule of D-008).
    url: null,
    media: [
      {
        src: '/photo/our-future.png',
        alt: {
          en: 'The Our Future desktop: a Monet painting as wallpaper, weather, notes, a shared playlist and a dock of a dozen apps. Personal details are blurred.',
          fr: 'Le bureau d’Our Future : un Monet en fond d’écran, la météo, les notes, une playlist partagée et un dock d’une douzaine d’apps. Les détails personnels sont floutés.',
        },
      },
      {
        src: '/photo/our-future-2.png',
        alt: {
          en: 'The wish list: folders with what is left to spend, and recently added wishes with their price and shop.',
          fr: 'La liste d’envies : des dossiers avec ce qu’il reste à dépenser, et les dernières envies avec leur prix et leur boutique.',
        },
      },
      {
        src: '/photo/our-future-3.png',
        alt: {
          en: 'Cắm Hoa, the flower studio: a bouquet of nine stems in a celadon vase, next to the flowers in season in Hanoi in mid-winter.',
          fr: 'Cắm Hoa, l’atelier de fleurs : un bouquet de neuf tiges dans un vase céladon, à côté des fleurs de saison à Hanoï en plein hiver.',
        },
      },
    ],
    figures: [
      {
        value: 15,
        label: { en: 'Collections behind two REST routes', fr: 'Collections derrière deux routes REST' },
        source: { doc: 'cv-2026-12', at: 'Our Future, first bullet' },
      },
      {
        value: 241,
        label: { en: 'Vitest tests', fr: 'Tests Vitest' },
        source: { doc: 'cv-2026-12', at: 'Our Future, last bullet' },
      },
      {
        value: 2,
        label: { en: 'People using it', fr: 'Personnes qui l’utilisent' },
        source: { doc: 'cv-2026-12', at: 'Our Future, heading: in production use by two people' },
      },
    ],
    updated: '2026-12-30',
  },
  {
    slug: 'filedrop',
    title: 'FILEDROP',
    year: 2025,
    types: ['engineering'],
    template: 'full',
    role: { en: 'Maintainer · audit, security & ops', fr: 'Mainteneur · audit, sécurité & exploitation' },
    problem: { en: 'My audit found that access between users was not protected, because of a hole I had created myself.', fr: 'Mon audit a montré que l’accès entre utilisateurs n’était pas protégé, à cause d’une faille que j’avais créée moi-même.' },
    result: { en: 'The hole is closed. Of the 7 isolation tests, 5 fail when the rule is broken on purpose.', fr: 'La faille est fermée. Sur les 7 tests d’isolation, 5 échouent quand la règle est cassée exprès.' },
    summary: {
      en: 'Dropbox-style file storage app that started as a tutorial. I audited it later, fixed a cross-user access bug I had introduced myself, and added isolation tests and a health check that sends alerts.',
      fr: 'Application de stockage de fichiers façon Dropbox, partie d’un tutoriel. Je l’ai auditée ensuite, j’ai corrigé une faille d’accès entre utilisateurs que j’avais moi-même introduite, puis ajouté des tests d’isolation et une sonde de santé qui envoie des alertes.',
    },
    stack: ['Next.js', 'TypeScript', 'Firebase', 'Clerk', 'Vitest', 'GitHub Actions'],
    url: 'https://nguyen-minh-dropbox-clone.vercel.app/',
    media: shots('dropbox', 3, 'FileDrop'),
    figures: [
      {
        value: 5,
        suffix: '/7',
        label: { en: 'Isolation tests red with the rule broken', fr: 'Tests d’isolation au rouge, règle cassée' },
        source: { doc: 'cv-2026-12', at: 'FileDrop, second bullet' },
      },
      {
        value: 42,
        label: { en: 'Tests in the suite', fr: 'Tests dans la suite' },
        source: { doc: 'cv-2026-12', at: 'FileDrop, third bullet' },
      },
      {
        value: 16,
        label: { en: 'Of them on health monitoring', fr: 'Dont la supervision de santé' },
        source: { doc: 'cv-2026-12', at: 'FileDrop, third bullet' },
      },
    ],
    updated: '2026-12-30',
  },
  {
    slug: 'epic-saas',
    title: 'EPIC SAAS',
    year: 2023,
    types: ['engineering'],
    template: 'row',
    role: { en: 'Full-stack', fr: 'Full-stack' },
    summary: {
      en: 'SaaS app with authentication and subscription management. I wrote both the front end and the back end.',
      fr: 'Application SaaS avec authentification et gestion d’abonnements. J’ai écrit le front et le back.',
    },
    stack: ['Next.js', 'Supabase', 'Tailwind'],
    url: 'https://nguyen-minh-saas-project.vercel.app/',
    media: shots('epic-saas', 1, 'Epic SaaS'),
    figures: [],
    updated: '2026-12-30',
  },
  {
    slug: 'grilli',
    title: 'GRILLI',
    year: 2023,
    types: ['archive'],
    template: 'row',
    role: { en: 'Front-end', fr: 'Front-end' },
    summary: {
      en: 'Restaurant website concept in plain HTML, CSS and JavaScript, no framework.',
      fr: 'Concept de site de restaurant en HTML, CSS et JavaScript, sans framework.',
    },
    stack: ['HTML', 'CSS', 'JavaScript'],
    url: 'https://nguyen-minh-restaurant.vercel.app/',
    media: shots('grilli', 1, 'the Grilli site'),
    figures: [],
    updated: '2026-12-30',
  },
]

/** The six Proofs of the home, in order. */
export const proofs: readonly Project[] = projects
  .filter((p): p is Project & { proof: number } => p.proof !== undefined)
  .sort((a, b) => a.proof - b.proof)

/** Projects with a page of their own under /work. */
export const pages: readonly Project[] = projects.filter((p) => p.template !== 'row')

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

export function formatFigure(figure: Figure, lang: Lang): string {
  const nf = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US')
  const value = typeof figure.value === 'number' ? nf.format(figure.value) : figure.value.map((v) => nf.format(v)).join('–')
  const suffix = typeof figure.suffix === 'object' ? figure.suffix[lang] : (figure.suffix ?? '')
  return `${figure.prefix ?? ''}${value}${suffix}`
}
