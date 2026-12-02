const VIEWBOX = {
  lips: '0 0 100 60',
  heart: '0 0 100 90',
  bow: '0 0 120 80',
  flower: '-50 -50 100 100',
  star: '0 0 50 50',
  env: '0 0 120 90',
  tulips: '0 0 100 120',
}

// absolute=true: page par kisi bhi jagah rakho (style se left/top/width do)
export default function Sticker({
  id,
  style,
  className = '',
  absolute = true,
  onClick,
}) {
  return (
    <svg
      className={`${absolute ? 'sk' : ''} ${className}`}
      style={style}
      viewBox={VIEWBOX[id]}
      onClick={onClick}
    >
      <use href={`#${id}`} />
    </svg>
  )
}