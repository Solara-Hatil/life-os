import { House, Route, Sparkles, CircleCheck, ClipboardCheck, MessageCircle, BookOpen, NotebookPen, HeartPulse, Wallet, Brain, Leaf } from 'lucide-react'

export const FOLDERS = [
  ['Planner', NotebookPen], ['Journey', Route], ['Dreams', Sparkles], ['Habits', CircleCheck],
  ['Wellbeing', HeartPulse], ['Money', Wallet], ['Mind', Brain], ['Life', Leaf],
  ['Check-in', ClipboardCheck], ['Coach', MessageCircle, 'a later milestone'], ['Library', BookOpen],
]
export const TABS = [['Hub', House], ...['Journey', 'Dreams', 'Habits', 'Check-in', 'Coach', 'Library'].map((n) => FOLDERS.find((f) => f[0] === n))]
