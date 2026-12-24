import { useState } from 'react'
import { Link } from 'react-router-dom'
import { corpusById } from '../data/corpus'
import { dimensions, presets, weighEvidence } from '../lib/authorshipWeights'
import type { Cues } from '../lib/authorshipWeights'

const letters = {
  ephesians: {
    cues: { vocabulary: -1, style: -1, setting: -1, testimony: 1 },
    notes: [
      'The universal use of “church” (1:22–23; 5:25–27) contrasts with local usage in 1 Corinthians 1:2; a circular audience could also explain it.',
      'The long blessing (1:3–14) stands out, though a blessing and a live argument need not sound alike.',
      'The sparse local detail is compatible with a circular letter; that does not tell us who sent it.',
    ],
  },
  colossians: {
    cues: { vocabulary: -1, style: 0, setting: 1, testimony: 1 },
    notes: [
      'Compare the language of Christ as head of the body (1:18) with the body image in 1 Corinthians 12; an author might also adapt an image to a new occasion.',
      'The elevated passage in 1:15–20 could reflect a different register rather than a different author. This exercise treats the cue as mixed.',
      'The named associates in 4:7–17 overlap with Philemon 23–24; that can fit a shared setting, though it could also reflect literary borrowing.',
    ],
  },
  '2thessalonians': {
    cues: { vocabulary: 0, style: 0, setting: -1, testimony: 1 },
    notes: [
      'Compare the shared language of the Lord’s coming (2:1; 1 Thessalonians 4:15). Shared diction is consistent with either authorship or imitation.',
      'The greeting and thanks (1:1–3) resemble 1 Thessalonians 1:1–2. Formulaic similarities are not a strong discriminator.',
      'The signs before the Day (2:1–12) can be read as tension with 1 Thessalonians 5:1–3, or as a response to a different pastoral problem.',
    ],
  },
  '1timothy': {
    cues: { vocabulary: -1, style: 0, setting: -1, testimony: 1 },
    notes: [
      'Compare the language of “sound teaching” (1:10; 6:3) with the argumentative register of Galatians; topic could account for some of the difference.',
      'Instructions to an individual are not directly comparable with arguments to an assembly. This exercise treats the cue as mixed.',
      'The detailed roles in chapter 3 can suggest institutional consolidation, although Philippians 1:1 already mentions overseers and deacons.',
    ],
  },
} satisfies Record<string, { cues: Cues; notes: string[] }>

type Letter = keyof typeof letters
const options = Object.keys(letters) as Letter[]

export default function WeighAuthorship() {
  const [letter, setLetter] = useState<Letter>('ephesians')
  const [weights, setWeights] = useState(presets[0].weights)
  const { cues, notes } = letters[letter]
  const result = weighEvidence(cues, weights)

  return (
    <section id="weigh-authorship" data-toc-label="Weigh it yourself" tabIndex={-1} className="border-t border-rule" aria-labelledby="weigh-heading">
      <div className="max-w-cover mx-auto px-5 sm:px-10 py-12 sm:py-14">
        <h2 id="weigh-heading" className="font-display text-display-s sm:text-display-m leading-none">Weigh it yourself</h2>
        <p className="mt-4 max-w-measure leading-relaxed text-ink-2">
          Try weighting the same evidence differently. This exploratory heuristic illustrates why scholars can
          reach different verdicts; it is not mechanical proof or a probability of authorship.
        </p>
        <Link to="/style-lab" className="mt-3 inline-block text-oxblood underline">Compare Greek texts in the SBLGNT Style Lab</Link>

        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="border border-rule bg-vellum p-4 sm:p-6">
            <label htmlFor="weigh-letter" className="block font-display text-xl">Disputed letter</label>
            <select id="weigh-letter" value={letter} onChange={(event) => setLetter(event.target.value as Letter)}
              className="mt-2 w-full border border-ink bg-paper p-2">
              {options.map((id) => <option key={id} value={id}>{corpusById[id].shortTitle}</option>)}
            </select>
            <div className="mt-4 flex flex-wrap gap-2" aria-label="Weight presets" role="group">
              {presets.map((preset) => (
                <button key={preset.label} type="button"
                  aria-pressed={dimensions.every(([key]) => weights[key] === preset.weights[key])}
                  onClick={() => setWeights(preset.weights)}
                  className="border border-ink px-2 py-1.5 text-sm hover:underline aria-pressed:bg-ink aria-pressed:text-paper">
                  {preset.label}
                </button>
              ))}
            </div>
            <div className="mt-5 grid gap-4">
              {dimensions.map(([key, label]) => (
                <div key={key}>
                  <div className="flex justify-between gap-2">
                    <label htmlFor={`weigh-${key}`}>{label}</label>
                    <span aria-hidden="true" className="font-mono">{weights[key]} / 5</span>
                  </div>
                  <input id={`weigh-${key}`} type="range" min="0" max="5" step="1" value={weights[key]}
                    onChange={(event) => setWeights({ ...weights, [key]: Number(event.target.value) })}
                    className="block h-6 w-full accent-oxblood" />
                </div>
              ))}
            </div>
          </div>
          <div className="border border-rule bg-vellum p-4 sm:p-6">
            <div role="status" aria-atomic="true">
              <p className="tag">Exploratory composite</p>
              <h3 className="mt-2 font-display text-3xl">{result.lean}</h3>
              <p className="mt-2 font-mono text-sm">{result.score === null
                ? 'Give at least one dimension weight to calculate a score.'
                : `(${result.contributions.join(' + ')}) ÷ ${result.denominator} = ${result.score.toFixed(3)}`}</p>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-2">
              Multiply each cue by your weight, then divide the sum by the total weight. The cue values
              are illustrative judgments, not measured evidence: −1 leans later, 0 is mixed, +1 leans Paul.
              Zero weight leaves a cue out. The cues need not be independent.
            </p>
            <dl className="mt-4 space-y-3 text-sm leading-relaxed">
              {dimensions.map(([key, label], index) => (
                <div key={key}>
                  <dt className="font-semibold">{label} ({cues[key] > 0 ? '+1' : cues[key] < 0 ? '−1' : '0'})</dt>
                  <dd className="text-ink-2">{notes[index] ?? (
                    <>The <a className="text-oxblood underline" href="https://en.wikipedia.org/wiki/Muratorian_fragment#Contents">Muratorian Fragment</a> includes this letter in its list of Paul’s letters. That attests reception, not eyewitness knowledge.</>
                  )}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
