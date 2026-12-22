// Written by scripts/sculpt/make.mjs (D-059). Do not edit by hand.

export const ATLAS = {
  "src": "/hero/sculpt.avif",
  "width": 2048,
  "height": 1720,
  "scale": 0.8,
  "sprites": {
    "stork": {
      "x": 0,
      "y": 824,
      "w": 936,
      "h": 488,
      "hmax": 47.19
    },
    "wing": {
      "x": 1200,
      "y": 0,
      "w": 824,
      "h": 552,
      "hmax": 31.09,
      "pivot": [
        124,
        116
      ]
    },
    "hoaSua": {
      "x": 0,
      "y": 0,
      "w": 648,
      "h": 824,
      "hmax": 22.83
    },
    "banana": {
      "x": 0,
      "y": 1312,
      "w": 1160,
      "h": 408,
      "hmax": 27.54
    },
    "rice": {
      "x": 648,
      "y": 0,
      "w": 552,
      "h": 808,
      "hmax": 14.32
    }
  }
} as const

export type SpriteName = keyof typeof ATLAS.sprites
