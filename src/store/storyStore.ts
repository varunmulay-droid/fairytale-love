import { create } from 'zustand'

export type Chapter = 'entrance' | 'storybook' | 'beginning' | 'memories' | 'tomorrows' | 'final'

interface StoryState {
  currentChapter: Chapter
  isPlaying: boolean
  isBookOpen: boolean
  currentPage: number
  isLoading: boolean
  setCurrentChapter: (chapter: Chapter) => void
  toggleAudio: () => void
  openBook: () => void
  nextPage: () => void
  previousPage: () => void
  setLoading: (loading: boolean) => void
}

export const useStoryStore = create<StoryState>((set) => ({
  currentChapter: 'entrance',
  isPlaying: false,
  isBookOpen: false,
  currentPage: 0,
  isLoading: true,
  setCurrentChapter: (chapter) => set({ currentChapter: chapter }),
  toggleAudio: () => set((state) => ({ isPlaying: !state.isPlaying })),
  openBook: () => set({ isBookOpen: true }),
  nextPage: () => set((state) => ({ currentPage: state.currentPage + 1 })),
  previousPage: () => set((state) => ({ currentPage: Math.max(0, state.currentPage - 1) })),
  setLoading: (loading) => set({ isLoading: loading }),
}))
