
// Saare SVG stickers ek jagah. <Sticker id="lips" /> se use hote hain.
export default function Sprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <clipPath id="hc" clipPathUnits="objectBoundingBox">
          <path transform="scale(.003846,.004167)" d="M130 230 C20 150 0 90 0 60 C0 25 30 0 65 0 C95 0 118 18 130 40 C142 18 165 0 195 0 C230 0 260 25 260 60 C260 90 240 150 130 230Z" />
        </clipPath>

        <linearGradient id="gp" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9db8" />
          <stop offset="1" stopColor="#d9566f" />
        </linearGradient>

        <linearGradient id="gl" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e8333f" />
          <stop offset="1" stopColor="#b3121f" />
        </linearGradient>

        <symbol id="lips" viewBox="0 0 100 60">
          <path d="M4 30C20 6 38 5 50 15C62 5 80 6 96 30C80 54 62 57 50 55C38 57 20 54 4 30Z" fill="url(#gl)" />
          <path d="M14 30C34 23 66 23 86 30" stroke="#fff" strokeOpacity=".75" strokeWidth="3" fill="none" strokeLinecap="round" />
        </symbol>

        <symbol id="heart" viewBox="0 0 100 90">
          <path d="M50 86C10 56 0 36 0 22C0 8 12 0 26 0C38 0 46 8 50 15C54 8 62 0 74 0C88 0 100 8 100 22C100 36 90 56 50 86Z" fill="url(#gp)" />
          <ellipse cx="27" cy="20" rx="13" ry="7" fill="#fff" fillOpacity=".55" transform="rotate(-30 27 20)" />
        </symbol>

        <symbol id="bow" viewBox="0 0 120 80">
          <g fill="#f9d2de" stroke="#e598b0" strokeWidth="2.5">
            <path d="M60 40C30 0 0 8 5 40C10 72 35 70 60 40Z" />
            <path d="M60 40C90 0 120 8 115 40C110 72 85 70 60 40Z" />
            <path d="M56 48L36 78L54 70L60 52Z" />
            <path d="M64 48L84 78L66 70L60 52Z" />
            <circle cx="60" cy="40" r="10" fill="#f4b6c8" />
          </g>
        </symbol>

        <symbol id="flower" viewBox="-50 -50 100 100">
          <g fill="#f3779b" stroke="#fff" strokeWidth="1.5">
            {[0, 60, 120, 180, 240, 300].map((a) => (
              <ellipse key={a} cy="-24" rx="11" ry="26" transform={`rotate(${a})`} />
            ))}
          </g>
          <g fill="#8b1f48">
            <circle cx="0" cy="-8" r="3" />
            <circle cx="7" cy="2" r="3" />
            <circle cx="-7" cy="3" r="3" />
            <circle cx="0" cy="8" r="2.5" />
          </g>
        </symbol>

        <symbol id="star" viewBox="0 0 50 50">
          <polygon points="25,2 31,18 48,19 35,30 39,47 25,37 11,47 15,30 2,19 19,18" fill="#f6a9c6" stroke="#fff" strokeWidth="2" />
        </symbol>

        <symbol id="env" viewBox="0 0 120 90">
          <rect x="4" y="12" width="112" height="74" rx="6" fill="#fbe0d4" stroke="#e8b9a8" strokeWidth="2" />
          <path d="M4 16L60 56L116 16" fill="#fdeee6" stroke="#e8b9a8" strokeWidth="2" />
          <use href="#heart" x="48" y="38" width="24" height="22" />
        </symbol>

        <symbol id="tulips" viewBox="0 0 100 120">
          <g stroke="#4b8a3c" strokeWidth="3" fill="none">
            <path d="M30 60L45 100M50 52L50 100M70 60L55 100" />
          </g>
          <g fill="#e8383d">
            <path d="M20 44C20 62 40 66 40 66C40 46 36 36 30 36C24 36 20 40 20 44Z" />
            <path d="M40 36C40 58 60 58 60 58C60 36 56 28 50 28C44 28 40 30 40 36Z" />
            <path d="M60 44C60 62 80 66 80 66C80 46 76 36 70 36C64 36 60 40 60 44Z" />
          </g>
          <path d="M18 76L50 66L82 76L56 116L44 116Z" fill="#fff" stroke="#ddd" strokeWidth="2" />
        </symbol>
      </defs>
    </svg>
  )
}
