// The picture beside each goal. Until someone picks one, it follows the words
// they typed, in English or Swahili.

export const GOAL_ICONS = {
  target: "Target",
  barbell: "Exercise",
  "person-simple-run": "Running",
  "person-simple-walk": "Walking",
  bicycle: "Cycling",
  "person-simple-swim": "Swimming",
  "person-simple-tai-chi": "Stretching",
  "book-open": "Reading",
  "graduation-cap": "Studying",
  code: "Code",
  "pencil-line": "Writing",
  translate: "Languages",
  brain: "Mind",
  "paint-brush": "Art",
  "music-notes": "Music",
  camera: "Photos",
  "hands-praying": "Prayer",
  moon: "Night",
  bed: "Sleep",
  drop: "Water",
  carrot: "Healthy food",
  "cooking-pot": "Cooking",
  "cigarette-slash": "Quit smoking",
  "piggy-bank": "Saving money",
} as const

export type GoalIcon = keyof typeof GOAL_ICONS
export const isGoalIcon = (v: unknown): v is GoalIcon => typeof v === "string" && Object.keys(GOAL_ICONS).includes(v)

// The first match wins, so "no smoking" comes before anything else.
const words: [RegExp, GoalIcon][] = [
  [/smok|cigar|sigara/, "cigarette-slash"],
  [/push.?up|sit.?up|pull.?up|squat|plank|gym|workout|work out|exercis|lift|train|mazoezi/, "barbell"],
  [/swim|ogelea/, "person-simple-swim"],
  [/\brun|jog|kimbia/, "person-simple-run"],
  [/walk|steps|tembea/, "person-simple-walk"],
  [/cycl|bike|baiskeli/, "bicycle"],
  [/stretch|yoga/, "person-simple-tai-chi"],
  [/pray|quran|qur|bible|dhikr|church|sala\b|swala|maombi|kurani/, "hands-praying"],
  [/arabic|english|swahili|french|spanish|language|vocab|lugha|kiingereza/, "translate"],
  [/\bcod(e|ing)|program|commit|leetcode/, "code"],
  [/read|book|page|soma|kitabu/, "book-open"],
  [/study|learn|homework|revis|jifunze/, "graduation-cap"],
  [/writ|journal|diary|andika/, "pencil-line"],
  [/meditat|breath|mindful/, "brain"],
  [/draw|paint|sketch|chora/, "paint-brush"],
  [/music|guitar|piano|sing|imba/, "music-notes"],
  [/photo|video|film/, "camera"],
  [/water|drink|maji/, "drop"],
  [/fruit|vegetable|healthy|sugar|matunda/, "carrot"],
  [/cook|pika/, "cooking-pot"],
  [/sleep|bed|wake|lala/, "bed"],
  [/sav(e|ing)|money|akiba|pesa/, "piggy-bank"],
]
export const guessIcon = (name: string): GoalIcon => words.find(([test]) => test.test(name.toLowerCase()))?.[1] ?? "target"
