import { create } from 'zustand'

export type Quality = 'high' | 'low'

interface FairytaleState {
  /** the WebGL canvas has rendered its first frame */
  canvasReady: boolean
  /** the loading veil has lifted — scrolling is unlocked */
  started: boolean
  /** index of the currently mounted scene (0..4) */
  chapter: number
  /** the golden veil between chapters is visible */
  transitioning: boolean
  /** "Yes — forever" has been clicked in the finale */
  finaleAccepted: boolean
  quality: Quality
  setCanvasReady: () => void
  begin: () => void
  setChapter: (chapter: number) => void
  setTransitioning: (transitioning: boolean) => void
  acceptFinale: () => void
  setQuality: (quality: Quality) => void
}

const isLikelyLowPower = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 700)

export const useFairytale = create<FairytaleState>((set) => ({
  canvasReady: false,
  started: false,
  chapter: 0,
  transitioning: false,
  finaleAccepted: false,
  quality: isLikelyLowPower() ? 'low' : 'high',
  setCanvasReady: () => set({ canvasReady: true }),
  begin: () => set({ started: true }),
  setChapter: (chapter) => set({ chapter }),
  setTransitioning: (transitioning) => set({ transitioning }),
  acceptFinale: () => set({ finaleAccepted: true }),
  setQuality: (quality) => set({ quality }),
}))
