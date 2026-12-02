
import React from "react";

const Field = ({
  label,
  value,
  onChange,
  textarea = false,
  maxLength,
  color,
}) => (
  <label className="block mb-3">
    <span
      className="block text-sm font-semibold mb-1"
      style={{ color }}
    >
      {label}
    </span>

    {textarea ? (
      <textarea
        className="w-full rounded-xl border-2 px-3 py-2 text-sm focus:outline-none focus:ring-2"
        style={{ borderColor: "#ffd1dc" }}
        rows={4}
        value={value ?? ""}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
    ) : (
      <input
        className="w-full rounded-xl border-2 px-3 py-2 text-sm focus:outline-none focus:ring-2"
        style={{ borderColor: "#ffd1dc" }}
        value={value ?? ""}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
    )}
  </label>
);

// Section component is outside the parent to preserve input focus
const Section = ({ title, children, primary }) => (
  <section>
    <h3
      className="font-bold mb-3"
      style={{ color: primary }}
    >
      {title}
    </h3>
    {children}
  </section>
);

export default function PandaMissYouCustomizeFields({
  data = {},
  onChange,
}) {
  const color = "#5a3e36";
  const primary = "#ff8fab";

  // Update customer-editable fields without mutating previous state
  const set = (path, value) => {
    const next = {
      ...data,
      memories: {
        ...(data.memories || {}),
        items: [...(data.memories?.items || [])],
      },
    };

    let current = next;

    for (let i = 0; i < path.length - 1; i++) {
      const key = path[i];

      if (Array.isArray(current[key])) {
        current[key] = [...current[key]];
      } else {
        current[key] = { ...(current[key] || {}) };
      }

      current = current[key];
    }

    current[path[path.length - 1]] = value;
    onChange(next);
  };

  return (
    <div className="space-y-5">

      {/* Basic Details */}
      <Section title="🐼 Basic Details" primary={primary}>
        <Field
          color={color}
          label="Recipient Name"
          value={data.recipientName}
          maxLength={50}
          onChange={(v) => set(["recipientName"], v)}
        />

        <Field
          color={color}
          label="Sender Name"
          value={data.senderName}
          maxLength={50}
          onChange={(v) => set(["senderName"], v)}
        />
      </Section>

      {/* Memories */}
      <Section title="📸 Your Memories" primary={primary}>
        {(data.memories?.items || []).slice(0, 5).map((item, index) => (
          <Field
            key={index}
            color={color}
            label={`Memory ${index + 1} Caption`}
            value={item.caption}
            maxLength={200}
            onChange={(v) =>
              set(["memories", "items", index, "caption"], v)
            }
          />
        ))}
      </Section>

      {/* Personal Letter */}
      <Section title="💌 Personal Letter" primary={primary}>
        <Field
          color={color}
          label="Letter Message"
          textarea
          value={data.letter?.body}
          maxLength={2000}
          onChange={(v) => set(["letter", "body"], v)}
        />
      </Section>

      {/* Night Wish */}
      <Section title="🌙 Your Wish" primary={primary}>
        <Field
          color={color}
          label="Wish Message"
          textarea
          value={data.night?.wishText}
          maxLength={300}
          onChange={(v) => set(["night", "wishText"], v)}
        />
      </Section>

      {/* Final Message */}
      <Section title="🤗 Final Message" primary={primary}>
        <Field
          color={color}
          label="Final Message"
          textarea
          value={data.final?.message}
          maxLength={500}
          onChange={(v) => set(["final", "message"], v)}
        />
      </Section>

    </div>
  );
}
