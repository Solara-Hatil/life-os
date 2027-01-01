import { YearHero, Goals, DayMap, Moves, Evening, Sunday } from '../journey/Journey2.jsx'
import { Products, Measurements, VisionRows, SkinNotes, Inspo, Weekly } from '../life/Records.jsx'
import { PlannerEditor } from '../planner/Planner.jsx'
import { Breathe, ScreenBreak, Supplements, Workout, MoodMonth, Cycle } from '../life/Health.jsx'
import { Jars, MoneyMonth } from '../life/Money.jsx'
import { Meals, HomeCare, Spaces } from '../life/Home.jsx'
import { Badges, Learning, Shelf, Moments } from '../vision/Library.jsx'
import Collage from '../vision/Collage.jsx'
import { Bingo, Scenes, Trips } from '../vision/Boards.jsx'
import { Letters, Journal, Affirmations, Countdowns } from '../reflect/Mind.jsx'
import YearSetup from '../reflect/YearSetup.jsx'
import { Cover, Balance } from '../year/Journey.jsx'
import { NextMove, TopThree, Calendar } from '../year/Planning.jsx'
import { useStore } from '../../state/store.jsx'
import Habits from './Habits.jsx'
import { Bloom, Month } from './HabitViews.jsx'
import Pixels from './Pixels.jsx'
import Care from './Care.jsx'
import Challenges from './Challenges.jsx'
import Daily from './Daily.jsx'
import Focus from './Focus.jsx'
import Todos from './Todos.jsx'

// [id, name, component, folder]
export const MODULES = [
  ['goals', 'Big goals', Goals, 'Journey'],
  ['moves', 'Today’s moves', Moves, 'Journey'],
  ['evening', 'Evening check-out', Evening, 'Journey'],
  ['sunday', 'Sunday check-in', Sunday, 'Check-in'],
  ['visions', 'Vision rows', VisionRows, 'Dreams'],
  ['inspo', 'Inspo notes', Inspo, 'Dreams'],
  ['weekly', 'Weekly treatments and self-care', Weekly, 'Wellbeing'],
  ['products', 'Product expiry', Products, 'Wellbeing'],
  ['skinnotes', 'Skin notes', SkinNotes, 'Wellbeing'],
  ['measurements', 'Weekly measurements', Measurements, 'Wellbeing'],
  ['planner', '2027 Planner', PlannerEditor, 'Planner'],
  ['breathe', 'Breathe', Breathe, 'Wellbeing'],
  ['break', 'Screen Break', ScreenBreak, 'Wellbeing'],
  ['supplements', 'Supplements', Supplements, 'Wellbeing'],
  ['workout', 'Workout Week', Workout, 'Wellbeing'],
  ['cycle', 'Cycle Rhythm', Cycle, 'Wellbeing'],
  ['mood', 'Mood Month', MoodMonth, 'Mind'],
  ['money', 'Money Month', MoneyMonth, 'Money'],
  ['jars', 'Savings Jars', Jars, 'Money'],
  ['meals', 'Meal Plan', Meals, 'Life'],
  ['home', 'Home Care', HomeCare, 'Life'],
  ['spaces', 'My Spaces', Spaces, 'Life'],
  ['badges', 'Badges and streak', Badges, 'Journey'],
  ['learning', 'My Learning', Learning, 'Library'],
  ['shelf', 'Reading Shelf', Shelf, 'Library'],
  ['moments', 'Moments Jar', Moments, 'Mind'],
  ['collage', 'Vision collage', Collage, 'Dreams'],
  ['bingo', 'Year Bingo', Bingo, 'Dreams'],
  ['scenes', 'Living Scenes', Scenes, 'Dreams'],
  ['trips', 'Trip Cards', Trips, 'Dreams'],
  ['setup', 'Year Setup interview', YearSetup, 'Check-in'],
  ['affirm', 'Affirmations', Affirmations, 'Mind'],
  ['journal', 'Journal', Journal, 'Mind'],
  ['letters', 'Future letters', Letters, ['Mind', 'Journey']],
  ['countdowns', 'Countdowns', Countdowns, 'Planner'],
  ['cover', 'Year Cover', Cover, 'Journey'],
  ['glance', 'Year at a glance', YearHero, 'Journey'],
  ['balance', 'Flower of Life', Balance, 'Journey'],
  ['days', '365-day map', DayMap, 'Journey'],
  ['next', 'Next Move', NextMove, ['Planner', 'Journey']],
  ['top3', 'Top Three', TopThree, 'Planner'],
  ['calendar', 'Calendar', Calendar, ['Planner', 'Journey']],
  ['habits', 'Habit Tracker', Habits, 'Habits'],
  ['bloom', 'Habit Bloom', Bloom, 'Habits'],
  ['daily', 'Daily Tracker', Daily, ['Wellbeing', 'Journey']],
  ['focus', 'Focus Timer', Focus, ['Planner', 'Journey']],
  ['todos', 'Routine and To-Do', Todos, 'Planner'],
  ['month', 'Habit Month', Month, 'Habits'],
  ['pixels', 'Year in Pixels', Pixels, 'Habits'],
  ['care', 'Care Routines', Care, 'Wellbeing'],
  ['challenges', 'Challenges', Challenges, 'Habits'],
]

const JOURNEY = ['cover', 'glance', 'next', 'balance', 'days', 'calendar', 'daily', 'focus', 'goals', 'moves', 'evening', 'letters']
const rank = (id) => (JOURNEY.indexOf(id) + 1) || 99

export function Modules({ folder }) {
  const { data } = useStore()
  const list = MODULES.filter((m) => [].concat(m[3]).includes(folder) && !data.hidden[m[0]])
  if (folder === 'Journey') list.sort((a, b) => rank(a[0]) - rank(b[0]))
  if (!list.length) return <p className="rounded-3xl border border-line bg-card p-5">All modules here are switched off. Turn them on from the Hub.</p>
  return list.map(([id, , Module]) => <Module key={id} />)
}

export function Toggles() {
  const { data, set } = useStore()
  return (
    <details className="rounded-3xl border border-line bg-card p-5 print:hidden">
      <summary className="cursor-pointer font-display text-xl">Modules on/off</summary>
      {MODULES.map(([id, name]) => (
        <label key={id} className="flex min-h-10 items-center gap-3">
          <input type="checkbox" className="check" checked={!data.hidden[id]} onChange={(e) => set('hidden', { [id]: !e.target.checked })} />{name}
        </label>
      ))}
    </details>
  )
}
