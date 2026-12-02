
// Only personal birthday letter ko customize karne ki permission
const FIELDS = [
  ['letter', 'Personal Birthday Message (paragraph ke beech khali line)', 'letter'],
]

const PHOTOS = [
  ['couple', 'Password: couple photo'],
  ['her', 'Camera: His/Her photo'],
  ['b1', 'Collage 1'],
  ['b2', 'Collage 2'],
  ['l1', 'Letter 1'],
  ['l2', 'Letter 2'],
  ['p1', 'Pretty girl 1'],
  ['p2', 'Pretty girl 2'],
  ['p3', 'Pretty girl 3'],
  ['f1', 'Last 1'],
  ['f2', 'Last 2'],
  ['f3', 'Last 3'],
  ['f4', 'Last 4'],
  ['f5', 'Last 5'],
]

export default function BirthdayCustomizeFields({
  data,
  onChange,
  onPhotoSelect,
  photoPreviews = {},
}) {
  const setText = (key, value) => {
    onChange({
      ...data,
      text: {
        ...data.text,
        [key]: value,
      },
    })
  }

  return (
    <div className="bd-panel-box">
      <h2>Customize Birthday Gift</h2>

      <label>
        PIN (4 digit)
        <input
          type="text"
          inputMode="numeric"
          maxLength={4}
          value={data.pin || ''}
          onChange={(e) =>
            onChange({
              ...data,
              pin: e.target.value.replace(/\D/g, '').slice(0, 4),
            })
          }
        />
      </label>

      {FIELDS.map(([key, label, kind]) => (
        <label key={key}>
          {label}

          {kind === 'line' && (
            <input
              value={data.text?.[key] || ''}
              onChange={(e) => setText(key, e.target.value)}
            />
          )}

          {kind === 'area' && (
            <textarea
              rows={2}
              value={data.text?.[key] || ''}
              onChange={(e) => setText(key, e.target.value)}
            />
          )}

          {kind === 'letter' && (
            <textarea
              rows={8}
              value={data.text?.[key] || ''}
              onChange={(e) => setText(key, e.target.value)}
            />
          )}

          {kind === 'lines' && (
            <textarea
              rows={Math.max(3, data.text?.[key]?.length || 3)}
              value={(data.text?.[key] || []).join('\n')}
              onChange={(e) =>
                setText(key, e.target.value.split('\n'))
              }
            />
          )}
        </label>
      ))}

      <h3>Photos</h3>

      {PHOTOS.map(([key, label]) => {
        const preview = photoPreviews[key] || data.photos?.[key] || ''

        return (
          <div key={key} className="bd-photo-row">
            <span>{label}</span>

            {preview && (
              <img
                src={preview}
                alt={label}
                className="w-24 h-24 object-cover rounded-lg my-2"
              />
            )}

            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onPhotoSelect?.(key, file)
                e.target.value = ''
              }}
            />
          </div>
        )
      })}
    </div>
  )
}
