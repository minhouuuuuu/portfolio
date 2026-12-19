import type { Localized } from './projects'

// 05, the Errata (BRIEF §05): what Minh deleted, reverted or got wrong, each
// in the same three steps, each pointing to the page that tells it in full.
// Facts only, from the case studies, the Lab notes and the CV.

/** The printer's correction drawn over part of the title (ART_DIRECTION §4). */
export type ProofMark = 'deleatur' | 'strike' | 'caret'

export interface Erratum {
  id: string
  /** The title, with `mark.phrase` somewhere in it. */
  title: Localized
  mark: { kind: ProofMark; phrase: Localized }
  thought: Localized
  happened: Localized
  learned: Localized
  /** A case study (`/work/…`) or a Lab note (`/lab#…`), without the locale. */
  href: string
  /** What the link opens. */
  source: 'case' | 'note'
}

export const errata: readonly Erratum[] = [
  {
    id: 'deleted-lines',
    title: {
      en: 'I deleted 1,501 lines 13 days after shipping them.',
      fr: 'J’ai supprimé 1 501 lignes 13 jours après les avoir mises en ligne.',
    },
    mark: { kind: 'deleatur', phrase: { en: '1,501 lines', fr: '1 501 lignes' } },
    thought: {
      en: 'Pulling the retailer exports straight from the ERP’s API would spare the client a manual step every time.',
      fr: 'Récupérer les exports revendeurs directement depuis l’API de l’ERP éviterait au client une étape manuelle à chaque fois.',
    },
    happened: {
      en: 'The export was asynchronous and its timing undocumented. In one afternoon I recalibrated the retry delay four times, chasing the same error.',
      fr: 'L’export était asynchrone et son délai non documenté. En un après-midi, j’ai recalibré quatre fois l’attente avant le téléchargement, toujours pour la même erreur.',
    },
    learned: {
      en: 'I went back to a manual CSV upload, kept the parsing, dedup and geocoding, and stopped depending on an undocumented API. I still think it was the best decision in the project.',
      fr: 'Je suis revenu à un upload CSV manuel en gardant le parsing, le dédoublonnement et le géocodage, sans plus dépendre d’une API non documentée. Je pense toujours que c’est la meilleure décision du projet.',
    },
    href: '/work/brasserie-licorne',
    source: 'case',
  },
  {
    id: 'decorative-map',
    title: {
      en: 'The profiler blamed my JavaScript. It was a decorative map.',
      fr: 'Le profileur accusait mon JavaScript. C’était une carte décorative.',
    },
    mark: { kind: 'strike', phrase: { en: 'my JavaScript', fr: 'mon JavaScript' } },
    thought: {
      en: 'Lighthouse put 3,025 ms of blocking on one script. I suspected the WebGPU and Three.js startup.',
      fr: 'Lighthouse attribuait 3 025 ms de blocage à un seul script. Je soupçonnais le démarrage de WebGPU et Three.js.',
    },
    happened: {
      en: 'That script was React, which calls everything during hydration. The trace showed layout work: a dotted world map below the fold, 1,881 circles, 79% of the home’s DOM.',
      fr: 'Ce script, c’était React, qui appelle tout pendant l’hydratation. La trace montrait du travail de mise en page : une carte du monde en points sous la ligne de flottaison, 1 881 cercles, 79 % du DOM de la home.',
    },
    learned: {
      en: 'Read the trace before trusting the tool. Computed at build time and drawn as one path, the map took desktop TBT from 2,386 ms to 9 ms.',
      fr: 'Lire la trace avant de croire l’outil. Calculée au build et dessinée en un seul tracé, la carte a fait passer le TBT desktop de 2 386 à 9 ms.',
    },
    href: '/lab#decorative-map',
    source: 'note',
  },
  {
    id: 'lazymotion',
    title: {
      en: 'LazyMotion made my bundle bigger, so I reverted it.',
      fr: 'LazyMotion a alourdi mon bundle, alors je l’ai retiré.',
    },
    mark: { kind: 'deleatur', phrase: { en: 'LazyMotion', fr: 'LazyMotion' } },
    thought: {
      en: 'LazyMotion with domAnimation is the textbook way to ship less Framer Motion.',
      fr: 'LazyMotion avec domAnimation, c’est la façon classique de livrer moins de Framer Motion.',
    },
    happened: {
      en: 'First-load JS went from 328 KB to 336 KB gzip. Two effects on screen from the start still needed the spring engine, so it loaded anyway.',
      fr: 'Le JS du premier chargement est passé de 328 à 336 KB gzip. Deux effets visibles dès l’arrivée avaient encore besoin du moteur de springs, qui se chargeait quand même.',
    },
    learned: {
      en: 'A textbook optimization still has to be measured on the page it ships to. I reverted it, and the springs on this site are about 1 KB of its own code.',
      fr: 'Une optimisation classique doit quand même se mesurer sur la page où elle part. J’ai annulé le changement, et les springs de ce site tiennent en 1 KB de code maison.',
    },
    href: '/lab#lazymotion',
    source: 'note',
  },
  {
    id: 'security-test',
    title: {
      en: 'A security test I’d never seen fail proved nothing.',
      fr: 'Un test de sécurité que je n’avais jamais vu échouer ne prouvait rien.',
    },
    mark: { kind: 'caret', phrase: { en: 'never', fr: 'jamais' } },
    thought: {
      en: 'Seven isolation tests against the Firestore emulator, read and judged correct, meant the rules were covered.',
      fr: 'Sept tests d’isolation sur l’émulateur Firestore, relus et jugés corrects : les règles étaient couvertes.',
    },
    happened: {
      en: 'They had never run against a real check. I swapped the ownership rule for `allow read, write: if true`, and 5 of the 7 failed. The other 2 test requests without a login, which that rule doesn’t touch.',
      fr: 'Ils n’avaient jamais tourné contre une vraie vérification. J’ai remplacé la règle de propriété par `allow read, write: if true`, et 5 des 7 ont échoué. Les 2 autres testent les requêtes sans connexion, que cette règle ne touche pas.',
    },
    learned: {
      en: 'Break the rule on purpose before trusting the test. That run is how I know the suite catches the bug it was written for.',
      fr: 'Casser la règle exprès avant de croire le test. C’est ce passage qui me dit que la suite attrape le bug pour lequel elle a été écrite.',
    },
    href: '/work/filedrop',
    source: 'case',
  },
]

/** The title cut around its marked phrase. */
export function splitTitle(e: Erratum, lang: 'en' | 'fr'): [before: string, phrase: string, after: string] {
  const title = e.title[lang]
  const phrase = e.mark.phrase[lang]
  const at = title.indexOf(phrase)
  if (at < 0) return [title, '', '']
  return [title.slice(0, at), phrase, title.slice(at + phrase.length)]
}
