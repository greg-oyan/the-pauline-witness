export const dimensions = [
  ['vocabulary', 'Vocabulary'],
  ['style', 'Style'],
  ['setting', 'Historical setting'],
  ['testimony', 'Early testimony'],
] as const

type Dimension = typeof dimensions[number][0]
export type Weights = Record<Dimension, number>
export type Cues = Record<Dimension, -1 | 0 | 1>

export const presets: { label: string; weights: Weights }[] = [
  { label: 'Equal weights', weights: { vocabulary: 3, style: 3, setting: 3, testimony: 3 } },
  { label: 'Internal-evidence-heavy', weights: { vocabulary: 5, style: 5, setting: 4, testimony: 1 } },
  { label: 'Early-testimony-heavy', weights: { vocabulary: 1, style: 1, setting: 1, testimony: 5 } },
]

export function weighEvidence(cues: Cues, weights: Weights) {
  const contributions = dimensions.map(([key]) => cues[key] * weights[key])
  const numerator = contributions.reduce((sum, contribution) => sum + contribution, 0)
  const denominator = dimensions.reduce((sum, [key]) => sum + weights[key], 0)
  const score = denominator === 0 ? null : numerator / denominator
  const lean = score === null ? 'No evidence weighted'
    : score < 0 ? 'Leans toward a later author'
    : score > 0 ? 'Leans toward Paul'
    : 'No directional lean'

  return { contributions, numerator, denominator, score, lean }
}
