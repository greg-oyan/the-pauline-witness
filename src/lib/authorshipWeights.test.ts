import { describe, expect, it } from 'vitest'
import { presets, weighEvidence } from './authorshipWeights'

const cues = { vocabulary: -1, style: -1, setting: -1, testimony: 1 } as const

describe('weighEvidence', () => {
  it('shows opposing leans from the same cues', () => {
    expect(weighEvidence(cues, presets[0].weights)).toEqual({
      contributions: [-3, -3, -3, 3], numerator: -6, denominator: 12,
      score: -0.5, lean: 'Leans toward a later author',
    })
    expect(weighEvidence(cues, presets[2].weights)).toMatchObject({ score: 0.25, lean: 'Leans toward Paul' })
  })

  it('distinguishes balanced evidence from no weighted evidence', () => {
    expect(weighEvidence(cues, { vocabulary: 1, style: 0, setting: 0, testimony: 1 }))
      .toMatchObject({ score: 0, lean: 'No directional lean' })
    expect(weighEvidence(cues, { vocabulary: 0, style: 0, setting: 0, testimony: 0 }))
      .toMatchObject({ score: null, lean: 'No evidence weighted' })
  })
})
