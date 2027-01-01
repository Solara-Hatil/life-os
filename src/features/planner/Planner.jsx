import { createPortal } from 'react-dom'
import Card from '../../components/Card.jsx'
import { useStore } from '../../state/store.jsx'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const QUARTERS = ['Q1: Jan–Mar', 'Q2: Apr–Jun', 'Q3: Jul–Sep', 'Q4: Oct–Dec']
const PROMPTS = ['What am I most proud of?', 'What did I learn?', 'What was hardest, and what helped?', 'Who made this year better?', 'What will I carry into 2028?']
const ROWS = 10

export function PlannerEditor() {
  const { data, set } = useStore()
  const { quarters, months, goals, reflections } = data.planner
  const box = (section, key, label, value) => (
    <label key={section + key} className="mt-2 block text-sm">{label}
      <textarea className="field w-full py-2" rows="2" value={value ?? ''} onChange={(e) => set('planner', { [section]: { ...data.planner[section], [key]: e.target.value } })} />
    </label>
  )
  const group = (title, children) => <details className="border-t border-line py-2"><summary className="cursor-pointer py-1">{title}</summary>{children}</details>
  return (
    <Card title="2027 Planner">
      {group('Quarter milestones', QUARTERS.map((q, i) => box('quarters', i, q, quarters[i])))}
      {group('Month by month', MONTHS.map((m, i) => box('months', i, m, months[i])))}
      {group('Annual goals and action steps', Array.from({ length: ROWS }, (_, i) => (
        <fieldset key={i} className="mt-3">
          <legend className="text-sm">Goal {i + 1}</legend>
          {[['goal', 'Goal'], ['steps', 'Action steps'], ['by', 'By when']].map(([k, label]) => (
            <input key={k} className="field mt-1 w-full" aria-label={`Goal ${i + 1}: ${label}`} placeholder={label}
              value={goals[`${i}${k}`] ?? ''} onChange={(e) => set('planner', { goals: { ...goals, [`${i}${k}`]: e.target.value } })} />
          ))}
        </fieldset>
      )))}
      {group('Year-end reflection', PROMPTS.map((p, i) => box('reflections', i, p, reflections[i])))}
      <button className="pill !bg-accent mt-3" onClick={() => window.print()}>Print planner / Save as PDF</button>
    </Card>
  )
}

// Hidden on screen. This is the only thing that prints.
export function PrintSheet() {
  const { data } = useStore()
  const { quarters, months, goals, reflections } = data.planner
  return createPortal(
    <div id="print-sheet">
      <section>
        <h1>{data.cover.title || 'My 2027'}</h1>
        <p>2027{data.cover.word && ` · Word of the year: ${data.cover.word}`}</p>
        {QUARTERS.map((q, i) => <div key={q} className="box" style={{ height: '52mm' }}><h3>{q}</h3>{quarters[i]}</div>)}
      </section>
      <section>
        <h2>Month by month</h2>
        <table><tbody>{MONTHS.map((m, i) => <tr key={m} style={{ height: '20mm' }}><th style={{ width: '28mm' }}>{m}</th><td><div className="clip">{months[i]}</div></td></tr>)}</tbody></table>
      </section>
      <section>
        <h2>Annual goals and action steps</h2>
        <table>
          <thead><tr><th style={{ width: '32%' }}>Goal</th><th>Action steps</th><th style={{ width: '18%' }}>By when</th></tr></thead>
          <tbody>{Array.from({ length: ROWS }, (_, i) => <tr key={i} style={{ height: '22mm' }}>{['goal', 'steps', 'by'].map((k) => <td key={k}><div className="clip">{goals[`${i}${k}`]}</div></td>)}</tr>)}</tbody>
        </table>
      </section>
      <section>
        <h2>365-day habit sheet</h2>
        <p>Habit: ______________________</p>
        <table className="grid365">
          <thead><tr><th />{MONTHS.map((m) => <th key={m}>{m.slice(0, 3)}</th>)}</tr></thead>
          <tbody>{Array.from({ length: 31 }, (_, d) => (
            <tr key={d}><th>{d + 1}</th>{MONTHS.map((m, i) => <td key={m} className={new Date(2027, i, d + 1).getMonth() === i ? '' : 'none'} />)}</tr>
          ))}</tbody>
        </table>
      </section>
      <section>
        <h2>Year-end reflection</h2>
        {PROMPTS.map((p, i) => <div key={p} className="box" style={{ height: '46mm' }}><h3>{p}</h3>{reflections[i]}</div>)}
      </section>
    </div>,
    document.body,
  )
}
