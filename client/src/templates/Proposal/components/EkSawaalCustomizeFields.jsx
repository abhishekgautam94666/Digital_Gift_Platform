
import React from 'react'
import { EK_SAWAAL_THEMES } from '../data/defaultEkSawaalData'

const FIELDS = [
  {
    key: 'name',
    label: 'Partner ka naam',
    placeholder: 'Jaise: Priya',
    type: 'input',
    maxLength: 40,
  },
  {
    key: 'me',
    label: 'Tumhara naam',
    placeholder: 'Jaise: Abhishek',
    type: 'input',
    maxLength: 40,
  },
  {
    key: 'mem',
    label: 'Hamari kahani / yaadein',
    placeholder: 'Har yaad ek alag line mein likho...',
    type: 'textarea',
    maxLength: 1200,
  },
  {
    key: 'sec',
    label: 'Chhupa hua raaz',
    placeholder: 'Apna special message likho...',
    type: 'textarea',
    maxLength: 500,
  },
  {
    key: 'rsn',
    label: 'Gulaab ki 5 wajah',
    placeholder: 'Har wajah ek alag line mein likho...',
    type: 'textarea',
    maxLength: 800,
  },
  {
    key: 'code',
    label: 'Taale ka secret code',
    placeholder: 'Jaise: 143',
    type: 'input',
    maxLength: 6,
  },
  {
    key: 'hint',
    label: 'Code ka hint',
    placeholder: 'Jaise: I Love You',
    type: 'input',
    maxLength: 100,
  },
  {
    key: 'prom',
    label: 'Tumhare vaade',
    placeholder: 'Har vaada ek alag line mein likho...',
    type: 'textarea',
    maxLength: 800,
  },
  {
    key: 'q',
    label: 'Proposal ka sawaal',
    placeholder: 'Kya tum meri zindagi ka hissa banogi?',
    type: 'textarea',
    maxLength: 250,
  },
  {
    key: 'fin',
    label: 'Haan ke baad ka message',
    placeholder: 'I Love You Forever ❤️',
    type: 'textarea',
    maxLength: 500,
  },
]
// Proposal fields ki maximum line limits
const LINE_LIMITS = {
  mem: 6,
  rsn: 5,
  prom: 5,
}
export default function EkSawaalCustomizeFields({ data = {}, onChange }) {
  // File: client/src/templates/Proposal/components/EkSawaalCustomizeFields.jsx
  // Maximum line validation for memories, reasons and promises
  const handleChange = (key, value) => {
    const maxLines = LINE_LIMITS[key]

    if (maxLines) {
      const currentLines = value.split('\n').length

      if (currentLines > maxLines) {
        const fieldName = {
          mem: 'Memories',
          rsn: 'Reasons',
          prom: 'Promises',
        }[key]

        window.alert(
          `${fieldName} mein maximum ${maxLines} lines allowed hain.`
        )

        return
      }
    }

    onChange?.(key, value)
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-secondary">
          💗 Apni love story customize karo
        </h3>
        <p className="mt-1 text-sm text-muted-text">
          Har detail apne hisaab se likho. Ye details tumhare proposal mein
          dikhengi.
        </p>
      </div>

      {FIELDS.map((field) => (
        <div key={field.key} className="space-y-2">
          <label
            htmlFor={`eks-${field.key}`}
            className="block text-sm font-medium text-secondary"
          >
            {field.label}
          </label>

          {field.type === 'textarea' ? (
            <textarea
              id={`eks-${field.key}`}
              value={data[field.key] ?? ''}
              onChange={(event) =>
                handleChange(field.key, event.target.value)
              }
              placeholder={field.placeholder}
              maxLength={field.maxLength}
              rows={3}
              className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-secondary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          ) : (
            <input
              id={`eks-${field.key}`}
              type="text"
              value={data[field.key] ?? ''}
              onChange={(event) =>
                handleChange(field.key, event.target.value)
              }
              placeholder={field.placeholder}
              maxLength={field.maxLength}
              className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm text-secondary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
          )}

          <p className="text-right text-xs text-muted-text">
            {String(data[field.key] ?? '').length}/{field.maxLength}
          </p>
        </div>
      ))}

      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-secondary">
          🎨 Apna favourite theme chuno
        </h4>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {EK_SAWAAL_THEMES.map((theme, index) => {
            const selected = Number(data.th ?? 0) === index

            return (
              <button
                key={theme.n}
                type="button"
                onClick={() => handleChange('th', index)}
                aria-pressed={selected}
                className={`rounded-xl border-2 p-3 text-left transition ${selected
                  ? 'border-primary ring-2 ring-primary/20'
                  : 'border-border hover:border-primary/50'
                  }`}
                style={{
                  background: `linear-gradient(135deg, ${theme.bg1}, ${theme.bg2}, ${theme.bg3})`,
                  color: theme.ink,
                }}
              >
                <span className="block text-sm font-semibold">
                  {theme.n}
                </span>

                <span
                  className="mt-3 block h-2 w-full rounded-full"
                  style={{ backgroundColor: theme.acc }}
                />

                {selected && (
                  <span className="mt-2 block text-xs font-medium">
                    ✓ Selected
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
