
import {
  defaultMissYouData,
  MISS_YOU_THEMES,
} from "../data/defaultMissYouData";

const MAX_MEMORIES = 5;
const MAX_REASONS = 6;

export default function MissYouCustomizeFields({ data, onChange }) {
  const value = {
    ...defaultMissYouData,
    ...(data || {}),
  };

  const updateField = (key, newValue) => {
    onChange?.({
      ...value,
      [key]: newValue,
    });
  };

  const updateList = (key, newValue, maxItems) => {
    const items = newValue
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, maxItems);

    updateField(key, items);
  };

  const listToText = (items) =>
    Array.isArray(items) ? items.join("\n") : "";

  const themeEntries = Object.entries(MISS_YOU_THEMES);

  const selectedTheme =
    MISS_YOU_THEMES[value.theme] || themeEntries[0]?.[1];

  const colors = selectedTheme?.vars || {};

  const fieldClass =
    "block w-full min-w-0 max-w-full rounded-xl sm:rounded-2xl border px-3.5 py-3 sm:px-4 sm:py-3.5 text-sm outline-none transition placeholder:opacity-50 focus:ring-4";

  const labelClass =
    "mb-2 block text-sm font-bold tracking-wide break-words";

  const sectionClass =
    "w-full min-w-0 rounded-2xl border p-3.5 sm:p-5 md:p-6";

  const fieldStyle = {
    backgroundColor: colors.bg2 || colors.bg1,
    color: colors.fg,
    borderColor: colors.ln,
    "--tw-ring-color": colors.acc,
  };

  const sectionStyle = {
    backgroundColor: colors.card,
    borderColor: colors.ln,
    color: colors.fg,
  };

  const labelStyle = {
    color: colors.fg,
  };

  return (
    <div
      className="w-full min-w-0 max-w-full space-y-4 sm:space-y-5 overflow-hidden rounded-2xl sm:rounded-3xl border p-3 sm:p-5 md:p-6"
      style={{
        backgroundColor: colors.bg1,
        borderColor: colors.ln,
        color: colors.fg,
      }}
    >
      {/* Header */}
      <div className="flex min-w-0 items-start gap-3">
        <div
          className="flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl sm:rounded-2xl text-xl sm:text-2xl"
          style={{
            backgroundColor: colors.acc,
            color: colors.btxt,
          }}
        >
          💌
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold break-words">
            <span style={labelStyle}>
              Miss You Customization
            </span>
          </h2>

          <p className="mt-1 text-xs sm:text-sm opacity-75 leading-relaxed break-words">
            Apne emotions, memories aur feelings ke saath
            apna special gift customize karo.
          </p>
        </div>
      </div>

      {/* Personal Details */}
      <section className={sectionClass} style={sectionStyle}>
        <h3 className="mb-4 font-bold text-sm sm:text-base break-words">
          💗 Personal Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="min-w-0">
            <label
              className={labelClass}
              style={labelStyle}
              htmlFor="my-recipient-name"
            >
              Recipient Name
            </label>

            <input
              id="my-recipient-name"
              className={fieldClass}
              style={fieldStyle}
              type="text"
              value={value.recipientName || ""}
              maxLength={50}
              onChange={(e) =>
                updateField("recipientName", e.target.value)
              }
              placeholder="Enter recipient name"
            />
          </div>

          <div className="min-w-0">
            <label
              className={labelClass}
              style={labelStyle}
              htmlFor="my-sender-name"
            >
              Your Name
            </label>

            <input
              id="my-sender-name"
              className={fieldClass}
              style={fieldStyle}
              type="text"
              value={value.senderName || ""}
              maxLength={50}
              onChange={(e) =>
                updateField("senderName", e.target.value)
              }
              placeholder="Enter your name"
            />
          </div>
        </div>
      </section>

      {/* Heartfelt Letter */}
      <section className={sectionClass} style={sectionStyle}>
        <h3 className="mb-1 font-bold text-sm sm:text-base">
          💌 Your Heartfelt Letter
        </h3>

        <p className="mb-4 text-xs sm:text-sm opacity-75">
          Let your heart speak through your words.
        </p>

        <label
          className={labelClass}
          style={labelStyle}
          htmlFor="my-letter"
        >
          ✍️ Your Letter
        </label>

        <textarea
          id="my-letter"
          rows={5}
          maxLength={2000}
          className={`${fieldClass} min-h-[130px] resize-y`}
          style={fieldStyle}
          value={value.letter || ""}
          onChange={(e) =>
            updateField("letter", e.target.value)
          }
          placeholder="Write your feelings here..."
        />

        <p className="mt-2 text-xs opacity-70">
          {(value.letter || "").length}/2000 characters
        </p>
      </section>

      {/* Distance */}
      <section className={sectionClass} style={sectionStyle}>
        <h3 className="mb-1 font-bold text-sm sm:text-base">
          🌍 Distance Between You
        </h3>

        <p className="mb-4 text-xs sm:text-sm opacity-75">
          Love knows no distance.
        </p>

        <label
          className={labelClass}
          style={labelStyle}
          htmlFor="my-distance"
        >
          Distance (KM)
        </label>

        <input
          id="my-distance"
          type="number"
          min={1}
          max={50000}
          className={fieldClass}
          style={fieldStyle}
          value={value.distanceKm ?? 1}
          onChange={(e) => {
            const raw = e.target.value;

            if (raw === "") {
              updateField("distanceKm", "");
              return;
            }

            updateField(
              "distanceKm",
              Math.min(50000, Math.max(1, Number(raw) || 1))
            );
          }}
          onBlur={() => {
            if (!value.distanceKm) {
              updateField("distanceKm", 1);
            }
          }}
        />
      </section>

      {/* Memories */}
      <section className={sectionClass} style={sectionStyle}>
        <h3 className="mb-1 font-bold text-sm sm:text-base">
          📸 Special Memories
        </h3>

        <p className="mb-4 text-xs sm:text-sm opacity-75">
          Little moments that stay forever.
        </p>

        <label
          className={labelClass}
          style={labelStyle}
          htmlFor="my-memories"
        >
          Your Memories
        </label>

        <textarea
          id="my-memories"
          rows={5}
          maxLength={1500}
          className={`${fieldClass} min-h-[130px] resize-y`}
          style={fieldStyle}
          value={listToText(value.memories)}
          onChange={(e) =>
            updateList("memories", e.target.value, MAX_MEMORIES)
          }
          placeholder={"First meeting\nOur first date\nYour smile"}
        />

        <p className="mt-2 text-xs opacity-70 leading-relaxed">
          Maximum 5 memories · Har memory alag line mein
        </p>
      </section>

      {/* Reasons */}
      <section className={sectionClass} style={sectionStyle}>
        <h3 className="mb-1 font-bold text-sm sm:text-base">
          🥺 Why You Miss Them
        </h3>

        <p className="mb-4 text-xs sm:text-sm opacity-75">
          Tell them what makes them unforgettable.
        </p>

        <label
          className={labelClass}
          style={labelStyle}
          htmlFor="my-reasons"
        >
          Things You Miss
        </label>

        <textarea
          id="my-reasons"
          rows={6}
          maxLength={1500}
          className={`${fieldClass} min-h-[140px] resize-y`}
          style={fieldStyle}
          value={listToText(value.reasons)}
          onChange={(e) =>
            updateList("reasons", e.target.value, MAX_REASONS)
          }
          placeholder={"Your smile\nYour voice\nYour hugs"}
        />

        <p className="mt-2 text-xs opacity-70 leading-relaxed">
          Maximum 6 reasons · Har reason alag line mein
        </p>
      </section>

      {/* Voice Message */}
      <section className={sectionClass} style={sectionStyle}>
        <h3 className="mb-1 font-bold text-sm sm:text-base">
          🎙️ Voice Message
        </h3>

        <p className="mb-4 text-xs sm:text-sm opacity-75">
          A sweet message they will love to read.
        </p>

        <label
          className={labelClass}
          style={labelStyle}
          htmlFor="my-voice-message"
        >
          Your Message
        </label>

        <textarea
          id="my-voice-message"
          rows={4}
          maxLength={1000}
          className={`${fieldClass} min-h-[110px] resize-y`}
          style={fieldStyle}
          value={value.voiceMessage || ""}
          onChange={(e) =>
            updateField("voiceMessage", e.target.value)
          }
          placeholder="Write a sweet message..."
        />
      </section>

      {/* Meeting Date */}
      <section className={sectionClass} style={sectionStyle}>
        <h3 className="mb-1 font-bold text-sm sm:text-base">
          📅 When Will You Meet?
        </h3>

        <p className="mb-4 text-xs sm:text-sm opacity-75">
          Give them a date to look forward to.
        </p>

        <label
          className={labelClass}
          style={labelStyle}
          htmlFor="my-meet-date"
        >
          Expected Meeting Date
        </label>

        <input
          id="my-meet-date"
          type="date"
          className={fieldClass}
          style={fieldStyle}
          value={value.meetDate || ""}
          onChange={(e) =>
            updateField("meetDate", e.target.value)
          }
        />
      </section>

      {/* Final Message */}
      <section className={sectionClass} style={sectionStyle}>
        <h3 className="mb-1 font-bold text-sm sm:text-base">
          ❤️ One Last Message
        </h3>

        <p className="mb-4 text-xs sm:text-sm opacity-75">
          End your gift with something unforgettable.
        </p>

        <label
          className={labelClass}
          style={labelStyle}
          htmlFor="my-final-line"
        >
          Final Message
        </label>

        <textarea
          id="my-final-line"
          rows={3}
          maxLength={500}
          className={`${fieldClass} min-h-[100px] resize-y`}
          style={fieldStyle}
          value={value.finalLine || ""}
          onChange={(e) =>
            updateField("finalLine", e.target.value)
          }
          placeholder="Write your final message..."
        />
      </section>

      {/* Theme Selection */}
      <section className={sectionClass} style={sectionStyle}>
        <h3 className="mb-1 font-bold text-sm sm:text-base">
          🎨 Choose Your Theme
        </h3>

        <p className="mb-5 text-xs sm:text-sm opacity-75">
          Pick the colours that express your feelings.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {themeEntries.map(([themeId, theme]) => {
            const selected = value.theme === themeId;

            return (
              <button
                key={themeId}
                type="button"
                onClick={() => updateField("theme", themeId)}
                aria-pressed={selected}
                className="w-full min-w-0 rounded-xl sm:rounded-2xl border-2 p-3 sm:p-4 text-center font-bold transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4"
                style={{
                  backgroundColor: theme.vars.bg1,
                  color: theme.vars.fg,
                  borderColor: selected
                    ? theme.vars.acc
                    : theme.vars.ln,
                  boxShadow: selected
                    ? `0 0 0 3px ${theme.vars.acc}30`
                    : "none",
                  "--tw-ring-color": theme.vars.acc,
                }}
              >
                <span
                  className="mx-auto mb-2 block h-8 w-8 sm:h-9 sm:w-9 rounded-full border-4 border-white/80 shadow-sm"
                  style={{
                    backgroundColor: theme.vars.acc,
                  }}
                />

                <span className="block text-sm wrap-break-word">
                  {theme.label || themeId}
                </span>

                {selected && (
                  <span
                    className="mt-1 block text-xs"
                    style={{ color: theme.vars.acc2 }}
                  >
                    ✓ Selected
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
