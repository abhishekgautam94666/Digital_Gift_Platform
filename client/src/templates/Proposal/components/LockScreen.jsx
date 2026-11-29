
import { useEffect, useMemo, useRef, useState } from "react";
import { centerOf, useEffects } from "./EkSawaalEffects";

export default function LockScreen({ data, onDone }) {
    const { burst } = useEffects();
    const lockRef = useRef(null);
    const timerRef = useRef(null);

    const code = useMemo(() => {
        const value = String(data?.code || "143").trim();
        return /^\d{1,4}$/.test(value) ? value : "143";
    }, [data?.code]);

    const [digits, setDigits] = useState(() =>
        Array.from({ length: code.length }, () => 0)
    );
    const [unlocked, setUnlocked] = useState(false);
    const [wrong, setWrong] = useState(false);
    const [showAnswer, setShowAnswer] = useState(false);

    useEffect(() => {
        setDigits(Array.from({ length: code.length }, () => 0));
        setUnlocked(false);
        setWrong(false);
        setShowAnswer(false);
    }, [code]);

    useEffect(() => {
        return () => {
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);



    const checkCode = () => {
        if (unlocked) return;

        if (digits.join("") === code) {
            setUnlocked(true);

            const [x, y] = centerOf(lockRef.current);
            burst(x, y, 110, 1);

            timerRef.current = setTimeout(() => {
                onDone?.();
            }, 1300);
        } else {
            setWrong(true);
        }
    };

    const revealAnswer = () => {
        if (unlocked) return;

        setDigits(code.split("").map(Number));
        setShowAnswer(true);
        setWrong(false);
    };
    // Correct code par lock unlock karne ka function
   // Correct code par lock opening animation aur next scene
const unlock = () => {
  if (unlocked) return;

  setUnlocked(true);

  const [x, y] = centerOf(lockRef.current);
  burst(x, y, 110, 1);

  timerRef.current = setTimeout(() => {
    onDone?.();
  }, 2200);
};

    // Number dial increase/decrease karne ka function
    const changeDigit = (index, direction) => {
        if (unlocked) return;

        setWrong(false);

        setDigits((current) => {
            const next = current.map((digit, i) =>
                i === index ? (digit + direction + 10) % 10 : digit
            );

            if (next.join("") === code) {
                setTimeout(unlock, 100);
            }

            return next;
        });
    };
    return (
        <>
            <h2 className="lock-title">Dil ka taala</h2>

            <p className="sub lock-subtitle">
                Sahi number lagao aur dil khol do
            </p>

            <div
                ref={lockRef}
                className={`combination-lock ${unlocked ? "is-unlocked" : ""} ${wrong ? "is-wrong" : ""
                    }`}
            >
                <div className="combination-shackle" />

                <div className="combination-body">
                    <div className="combination-dials">
                        {digits.map((digit, index) => (
                            <div className="combination-dial" key={index}>
                                <button
                                    type="button"
                                    className="dial-control"
                                    onClick={() => changeDigit(index, 1)}
                                    disabled={unlocked}
                                    aria-label={`Increase digit ${index + 1}`}
                                >
                                    ▲
                                </button>

                                <div className="dial-window">
                                    {digit}
                                </div>

                                <button
                                    type="button"
                                    className="dial-control"
                                    onClick={() => changeDigit(index, -1)}
                                    disabled={unlocked}
                                    aria-label={`Decrease digit ${index + 1}`}
                                >
                                    ▼
                                </button>
                            </div>
                        ))}
                    </div>

                    <div className="combination-heart">
                        {unlocked ? "♥" : "♥"}
                    </div>
                </div>
            </div>

            {data?.hint && (
                <p className="combination-hint">
                    Hint: {data.hint}
                </p>
            )}

            {showAnswer && (
                <p className="combination-answer">
                    Sahi jawab: {code} ❤️
                </p>
            )}

            <button
                type="button"
                className="combination-reveal"
                onClick={revealAnswer}
                disabled={unlocked || showAnswer}
            >
                Jawab dikhao
            </button>

            {wrong && (
                <p className="combination-error">
                    Galat number! Dobara try karo ❤️
                </p>
            )}

            {unlocked && (
                <p className="combination-success">
                    Dil ka taala khul gaya! ❤️
                </p>
            )}


        </>
    );
}
