import Card from '../../components/Card.jsx'
import AddRow from '../../components/AddRow.jsx'
import { useStore } from '../../state/store.jsx'
import { Balance } from '../year/Journey.jsx'

const STEPS = ['2026 review', 'Life areas', 'Big dreams', 'Habits', 'Your real week']
const REVIEW = [['proud', 'What are you proud of from 2026?'], ['hard', 'What was hard?'], ['keep', 'What will you carry into 2027?']]

export default function YearSetup() {
  const { data, set } = useStore()
  const { step, review, dreams, week } = data.setup
  const go = (n) => set('setup', { step: n })
  const box = (label, value, onChange) => (
    <label key={label} className="mb-3 block">{label}
      <textarea className="field mt-1 w-full py-2" rows="3" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
    </label>
  )
  const finished = step >= STEPS.length
  return (
    <>
      <Card title={finished ? 'Your year is set up' : `${step + 1} of ${STEPS.length}: ${STEPS[step]}`}>
        {step === 0 && REVIEW.map(([key, q]) => box(q, review[key], (v) => set('setup', { review: { ...review, [key]: v } })))}
        {step === 1 && <p>Score each area from 0 to 10 as it feels today.</p>}
        {step === 2 && box('What do you dream of for 2027?', dreams, (v) => set('setup', { dreams: v }))}
        {step === 3 && (
          <>
            <p>These are in your Habit Tracker. Add any you want.</p>
            <ul className="my-2 list-disc pl-5">{data.habits.map((h) => <li key={h.id}>{h.name}</li>)}</ul>
            <AddRow placeholder="New habit" onAdd={(name) => set('habits', [...data.habits, { id: String(Date.now()), name }])} />
          </>
        )}
        {step === 4 && box('What does a real week look like? Work, study, rest, fixed times.', week, (v) => set('setup', { week: v }))}
        {finished && <p>Your answers are saved. You can go back and edit them any time.</p>}
      </Card>
      {step === 1 && <Balance />}
      <div className="flex gap-2">
        <button className="pill disabled:opacity-40" disabled={step === 0} onClick={() => go(step - 1)}>Back</button>
        {!finished && <button className="pill !bg-accent" onClick={() => go(step + 1)}>{step === STEPS.length - 1 ? 'Finish' : 'Next'}</button>}
        {finished && <button className="pill" onClick={() => go(0)}>Review answers</button>}
      </div>
    </>
  )
}
