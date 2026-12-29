# Project notes

An editorial reconstruction of Paul's authentic teaching from the strongest textual evidence.

## Development

See the [README](../README.md#run-it-locally) for setup. This is a static React + Vite + TypeScript site, GitHub Pages compatible. It has no backend or external database. The editorial content is in `src/data/`; passage data is in `public/data/`.

## Validation

```bash
npm run typecheck
npm run build
npm run preview
```

## Deployment

The Vite config sets `base: './'` and the router uses `HashRouter`, so the build can be served
from any subpath (including `https://<user>.github.io/the-pauline-witness/`).

```bash
npm run build
# then publish ./dist as the Pages source
```

## Content philosophy

- Distinguish text, interpretation, and confidence level.
- Mark uncertain content explicitly via the confidence badge.
- Cite chapter and verse. Passage comparison uses the public-domain World English Bible Classic and the licensed SBL Greek New Testament. See [third-party licenses](../THIRD_PARTY_LICENSES.md).
- Tone is editorial and restrained: not devotional, not gimmicky.

## Structure

- `src/data/`: typed content: corpus, letters, themes, evidence cards, authenticity case, caricatures, source notes.
- `src/pages/`: routed views.
- `src/components/`: `Layout`, `EvidenceCard`, `SourceDrawer`, `ConfidenceBadge`.

## Who it’s for

Readers, students, and study groups who want to compare the textual evidence for Paul’s
teaching and the attribution of the letters.

## Earlier screenshot

![The opening page of The Pauline Witness](screenshot-home.png)

## Testing & CI

Use Node.js 22 as in CI and install dependencies with `npm ci`.

```bash
npm run typecheck
npm test
npm run build
npx playwright install --with-deps chromium
npm run test:e2e
npm audit --omit=dev --audit-level=high
```

CI runs these checks on pull requests and pushes to `main`. Playwright checks the
production preview, including legacy hash URLs, keyboard navigation, axe accessibility,
and a mobile performance budget for the home heading. TypeScript is the static check.

## Limits

This site is an editorial reading guide, not a substitute for reading the letters or
consulting the scholarship. Confidence labels are qualitative judgments, not probabilities.
The site has no accounts. Reading preferences are saved in this browser; search and filters only last while the page is
open. A loaded page remains readable if the connection drops, but the site does not cache a
full copy for offline reloads.
