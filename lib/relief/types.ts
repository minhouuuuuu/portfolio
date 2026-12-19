import type { Tier } from './tier'
import type { TierDecision } from '@/lib/stage/boot'

export type VariantId = 'a' | 'b' | 'c' | 'd'

/** Steps of the Print run counter (D-012), in the order they finish. */
export type Stage = 'chunk' | 'tier' | 'fonts' | 'heightmap' | 'frame'

export interface MountOptions {
  /** The view's element: the relief is drawn on the shared canvas, over it. */
  hero: HTMLElement
  name: HTMLElement
  pressButton: HTMLButtonElement | null
  reducedMotion: boolean
  onStage: (stage: Stage) => void
  /** The device draws too slowly: the caller should destroy the relief. */
  onSlow?: () => void
}

export interface EngineStats {
  api: 'webgl2' | 'webgpu'
  renderer: string
  tier: Tier
  tierSource: TierDecision['source']
  gpu: string | null
  dpr: number
  canvas: [number, number]
  field: [number, number]
  fps: number
  fpsMin: number
  frameMs: number
  drawCalls: number
  running: boolean
  rasterMs: number
  sdfMs: number
  sdfInWorker: boolean
  /** Extra lines a variant wants in the overlay. */
  extra?: Record<string, string>
}

export interface ReliefHandle {
  /** Presses the plate in (the end of the Print run), resolves when it lands. */
  play(mode: 'press' | 'fade'): Promise<void>
  /** Variant options: finish, font, and so on. */
  set(key: string, value: string | number | boolean): void
  /** Rasterises again, after a font or layout change. */
  refresh(): Promise<void>
  setContinuous(on: boolean): void
  stats(): EngineStats
  /** Starts the gyroscope light, after a tap on an explicit button. */
  enableTilt(): Promise<boolean>
  destroy(): void
}

export type Mount = (options: MountOptions) => Promise<ReliefHandle | null>
