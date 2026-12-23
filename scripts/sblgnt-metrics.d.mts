export const functionWords: string[]
export function tokenize(text: string): { tokens: string[]; sentenceEnds: number[] }
export function measureSample(
  book: ReturnType<typeof tokenize>,
  limit?: number,
): {
  words: number
  sentences: number
  meanSentence: number | null
  ttr: number | null
  mattr: number | null
  hapax: number | null
  functionWords: (number | null)[]
}
