export const themes = ['light', 'sepia', 'dark'] as const
export const fontSizes = ['sm', 'md', 'lg'] as const
export const measures = ['narrow', 'standard', 'wide'] as const

export interface ReadingPrefs {
  theme: typeof themes[number] | null
  fontSize: typeof fontSizes[number]
  measure: typeof measures[number]
}

export const defaults: ReadingPrefs = { theme: null, fontSize: 'md', measure: 'standard' }
export const colorSchemeQuery = '(prefers-color-scheme: dark)'
const storageKey = 'pw-reading-prefs'

function member<T extends string>(values: readonly T[], value: unknown): value is T {
  return typeof value === 'string' && values.some((candidate) => candidate === value)
}

export function loadReadingPrefs(): ReadingPrefs {
  try {
    const prefs = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    return {
      theme: member(themes, prefs?.theme) ? prefs.theme : defaults.theme,
      fontSize: member(fontSizes, prefs?.fontSize) ? prefs.fontSize : defaults.fontSize,
      measure: member(measures, prefs?.measure) ? prefs.measure : defaults.measure,
    }
  } catch {
    return defaults
  }
}

export function saveReadingPrefs(prefs: ReadingPrefs) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(prefs))
  } catch {
    // Preferences can still apply until reload.
  }
}

export function applyReadingPrefs(prefs: ReadingPrefs) {
  const { dataset } = document.documentElement
  dataset.theme = prefs.theme ?? (matchMedia(colorSchemeQuery).matches ? 'dark' : 'light')
  dataset.fontSize = prefs.fontSize
  dataset.measure = prefs.measure
}
