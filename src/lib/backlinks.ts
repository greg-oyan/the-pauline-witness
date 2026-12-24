import { authenticityCases } from '../data/authenticity'
import { getVerifiedBibliography } from '../data/bibliography'
import { caricatures } from '../data/caricatures'
import { corpusById } from '../data/corpus'
import { evidence, evidenceById } from '../data/evidence'
import { letters, lettersById } from '../data/letters'
import { sources } from '../data/sources'
import { themes } from '../data/themes'
import type { EvidenceCard, PassageRef } from '../data/types'
import { evidenceDestination } from './searchDestinations'

export interface Backlink {
  title: string
  kind: string
  context: string
  to: string
}

function add(index: Map<string, Backlink[]>, id: string, link: Backlink) {
  const existing = index.get(id)
  if (existing) {
    if (!existing.some((item) => item.to === link.to && item.context === link.context)) existing.push(link)
  } else index.set(id, [link])
}

function citesLetter(passages: PassageRef[], id: keyof typeof corpusById) {
  const book = corpusById[id].shortTitle.toLowerCase()
  return passages.some(({ ref }) => {
    const [prefix] = ref.trim().split(/\s+(?=\d)/)
    return prefix.toLowerCase() === book
  })
}

function evidenceLink(card: EvidenceCard, to = evidenceDestination(card)): Backlink[] {
  return to ? [{ title: card.title, kind: 'Evidence card', context: card.claim, to }] : []
}

const letterIndex = new Map<string, Backlink[]>()
const themeIndex = new Map<string, Backlink[]>()
const workIndex = new Map<string, Backlink[]>()
const sourceIndex = new Map<string, Backlink[]>()
const cases = authenticityCases.slice(0, 1)
const owners = [
  ...letters.map((letter) => ({ title: letter.title, to: `/letters/${letter.id}`, sourceIds: letter.sourceIds })),
  ...themes.map((theme) => ({ title: theme.title, to: `/teaching/${theme.id}`, sourceIds: theme.sourceIds })),
  ...cases.map((item) => ({ title: 'How We Know', to: '/how-we-know', sourceIds: item.sourceIds })),
]

for (const source of sources) {
  for (const owner of owners) {
    if (owner.sourceIds.includes(source.id)) {
      add(sourceIndex, source.id, {
        title: `${source.title} — ${owner.title}`, kind: 'Source note', context: source.body,
        to: `${owner.to}?source=${encodeURIComponent(source.id)}`,
      })
    }
  }
}

for (const letter of letters) {
  for (const card of evidence) {
    const onLetter = letter.claimIds.includes(card.id)
    if (onLetter || card.letterIds.includes(letter.id) || citesLetter([...card.primaryEvidence, ...card.supportingEvidence], letter.id)) {
      const to = onLetter ? `/letters/${letter.id}#card-${card.id}` : evidenceDestination(card)
      for (const link of evidenceLink(card, to)) add(letterIndex, letter.id, link)
    }
  }
  for (const theme of themes) {
    const connected = letter.themeIds.includes(theme.id) || theme.letterIds.includes(letter.id)
    if (connected || citesLetter(theme.primaryPassages, letter.id)) {
      add(letterIndex, letter.id, { title: theme.title, kind: 'Teaching theme', context: theme.paulInBrief, to: `/teaching/${theme.id}` })
    }
    if (connected) {
      add(themeIndex, theme.id, { title: letter.title, kind: 'Letter', context: letter.centralQuestion, to: `/letters/${letter.id}` })
    }
  }
  for (const item of caricatures) {
    if (citesLetter(item.primaryEvidence, letter.id)) {
      add(letterIndex, letter.id, { title: item.caricature, kind: 'Distortion', context: item.whatPaulActuallySays, to: `/distortions#${item.id}` })
    }
  }
  for (const source of sources) {
    if (!letter.sourceIds.includes(source.id) && !citesLetter(source.passages, letter.id)) continue
    const links = sourceIndex.get(source.id)
    const link = links?.find(({ to }) => to.startsWith(`/letters/${letter.id}?`)) ?? links?.[0]
    if (link) add(letterIndex, letter.id, link)
  }
}

for (const theme of themes) {
  for (const card of evidence) {
    if (card.themeIds.includes(theme.id)) {
      for (const link of evidenceLink(card, `/teaching/${theme.id}#card-${card.id}`)) add(themeIndex, theme.id, link)
    }
  }
  for (const item of caricatures) {
    if (item.themeIds.includes(theme.id)) {
      add(themeIndex, theme.id, { title: item.caricature, kind: 'Distortion', context: item.whatPaulActuallySays, to: `/distortions#${item.id}` })
    }
  }
}

for (const { citation, work } of getVerifiedBibliography()) {
  const { targetType, targetId, summary } = citation
  if (targetType === 'evidence-card') {
    const card = evidenceById[targetId]
    if (!card) continue
    for (const letter of letters.filter((item) => item.claimIds.includes(card.id))) {
      add(workIndex, work.id, { title: `${card.title} — ${letter.title}`, kind: 'Evidence card', context: summary, to: `/letters/${letter.id}#card-${card.id}` })
    }
    for (const theme of themes.filter((item) => card.themeIds.includes(item.id))) {
      add(workIndex, work.id, { title: `${card.title} — ${theme.title}`, kind: 'Evidence card', context: summary, to: `/teaching/${theme.id}#card-${card.id}` })
    }
  } else if (targetType === 'source-note') {
    for (const link of sourceIndex.get(targetId) ?? []) add(workIndex, work.id, { ...link, context: summary })
  } else if (targetType === 'authenticity-case' && cases.some(({ id }) => id === targetId)) {
    add(workIndex, work.id, { title: 'How We Know', kind: 'Confidence rationale', context: summary, to: '/how-we-know#overview' })
  } else if (targetType === 'corpus-entry' && Object.prototype.hasOwnProperty.call(lettersById, targetId)) {
    add(workIndex, work.id, {
      title: lettersById[targetId].title, kind: 'Confidence rationale', context: summary, to: `/letters/${targetId}#overview`,
    })
  }
}

export const backlinksForLetter = (id: string): readonly Backlink[] => letterIndex.get(id) ?? []
export const backlinksForTheme = (id: string): readonly Backlink[] => themeIndex.get(id) ?? []
export const backlinksForWork = (id: string): readonly Backlink[] => workIndex.get(id) ?? []
