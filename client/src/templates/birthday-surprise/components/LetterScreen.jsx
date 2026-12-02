import Screen from './ScreenShell.jsx'
import Polaroid from './Polaroid.jsx'

export default function LetterScreen({ data, onNext }) {
  return (
    <Screen bg="pl">
      <div className="corner" style={{ left: 30, top: 10, fontSize: '2rem' }}>💗💗</div>

      <div className="stack">
        <Polaroid id="l1" label="photo" rotate={-4} />
        <Polaroid id="l2" label="photo" rotate={3} large style={{ marginTop: -18 }} />
        <span style={{ fontSize: '4.5rem' }}>🎂</span>
      </div>

      <div className="lb">{data.text.letter}</div>

      <button className="nx r" onClick={onNext}>
        {data.text.next}
      </button>
    </Screen>
  )
}