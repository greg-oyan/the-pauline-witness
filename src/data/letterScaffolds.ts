import { corpusById } from './corpus'
import { letters } from './letters'
import type { LetterId, LetterPage } from './types'

type LetterScaffold = LetterPage & { status: 'proposed' }
type Section = [range: string, heading: string, summary: string]

function scaffold(id: LetterId, occasion: string, centralQuestion: string, literaryShape: string, sections: Section[]): LetterScaffold {
  return {
    id, title: corpusById[id].title, status: 'proposed', occasion, centralQuestion, literaryShape,
    keyPassages: sections.map(([ref]) => ({ ref })),
    sections: sections.map(([passageRange, heading, summary]) => ({ passageRange, heading, summary })),
    themeIds: [], claimIds: [], sourceIds: [],
  }
}

export const letterScaffolds: LetterScaffold[] = [
  scaffold('2corinthians',
    'The greeting names Paul and Timothy and addresses Corinth and the wider region of Achaia (1:1).',
    'How do distress and generosity shape the relationship between Paul and the assemblies?',
    'An opening blessing about consolation precedes a later appeal for the collection.',
    [
      ['2 Corinthians 1:3–7', 'Consolation in affliction', 'The blessing connects receiving comfort with being able to comfort others.'],
      ['2 Corinthians 8:1–5', 'An example of generosity', 'The assemblies of Macedonia give despite their poverty.'],
    ]),
  scaffold('philippians',
    'The writer refers to imprisonment and says his circumstances have helped spread the message (1:12–14).',
    'How does the letter relate Christ’s humility to the life of the assembly?',
    'News of imprisonment is followed by an appeal about common life; the closing thanks acknowledges material support.',
    [
      ['Philippians 2:5–11', 'Humility and exaltation', 'The passage moves from Christ’s humility and death to his exaltation.'],
      ['Philippians 4:14–18', 'A gift acknowledged', 'The writer recalls the Philippians’ support and receipt of their gift through Epaphroditus.'],
    ]),
  scaffold('1thessalonians',
    'Paul, Silvanus, and Timothy address the Thessalonian assembly and open with thanks (1:1–3).',
    'What comfort does the letter offer readers grieving the dead?',
    'Thanksgiving and recollection give way to instruction and mutual encouragement.',
    [
      ['1 Thessalonians 1:1–3', 'Opening thanks', 'The senders recall the assembly’s faith, love, and hope.'],
      ['1 Thessalonians 4:13–18', 'Hope and grief', 'The dead in Christ are included in the hope of the Lord’s coming.'],
    ]),
  scaffold('philemon',
    'The writer identifies himself as a prisoner and appeals to Philemon on behalf of Onesimus (1:1, 10).',
    'What does the appeal ask Philemon to change in his relationship with Onesimus?',
    'A greeting and thanksgiving introduce a personal appeal, followed by greetings and a blessing.',
    [
      ['Philemon 1:8–16', 'An appeal rather than a command', 'The writer asks that Onesimus be received as more than a slave, as a brother.'],
      ['Philemon 1:17–19', 'Welcome and obligation', 'The writer asks Philemon to receive Onesimus as he would the writer and offers to cover any debt.'],
    ]),
  scaffold('colossians',
    'The opening addresses believers in Colossae and names Paul and Timothy (1:1–2).',
    'How does the portrait of Christ inform the letter’s instructions for shared life?',
    'An opening portrait of Christ precedes instructions about how the community should live.',
    [
      ['Colossians 1:15–20', 'Christ and creation', 'The passage presents Christ in relation to creation, the assembly, and reconciliation.'],
      ['Colossians 3:12–17', 'Life together', 'The readers are urged toward compassion, forgiveness, love, and thanksgiving.'],
    ]),
  scaffold('2thessalonians',
    'The letter addresses the Thessalonian assembly and responds to alarm about the Day of the Lord (1:1; 2:1–3).',
    'What grounds does the letter give for resisting alarm about the Day?',
    'Thanksgiving for endurance precedes correction about the Day and instruction about work.',
    [
      ['2 Thessalonians 2:1–4', 'A claim about the Day', 'The letter cautions against reports that the Day has already arrived and describes events that must precede it.'],
      ['2 Thessalonians 3:10–12', 'Quiet work', 'The letter urges those who are unwilling to work to earn their own living.'],
    ]),
  scaffold('1timothy',
    'The letter depicts Timothy remaining in Ephesus to address competing teaching (1:3–4).',
    'How are teaching and the conduct of leaders connected?',
    'Instructions about teaching and communal order include qualifications for leaders and advice about wealth.',
    [
      ['1 Timothy 3:1–13', 'Overseers and deacons', 'The qualifications include character and conduct in the household.'],
      ['1 Timothy 6:17–19', 'The responsibilities of wealth', 'Those with wealth are urged to share rather than place their hope in riches.'],
    ]),
  scaffold('2timothy',
    'The writer addresses Timothy and speaks of himself as a prisoner (1:2, 8).',
    'How does the letter connect endurance with passing on what Timothy has learned?',
    'Personal exhortations about endurance and teaching lead into farewell language and requests.',
    [
      ['2 Timothy 1:6–8', 'Enduring hardship', 'Timothy is urged to renew his gift and not be ashamed of the testimony or the prisoner.'],
      ['2 Timothy 4:6–8', 'An approaching departure', 'The writer uses images of a contest and a completed race to look back on his course.'],
    ]),
  scaffold('titus',
    'The letter depicts Titus in Crete, charged with appointing elders and putting unfinished matters in order (1:5).',
    'How does the letter connect grace with its instructions about conduct?',
    'Qualifications for leaders precede instructions for different groups and an appeal to God’s mercy.',
    [
      ['Titus 1:5–9', 'Appointing elders', 'The instructions connect character, household responsibilities, and sound teaching.'],
      ['Titus 2:11–14', 'Grace and conduct', 'Grace is presented as both bringing salvation and teaching readers how to live.'],
    ]),
  scaffold('hebrews',
    'The work begins without naming a sender and closes by describing itself as an exhortation (1:1–2; 13:22).',
    'How does the portrayal of Jesus as high priest support the appeal to persevere?',
    'Exposition about Jesus is woven together with encouragement, warning, and a letter-like close.',
    [
      ['Hebrews 4:14–16', 'A high priest who sympathizes', 'Readers are urged to hold to their confession and approach God for help.'],
      ['Hebrews 10:23–25', 'Holding to hope together', 'The exhortation connects steadfast hope with meeting and encouraging one another.'],
    ]),
]

export function getLetterPage(id: string | undefined, previewDrafts = false) {
  return letters.find((letter) => letter.id === id)
    ?? (previewDrafts ? letterScaffolds.find((letter) => letter.id === id && letter.status === 'proposed') : undefined)
}
