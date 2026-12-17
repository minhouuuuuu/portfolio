// Design tokens of the RELIEF redesign (ART_DIRECTION §3, §5, §6), for the
// code that needs the values themselves: the styleguide and the contrast
// tests. Tailwind reads the same values from app/(relief)/tokens.css, and
// tokens.test.ts keeps the two equal. Motion tokens live in lib/motion.ts.

export const color = {
  paper: '#eae8e3',
  'paper-raised': '#f4f3ef',
  ink: '#0e0e0c',
  'ink-muted': '#55544f',
  /** Decorative rules only: too faint for anything a reader must see. */
  rule: 'rgb(14 14 12 / 0.12)',
  /** Borders of pills, fields and secondary buttons (WCAG 1.4.11, D-019). */
  'control-border': 'rgb(14 14 12 / 0.5)',
  /** The seal. Large text and graphics only: 4.51:1 on paper. */
  seal: '#c2341f',
} as const

export type ColorName = keyof typeof color

/** Backstage swaps the paper for the old site's black and lime (ART_DIRECTION §9). */
export const backstage = {
  paper: '#050505',
  'paper-raised': '#111111',
  ink: '#f0ede8',
  'ink-muted': 'rgb(240 237 232 / 0.57)',
  rule: 'rgb(240 237 232 / 0.12)',
  'control-border': 'rgb(240 237 232 / 0.5)',
  /** Lime takes the seal's role. */
  seal: '#c8ff00',
} as const satisfies Record<ColorName, string>

/** What a pair is used for decides the ratio it needs (WCAG 1.4.3, 1.4.11). */
export const minRatio = { text: 4.5, 'large-text': 3, ui: 3, decor: 1 } as const

export const contrastPairs: { fg: ColorName; bg: ColorName; use: keyof typeof minRatio }[] = [
  { fg: 'ink', bg: 'paper', use: 'text' },
  { fg: 'ink', bg: 'paper-raised', use: 'text' },
  { fg: 'ink-muted', bg: 'paper', use: 'text' },
  { fg: 'ink-muted', bg: 'paper-raised', use: 'text' },
  /** The solid button: paper on ink. */
  { fg: 'paper-raised', bg: 'ink', use: 'text' },
  /** ::selection. */
  { fg: 'paper-raised', bg: 'seal', use: 'text' },
  { fg: 'seal', bg: 'paper', use: 'large-text' },
  { fg: 'control-border', bg: 'paper', use: 'ui' },
  { fg: 'control-border', bg: 'paper-raised', use: 'ui' },
  { fg: 'rule', bg: 'paper', use: 'decor' },
]

export interface TypeStep {
  size: string
  leading: string
  tracking: string
  family: 'display' | 'sans' | 'mono'
  caps?: boolean
}

export const type = {
  hero: { size: 'clamp(3.5rem, 11vw, 13rem)', leading: '0.9', tracking: '-0.03em', family: 'display', caps: true },
  h2: { size: 'clamp(2.25rem, 5vw, 4.5rem)', leading: '1.05', tracking: '-0.02em', family: 'display' },
  h3: { size: 'clamp(1.5rem, 2.6vw, 2.25rem)', leading: '1.1', tracking: '-0.01em', family: 'display' },
  /** 17 px on phones, 18 px from about 1200 px wide. */
  body: { size: 'clamp(1.0625rem, 0.98rem + 0.25vw, 1.125rem)', leading: '1.5', tracking: '0', family: 'sans' },
  small: { size: '0.9375rem', leading: '1.5', tracking: '0', family: 'sans' },
  ui: { size: '0.75rem', leading: '1.2', tracking: '0.06em', family: 'sans', caps: true },
  /** Tags: the smallest text on the site. */
  tag: { size: '0.6875rem', leading: '1.2', tracking: '0.06em', family: 'sans', caps: true },
  mono: { size: '0.75rem', leading: '1.3', tracking: '0', family: 'mono' },
} as const satisfies Record<string, TypeStep>

/** The spacing steps in px. Tailwind's 4 px base reaches each as a whole number. */
export const space = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192] as const

/** The test string for every face, at every size (ART_DIRECTION §5). */
export const testString = 'Nguyễn Minh · Hà Nội · Đông Hồ · ở đây ưng ý · Strasbourg'
