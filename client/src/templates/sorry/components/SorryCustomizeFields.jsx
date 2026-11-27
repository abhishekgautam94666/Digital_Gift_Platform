
import { defaultSorryData, sorryThemes } from '../data/defaultSorryData'

export default function SorryCustomizeFields({ value = {}, onChange }) {
  const data = { ...defaultSorryData, ...value }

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

  const optionsText = (Array.isArray(data.opt) ? data.opt : [])
    .map(
      (option) =>
        `${option.emoji || '❤️'}|${option.name || ''}|${option.message || ''}`
    )
    .join('\n')

  const updateOptions = (text) => {
    const options = text
      .split('\n')
      .filter((line) => line.trim())
      .slice(0, 3)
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

  const fieldClass =
    'w-full rounded-2xl border border-[#F1E8E2] bg-white px-4 py-3.5 text-sm text-[#382B35] outline-none transition placeholder:text-[#B5A8AD] focus:border-[#D66B83] focus:ring-4 focus:ring-[#D66B83]/10'

  const labelClass = 'mb-2 block text-sm font-bold text-[#382B35]'

  const sectionClass =
    'rounded-2xl border border-[#F1E8E2] bg-white p-5 sm:p-6'

  const selectedTheme = sorryThemes[data.th] || sorryThemes[0]

  return (
    <div className="space-y-5 rounded-3xl border border-border bg-background p-4 sm:p-6">

      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-soft-rose text-2xl">
          💌
        </div>

        <div>
          <h2 className="text-xl font-extrabold text-secondary sm:text-2xl">
            Sorry Please Customization
          </h2>
          <p className="mt-1 text-sm text-muted-text">
            Is special gift ko apne emotions aur feelings ke saath customize karo.
          </p>
        </div>
      </div>

      {/* Names */}
      <section className={sectionClass}>
        <h3 className="mb-4 font-bold text-secondary">
          💗 Personal Details
        </h3>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Recipient Name</label>
            <input
              className={fieldClass}
              value={data.name || ''}
              onChange={(e) => update('name', e.target.value)}
              placeholder="Jaan"
              maxLength={50}
            />
          </div>

          <div>
            <label className={labelClass}>Your Name</label>
            <input
              className={fieldClass}
              value={data.me || ''}
              onChange={(e) => update('me', e.target.value)}
              placeholder="Tumhara apna"
              maxLength={50}
            />
          </div>
        </div>
      </section>

      {/* Sorry messages */}
      <section className={sectionClass}>
        <h3 className="mb-1 font-bold text-secondary">
          🥺 Sorry Messages
        </h3>

        <p className="mb-4 text-xs text-muted-text">
          Teddy ke saath dikhne wale emotional messages.
        </p>

        <textarea
          rows={4}
          className={fieldClass}
          value={(data.msgs || []).join('\n')}
          onChange={(e) => updateList('msgs', e.target.value, 10)}
          placeholder={'Please maaf kar do\nMain bahut udaas hoon'}
        />

        <p className="mt-2 text-xs text-muted-text">
          Maximum 10 messages · Har message alag line mein
        </p>
      </section>

      {/* Mistakes */}
      <section className={sectionClass}>
        <h3 className="mb-1 font-bold text-secondary">
          💔 My Mistakes
        </h3>

        <p className="mb-4 text-xs text-muted-text">
          Apni mistakes likho jinhe recipient tick karke remove kar sakega.
        </p>

        <textarea
          rows={4}
          className={fieldClass}
          value={(data.mis || []).join('\n')}
          onChange={(e) => updateList('mis', e.target.value, 4)}
          placeholder={'Maine tumhari baat nahi suni\nMaine late reply kiya'}
        />

        <p className="mt-2 text-xs text-muted-text">
          Maximum 4 mistakes · Har mistake alag line mein
        </p>
      </section>

      {/* Promises */}
      <section className={sectionClass}>
        <h3 className="mb-1 font-bold text-secondary">
          🤝 My Promises
        </h3>

        <p className="mb-4 text-xs text-muted-text">
          Apne special promises add karo.
        </p>

        <textarea
          rows={5}
          className={fieldClass}
          value={(data.pro || []).join('\n')}
          onChange={(e) => updateList('pro', e.target.value, 6)}
          placeholder={'Tumhari baat dhyan se sununga\nTime par reply karunga'}
        />

        <p className="mt-2 text-xs text-muted-text">
          Maximum 6 promises · Har promise alag line mein
        </p>
      </section>

      {/* Options */}
      <section className={sectionClass}>
        <h3 className="mb-1 font-bold text-secondary">
          🎁 Ways to Make Them Happy
        </h3>

        <p className="mb-4 text-xs text-muted-text">
          Recipient ko choose karne ke liye cute surprises do.
        </p>

        <textarea
          rows={4}
          className={fieldClass}
          value={optionsText}
          onChange={(e) => updateOptions(e.target.value)}
          placeholder={'🍫|Chocolate|Chocolate pakki!\n🍽️|Dinner|Dinner date pakki!\n🤗|Tight hug|Ek tight hug!'}
        />

        <p className="mt-2 text-xs text-muted-text">
          Maximum 3 options · Format: Emoji | Name | Message
        </p>
      </section>

      {/* Final question */}
      <section className={sectionClass}>
        <h3 className="mb-1 font-bold text-secondary">
          ❤️ Final Question
        </h3>

        <p className="mb-4 text-xs text-muted-text">
          Last screen par recipient se kya poochna chahte ho?
        </p>

        <input
          className={fieldClass}
          value={data.q || ''}
          onChange={(e) => update('q', e.target.value)}
          placeholder="Maaf kar do na?"
          maxLength={150}
        />
      </section>

      {/* Thank you */}
      <section className={sectionClass}>
        <h3 className="mb-1 font-bold text-secondary">
          🥰 Thank-you Message
        </h3>

        <p className="mb-4 text-xs text-muted-text">
          Recipient ke maan jaane ke baad ye message dikhega.
        </p>

        <textarea
          rows={3}
          className={fieldClass}
          value={data.ty || ''}
          onChange={(e) => update('ty', e.target.value)}
          placeholder="Ab kabhi nahi rulaunga. Promise."
          maxLength={500}
        />
      </section>

      {/* Theme selection */}
      <section className={sectionClass}>
        <h3 className="mb-1 font-bold text-secondary">
          🎨 Choose Your Theme
        </h3>

        <p className="mb-5 text-xs text-muted-text">
          Apne Sorry gift ka favourite colour choose karo.
        </p>

        <div className="grid grid-cols-3 gap-3">
          {sorryThemes.map((theme, index) => {
            const isSelected = Number(data.th) === index

            return (
              <button
                key={theme.name}
                type="button"
                onClick={() => update('th', index)}
                className={`rounded-2xl border-2 p-3 text-center transition ${
                  isSelected
                    ? 'border-primary shadow-md'
                    : 'border-border hover:border-primary/50'
                }`}
                style={{ backgroundColor: theme.bg }}
              >
                <div
                  className="mx-auto mb-2 h-9 w-9 rounded-full border-4 border-white shadow-sm"
                  style={{ backgroundColor: theme.primary }}
                />

                <span className="text-sm font-bold text-secondary">
                  {theme.name}
                </span>

                {isSelected && (
                  <div className="mt-1 text-xs font-bold text-primary-dark">
                    ✓ Selected
                  </div>
                )}
              </button>
            )
          })}
        </div>

        {/* Selected theme preview */}
        <div
          className="mt-4 rounded-2xl p-4 text-center"
          style={{ backgroundColor: selectedTheme.bg }}
        >
          <div
            className="rounded-xl p-4 shadow-sm"
            style={{ backgroundColor: selectedTheme.card }}
          >
            <p
              className="text-lg font-extrabold"
              style={{ color: selectedTheme.primary }}
            >
              Sorry Please 🥺
            </p>
            <p className="mt-1 text-xs text-muted-text">
              Preview of your selected theme
            </p>
          </div>
        </div>
      </section>

    </div>
  )
}
