export const PERSONAL_INFO = {
  name: 'Nguyen Minh',
  role: 'Product Engineer',
  company: 'IZHAK INTERACT AGENCY',
  location: 'Strasbourg, France',
  email: 'minhstrasbourg@gmail.com',
  github: 'https://github.com/minhouuuuuu',
  linkedin: 'https://www.linkedin.com/in/nguyen-minh-dev',
  instagram: 'https://www.instagram.com/nguyen__minh/',
  portfolio: 'https://nguyen-minh.dev',
  available: true,
}

export const BIO = `Based in Strasbourg, France. Developer at IZHAK INTERACT AGENCY.`

// Per-project copy is localized. `description` carries both EN + FR;
// the Projects component picks the active locale. `role` signals scope to
// recruiters (agency client work vs. personal craft).
export const PROJECTS = [
  {
    id: 1,
    title: 'ASKAR',
    year: '2026',
    tags: ['Next.js', 'Lenis', 'Framer Motion', '3D'],
    role: { en: 'Personal · Lead front-end', fr: 'Personnel · Lead front-end' },
    description: {
      en: 'Site for a family trekking agency in Kyrgyzstan: 11 languages, prices in 11 currencies, and booking over WhatsApp so the family stops paying platform commissions.',
      fr: 'Site pour une agence de trek familiale au Kirghizistan : 11 langues, prix en 11 devises, et réservation par WhatsApp pour que la famille arrête de payer des commissions aux plateformes.',
    },
    link: 'https://askar-site.vercel.app/',
    caseStudy: 'askar',
    color: '#c8ff00',
    image: '/photo/askar.png',
  },
  {
    id: 2,
    title: 'FILEDROP',
    year: '2025',
    tags: ['Next.js', 'TypeScript', 'Firebase', 'Clerk', 'Zustand'],
    role: { en: 'Personal · Full-stack', fr: 'Personnel · Full-stack' },
    description: {
      en: 'Dropbox-style file storage app that started as a tutorial. I audited it later, fixed a cross-user access bug I had introduced myself, and added isolation tests and a health check that sends alerts.',
      fr: 'Application de stockage de fichiers façon Dropbox, partie d’un tutoriel. Je l’ai auditée ensuite, j’ai corrigé une faille d’accès entre utilisateurs que j’avais moi-même introduite, puis ajouté des tests d’isolation et une sonde de santé qui envoie des alertes.',
    },
    link: 'https://nguyen-minh-dropbox-clone.vercel.app/',
    caseStudy: 'filedrop',
    color: '#0061ff',
    image: '/photo/dropbox.png',
  },
  {
    id: 3,
    title: 'ART',
    year: '2024',
    tags: ['Next.js', 'GSAP', 'Lenis'],
    role: { en: 'Personal · Creative R&D', fr: 'Personnel · R&D créative' },
    description: {
      en: 'Personal art direction study where typography and scroll animation are the whole subject.',
      fr: 'Étude de direction artistique perso, où la typographie et l’animation au scroll sont le sujet à part entière.',
    },
    link: 'https://nguyen-minh-fashion.vercel.app',
    color: '#ff6b35',
    image: '/photo/art.png',
  },
  {
    id: 4,
    title: 'BRASSERIE LICORNE',
    year: '2025',
    tags: ['PHP', 'Tailwind', 'GSAP', 'Agency'],
    role: {
      en: 'Agency · Front-end & motion',
      fr: 'Agence · Front-end & motion',
    },
    description: {
      en: 'Site for an Alsatian brewery with 150 years of history. Besides the GSAP animations, I built the retailer map: 51,000 rows of ERP exports turned into 2,250 geolocated points of sale.',
      fr: "Site d'une brasserie alsacienne vieille de 150 ans. En plus des animations GSAP, j'ai construit la carte des revendeurs : 51 000 lignes d'export ERP transformées en 2 250 points de vente géolocalisés.",
    },
    link: 'https://www.brasserielicorne.com/',
    caseStudy: 'brasserie-licorne',
    color: '#7b61ff',
    image: '/photo/licorne.png',
  },
  {
    id: 9,
    title: 'WATTWILLER',
    year: '2024',
    tags: ['Web Components', 'Custom Elements', 'Agency'],
    role: {
      en: 'Agency · Front-end & motion architecture',
      fr: 'Agence · Front-end & architecture motion',
    },
    description: {
      en: 'Animation layer written as custom elements and used 90+ times across 32 templates. Each element cleans up its own GSAP and ScrollTrigger instances when it leaves the page.',
      fr: "Couche d'animation écrite en éléments personnalisés, utilisée plus de 90 fois dans 32 gabarits. Chaque élément nettoie ses propres instances GSAP et ScrollTrigger quand il quitte la page.",
    },
    link: 'https://www.wattwiller.com/',
    caseStudy: 'wattwiller',
    color: '#00c2a8',
    image: '/photo/wattwiller.png',
  },
  {
    id: 5,
    title: 'SALPA',
    year: '2025',
    tags: ['PHP', 'Tailwind', 'GSAP', 'Agency'],
    role: { en: 'Agency · Front-end', fr: 'Agence · Front-end' },
    description: {
      en: 'Website for a catering company, built at the agency. Editorial layout with GSAP scroll animations.',
      fr: 'Site d’un traiteur, réalisé en agence. Mise en page éditoriale et animations au scroll avec GSAP.',
    },
    link: 'https://salpa-restauration.fr/',
    color: '#c8ff00',
    image: '/photo/salpa.png',
  },
  {
    id: 6,
    title: 'GRILLI',
    year: '2023',
    tags: ['HTML', 'CSS', 'JavaScript'],
    role: { en: 'Personal · Front-end', fr: 'Personnel · Front-end' },
    description: {
      en: 'Restaurant website concept in plain HTML, CSS and JavaScript, no framework.',
      fr: 'Concept de site de restaurant en HTML, CSS et JavaScript, sans framework.',
    },
    link: 'https://nguyen-minh-restaurant.vercel.app/',
    color: '#ff3d71',
    image: '/photo/grilli.png',
  },
  {
    id: 7,
    title: 'EPIC SAAS',
    year: '2023',
    tags: ['Next.js', 'Supabase', 'Tailwind'],
    role: { en: 'Personal · Full-stack', fr: 'Personnel · Full-stack' },
    description: {
      en: 'SaaS app with authentication and subscription management. I wrote both the front end and the back end.',
      fr: "Application SaaS avec authentification et gestion d'abonnements. J'ai écrit le front et le back.",
    },
    link: 'https://nguyen-minh-saas-project.vercel.app/',
    color: '#00d4ff',
    image: '/photo/epic-saas.png',
  },
  {
    id: 8,
    title: 'NEXT DROP',
    year: 'SOON',
    tags: ['WIP', 'Lab'],
    role: { en: 'In the works', fr: 'En préparation' },
    description: {
      en: 'Something is in progress. Meanwhile, the Lab is further down the page.',
      fr: 'Un projet est en cours. En attendant, le Lab est plus bas sur la page.',
    },
    link: null,
    comingSoon: true,
    color: '#e879f9',
    image: '/photo/upcoming.png',
  },
]

export const SKILLS = {
  frontend: [
    { name: 'React JS', level: 95 },
    { name: 'Next.js', level: 90 },
    { name: 'TypeScript', level: 85 },
    { name: 'TailwindCSS', level: 90 },
    { name: 'HTML / CSS', level: 98 },
  ],
  animation: [
    { name: 'GSAP', level: 90 },
    { name: 'Framer Motion', level: 88 },
    { name: 'Three.js / R3F', level: 75 },
    { name: 'Lenis', level: 95 },
  ],
  backend: [
    { name: 'NestJS', level: 70 },
    { name: 'Express', level: 72 },
    { name: 'Supabase', level: 80 },
  ],
  design: [
    { name: 'Figma', level: 85 },
    { name: 'UI Design', level: 80 },
  ],
}

export const TECH_STACK = [
  'React',
  'Next.js',
  'TypeScript',
  'GSAP',
  'Three.js',
  'Framer Motion',
  'TailwindCSS',
  'Lenis',
  'Supabase',
  'NestJS',
  'Figma',
  'Node.js',
]

export const STATS = [
  { value: 4, suffix: '+', label: 'YRS EXP' },
  { value: 20, suffix: '+', label: 'PROJECTS' },
  { value: 3, suffix: '', label: 'COUNTRIES' },
]

export const NAV_LINKS = [
  { label: 'Work', href: '#projects' },
  { label: 'About', href: '#about' },
  { label: 'Lab', href: '#lab' },
  { label: 'Contact', href: '#contact' },
]
