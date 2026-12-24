import { describe, expect, it } from 'vitest'
import { evidenceById } from '../data/evidence'
import { letterScaffolds } from '../data/letterScaffolds'
import { backlinksForLetter, backlinksForTheme, backlinksForWork } from './backlinks'

describe('contextual backlinks', () => {
  it('resolves published letter references with context and precise destinations', () => {
    const links = backlinksForLetter('romans')
    expect(links).toEqual(expect.arrayContaining([
      expect.objectContaining({
        kind: 'Evidence card',
        context: evidenceById['ev-justification-by-faith'].claim,
        to: '/letters/romans#card-ev-justification-by-faith',
      }),
      expect.objectContaining({ to: '/teaching/justification' }),
      expect.objectContaining({ to: '/distortions#paul-invented-christianity' }),
      expect.objectContaining({ to: '/letters/romans?source=src-romans-9-11' }),
    ]))
  })

  it('resolves theme relationships without linking to unpublished scaffolds', () => {
    const links = backlinksForTheme('justification')
    expect(links).toEqual(expect.arrayContaining([
      expect.objectContaining({ to: '/letters/romans' }),
      expect.objectContaining({ to: '/teaching/justification#card-ev-justification-by-faith' }),
      expect.objectContaining({ to: '/distortions#paul-invented-christianity' }),
    ]))
    for (const { id } of letterScaffolds) {
      expect(backlinksForLetter(id)).toEqual([])
      expect(links.some(({ to }) => to === `/letters/${id}`)).toBe(false)
    }
    expect(backlinksForTheme('nonexistent')).toEqual([])
  })

  it('resolves only verified bibliography citations to their public owners', () => {
    expect(backlinksForWork('dunn-new-perspective')).toEqual(expect.arrayContaining([
      expect.objectContaining({ to: '/teaching/justification#card-ev-justification-by-faith' }),
      expect.objectContaining({ to: '/teaching/justification?source=src-works-of-law' }),
    ]))
    expect(backlinksForWork('dettwiler-ephesians')).toEqual(expect.arrayContaining([
      expect.objectContaining({ to: '/how-we-know#overview', kind: 'Confidence rationale' }),
      expect.objectContaining({ to: '/letters/ephesians#overview', kind: 'Confidence rationale' }),
    ]))
    expect(backlinksForWork('campbell-deliverance')).toEqual([])
    expect(backlinksForWork('johnson-timothy')).toEqual([])
  })
})
