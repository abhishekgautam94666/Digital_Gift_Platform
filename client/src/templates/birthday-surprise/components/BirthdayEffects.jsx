import { useEffect, useState } from 'react'

const EMOJI = ['💗', '💖', '🌸', '🎀', '✨', '💋']

// run=true hote hi hearts aur flowers upar udte hain
export default function BirthdayEffects({ run }) {
  const [items, setItems] = useState([])

  useEffect(() => {
    if (!run) return

    const timers = []

    for (let i = 0; i < 22; i++) {
      timers.push(setTimeout(() => {
        const id = Math.random()

        setItems((a) => [
          ...a,
          {
            id,
            e: EMOJI[i % 6],
            left: Math.random() * 95,
            d: 3 + Math.random() * 3,
          },
        ])

        timers.push(
          setTimeout(
            () => setItems((a) => a.filter((x) => x.id !== id)),
            6500
          )
        )
      }, i * 120))
    }

    return () => timers.forEach(clearTimeout)
  }, [run])

  return items.map((x) => (
    <div
      key={x.id}
      className="fl"
      style={{ left: `${x.left}vw`, '--d': `${x.d}s` }}
    >
      {x.e}
    </div>
  ))
}