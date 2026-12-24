import { getVerifiedBibliography } from '../data/bibliography'
import { letters } from '../data/letters'
import { themes } from '../data/themes'
import type { EvidenceCard } from '../data/types'

export const verifiedWorks = [...new Map(
  getVerifiedBibliography().map(({ work }) => [work.id, work]),
).values()]

export function evidenceDestination(card: EvidenceCard) {
  const letter = letters.find((entry) => entry.claimIds.includes(card.id))
  const theme = themes.find((entry) => card.themeIds.includes(entry.id))
  const route = letter ? `/letters/${letter.id}` : theme ? `/teaching/${theme.id}` : null
  return route ? `${route}#card-${card.id}` : null
}
