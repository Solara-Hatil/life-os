// Every piece of saved data starts here. Later milestones add keys.
export const defaults = {
  tab: 'Hub',
  look: { theme: 'bordeaux', pond: false, paused: false, colors: {}, bg: {}, sleek: false },
  header: { auto: true, period: 'Morning', mood: 'Rain' },
  habits: [
    { id: 'water', name: 'Drink water' }, { id: 'skin', name: 'Skincare' },
    { id: 'sleep', name: 'Sleep 7–8h' }, { id: 'gratitude', name: 'Gratitude' },
  ],
  habitLog: {}, // { '2027-01-01': { habitId: true } }
  water: {}, // { '2027-01-01': 3 }
  todos: [],
  routines: {
    morning: [{ id: 'm1', text: 'Make the bed' }, { id: 'm2', text: 'Cleanser and sunscreen' }],
    night: [{ id: 'n1', text: 'Cleanse and moisturize' }, { id: 'n2', text: 'Plan tomorrow' }],
  },
  routineLog: {},
  cover: { title: 'The year I build my life', word: '' },
  tracked: {}, top: {}, notes: {},
  areas: { Health: 5, Career: 5, Learning: 5, Money: 5, Faith: 5, Relationships: 5, Fun: 5, Growth: 5 },
  next: { text: '', endsAt: 0, done: 0 },
  setup: { step: 0, review: {}, dreams: '', week: '' },
  letters: [], journal: {}, countdowns: [],
  affirmations: [{ id: 'a1', text: 'I am becoming the doctor I hoped to be.' }, { id: 'a2', text: 'Small steps count.' }],
  collage: [], scenes: [], trips: [],
  bingo: { texts: {}, done: {} },
  courses: [], ceHours: 0, books: [], moments: [],
  money: { currency: 'EGP', target: '' }, entries: [],
  jars: [{ id: 'emergency', name: 'Emergency fund', saved: '', target: '' }],
  meals: {}, chores: [], spaces: [],
  supplements: [], supplementLog: {}, workouts: {}, workoutDone: {},
  walking: {}, walkGoal: '', cycle: [],
  planner: { quarters: {}, months: {}, goals: {}, reflections: {} },
  products: [], measurements: [], visions: [], skinNotes: '', inspo: '',
  weekly: { treatments: [{ id: 't1', text: 'Hair mask' }], selfcare: [{ id: 's1', text: 'One quiet hour' }] },
  weeklyLog: {},
  goals: [], moves: {}, mornings: {}, lightDays: {}, wins: {}, checkins: {}, gcalClientId: '',
  weekTop: {}, thirty: { start: '', tasks: [], log: {} }, resets: { picked: [], done: {}, running: null },
  plants: [],
  hidden: {}, // module id -> true when switched off
  pixels: {}, pours: {}, sleep: {}, movement: {}, careLog: {},
  care: {
    hair: [{ id: 'h1', text: 'Oil or mask' }], face: [{ id: 'f1', text: 'Sunscreen' }],
    body: [{ id: 'b1', text: 'Moisturize' }], full: [{ id: 'u1', text: 'Exfoliate' }],
  },
  challenges: [{ id: 'c1', name: 'Move every day', done: [] }],
  focus: { minutes: 25, endsAt: 0 },
}
