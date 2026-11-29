
import { useState } from "react";

const NO_TEXTS = [
  "Pakka?",
  "Ek baar aur socho",
  "Arre, galat button",
  "Dil se poocho",
  "Itna kya sochna",
  "Last chance",
];

export default function QuestionScreen({ data = {}, onBack = () => {} }) {
  const [opened, setOpened] = useState(false);
  const [said, setSaid] = useState(false);
  const [noCount, setNoCount] = useState(0);
  const [noText, setNoText] = useState("Na");
  const [noPosition, setNoPosition] = useState(null);

  const question =
    data.question || "Jaan, kya tum hamesha ke liye meri banogi?";

  const finalMessage =
    data.fin ||
    "Aaj se meri har subah, har kahani aur har dua mein sirf tum ho. I love you.";

  const signature = data.me || "Tumhara Main";

 const sinceDate = new Date().toLocaleDateString("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

  // Yes click karne par final screen show hogi.
  const sayYes = () => {
    setSaid(true);
    setNoPosition(null);
  };

  // Na button ka text change aur movement.
 

const handleNo = () => {
  if (said) return;

  // Last chance ke baad final Haan button show karo.
  if (noCount >= NO_TEXTS.length) {
    setNoText("Theek hai, Haan ♥");
    setNoPosition(null);
    setNoCount((count) => count + 1);
    return;
  }

  // Baaki No button messages.
  setNoText(NO_TEXTS[noCount]);
  setNoCount((count) => count + 1);

  const left = 8 + Math.random() * 55;
  const top = 8 + Math.random() * 65;

  setNoPosition({
    left: `${left}%`,
    top: `${top}%`,
  });
};



  return (
    <div className="qs-screen">
      {/* Floating petals background */}
      <div className="qs-petals" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, index) => (
          <span
            key={index}
            className={`qs-petal petal-${index + 1}`}
          />
        ))}
      </div>

      <div className="qs-content">
        <div className="qs-step">7 / 7 · SAWAAL</div>

        {/* SCREEN 1 - CLOSED GIFT BOX */}
        {!opened && (
          <>
            <h1 className="qs-title">Ek aakhri sawaal</h1>

            <p className="qs-subtitle">Is dibbe ko kholo</p>

            <button
              type="button"
              className="qs-gift"
              onClick={() => setOpened(true)}
              aria-label="Gift box kholo"
            >
              <span className="qs-gift-lid" />

              <span className="qs-gift-base">
                <span className="qs-gift-shine" />
              </span>
            </button>
          </>
        )}

        {/* SCREEN 2 - PROPOSAL QUESTION */}
        {opened && !said && (
          <>
            <h1 className="qs-title">Dil se ek sawaal</h1>

            <div className="qs-open-gift">
              <div className="qs-open-lid" />

              <div className="qs-open-base">
                <div className="qs-ring">
                  <span className="qs-diamond" />
                </div>

                <span className="qs-gift-shine" />
              </div>
            </div>

            <h2 className="qs-question">{question}</h2>

            <div className="qs-button-area">
              <button
                type="button"
                className="qs-yes"
                onClick={sayYes}
              >
                Haan ♥
              </button>

              <button
                type="button"
                className={`qs-no ${noPosition ? "qs-no-moving" : ""}`}
                style={noPosition || undefined}
                onClick={handleNo}
              >
                {noText}
              </button>
            </div>
          </>
        )}

        {/* SCREEN 3 - FINAL YES SCREEN */}
        {said && (
          <div className="qs-success">
            <h1 className="qs-title">Tumne Haan kaha!</h1>

            <p className="qs-final-message">{finalMessage}</p>

            <div className="qs-signature">{signature}</div>

            <div className="qs-date-stamp">
              <span>FOREVER SINCE</span>
              <strong>{sinceDate}</strong>
            </div>

            <div className="qs-hearts" aria-hidden="true">
              ♥　♡　♥　♡　♥
            </div>
          </div>
        )}
      </div>

      {/* Back button */}
      <button
        type="button"
        className="qs-back"
        onClick={onBack}
      >
        ← Peeche
      </button>
    </div>
  );
}
