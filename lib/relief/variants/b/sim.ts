import type { GL } from '../../engine/gl'

export interface Drop {
  /** CSS px in the hero. */
  x: number
  y: number
  water: number
  radius: number
}

export interface GridSpec {
  cols: number
  rows: number
  /** Cells per CSS px. */
  scale: number
  cssW: number
  cssH: number
}

/** One backend of the ink model (physics.ts). */
export interface InkSim {
  readonly api: 'webgpu' | 'webgl2'
  /** Sizes the grid and lays the plate's ink and water on it. */
  init(grid: GridSpec, ink: { canvas: HTMLCanvasElement; texture: WebGLTexture }): void
  /** Advances n steps; the drop, if any, lands on the first. */
  step(n: number, drop: Drop | null): void
  /** Binds what the renderer samples to the texture unit. */
  bind(ctx: GL, unit: number): void
  /** 0: the raw state (water, carried, settled, printed); 1: presented
   *  (total pigment / 2, water / 2, printed). */
  readonly encoding: 0 | 1
  dispose(): void
}
