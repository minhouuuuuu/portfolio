import type { Tier } from '@/lib/relief/tier'
import type { Localized } from './projects'

// The Press Room's experiments (SITEMAP §2, BRIEF §04). Each one has its page
// at /lab/[slug], where it is loaded when the visitor starts it, and a
// budget badge: the frame rate measured, the JavaScript it loads, and the
// GPU tier it needs. The numbers are measurements (D-041), never estimates.

export interface Budget {
  /** Frames per second, median over 10 s, on the machine of `measuredOn`. */
  fps: number
  /** JavaScript it loads, gzip, KB: on the click, or after the page for a relief. */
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
  /**
   * Drawn by the hero's relief engine on the site's canvas (lib/relief), not
   * mounted in a stage: the variant it runs, loaded after the page like the
   * home's hero.
   */
  relief?: 'b' | 'c'
  /**
   * Starts on its own page once the page has loaded and the stage is in view,
   * never under reduced motion or Save-Data (ExperimentPlayer).
   */
  autostart?: boolean
  budget: Budget | null
}

/** Where the badges were measured. */
export const measuredOn: Localized = {
  en: 'Measured on an Apple silicon Mac with a 120 Hz screen, in Chrome 159, December 2026. The frame rate is capped by the screen.',
  fr: 'Mesuré sur un Mac Apple silicon à écran 120 Hz, dans Chrome 159, en décembre 2026. L’écran plafonne la fréquence d’images.',
}

/** In the Press Room's order; the home shows the first three. */
export const experiments: readonly LabExperiment[] = [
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
    slug: 'flow-globe',
    title: 'Flow Globe',
    stack: ['three.js', 'TSL', 'compute shaders'],
    note: {
      en: '3,072 trails of 80 points drift through curl noise inside a sphere, with bloom on a night sky. Compute shaders move all 245,760 points every frame. It was the old site’s /performancetest page. It runs on WebGPU, or on WebGL2 where the browser has none.',
      fr: '3 072 traînées de 80 points dérivent dans un bruit de curl, à l’intérieur d’une sphère, avec un bloom sur un ciel de nuit. Des compute shaders déplacent les 245 760 points à chaque image. C’était la page /performancetest de l’ancien site. Le globe tourne en WebGPU, ou en WebGL2 si le navigateur n’a pas WebGPU.',
    },
    hint: { en: 'It turns slowly on its own. Drag to orbit around it.', fr: 'Il tourne lentement tout seul. Glissez pour en faire le tour.' },
    tier: 'mid',
    autostart: true,
    budget: { fps: 120, kb: 287 },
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
  {
    slug: 'ink-diffusion',
    title: 'Ink Diffusion',
    stack: ['WebGPU', 'WGSL', 'WebGL2'],
    note: {
      en: 'The name is printed, and its ink and water soak into the paper: the ink creeps along the fibres and collects at the edge of each stroke, then dries in about two seconds. A drop of water lifts the dried ink and pushes it to the rim, like a watercolour backrun. The ink runs in WebGPU compute shaders, or in WebGL2.',
      fr: 'Le nom est imprimé, et son encre et son eau pénètrent le papier : l’encre file le long des fibres et s’accumule au bord de chaque trait, puis sèche en deux secondes environ. Une goutte d’eau soulève l’encre sèche et la repousse vers son bord, comme une auréole d’aquarelle. L’encre tourne en compute shaders WebGPU, ou en WebGL2.',
    },
    hint: { en: 'Click or tap the paper to drop water on it.', fr: 'Cliquez ou touchez le papier pour y poser une goutte d’eau.' },
    tier: 'mid',
    relief: 'b',
    budget: { fps: 120, kb: 26 },
  },
  {
    slug: 'typeset',
    title: 'Typeset',
    stack: ['WebGL2', 'GLSL'],
    note: {
      en: 'The relief of the name, set in Vietnamese letters. Each cell takes the letter whose ink matches the tone under it: a lone tone mark where the paper barely dips, a plain vowel in the light shadows, a vowel with two diacritics where it is darkest.',
      fr: 'Le relief du nom, composé en lettres vietnamiennes. Chaque case prend la lettre dont l’encre correspond au ton en dessous : un accent seul là où le papier se creuse à peine, une voyelle simple dans les ombres légères, une voyelle à deux diacritiques là où c’est le plus sombre.',
    },
    hint: { en: 'Move the pointer across the sheet: the letters under it come loose, then drop back into place.', fr: 'Passez le pointeur sur la feuille : les lettres dessous se détachent, puis reprennent leur place.' },
    tier: 'mid',
    relief: 'c',
    budget: { fps: 120, kb: 24 },
  },
]

export function getExperiment(slug: string): LabExperiment | undefined {
  return experiments.find((e) => e.slug === slug)
}

/** The tools of the projects, for the discs of Physics Particles. */
export function stackWords(stacks: readonly (readonly string[])[]): string[] {
  return [...new Set(stacks.flat())]
}

/** A Lab note: a short engineering story, told with its numbers. */
export interface LabNote {
  id: string
  title: Localized
  date: Localized
  body: { en: readonly string[]; fr: readonly string[] }
}

export const notes: readonly LabNote[] = [
  {
    id: 'lazymotion',
    title: {
      en: 'LazyMotion made my bundle bigger, so I reverted it.',
      fr: 'LazyMotion a alourdi mon bundle, alors je l’ai retiré.',
    },
    date: { en: 'June 2026', fr: 'Juin 2026' },
    body: {
      en: [
        'On the old site I moved Framer Motion to LazyMotion with domAnimation, the textbook way to ship less of it: motion.* became m.* in the four components that used it, and the features loaded on their own.',
        'Then I measured the home. First-load JS went from 328 KB to 336 KB gzip, 8 KB worse. A magnetic button and the tilt of the project cards, both on screen from the start, still needed the spring engine, so domAnimation loaded it anyway, and the wrapper cost more than it saved.',
        'I reverted it. This site has no Framer Motion: its springs are a small class of its own, about 1 KB.',
      ],
      fr: [
        'Sur l’ancien site, j’ai passé Framer Motion en LazyMotion avec domAnimation, la façon classique d’en livrer moins : motion.* est devenu m.* dans les quatre composants qui s’en servaient, et les fonctions se chargeaient à part.',
        'Puis j’ai mesuré la home. Le JS du premier chargement est passé de 328 à 336 KB gzip, 8 KB de plus. Un bouton magnétique et l’inclinaison des cartes de projet, visibles dès l’arrivée, avaient toujours besoin du moteur de springs : domAnimation le chargeait quand même, et l’enveloppe coûtait plus qu’elle ne faisait gagner.',
        'J’ai annulé le changement. Ce site n’a pas de Framer Motion : ses springs sont une petite classe à lui, environ 1 KB.',
      ],
    },
  },
  {
    id: 'decorative-map',
    title: {
      en: 'The profiler blamed my JavaScript. It was a decorative map.',
      fr: 'Le profileur accusait mon JavaScript. C’était une carte décorative.',
    },
    date: { en: 'September 2026', fr: 'Septembre 2026' },
    body: {
      en: [
        'The old home scored 64 on Lighthouse desktop while it painted fast: LCP 1.0 s, CLS 0.001. Almost all of the gap was Total Blocking Time, 2,386 ms.',
        'Lighthouse put 3,025 ms on one chunk. I suspected the WebGPU and Three.js startup, but those only loaded on other pages. The chunk was React DOM and the App Router runtime: during hydration React calls everything, so it gets the blame.',
        'The trace showed one task of 2,485 ms with about 2,000 UpdateLayoutTree and 3,578 UpdateLayer events: layout, not GPU work. It came from a dotted world map below the fold, computed during render and drawn as 1,881 circle elements, 79% of the home’s DOM. Taking out that one component brought TBT down to 6 ms.',
        'The map never changed, so it is now computed once at build time and drawn as a single path. Desktop TBT went from 2,386 ms to 9 ms, mobile from 9,755 ms to 448 ms, and the home from 2,392 elements to 560. The Route on this site keeps its line under 200 nodes for the same reason.',
      ],
      fr: [
        'L’ancienne home faisait 64 sur Lighthouse desktop alors qu’elle s’affichait vite : LCP 1,0 s, CLS 0,001. Presque tout l’écart venait du Total Blocking Time, 2 386 ms.',
        'Lighthouse attribuait 3 025 ms à un seul chunk. Je soupçonnais le démarrage de WebGPU et Three.js, mais ils ne se chargeaient que sur d’autres pages. Le chunk, c’était React DOM et le runtime de l’App Router : pendant l’hydratation, React appelle tout, alors c’est lui qu’on accuse.',
        'La trace montrait une seule tâche de 2 485 ms, avec environ 2 000 UpdateLayoutTree et 3 578 UpdateLayer : de la mise en page, pas du GPU. Elle venait d’une carte du monde en points sous la ligne de flottaison, calculée au rendu et dessinée en 1 881 éléments circle, 79 % du DOM de la home. Retirer ce seul composant ramenait le TBT à 6 ms.',
        'La carte ne changeait jamais : elle est maintenant calculée une fois au build et dessinée en un seul tracé. Le TBT desktop est passé de 2 386 à 9 ms, le mobile de 9 755 à 448 ms, et la home de 2 392 éléments à 560. La Route de ce site garde sa ligne sous 200 nœuds pour la même raison.',
      ],
    },
  },
]
