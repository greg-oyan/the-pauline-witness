import { describe, expect, it } from 'vitest'
import { authenticityById } from './authenticity'
import { bibliographyWorks, confidenceCitations, getCitationsFor, getVerifiedBibliography } from './bibliography'
import { changeViews } from './changeViews'
import { corpusById } from './corpus'
import { evidence, evidenceById } from './evidence'
import { sourcesById } from './sources'

describe('bibliography', () => {
  it('connects uniquely identified works to existing editorial targets', () => {
    const targets = {
      'evidence-card': evidenceById,
      'source-note': sourcesById,
      'authenticity-case': authenticityById,
      'corpus-entry': corpusById,
    }
    const workIds = new Set(bibliographyWorks.map(({ id }) => id))
    expect(workIds.size).toBe(bibliographyWorks.length)
    expect(new Set(confidenceCitations.map(({ id }) => id)).size).toBe(confidenceCitations.length)
    for (const citation of confidenceCitations) {
      expect(targets[citation.targetType]).toHaveProperty(citation.targetId)
      expect(workIds.has(citation.workId)).toBe(true)
    }
  })

  it('publishes only verified citations to verified works with exact page locators', () => {
    const published = getVerifiedBibliography()
    expect(published.length).toBeGreaterThan(0)
    for (const { citation, work } of published) {
      expect(citation.status).toBe('verified')
      expect(work.status).toBe('verified')
      expect(citation.pages).toMatch(/^\d+(?:–\d+)?$/)
    }
    expect(getCitationsFor('corpus-entry', '1timothy')).toEqual([])
    expect(getCitationsFor('corpus-entry', 'not-an-entry', true)).toEqual([])
    expect(getCitationsFor('authenticity-case', 'ephesians-vs-undisputed').every(({ pending }) => !pending)).toBe(true)
  })

  it('explicitly labels items without verified pages in draft previews', () => {
    const entries = getCitationsFor('corpus-entry', '1timothy', true)
    expect(entries).toHaveLength(1)
    expect(entries[0]).toMatchObject({
      pending: true,
      citation: { pages: '', status: 'pending-verification' },
      work: { id: 'johnson-timothy', status: 'pending-verification' },
    })
  })
})

it('has one nonempty, unpublished draft review criterion for every evidence card', () => {
  expect(Object.keys(changeViews).sort()).toEqual(evidence.map(({ id }) => id).sort())
  for (const { id } of evidence) {
    expect(changeViews[id]?.status).toBe('proposed')
    expect(changeViews[id]?.text.trim()).toBeTruthy()
  }
})
