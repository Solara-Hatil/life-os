export default function Card({ title, children }) {
  return (
    <section className="rounded-3xl border border-line bg-card p-5">
      <h2 className="font-display text-xl mb-2">{title}</h2>
      {children}
    </section>
  )
}
