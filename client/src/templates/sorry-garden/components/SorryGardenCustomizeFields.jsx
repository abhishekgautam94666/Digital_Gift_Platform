
const defaultGardenData = (gender = 0) => ({
  g: gender,
  th: 0,
  name: gender === 1 ? 'Babu' : 'Jaan',
  me: gender === 1 ? 'Tumhari apni' : 'Tumhara apna',
  mis: [
    'Maine tumhari baat nahi suni',
    'Maine late reply kiya',
    'Maine tumhe hurt kiya',
  ],
  pro:
    gender === 1
      ? [
          'Tumhari baat dhyan se sunungi',
          'Time par reply karungi',
          'Gussa aaye toh pehle baat karungi',
          'Dobara aisa mauka nahi dungi',
        ]
      : [
          'Tumhari baat dhyan se sunuga',
          'Time par reply karunga',
          'Gussa aaye toh pehle baat karunga',
          'Dobara aisa mauka nahi dunga',
        ],
  opt:
    gender === 1
      ? [
          { emoji: '🍕', name: 'Pizza', message: 'Pizza party pakki!' },
          { emoji: '🎮', name: 'Game night', message: 'Poori raat game, main haar jaungi!' },
          { emoji: '🍫', name: 'Chocolate', message: 'Ek poora dabba, pakka!' },
          { emoji: '🎬', name: 'Movie', message: 'Movie night pakki, popcorn meri taraf se!' },
          { emoji: '🤗', name: 'Hug', message: 'Ek bahut tight hug!' },
          { emoji: '🍦', name: 'Ice cream', message: 'Ice cream date pakki!' },
        ]
      : [
          { emoji: '🍫', name: 'Chocolate', message: 'Chocolate pakki. Ek poora dabba!' },
          { emoji: '🌹', name: 'Phool', message: 'Tumhare favourite phool, pakka!' },
          { emoji: '🍽️', name: 'Dinner', message: 'Dinner date pakki!' },
          { emoji: '🎬', name: 'Movie', message: 'Movie night pakki, popcorn meri taraf se!' },
          { emoji: '🤗', name: 'Hug', message: 'Ek bahut tight hug!' },
          { emoji: '🍦', name: 'Ice cream', message: 'Ice cream date pakki!' },
        ],
  bm: 'Phool khil gaya! Meri maafi bhi aise hi khilti rahe',
  ph: 'MAAF KAR DO',
  q: 'Maaf kar do na?',
  ty:
    gender === 1
      ? 'Ab kabhi nahi rulaungi. Promise.'
      : 'Ab kabhi nahi rulaunga. Promise.',
})

const gardenThemes = [
  { name: 'Sunny', bg: '#ffe9a8', primary: '#f2680c' },
  { name: 'Mint', bg: '#c8f2e0', primary: '#f2680c' },
  { name: 'Peach', bg: '#ffd4b2', primary: '#f2680c' },
]

export default function SorryGardenCustomizeFields({
  value = {},
  onChange,
}) {
  const data = { ...defaultGardenData(), ...value }

  const update = (key, nextValue) => {
    onChange({ ...data, [key]: nextValue })
  }

  const updateList = (key, text, limit) => {
    update(
      key,
      text
        .split('\n')
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, limit)
    )
  }

  const optionsText = (data.opt || [])
    .map(
      (option) =>
        `${option.emoji || '🎁'}|${option.name || ''}|${option.message || ''}`
    )
    .join('\n')

  const updateOptions = (text) => {
    const options = text
      .split('\n')
      .filter((line) => line.trim())
      .slice(0, 6)
      .map((line) => {
        const [emoji, name, ...message] = line.split('|')

        return {
          emoji: emoji?.trim() || '❤️',
          name: name?.trim() || 'Surprise',
          message: message.join('|').trim(),
        }
      })

    update('opt', options)
  }

  const inputClass =
    'w-full rounded-xl border border-[#d8b98c] bg-white/70 px-4 py-3 text-[#3b2411] outline-none focus:border-[#f2680c] focus:ring-2 focus:ring-[#f2680c]/20'

  const sectionClass =
    'mb-6 rounded-2xl border border-[#3b2411]/10 bg-white/50 p-5'

  const labelClass =
    'mb-2 block text-sm font-bold text-[#3b2411]'

  return (
    <div className="text-[#3b2411]">
      <div className={sectionClass}>
        <h3 className="mb-3 text-lg font-bold">🌷 Sorry Garden Settings</h3>

        <label className={labelClass}>I Am</label>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => update('g', 0)}
            className={`rounded-xl border-2 p-3 text-sm font-bold ${
              Number(data.g) === 0
                ? 'border-[#f2680c] bg-[#ffe9a8]'
                : 'border-[#d8b98c]'
            }`}
          >
            Boy (Send to Girlfriend) ❤️
          </button>

          <button
            type="button"
            onClick={() => update('g', 1)}
            className={`rounded-xl border-2 p-3 text-sm font-bold ${
              Number(data.g) === 1
                ? 'border-[#f2680c] bg-[#ffe9a8]'
                : 'border-[#d8b98c]'
            }`}
          >
           Girl (Send to Boyfriend) ❤️
          </button>
        </div>

        <p className="mt-2 text-xs text-[#76583d]">
          Gender change karne par existing customized text automatically
          reset nahi hoga.UNKA NAAM
        </p>

        <label className={`${labelClass} mt-5`}>Their Name</label>
        <input
          className={inputClass}
          maxLength={40}
          value={data.name || ''}
          onChange={(e) => update('name', e.target.value)}
          placeholder="Jaan"
        />

        <label className={`${labelClass} mt-4`}>Your Name</label>
        <input
          className={inputClass}
          maxLength={40}
          value={data.me || ''}
          onChange={(e) => update('me', e.target.value)}
          placeholder="Tumhara naam"
        />
      </div>

      <div className={sectionClass}>
        <h3 className="mb-2 font-bold">🎨 Color Theme</h3>

        <div className="grid grid-cols-3 gap-3">
          {gardenThemes.map((theme, index) => (
            <button
              key={theme.name}
              type="button"
              onClick={() => update('th', index)}
              className={`rounded-xl border-2 p-3 font-bold ${
                Number(data.th) === index
                  ? 'border-[#f2680c]'
                  : 'border-transparent'
              }`}
              style={{ backgroundColor: theme.bg }}
            >
              {theme.name}
              {Number(data.th) === index && (
                <span className="block text-xs">✓ Selected</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className={sectionClass}>
        <h3 className="mb-1 font-bold">🥺 My Mistakes</h3>
        <p className="mb-3 text-xs text-[#76583d]">
          Har line mein ek mistake. Maximum 4.
        </p>

        <textarea
          rows={4}
          className={inputClass}
          value={(data.mis || []).join('\n')}
          onChange={(e) => updateList('mis', e.target.value, 4)}
        />
      </div>

      <div className={sectionClass}>
        <h3 className="mb-1 font-bold">🤝 My Promises</h3>
        <p className="mb-3 text-xs text-[#76583d]">
          Har line mein ek promise. Maximum 5.
        </p>

        <textarea
          rows={5}
          className={inputClass}
          value={(data.pro || []).join('\n')}
          onChange={(e) => updateList('pro', e.target.value, 5)}
        />
      </div>

      <div className={sectionClass}>
        <h3 className="mb-1 font-bold">🎁 Wheel Options</h3>
        <p className="mb-3 text-xs text-[#76583d]">
          Har line ka format: Emoji | Name | Message. Maximum 6.
        </p>

        <textarea
          rows={6}
          className={inputClass}
          value={optionsText}
          onChange={(e) => updateOptions(e.target.value)}
          placeholder={'🍫|Chocolate|Chocolate pakki!\n🌹|Flowers|Favourite flowers!'}
        />
      </div>

      <div className={sectionClass}>
        <h3 className="mb-1 font-bold">🌼 Flower Message</h3>
        <input
          className={inputClass}
          maxLength={180}
          value={data.bm || ''}
          onChange={(e) => update('bm', e.target.value)}
        />

        <label className={`${labelClass} mt-4`}>
          🎈 Balloon Word (maximum 14 characters)
        </label>
        <input
          className={inputClass}
          maxLength={14}
          value={data.ph || ''}
          onChange={(e) =>
            update('ph', e.target.value.slice(0, 14))
          }
        />
      </div>

      <div className={sectionClass}>
        <h3 className="mb-1 font-bold">❤️ Final Question</h3>
        <input
          className={inputClass}
          maxLength={150}
          value={data.q || ''}
          onChange={(e) => update('q', e.target.value)}
        />

        <label className={`${labelClass} mt-4`}>
          🥰 Thank You Message
        </label>
        <textarea
          rows={3}
          maxLength={500}
          className={inputClass}
          value={data.ty || ''}
          onChange={(e) => update('ty', e.target.value)}
        />
      </div>
    </div>
  )
}

export { defaultGardenData, gardenThemes }
