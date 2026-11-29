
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
    data.fin || "Aaj se meri har subah, har kahani aur har dua mein sirf tum ho. I love you.";

  const signature = data.me || "Tumhara Main";

  const sinceDate =
    data.since ||
    new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  const sayYes = () => {
    setSaid(true);
    setNoPosition(null);
  };

  const handleNo = () => {
    if (said) return;

    // Last label par click karne ke baad Yes accept hoga.
    if (noCount >= NO_TEXTS.length) {
      sayYes();
      return;
    }

    setNoText(NO_TEXTS[noCount]);
    setNoCount((count) => count + 1);

    // Button ko screen ke andar nayi position par move karo.
    const left = 8 + Math.random() * 55;
    const top = 8 + Math.random() * 65;

    setNoPosition({
      left: `${left}%`,
      top: `${top}%`,
    });
  };

  return (
    <div className="qs-screen">
      <div className="qs-petals" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, index) => (
          <span key={index} className={`qs-petal petal-${index + 1}`} />
        ))}
      </div>

      <div className="qs-content">
        <div className="qs-step">7 / 7 · SAWAAL</div>

        {!opened ? (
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
        ) : said ? (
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
        ) : (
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
      </div>

      <button type="button" className="qs-back" onClick={onBack}>
        ← Peeche
      </button>
    </div>
  );
}
