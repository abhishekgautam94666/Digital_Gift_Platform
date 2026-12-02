import Screen from './ScreenShell.jsx'
import Sticker from './Sticker.jsx'

export default function LetterIntroScreen({ data, onOpen }) {
  const t = data.text

  return (
    <Screen bg="vs">
      <div className="corner" style={{ left: 10, top: 0, fontSize: '3rem' }}>🎏</div>

      <div style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
        <div className="catbig">🐱</div>
        <div style={{ position: 'absolute', left: '20%', top: -24, fontSize: '4rem' }}>🥳</div>
        <div style={{ fontSize: '4.5rem', marginTop: -26 }}>🎂💐</div>
      </div>

      <div style={{ textAlign: 'center', zIndex: 3 }}>
        <Sticker id="env" absolute={false} className="env" onClick={onOpen} />
        <div className="clicktxt">{t.click}</div>
      </div>

      <div className="lt">
        {t.letterFor.map((l, i) => <span key={i}>{l}<br /></span>)}
        <div style={{ fontSize: '2rem', marginTop: 12 }}>🌸🌼🌸</div>
      </div>
    </Screen>
  )
}