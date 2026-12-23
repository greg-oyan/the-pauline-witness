export const functionWords = ['καί', 'δέ', 'γάρ', 'οὖν', 'ἐν', 'εἰς']

function normalize(word) {
  return word.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ς/g, 'σ')
}

export function tokenize(text) {
  const tokens = []
  const sentenceEnds = []
  for (const match of text.matchAll(/[\p{Script=Greek}\p{M}]+|[.;!?\u037e]/gu)) {
    const fragment = match[0]
    if (/^[.;!?\u037e]$/.test(fragment)) {
      if (tokens.length > 0 && sentenceEnds[sentenceEnds.length - 1] !== tokens.length) {
        sentenceEnds.push(tokens.length)
      }
    } else {
      const word = normalize(fragment)
      if (word) tokens.push(word)
    }
  }
  return { tokens, sentenceEnds }
}

function frequencies(tokens) {
  const counts = new Map()
  for (const word of tokens) counts.set(word, (counts.get(word) ?? 0) + 1)
  return counts
}

function movingTtr(tokens, windowSize) {
  if (tokens.length < windowSize) return null
  const counts = frequencies(tokens.slice(0, windowSize))
  let total = counts.size
  for (let end = windowSize; end < tokens.length; end++) {
    const outgoing = tokens[end - windowSize]
    const remaining = counts.get(outgoing) - 1
    if (remaining) counts.set(outgoing, remaining)
    else counts.delete(outgoing)
    const incoming = tokens[end]
    counts.set(incoming, (counts.get(incoming) ?? 0) + 1)
    total += counts.size
  }
  return total / (tokens.length - windowSize + 1) / windowSize
}

export function measureSample({ tokens, sentenceEnds }, limit = tokens.length) {
  const words = tokens.slice(0, limit)
  const counts = frequencies(words)
  const ends = sentenceEnds.filter((end) => end <= words.length)
  const share = (count) => words.length ? count / words.length : null
  return {
    words: words.length,
    sentences: ends.length,
    meanSentence: ends.length ? ends[ends.length - 1] / ends.length : null,
    ttr: share(counts.size),
    mattr: movingTtr(words, 50),
    hapax: share([...counts.values()].filter((count) => count === 1).length),
    functionWords: functionWords.map((word) => share(counts.get(normalize(word)) ?? 0)),
  }
}
