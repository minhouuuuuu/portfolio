import type { Tier } from '@/lib/relief/tier'
import type { Localized } from './projects'

// The Press Room's experiments (SITEMAP §2, BRIEF §04). Each one has its page
// at /lab/[slug], where it is loaded when the visitor starts it, and a
// budget badge: the frame rate measured, the JavaScript it loads, and the
// GPU tier it needs. The numbers are measurements (D-041), never estimates.

export interface Budget {
  /** Frames per second, median over 10 s, on the machine of `measuredOn`. */
  fps: number
  /** JavaScript loaded when it starts, gzip, KB. */
  kb: number
}

export interface LabExperiment {
  slug: string
  title: string
  stack: readonly string[]
  /** What it is and how it is made. */
  note: Localized
  /** What to do with it. */
  hint: Localized
  /** The lowest tier it runs well on. */
  tier: Tier
  /** It makes sound once started. */
  sound?: boolean
  budget: Budget | null
}

/** Where the badges were measured. */
export const measuredOn: Localized = {
  en: 'Measured on an Apple silicon Mac with a 120 Hz screen, in Chrome 159, December 2026. The frame rate is capped by the screen.',
  fr: 'Mesuré sur un Mac Apple silicon à écran 120 Hz, dans Chrome 159, en décembre 2026. L’écran plafonne la fréquence d’images.',
}

export const experiments: readonly LabExperiment[] = [
  {
    slug: 'ascii-fluid',
    title: 'ASCII Fluid',
    stack: ['Canvas 2D'],
    note: {
      en: 'A grid of characters that heats up under the pointer: denser signs first, then the seal’s red. The heat spreads to the cells around and cools by 5% a frame.',
      fr: 'Une grille de caractères qui chauffe sous le pointeur : des signes plus denses d’abord, puis le rouge du sceau. La chaleur gagne les cellules voisines et retombe de 5 % par image.',
    },
    hint: { en: 'Move the pointer over it.', fr: 'Passez le pointeur dessus.' },
    tier: 'low',
    budget: { fps: 120, kb: 5 },
  },
  {
    slug: 'physics-particles',
    title: 'Physics Particles',
    stack: ['Matter.js', 'Canvas 2D'],
    note: {
      en: 'Paper discs, each carrying a tool from the projects’ stacks, in a Matter.js world. They fall and pile up.',
      fr: 'Des disques de papier, chacun avec un outil tiré des stacks des projets, dans un monde Matter.js. Ils tombent et s’empilent.',
    },
    hint: { en: 'Drag one and throw it. Click empty space to scatter them.', fr: 'Attrapez-en un et lancez-le. Cliquez dans le vide pour les disperser.' },
    tier: 'low',
    budget: { fps: 120, kb: 31 },
  },
  {
    slug: 'flow-field',
    title: 'Flow Field',
    stack: ['Canvas 2D', 'simplex-noise'],
    note: {
      en: '3,000 particles (1,800 on a phone) follow a field of simplex noise and leave ink trails that build up into a drawing. On a phone, a long press shares the picture.',
      fr: '3 000 particules (1 800 sur téléphone) suivent un champ de bruit simplex et laissent des traînées d’encre qui finissent en dessin. Sur téléphone, un appui long partage l’image.',
    },
    hint: { en: 'Let it draw.', fr: 'Laissez-le dessiner.' },
    tier: 'low',
    budget: { fps: 120, kb: 6 },
  },
  {
    slug: 'donut',
    title: 'Crystal Morphing',
    stack: ['three.js', 'TSL', 'WebGPU'],
    note: {
      en: 'A crystal displaced by Voronoi cells dissolves into stone and back, in three.js shading language (TSL). It runs on WebGPU, or on WebGL2 where the browser has none.',
      fr: 'Un cristal déformé par des cellules de Voronoï se dissout en pierre, puis revient, écrit en TSL, le langage de shaders de three.js. Il tourne en WebGPU, ou en WebGL2 si le navigateur n’a pas WebGPU.',
    },
    hint: { en: 'Drag to turn it.', fr: 'Faites-le tourner en le glissant.' },
    tier: 'mid',
    budget: { fps: 120, kb: 286 },
  },
  {
    slug: 'webgpu-particles',
    title: 'WebGPU Particles',
    stack: ['three.js', 'TSL', 'compute shaders'],
    note: {
      en: '3,072 trails of 80 points steered by curl noise. Compute shaders move all 245,760 points every frame; the CPU only sends the time.',
      fr: '3 072 traînées de 80 points guidées par un bruit de curl. Des compute shaders déplacent les 245 760 points à chaque image ; le CPU n’envoie que le temps.',
    },
    hint: { en: 'Drag to orbit.', fr: 'Glissez pour tourner autour.' },
    tier: 'high',
    budget: { fps: 120, kb: 286 },
  },
  {
    slug: 'piano',
    title: 'Piano',
    stack: ['three.js', 'Web Audio'],
    note: {
      en: 'Eighteen keys, from C4 to F5. Each note is synthesised in Web Audio: four harmonics and a short hammer noise, with no sound file.',
      fr: 'Dix-huit touches, du do 4 au fa 5. Chaque note est synthétisée en Web Audio : quatre harmoniques et un bref bruit de marteau, sans fichier son.',
    },
    hint: { en: 'Play on the middle row of the keyboard, from A to the quote key, or click the keys.', fr: 'Jouez sur la rangée du milieu du clavier, de Q à ù en AZERTY, ou cliquez sur les touches.' },
    tier: 'mid',
    sound: true,
    budget: { fps: 120, kb: 187 },
  },
]

export function getExperiment(slug: string): LabExperiment | undefined {
  return experiments.find((e) => e.slug === slug)
}

/** The tools of the projects, for the discs of Physics Particles. */
export function stackWords(stacks: readonly (readonly string[])[]): string[] {
  return [...new Set(stacks.flat())]
}
