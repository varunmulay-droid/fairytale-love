/**
 * The fairytale's art direction, carried over from chapter one of this project:
 * midnight blue, antique gold, warm parchment and dusty rose.
 * Each scene gets its own "mood" — a small lighting and atmosphere recipe.
 */

export const PALETTE = {
  midnight: '#171B26',
  gold: '#C5A36B',
  parchment: '#E8D9C3',
  rose: '#A96F78',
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
  // I. dawn in the enchanted forest — teal depths, gold light
  forest: {
    skyTop: '#12283C',
    skyHorizon: '#C98F4E',
    skyBottom: '#0B1210',
    fog: '#182631',
    fogDensity: 0.026,
    sunColor: '#FFC97A',
    sunDir: [-0.42, 0.3, -0.86],
    sunDisc: 0.55,
    sunGlow: 0.5,
    ambientColor: '#33506B',
    ambientIntensity: 0.6,
    aurora: 0,
  },
  // II. a candlelit void around the ancient book
  book: {
    skyTop: '#0A0C16',
    skyHorizon: '#241B2E',
    skyBottom: '#040407',
    fog: '#100C18',
    fogDensity: 0.055,
    sunColor: '#E8B36B',
    sunDir: [0.2, 0.8, 0.35],
    sunDisc: 0.0,
    sunGlow: 0.1,
    ambientColor: '#26203A',
    ambientIntensity: 0.4,
    aurora: 0,
  },
  // III. golden hour in the garden of memories
  garden: {
    skyTop: '#3D6C9C',
    skyHorizon: '#F2C879',
    skyBottom: '#2E3B1F',
    fog: '#A9B4BE',
    fogDensity: 0.011,
    sunColor: '#FFE3AE',
    sunDir: [0.55, 0.42, 0.72],
    sunDisc: 1.0,
    sunGlow: 0.55,
    ambientColor: '#7C93B8',
    ambientIntensity: 0.7,
    aurora: 0,
  },
  // IV. twilight by the castle lake — moon, stars and aurora
  castle: {
    skyTop: '#0A1026',
    skyHorizon: '#3E2F55',
    skyBottom: '#060913',
    fog: '#101A2E',
    fogDensity: 0.019,
    sunColor: '#BFD4FF',
    sunDir: [-0.38, 0.5, -0.62],
    sunDisc: 1.0,
    sunGlow: 0.3,
    ambientColor: '#2A3C66',
    ambientIntensity: 0.55,
    aurora: 0.85,
  },
  // V. the forever-together sky
  finale: {
    skyTop: '#060A1A',
    skyHorizon: '#1D2647',
    skyBottom: '#04060C',
    fog: '#0A0F22',
    fogDensity: 0.014,
    sunColor: '#CFE0FF',
    sunDir: [0.3, 0.68, -0.42],
    sunDisc: 0.7,
    sunGlow: 0.22,
    ambientColor: '#33406E',
    ambientIntensity: 0.6,
    aurora: 0.45,
  },
}
