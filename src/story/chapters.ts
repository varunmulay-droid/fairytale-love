/**
 * Every word of the story lives here — change the names or the lines
 * and the whole experience follows.
 */

export interface ChapterCopy {
  id: string
  numeral: string
  title: string
  subtitle: string
  lines: string[]
}

export const CHAPTERS: ChapterCopy[] = [
  {
    id: 'forest',
    numeral: 'I',
    title: 'The Enchanted Forest',
    subtitle: 'Where every fairytale begins',
    lines: [
      'Deep in a forest where fireflies rise like fallen stars, a wanderer named Varun took a path he had never taken before.',
      'The trees leaned close and whispered a single name — Shravani — as if the forest had been waiting to say it all along.',
    ],
  },
  {
    id: 'book',
    numeral: 'II',
    title: 'The Book of Us',
    subtitle: 'A story older than the stars',
    lines: [
      'In a clearing of silver light floated an ancient book, humming with quiet magic. Its pages were blank — until he spoke her name.',
      'In a world filled with ordinary moments, something extraordinary was waiting to happen: every page a memory, every chapter a promise.',
    ],
  },
  {
    id: 'garden',
    numeral: 'III',
    title: 'The Garden of Memories',
    subtitle: 'Moments I treasure forever',
    lines: [
      'Where he walked with her in his thoughts, flowers bloomed — every laugh a butterfly, every smile a bed of light.',
      'The garden has no fences and no seasons. It only grows, because love — like this garden — refuses to stay small.',
    ],
  },
  {
    id: 'castle',
    numeral: 'IV',
    title: 'A Thousand Tomorrows',
    subtitle: 'Our dreams, written in starlight',
    lines: [
      'Across the water stands a castle of patient stone and quiet towers — not to be conquered, only to be come home to.',
      'When I think of our future, my heart fills with excitement. The stars rearranged themselves to spell a single word: forever.',
    ],
  },
  {
    id: 'finale',
    numeral: 'V',
    title: 'Forever, Together',
    subtitle: 'Our story has no ending',
    lines: [],
  },
]

export const FINALE_LETTER = {
  greeting: 'My dearest Shravani,',
  body: 'Our story has no ending — it is still being written, one golden page at a time. This little world was built for you, but the real magic is wherever you are.',
  sign: 'Forever yours,',
  signature: 'Varun',
  question: 'Stay with me, and let us keep writing this story — together?',
  yes: 'Yes — forever',
  afterglow: 'And so they lived — and lived — and lived… happily, together.',
  replay: 'Read it again',
}
