type ChangeView = { text: string; status: 'proposed' | 'approved' }

export const changeViews: Readonly<Partial<Record<string, ChangeView>>> = {
  'ev-justification-by-faith': {
    text: 'Reassess the claim if the argument of Galatians 2–3 or Romans 3–4 can be shown to require Torah observance for Gentile believers, or if contemporary usage and the immediate context consistently favor human trust over Christ’s faithfulness in the disputed phrases.',
    status: 'proposed',
  },
  'ev-israel-not-rejected': {
    text: 'Reassess this reading if Romans 11 can be shown to change the referent of Israel from Paul’s Jewish kin to the Gentile-inclusive church in its denial of rejection or its final promise.',
    status: 'proposed',
  },
  'ev-creation-groans': {
    text: 'Give this reading less weight if usage contemporary with Paul shows that creation in Romans 8 refers only to people, and that the redemption of the body there denotes release from embodiment rather than its renewal.',
    status: 'proposed',
  },
  'ev-gentile-inclusion': {
    text: 'Revise the distinction if the rhetorical audience of Galatians 5 can be shown to include already-circumcised Jews as targets of the same prohibition, or if an undisputed letter requires Jewish believers to abandon the practice for their children.',
    status: 'proposed',
  },
  'ev-grace-and-ethics': {
    text: 'Reassess the claim if the structure of Romans 6 permits the conduct Paul raises as an objection, or if the undisputed letters treat their instructions for life in the Spirit as optional for the communities they address.',
    status: 'proposed',
  },
  'ev-resurrection-tradition': {
    text: 'Revise the proposed extent or date if independent early testimony places the formula later, or if its wording, seams and transmission language better fit Pauline composition than an inherited formula.',
    status: 'proposed',
  },
  'ev-spiritual-body': {
    text: 'Reassess the inference of bodily continuity if close parallels in contemporary Greek show that Paul’s contrast in 1 Corinthians 15 ordinarily distinguishes immaterial and material existence, and that sense explains his seed analogy and resurrection language.',
    status: 'proposed',
  },
  'ev-body-of-christ': {
    text: 'Narrow the anti-hierarchical reading if the argument of 1 Corinthians 12 uses the weaker members’ greater honor to preserve fixed ranks, or if its ordering of gifts can be shown to assign enduring authority over other members.',
    status: 'proposed',
  },
  'ev-ephesians-cosmic-church': {
    text: 'Reassess the difference in emphasis if matched comparisons show that undisputed letters use singular assembly language with a comparably universal scope, or that the key instances in Ephesians are addressed to a local assembly alone.',
    status: 'proposed',
  },
  'ev-ephesians-grace-language': {
    text: 'Give the continuity reading more weight if the sequence from Ephesians 2:8–10 to 2:11–22 identifies the excluded works specifically as Torah observance, with verbal and argumentative parallels that explain the wording better than a general contrast with human effort.',
    status: 'proposed',
  },
}
