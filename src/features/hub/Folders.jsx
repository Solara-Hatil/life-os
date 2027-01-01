import { FOLDERS } from '../../folders.js'
import { useStore } from '../../state/store.jsx'
import { useToday } from '../../state/dates.js'

const SKINS = ['croc', 'zebra', 'leopard', 'cow', 'dots']

export default function Folders({ onOpen }) {
  const { data } = useStore()
  const today = useToday()
  const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
  const labels = {
    Planner: count(data.todos.filter((t) => !t.done).length, 'open task'),
    Journey: count(Object.values(data.tracked).filter(Boolean).length, 'day') + ' tracked',
    Dreams: count(data.collage.length, 'photo'),
    Habits: `${data.habits.filter((h) => data.habitLog[today]?.[h.id]).length} of ${data.habits.length} today`,
    Wellbeing: `${data.water[today] ?? 0} of 8 glasses`,
    Money: count(data.jars.length, 'jar'),
    Mind: count(data.moments.length, 'moment'),
    Life: count(data.spaces.length, 'space'),
    'Check-in': `${Math.min(data.setup.step, 5)} of 5 steps`,
    Coach: 'Coming later',
    Library: count(data.books.length, 'book'),
  }
  return (
    <section>
      <p className="eyebrow">Your folders</p>
      <div className="grid grid-cols-3 gap-x-3 gap-y-5 pt-3 sm:grid-cols-4">
        {FOLDERS.map(([name], i) => (
          <button key={name} onClick={() => onOpen(name)} className="min-w-0 text-center">
            <span className={`folder skin-${SKINS[i % SKINS.length]}`} />
            <b className="mt-2 block text-sm">{name}</b>
            <small className="block truncate opacity-70">{labels[name]}</small>
          </button>
        ))}
      </div>
    </section>
  )
}
