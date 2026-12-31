import { TABS } from '../folders.js'

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]">
      <div className="no-bar mx-auto flex max-w-3xl overflow-x-auto px-2">
        {TABS.map(([label, Icon]) => (
          <button key={label} aria-current={active === label ? 'page' : undefined}
            onClick={(e) => { onChange(label); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }) }}
            className={`flex min-w-20 flex-1 shrink-0 flex-col items-center gap-1 rounded-2xl py-2 my-1 text-xs ${active === label ? 'bg-accent' : 'opacity-70'}`}>
            <Icon size={20} />{label}
          </button>
        ))}
      </div>
    </nav>
  )
}
