import PhotoSlot from './PhotoSlot.jsx'

export default function Polaroid({
  id,
  label,
  rotate = 0,
  large = false,
  style,
}) {
  return (
    <div
      className={`pol ${large ? 'l' : ''}`}
      style={{ '--r': `${rotate}deg`, ...style }}
    >
      <PhotoSlot id={id} label={label} />
    </div>
  )
}