
import React from 'react'

const FRAME_FIELDS = [
  { key: 'cover', label: 'Main Cover Photo' },
  { key: 's1', label: 'Scrapbook Frame 1' },
  { key: 's2', label: 'Scrapbook Frame 2' },
  { key: 's3', label: 'Scrapbook Frame 3' },
  { key: 's4', label: 'Scrapbook Frame 4' },
  { key: 's5', label: 'Scrapbook Frame 5' },
  { key: 'wish', label: 'Wish Photo' },
  { key: 'cake', label: 'Cake Photo' },
  { key: 'letter', label: 'Letter Photo' },
  { key: 'w1', label: 'Wish Frame 1' },
  { key: 'w2', label: 'Wish Frame 2' },
]

export default function BirthdaySpecialCustomizeFields({
  data = {},
  onChange,
  onPhotoSelect,
  photoPreviews = {},
}) {
  const update = (key, value) => {
    onChange({ ...data, [key]: value })
  }

  const updateWish = (index, value) => {
    const wishes = [...(data.wishes || [])]
    wishes[index] = value
    update('wishes', wishes)
  }

  return (
    <section className="space-y-6 rounded-2xl border border-[#f1dce2] bg-white p-5">
      <div>
        <h3 className="text-xl font-bold text-secondary">
          Birthday Details 🎀
        </h3>
        <p className="mt-1 text-sm text-muted-text">
          Yahin se poora birthday gift customize hoga.
        </p>
      </div>

      {/* Birthday Details */}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-secondary">
          Birthday Person Name
          <input
            value={data.name || ''}
            onChange={(e) => update('name', e.target.value)}
            maxLength={24}
            required
            placeholder="Enter birthday person's name"
            className="mt-2 w-full rounded-xl border border-border px-4 py-3 outline-none focus:border-primary"
          />
        </label>

        <label className="block text-sm font-medium text-secondary">
          Your Name
          <input
            value={data.from || ''}
            onChange={(e) => update('from', e.target.value)}
            maxLength={24}
            required
            placeholder="Enter your name"
            className="mt-2 w-full rounded-xl border border-border px-4 py-3 outline-none focus:border-primary"
          />
        </label>
      </div>

      {/* Personal Letter */}
      <label className="block text-sm font-medium text-secondary">
        Personal Birthday Letter
        <textarea
          value={data.letter || ''}
          onChange={(e) => update('letter', e.target.value)}
          rows={6}
          maxLength={600}
          className="mt-2 w-full rounded-xl border border-border px-4 py-3 outline-none focus:border-primary"
          placeholder="Write your personal birthday letter..."
        />
      </label>

      {/* Birthday Wishes */}
      <div>
        <h4 className="font-semibold text-secondary">
          Cherry Wishes
        </h4>

        <div className="mt-3 grid gap-3">
          {(data.wishes || []).map((wish, index) => (
            <label
              key={index}
              className="block text-sm font-medium text-secondary"
            >
              Wish {index + 1}
              <input
                value={wish}
                onChange={(e) => updateWish(index, e.target.value)}
                maxLength={140}
                className="mt-1 w-full rounded-xl border border-border px-4 py-3 outline-none focus:border-primary"
              />
            </label>
          ))}
        </div>
      </div>

      {/* 11 Independent Photo Uploads */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-semibold text-secondary">
            Upload Birthday Photos 📸
          </h4>

          <span className="text-xs text-muted-text">
            11 Photos Required · Maximum 3 MB Each
          </span>
        </div>

        <p className="mt-1 text-xs text-muted-text">
          Har frame ke liye ek alag photo upload karein.
          Ek hi photo ko multiple frames mein use nahi kar sakte.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {FRAME_FIELDS.map(({ key, label }, index) => (
            <label
              key={key}
              className="block rounded-xl border border-dashed border-[#e7cbd3] p-3 text-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-secondary">
                  {index + 1}. {label}
                </span>

                {photoPreviews[key] && (
                  <span className="text-xs text-green-600">
                    Selected
                  </span>
                )}
              </div>

              <input
                type="file"
                accept="image/*"
                required={!photoPreviews[key] && !data.photos?.[key]?.url}
                onChange={(e) => {
                  const file = e.target.files?.[0]

                  if (file) {
                    onPhotoSelect(key, file)
                  }

                  e.target.value = ''
                }}
                className="mt-2 block w-full text-xs"
              />

              {(photoPreviews[key] || data.photos?.[key]?.url) && (
                <img
                  src={
                    photoPreviews[key] ||
                    data.photos?.[key]?.url
                  }
                  alt={`${label} preview`}
                  className="mt-3 h-36 w-full rounded-lg object-cover"
                />
              )}

              <p className="mt-2 text-xs text-muted-text">
                {photoPreviews[key]
                  ? 'Photo selected. You can replace it anytime.'
                  : data.photos?.[key]?.url
                    ? 'Saved photo. Upload another to replace it.'
                    : 'No photo selected yet.'}
              </p>
            </label>
          ))}
        </div>
      </div>
    </section>
  )
}
