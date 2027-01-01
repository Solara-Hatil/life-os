import { useEffect, useRef } from 'react'

const COLORS = ['#E8743B', '#F4EDE4', '#C8323C', '#E9A23B', '#F4EDE4']

// contained: fills its parent box. Otherwise it is the full-screen background.
export default function Pond({ paused, contained = false }) {
  const ref = useRef(null)
  const world = useRef(null)

  useEffect(() => {
    const canvas = ref.current, c = canvas.getContext('2d')
    const still = paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = canvas.clientWidth, h = canvas.clientHeight, frame, t = 0
    world.current ??= {
      fish: COLORS.map((color) => ({ color, x: Math.random() * w, y: Math.random() * h, a: Math.random() * 6 })),
      food: [], ripples: [],
    }
    const { fish, food, ripples } = world.current

    const draw = () => {
      c.clearRect(0, 0, w, h)
      t += 0.12
      for (const f of fish) {
        const target = food[0]
        const want = target ? Math.atan2(target.y - f.y, target.x - f.x) : f.a + Math.sin(t / 7 + f.x / 90) * 0.3
        f.a += Math.atan2(Math.sin(want - f.a), Math.cos(want - f.a)) * 0.05
        if (!still) {
          const speed = target ? 1.5 : 0.6
          f.x = (f.x + Math.cos(f.a) * speed + w) % w
          f.y = (f.y + Math.sin(f.a) * speed + h) % h
          if (target && Math.hypot(target.x - f.x, target.y - f.y) < 14) food.shift()
        }
        c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.fillStyle = f.color; c.globalAlpha = 0.85
        c.beginPath(); c.ellipse(0, 0, 22, 8, 0, 0, 7); c.fill()
        const tail = Math.sin(t * 2 + f.y) * 6
        c.beginPath(); c.moveTo(-18, 0); c.lineTo(-34, tail - 8); c.lineTo(-34, tail + 8); c.fill()
        c.restore()
      }
      c.fillStyle = '#D9B26F'
      for (const p of food) { c.beginPath(); c.arc(p.x, p.y, 3, 0, 7); c.fill() }
      c.strokeStyle = '#E8F6F4'
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]
        r.r += 1.5
        c.globalAlpha = Math.max(0, 1 - r.r / 80)
        c.beginPath(); c.arc(r.x, r.y, r.r, 0, 7); c.stroke()
        if (r.r > 80) ripples.splice(i, 1)
      }
      c.globalAlpha = 1
      if (!still) frame = requestAnimationFrame(draw)
    }

    const resize = () => {
      const dpr = Math.min(devicePixelRatio, 2)
      w = canvas.clientWidth; h = canvas.clientHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (still) draw()
    }
    const drop = (x, y) => {
      if (still) return
      ripples.push({ x, y, r: 2 }); food.push({ x, y })
      if (food.length > 12) food.shift()
    }
    const tap = (e) => {
      if (!contained && e.target.closest('button,input,select,textarea,label,summary,section,details,nav,header,canvas')) return
      const box = canvas.getBoundingClientRect()
      drop(e.clientX - box.left, e.clientY - box.top)
    }
    const feed = () => { for (let i = 0; i < 4; i++) drop(Math.random() * w, Math.random() * h) }
    const target = contained ? canvas : window
    const event = contained ? 'feed-showcase' : 'feed-koi'

    resize()
    if (!still) draw()
    const watcher = new ResizeObserver(resize)
    watcher.observe(canvas)
    target.addEventListener('pointerdown', tap); addEventListener(event, feed)
    return () => {
      cancelAnimationFrame(frame); watcher.disconnect()
      target.removeEventListener('pointerdown', tap); removeEventListener(event, feed)
    }
  }, [paused, contained])

  return <canvas ref={ref} aria-hidden="true" className={contained ? 'absolute inset-0 h-full w-full' : 'pointer-events-none fixed inset-0 -z-10 h-full w-full print:hidden'} />
}
