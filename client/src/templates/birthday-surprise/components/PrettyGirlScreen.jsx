import Screen from './ScreenShell.jsx'
import Sticker from './Sticker.jsx'
import Polaroid from './Polaroid.jsx'

export default function PrettyGirlScreen({ data,
  recipientName,
  onNext, }) {
  const t = data.text

  return (
    <Screen bg="vs">
      <Sticker id="flower" style={{ left: 8, top: 4, width: 110 }} />
      <Sticker id="lips" style={{ right: 10, top: 20, width: 80, transform: 'rotate(30deg)' }} />

      <p className="pretty">
        {t.pretty.map((l, i) => <span key={i}>{l}<br /></span>)}
      </p>

      <Polaroid id="p1" label="photo 1" rotate={-3} />
      <Polaroid id="p2" label="photo 2" rotate={2} />
      <Polaroid id="p3" label="photo 3" rotate={5} />

      <div className="script">
        {t.hb.map((l, i) => (
          <span key={i}>{l}<br /></span>
        ))}
        {recipientName && <span>{recipientName} 💗</span>}
      </div>
      
      <div className="strip">
        {t.love.map((l, i) => <span key={i}>{l}<br /></span>)}
      </div>

      <button className="nx r" onClick={onNext}>{t.next}</button>
    </Screen>
  )
}