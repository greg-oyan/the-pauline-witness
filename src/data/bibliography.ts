import type { BibliographyWork, ConfidenceCitation } from './types'

export const bibliographyWorks: BibliographyWork[] = [
  {
    id: 'dunn-new-perspective',
    authors: ['James D. G. Dunn'],
    year: 1983,
    title: 'The New Perspective on Paul',
    publisher: 'Bulletin of the John Rylands University Library of Manchester',
    isbnOrDoi: '10.7227/BJRL.65.2.6',
    url: 'https://thinkingpacifism.net/wp-content/uploads/2022/01/dunn-j-22the-new-perspective-on-paul22-1983.pdf#page=13',
    status: 'verified',
    verificationNote: 'Read the printed pages in the scanned article; issue metadata confirmed on Manchester Hive.',
  },
  {
    id: 'westerholm-review',
    authors: ['Stephen Westerholm'],
    year: 2015,
    title: 'The New Perspective on Paul in Review',
    publisher: 'Direction',
    url: 'https://directionjournal.org/44/1/new-perspective-on-paul-in-review.html',
    openAccess: true,
    status: 'verified',
    verificationNote: 'Read numbered arguments 4–6 in the journal’s public text and checked its printed page markers.',
  },
  {
    id: 'lee-against-hays',
    authors: ['Jae Hyun Lee'],
    year: 2008,
    title: 'Against Richard B. Hays’s “Faith of Jesus Christ”',
    publisher: 'Journal of Greco-Roman Christianity and Judaism',
    url: 'https://www.jgrchj.net/volume5/JGRChJ5-3_Lee.pdf#page=29',
    openAccess: true,
    status: 'verified',
    verificationNote: 'Read the conclusion on printed pages 79–80 in the journal PDF.',
  },
  {
    id: 'dettwiler-ephesians',
    authors: ['Andreas Dettwiler'],
    year: 2020,
    title: 'Ephesians',
    publisher: 'T&T Clark Bloomsbury',
    url: 'https://archive-ouverte.unige.ch/unige:132883',
    status: 'verified',
    verificationNote: 'Read the opening of the published chapter (printed p. 11) in the University of Geneva repository’s public copy.',
  },
  {
    id: 'wright-dividing-wall',
    authors: ['Martin Samuel Wright'],
    year: 2018,
    title: 'Breaking Down the Dividing Wall: Ephesians and the Integrity of the Corpus Paulinum',
    publisher: 'Durham University (doctoral thesis)',
    url: 'https://etheses.durham.ac.uk/id/eprint/13000/1/Wright_-_Ephesians.pdf#page=129',
    openAccess: true,
    status: 'verified',
    verificationNote: 'Read printed page 108 (PDF page 129) in Durham’s institutional repository.',
  },
  {
    id: 'macgregor-resurrection',
    authors: ['Kirk R. MacGregor'],
    year: 2006,
    title: '1 Corinthians 15:3b–6a, 7 and the Bodily Resurrection of Jesus',
    publisher: 'Journal of the Evangelical Theological Society',
    url: 'https://etsjets.org/wp-content/uploads/2010/06/files_JETS-PDFs_49_49-2_JETS_49-2_225-234_MacGregor.pdf#page=2',
    openAccess: true,
    status: 'verified',
    verificationNote: 'Read printed page 226 in the society’s publicly indexed journal PDF.',
  },
  {
    id: 'johnson-timothy',
    authors: ['Luke Timothy Johnson'],
    year: 2001,
    title: 'The First and Second Letters to Timothy',
    publisher: 'Doubleday (Anchor Bible)',
    url: 'https://yalebooks.yale.edu/book/9780300139884/the-first-and-second-letters-to-timothy/',
    status: 'pending-verification',
    verificationNote: 'Publisher and an Andrews University journal review substantiate the position; verify the exact pages directly in the Anchor Bible edition.',
  },
  {
    id: 'barth-ephesians',
    authors: ['Markus Barth'],
    year: 1974,
    title: 'Ephesians 1–3',
    publisher: 'Doubleday (Anchor Bible)',
    url: 'https://yalebooks.yale.edu/book/9780300140712/ephesians-1-3/',
    status: 'pending-verification',
    verificationNote: 'Publisher describes the argument; verify the pages in the original edition rather than transferring page numbers from a secondary citation.',
  },
  {
    id: 'hoehner-ephesians',
    authors: ['Harold W. Hoehner'],
    year: 2002,
    title: 'Ephesians: An Exegetical Commentary',
    publisher: 'Baker Academic',
    isbnOrDoi: '9780801026140',
    url: 'https://bakeracademic.com/products/9780801026140_ephesians',
    status: 'pending-verification',
    verificationNote: 'Publisher and published reviews substantiate the position; confirm page numbers in the print introduction.',
  },
  {
    id: 'hays-faith-of-jesus',
    authors: ['Richard B. Hays'],
    year: 2002,
    title: 'The Faith of Jesus Christ: The Narrative Substructure of Galatians 3:1–4:11 (2nd ed.)',
    publisher: 'Eerdmans',
    isbnOrDoi: '9780802849571',
    url: 'https://www.eerdmans.com/9780802849571/the-faith-of-jesus-christ/',
    status: 'pending-verification',
    verificationNote: 'The Notre Dame catalog dates the second edition to 2002; the publisher lists 2001 as the publication date. Confirm the edition’s date and pages from the copy being cited.',
  },
  {
    id: 'campbell-deliverance',
    authors: ['Douglas A. Campbell'],
    year: 2013,
    title: 'The Deliverance of God: An Apocalyptic Rereading of Justification in Paul',
    publisher: 'Eerdmans',
    isbnOrDoi: '9780802870735',
    url: 'https://www.eerdmans.com/9780802870735/the-deliverance-of-god/',
    status: 'pending-verification',
    verificationNote: 'Publisher identifies this paperback and position; confirm the pages in that edition.',
  },
]

const dunn = 'Dunn reads the denial of justification by works of law in Galatians 2:16 against the Jerusalem and Antioch disputes. Circumcision and food laws were covenant practices that publicly marked Jewish identity.'
const westerholm = 'Westerholm argues that the issue is God’s declaration that sinners are righteous, not merely the terms of table fellowship. Galatians 2:21 and 3:10–22 extend Paul’s denial to what the law as a whole can accomplish, not just to its boundary markers.'
const lee = 'Lee argues that Galatians 2:16 and 3:6 contrast believers’ act of trusting with works of law. On this reading, “faith in Jesus Christ” addresses the Galatian dispute more directly than a contrast between human works and Jesus’s faithful action.'
const dettwiler = 'Dettwiler argues that the relationship with Colossians and cumulative shifts in the portrayal of Paul, Christology, Torah and marriage favor composition in a Pauline school; no single feature is decisive.'
const macgregor = 'MacGregor identifies the received-and-delivered frame and unusual diction as evidence for an inherited formula. He reports agreement on a core in 15:3b–5, while the extent and place of transmission remain debated.'
const johnson = 'Johnson argues that treating the Pastorals as a single composition obscures their differences. Read as distinct letters to Paul’s delegate, 1 Timothy can be understood as a mandate and 2 Timothy as a personal exhortation, without assuming a common pseudonymous author.'

export const confidenceCitations: ConfidenceCitation[] = [
  { id: 'justification-dunn', targetType: 'evidence-card', targetId: 'ev-justification-by-faith', workId: 'dunn-new-perspective', pages: '107–108', stance: 'supporting', summary: dunn, status: 'verified' },
  { id: 'works-of-law-dunn', targetType: 'source-note', targetId: 'src-works-of-law', workId: 'dunn-new-perspective', pages: '107–108', stance: 'supporting', summary: dunn, status: 'verified' },
  { id: 'justification-westerholm', targetType: 'evidence-card', targetId: 'ev-justification-by-faith', workId: 'westerholm-review', pages: '10–11', stance: 'nuancing', summary: westerholm, status: 'verified' },
  { id: 'works-of-law-westerholm', targetType: 'source-note', targetId: 'src-works-of-law', workId: 'westerholm-review', pages: '10–11', stance: 'dissenting', summary: westerholm, status: 'verified' },
  { id: 'justification-lee', targetType: 'evidence-card', targetId: 'ev-justification-by-faith', workId: 'lee-against-hays', pages: '79–80', stance: 'dissenting', summary: lee, status: 'verified' },
  { id: 'faith-lee', targetType: 'source-note', targetId: 'src-justification-faith-language', workId: 'lee-against-hays', pages: '79–80', stance: 'nuancing', summary: lee, status: 'verified' },
  { id: 'ephesians-case-dettwiler', targetType: 'authenticity-case', targetId: 'ephesians-vs-undisputed', workId: 'dettwiler-ephesians', pages: '11', stance: 'supporting', summary: dettwiler, status: 'verified' },
  { id: 'ephesians-corpus-dettwiler', targetType: 'corpus-entry', targetId: 'ephesians', workId: 'dettwiler-ephesians', pages: '11', stance: 'supporting', summary: dettwiler, status: 'verified' },
  { id: 'ephesians-style-dettwiler', targetType: 'source-note', targetId: 'src-ephesians-style', workId: 'dettwiler-ephesians', pages: '11', stance: 'supporting', summary: dettwiler, status: 'verified' },
  { id: 'ephesians-grace-wright', targetType: 'evidence-card', targetId: 'ev-ephesians-grace-language', workId: 'wright-dividing-wall', pages: '108', stance: 'dissenting', summary: 'Wright reads Ephesians 2:8–10 alongside 2:11–22 and Romans 3. The Jew–Gentile context keeps Torah works in view even as the passage makes a broader claim that no good work originates with us.', status: 'verified' },
  { id: 'resurrection-macgregor', targetType: 'evidence-card', targetId: 'ev-resurrection-tradition', workId: 'macgregor-resurrection', pages: '226', stance: 'supporting', summary: macgregor, status: 'verified' },
  { id: 'resurrection-note-macgregor', targetType: 'source-note', targetId: 'src-1cor-15-tradition', workId: 'macgregor-resurrection', pages: '226', stance: 'nuancing', summary: macgregor, status: 'verified' },
  { id: '1timothy-johnson', targetType: 'corpus-entry', targetId: '1timothy', workId: 'johnson-timothy', pages: '', stance: 'dissenting', summary: johnson, status: 'pending-verification' },
  { id: '2timothy-johnson', targetType: 'corpus-entry', targetId: '2timothy', workId: 'johnson-timothy', pages: '', stance: 'dissenting', summary: johnson, status: 'pending-verification' },
  { id: 'pastoral-vocabulary-johnson', targetType: 'source-note', targetId: 'src-pastoral-vocabulary', workId: 'johnson-timothy', pages: '', stance: 'dissenting', summary: johnson, status: 'pending-verification' },
  { id: 'ephesians-case-barth', targetType: 'authenticity-case', targetId: 'ephesians-vs-undisputed', workId: 'barth-ephesians', pages: '', stance: 'dissenting', summary: 'Barth argues for Pauline authorship on cumulative grounds, weighing vocabulary, style and Jewish context together with parallels to the undisputed letters. He reads the church language as social reconciliation rather than evidence of a later institutional church.', status: 'pending-verification' },
  { id: 'ephesians-case-hoehner', targetType: 'authenticity-case', targetId: 'ephesians-vs-undisputed', workId: 'hoehner-ephesians', pages: '', stance: 'dissenting', summary: 'Hoehner argues that sparse personal greetings do not exclude Paul: undisputed letters can also omit them. He contends that parallels with Colossians do not require a later imitator if both letters can be attributed to Paul.', status: 'pending-verification' },
  { id: 'faith-hays', targetType: 'source-note', targetId: 'src-justification-faith-language', workId: 'hays-faith-of-jesus', pages: '', stance: 'nuancing', summary: 'Hays reads the faith language within Galatians’ narrative rather than deciding the question by grammar alone. In his reading Jesus’s faithful action makes the promise available to believers.', status: 'pending-verification' },
  { id: 'justification-campbell', targetType: 'evidence-card', targetId: 'ev-justification-by-faith', workId: 'campbell-deliverance', pages: '', stance: 'dissenting', summary: 'Campbell challenges both traditional and New Perspective readings when they assume a contract that individuals meet. He proposes a noncontractual reading in which God’s saving action in Christ delivers people from captivity.', status: 'pending-verification' },
]

const worksById = new Map(bibliographyWorks.map((work) => [work.id, work]))

function bibliographyEntries(previewDrafts = false) {
  return confidenceCitations.flatMap((citation) => {
    const work = worksById.get(citation.workId)
    if (!work) return []
    const pending = citation.status !== 'verified' || work.status !== 'verified' || !citation.pages.trim()
    return pending && !previewDrafts ? [] : [{ citation, work, pending }]
  })
}

export function getVerifiedBibliography() {
  return bibliographyEntries().map(({ citation, work }) => ({ citation, work }))
}

export function getCitationsFor(targetType: ConfidenceCitation['targetType'], targetId: string, previewDrafts = false) {
  return bibliographyEntries(previewDrafts).filter(({ citation }) => citation.targetType === targetType && citation.targetId === targetId)
}
