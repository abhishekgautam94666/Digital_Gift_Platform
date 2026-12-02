
import React from "react";

const Field = ({
  label,
  value,
  onChange,
  textarea = false,
  rows = 3,
  placeholder = "",
}) => (
  <label className="block mb-3">
    <span className="block text-sm font-semibold mb-1 text-secondary">
      {label}
    </span>

    {textarea ? (
      <textarea
        className="w-full rounded-xl border-2 border-border bg-white px-3 py-2 text-sm text-secondary focus:outline-none focus:border-primary"
        rows={rows}
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    ) : (
      <input
        className="w-full rounded-xl border-2 border-border bg-white px-3 py-2 text-sm text-secondary focus:outline-none focus:border-primary"
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    )}
  </label>
);

const ListField = ({ label, value = [], onChange, maxItems, helper }) => (
  <div className="mb-4">
    <Field
      label={label}
      textarea
      rows={Math.max(3, maxItems || value.length || 3)}
      value={value.join("\n")}
      onChange={(text) => {
        const items = text.split("\n").slice(0, maxItems);
        onChange(items.map((item) => item.trimStart()));
      }}
    />

    {helper && (
      <p className="text-xs text-muted-text -mt-2 mb-2">{helper}</p>
    )}
  </div>
);

const Section = ({ title, children }) => (
  <section className="border-b border-border pb-4 mb-5">
    <h3 className="font-bold text-base text-primary-dark mb-3">{title}</h3>
    {children}
  </section>
);

export default function LoveLetterCustomizeFields({
  data,
  onChange,
  onPhotoSelect,
  photoPreview,
}) {
  // Update nested data and send the updated object to the parent.
  const set = (path, value) => {
    const next = structuredClone(data || {});
    let current = next;

    for (let i = 0; i < path.length - 1; i++) {
      current[path[i]] ??= {};
      current = current[path[i]];
    }

    current[path[path.length - 1]] = value;

    onChange(next);
  };

  return (
    <div className="space-y-5">
      <Section title="🎁 Gift Box Memories">
        <ListField
          label="Gift Messages (3 messages, one per line)"
          value={data.memories?.items || []}
          maxItems={3}
          onChange={(v) => set(["memories", "items"], v)}
          helper="Write 3 special memories or messages."
        />
      </Section>

      <Section title="🎈 Reasons">
        <ListField
          label="Reasons (5 reasons, one per line)"
          value={data.reasons?.items || []}
          maxItems={5}
          onChange={(v) => set(["reasons", "items"], v)}
          helper="Write 5 reasons why this person is special."
        />
      </Section>

      <Section title="📸 Photo Booth">
        <label className="block mb-3">
          <span className="block text-sm font-semibold mb-1 text-secondary">
            Upload Your Photo
          </span>

          <input
            type="file"
            className="w-full rounded-xl border-2 border-border bg-white px-3 py-2 text-sm text-secondary"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onPhotoSelect?.(file);
              e.target.value = "";
            }}
            required
          />

          <span className="block text-xs text-muted-text mt-1">
            Upload your photo to continue.
          </span>
        </label>

        {photoPreview && (
          <img
            src={photoPreview}
            alt="Selected photo preview"
            className="w-full max-w-xs h-48 object-cover rounded-xl border border-border mb-3"
          />
        )}

        <Field
          label="Photo Caption"
          value={data.photo?.caption}
          onChange={(v) => set(["photo", "caption"], v)}
          placeholder="Write something sweet..."
        />
      </Section>

      <Section title="💌 Scratch Letter">
        <ListField
          label="Letter Paragraphs (one paragraph per line)"
          value={data.letter?.paragraphs || []}
          maxItems={5}
          onChange={(v) => set(["letter", "paragraphs"], v)}
          helper="Write your heartfelt letter in 1 to 5 paragraphs."
        />

        <Field
          label="Signature"
          value={data.letter?.signature}
          onChange={(v) => set(["letter", "signature"], v)}
          placeholder="Your name"
        />
      </Section>

      <Section title="❤️ Final Question">
        <Field
          label="After Yes Message"
          textarea
          rows={4}
          value={data.question?.answer}
          onChange={(v) => set(["question", "answer"], v)}
          placeholder="Write your final heartfelt message..."
        />
      </Section>
    </div>
  );
}
