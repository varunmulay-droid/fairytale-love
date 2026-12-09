/**
 * The fairytale's art direction: midnight blue and antique gold warmed
 * through with fairytale pink — rose dawns, blush candlelight, a pink moon.
 * Each scene gets its own "mood" — a small lighting and atmosphere recipe.
 */

export const PALETTE = {
  midnight: '#171B26',
  gold: '#C5A36B',
  parchment: '#E8D9C3',
  rose: '#A96F78',
  pink: '#F5A8C0',
  pinkDeep: '#C96A8E',
  forestGreen: '#1E3329',
  forestDeep: '#16241D',
} as const

export type SceneId = 'forest' | 'book' | 'garden' | 'castle' | 'finale'

export interface Mood {
  skyTop: string
  skyHorizon: string
  skyBottom: string
  fog: string
  fogDensity: number
  sunColor: string
  sunDir: [number, number, number]
  sunDisc: number
  sunGlow: number
  ambientColor: string
  ambientIntensity: number
  aurora: number
}

export const MOODS: Record<SceneId, Mood> = {
  // I. a rose-gold dawn in the enchanted forest
  forest: {
    skyTop: '#1C2246',
    skyHorizon: '#E89AB4',
    skyBottom: '#0E1016',
    fog: '#241F35',
    fogDensity: 0.026,
    sunColor: '#FFC9A6',
    sunDir: [-0.42, 0.3, -0.86],
    sunDisc: 0.55,
    sunGlow: 0.5,
    ambientColor: '#3A3A6B',
    ambientIntensity: 0.6,
    aurora: 0,
  },
  // II. blush candlelight around the ancient book
  book: {
    skyTop: '#0A0C16',
    skyHorizon: '#2E1B33',
    skyBottom: '#040407',
    fog: '#17101E',
    fogDensity: 0.055,
    sunColor: '#E8A8C0',
    sunDir: [0.2, 0.8, 0.35],
    sunDisc: 0.0,
    sunGlow: 0.1,
    ambientColor: '#2E2038',
    ambientIntensity: 0.4,
    aurora: 0,
  },
  // III. pink afternoon light over the garden of memories
  garden: {
    skyTop: '#7C7AC0',
    skyHorizon: '#F5B8CE',
    skyBottom: '#2E3B1F',
    fog: '#C4AEC2',
    fogDensity: 0.011,
    sunColor: '#FFE0EA',
    sunDir: [0.55, 0.42, 0.72],
    sunDisc: 1.0,
    sunGlow: 0.55,
    ambientColor: '#9A93C0',
    ambientIntensity: 0.7,
    aurora: 0,
  },
  // IV. twilight by the castle lake — pink moon, rose aurora
  castle: {
    skyTop: '#140E2E',
    skyHorizon: '#5E2A5E',
    skyBottom: '#060913',
    fog: '#1E1633',
    fogDensity: 0.019,
    sunColor: '#F5C8DE',
    sunDir: [-0.38, 0.5, -0.62],
    sunDisc: 1.0,
    sunGlow: 0.3,
    ambientColor: '#3A2E5E',
    ambientIntensity: 0.55,
    aurora: 1.0,
  },
  // V. the forever-together sky
  finale: {
    skyTop: '#0E0A22',
    skyHorizon: '#2E1B45',
    skyBottom: '#04060C',
    fog: '#0A0F22',
    fogDensity: 0.014,
    sunColor: '#F5C0D8',
    sunDir: [0.3, 0.68, -0.42],
    sunDisc: 0.7,
    sunGlow: 0.22,
    ambientColor: '#40325E',
    ambientIntensity: 0.6,
    aurora: 0.8,
  },
}
