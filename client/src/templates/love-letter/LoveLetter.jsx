
import React, {
    useState,
    useEffect,
    useRef,
    useId,
    useMemo,
    useCallback,
} from "react";

import "./LoveLetter.css";
import { defaultLoveLetterData } from "./data/defaultLoveLetterData";


import axios from "axios";
import { useLocation, useParams } from "react-router-dom";

/* ---------- helpers ---------- */

const isObj = (value) =>
    value && typeof value === "object" && !Array.isArray(value);

const merge = (base, override) => {
    if (!isObj(override)) return base;

    const result = { ...base };

    for (const key in override) {
        result[key] =
            isObj(base[key]) && isObj(override[key])
                ? merge(base[key], override[key])
                : override[key];
    }

    return result;
};

const mix = (hex, percentage = 0.45) => {
    const number = parseInt(hex.slice(1), 16);

    return (
        "#" +
        [16, 8, 0]
            .map((shift) =>
                Math.round(
                    ((number >> shift) & 255) +
                    (255 - ((number >> shift) & 255)) * percentage
                )
                    .toString(16)
                    .padStart(2, "0")
            )
            .join("")
    );
};

/* ---------- burst effects ---------- */

function useBursts() {
    const [list, setList] = useState([]);
    const id = useRef(0);

    const burst = useCallback(
        (
            x,
            y,
            count = 30,
            characters = ["❤️", "💖", "✨", "🌟", "🎀"]
        ) => {
            const items = Array.from({ length: count }, (_, index) => {
                const angle = Math.random() * 6.28;
                const distance = 80 + Math.random() * 180;

                return {
                    id: id.current++,
                    x,
                    y,
                    character: characters[index % characters.length],
                    dx: Math.cos(angle) * distance,
                    dy: Math.sin(angle) * distance - 60,
                    size: 16 + Math.random() * 18,
                };
            });

            setList((previous) => [...previous, ...items]);

            setTimeout(() => {
                setList((previous) =>
                    previous.filter((item) => !items.includes(item))
                );
            }, 1800);
        },
        []
    );

    const layer = list.map((item) => (
        <span
            key={item.id}
            className="burst"
            style={{
                left: item.x,
                top: item.y,
                fontSize: item.size,
                "--x": `${item.dx}px`,
                "--y": `${item.dy}px`,
            }}
        >
            {item.character}
        </span>
    ));

    return [burst, layer];
}

/* ---------- characters ---------- */

const Eye = ({ x, y }) => (
    <g className="eye">
        <ellipse cx={x} cy={y} rx="7" ry="9" />
        <circle cx={x + 2.6} cy={y - 3.6} r="3" fill="#fff" />
        <circle cx={x - 2.4} cy={y + 3.4} r="1.5" fill="#fff" />
    </g>
);

const Face = ({ ey, my }) => (
    <>
        <Eye x={50} y={ey} />
        <Eye x={90} y={ey} />

        <ellipse
            className="cheek"
            cx="35"
            cy={ey + 17}
            rx="10"
            ry="6"
        />

        <ellipse
            className="cheek"
            cx="105"
            cy={ey + 17}
            rx="10"
            ry="6"
        />

        <ellipse
            className="tear"
            cx="42"
            cy={ey + 14}
            rx="3"
            ry="5"
        />

        <path
            className="open"
            d={`M63 ${my} Q70 ${my + 16} 77 ${my} Z`}
        />

        <path
            className="mouth"
            d={`M62 ${my} Q66 ${my + 6} 70 ${my} Q74 ${my + 6} 78 ${my}`}
        />
    </>
);

export function Character({
    type = "teddy",
    fur = "#d9a36a",
    mood = "",
    wave = false,
}) {
    const id = useId().replace(/\W/g, "");
    const girl = type === "bunny";

    const fill = `url(#g${id})`;
    const highlight = `url(#h${id})`;

    const arm = (x, rotation, className) => (
        <g className={className}>
            <ellipse
                cx={x}
                cy="134"
                rx="9"
                ry="15"
                fill={girl ? fill : highlight}
                transform={`rotate(${rotation} ${x} 134)`}
            />

            <circle
                cx={x + (rotation > 0 ? -3 : 3)}
                cy="147"
                r="6.5"
                fill={fill}
            />
        </g>
    );

    return (
        <svg className={`bear ${mood}`} viewBox="0 0 140 170" aria-hidden="true">
            <defs>
                <radialGradient id={`g${id}`} cx=".35" cy=".28" r=".9">
                    <stop
                        offset="0"
                        stopColor={girl ? "#ffffff" : mix(fur)}
                    />
                    <stop
                        offset="1"
                        stopColor={girl ? "#ffd9e8" : fur}
                    />
                </radialGradient>

                <linearGradient id={`h${id}`} x1="0" y1="0" x2="1" y2="1">
                    <stop
                        offset="0"
                        stopColor={girl ? "#ffb0cd" : "#ffe680"}
                    />
                    <stop
                        offset="1"
                        stopColor={girl ? "#ff6f9f" : "#ffc12e"}
                    />
                </linearGradient>
            </defs>

            <ellipse cx="52" cy="163" rx="14" ry="7" fill={fill} />
            <ellipse cx="88" cy="163" rx="14" ry="7" fill={fill} />

            <g className="bd">
                {girl ? (
                    <>
                        <path
                            d="M44 122 Q70 110 96 122 L106 160 Q70 170 34 160 Z"
                            fill={highlight}
                        />
                        <ellipse cx="70" cy="119" rx="15" ry="6" fill="#fff" />
                        <path
                            className="ns"
                            d="M70 140 C60 130 57 140 70 150 C83 140 80 130 70 140Z"
                            fill="#fff"
                        />
                    </>
                ) : (
                    <>
                        <ellipse cx="70" cy="114" rx="34" ry="14" fill={highlight} />
                        <ellipse cx="70" cy="138" rx="32" ry="27" fill={highlight} />
                        <path
                            d="M52 146 Q70 154 88 146 L85 160 Q70 165 55 160 Z"
                            fill="#ffb92e"
                        />
                        <path d="M62 120 L62 133 M78 120 L78 133" fill="none" />
                    </>
                )}
            </g>

            {arm(36, 22, "")}
            {arm(104, -22, wave ? "armR" : "")}

            {girl ? (
                <>
                    <g className="ear">
                        <ellipse
                            cx="46"
                            cy="36"
                            rx="14"
                            ry="32"
                            fill={fill}
                            transform="rotate(-10 46 36)"
                        />
                        <ellipse
                            className="ns"
                            cx="46"
                            cy="40"
                            rx="7"
                            ry="22"
                            fill="#ffb3cf"
                            transform="rotate(-10 46 36)"
                        />
                    </g>

                    <g className="ear" style={{ animationDelay: "-1.4s" }}>
                        <ellipse
                            cx="94"
                            cy="36"
                            rx="14"
                            ry="32"
                            fill={fill}
                            transform="rotate(10 94 36)"
                        />
                        <ellipse
                            className="ns"
                            cx="94"
                            cy="40"
                            rx="7"
                            ry="22"
                            fill="#ffb3cf"
                            transform="rotate(10 94 36)"
                        />
                    </g>

                    <ellipse cx="70" cy="82" rx="51" ry="43" fill={fill} />

                    <ellipse
                        className="ns"
                        cx="70"
                        cy="91"
                        rx="4.5"
                        ry="3.2"
                        fill="#ff7aa5"
                    />

                    <Face ey={82} my={99} />

                    <path
                        d="M36 74 L29 70 M38 70 L33 64 M104 74 L111 70 M102 70 L107 64"
                        fill="none"
                    />

                    <path
                        d="M100 52 L84 42 L84 62 Z M100 52 L116 42 L116 62 Z"
                        fill="#ff5c9a"
                    />

                    <circle cx="100" cy="52" r="5.5" fill="#ff2f7f" />
                </>
            ) : (
                <>
                    <g className="ear">
                        <circle cx="30" cy="38" r="17" fill={fill} />
                        <circle className="ns" cx="30" cy="38" r="8.5" fill="#ffb3c6" />
                    </g>

                    <g className="ear" style={{ animationDelay: "-1.4s" }}>
                        <circle cx="110" cy="38" r="17" fill={fill} />
                        <circle className="ns" cx="110" cy="38" r="8.5" fill="#ffb3c6" />
                    </g>

                    <ellipse cx="70" cy="82" rx="52" ry="44" fill={fill} />

                    <ellipse
                        className="ns"
                        cx="70"
                        cy="93"
                        rx="19"
                        ry="14"
                        fill="#fff0e0"
                    />

                    <ellipse
                        className="ns"
                        cx="70"
                        cy="87"
                        rx="6.5"
                        ry="4.6"
                        fill="#3d1230"
                    />

                    <Face ey={76} my={96} />

                    <path d="M62 40 Q66 24 71 38 Q76 26 80 41" fill="none" />
                </>
            )}

            <g>
                <text className="ht" x="8" y="44">♥</text>
                <text
                    className="ht"
                    x="120"
                    y="38"
                    style={{ animationDelay: "1s" }}
                >
                    ♥
                </text>
                <text
                    className="ht"
                    x="66"
                    y="12"
                    style={{ animationDelay: "2s" }}
                >
                    ♥
                </text>
            </g>
        </svg>
    );
}

/* ---------- section ---------- */

const Section = ({ n, className = "", children }) => (
    <section
        id={`ll-s${n}`}
        data-s={n}
        className={className}
        style={{ "--bg": `var(--c${n})` }}
    >
        {children}
    </section>
);

const goTo = (number) => {
    document
        .getElementById(`ll-s${number}`)
        ?.scrollIntoView({ behavior: "smooth" });
};

/* ---------- 1. hero ---------- */

function Hero({ d, boyName, girlName, boyFur, burst }) {
    const goal = d.say.length;

    const [taps, setTaps] = useState(0);
    const [jump, setJump] = useState(-1);

    const done = taps >= goal;

    useEffect(() => {
        if (!done) return;

        const timer = setTimeout(() => {
            burst(window.innerWidth / 2, window.innerHeight * 0.4, 30);
        }, 500);

        return () => clearTimeout(timer);
    }, [done, burst]);

    const tap = (index, event) => {
        if (done) return;

        setJump(index);
        setTimeout(() => setJump(-1), 600);

        setTaps((previous) => previous + 1);

        burst(event.clientX, event.clientY, 6, ["❤️", "💗"]);
    };

    const mood = done ? "joy" : "";

    return (
        <Section n={1} className={done ? "done" : ""}>
            <div className="bubble">
                {taps === 0
                    ? d.bubble
                    : d.say[Math.min(taps, goal) - 1]}
            </div>

            <div className={`bears ${done ? "hug" : ""}`}>
                <button
                    className={`slot s1b ${jump === 0 ? "jump" : ""}`}
                    onClick={(event) => tap(0, event)}
                    aria-label={boyName}
                >
                    <div className="bwrap">
                        <Character type="teddy" fur={boyFur} mood={mood} wave />
                    </div>
                </button>

                <button
                    className={`slot s2b ${jump === 1 ? "jump" : ""}`}
                    onClick={(event) => tap(1, event)}
                    aria-label={girlName}
                >
                    <div className="bwrap">
                        <Character type="bunny" mood={mood} />
                    </div>
                </button>
            </div>

            <div className="meter" aria-live="polite">
                {"❤️".repeat(taps)}
                {"🤍".repeat(Math.max(goal - taps, 0))}
            </div>

            {!done && <p className="task">{d.task}</p>}

            <div className={`rv1 ${done ? "show" : ""}`}>
                <h1>{d.title}</h1>
                <p>{d.subtitle}</p>

                <button
                    className="arrow"
                    onClick={() => goTo(2)}
                    aria-label="Neeche jao"
                >
                    ⌄
                </button>
            </div>
        </Section>
    );
}

/* ---------- 2. gifts ---------- */

const GIFT_COLORS = ["#ffb3cb", "#bfe6ff", "#ffe08a"];

function Gifts({ d, burst }) {
    const [open, setOpen] = useState([]);

    const count = d.items.length;

    return (
        <Section n={2}>
            <h2>{d.title}</h2>
            <p className="task">{d.task}</p>

            <div className="gifts">
                {d.items.map((message, index) => {
                    const isOpen = open.includes(index);

                    return (
                        <button
                            key={index}
                            className={`gift card ${isOpen ? "on" : ""}`}
                            style={{
                                background: GIFT_COLORS[index % GIFT_COLORS.length],
                            }}
                            onClick={(event) => {
                                if (isOpen) return;

                                setOpen((previous) => [...previous, index]);

                                burst(
                                    event.clientX,
                                    event.clientY,
                                    14,
                                    ["🎉", "✨", "💖"]
                                );
                            }}
                        >
                            {isOpen ? (
                                <span className="m">{message}</span>
                            ) : (
                                <span className="e">🎁</span>
                            )}
                        </button>
                    );
                })}
            </div>

            <p className="gp">
                {open.length === 0
                    ? ""
                    : open.length < count
                        ? `${open.length} / ${count} gifts khule`
                        : d.done}
            </p>
        </Section>
    );
}

/* ---------- 3. balloons ---------- */

const BALLOON_COLORS = [
    "#ff6f9f",
    "#ffc93c",
    "#7fd0ff",
    "#a98bff",
    "#ff9a6b",
];

function Balloons({ d, burst }) {
    const [popped, setPopped] = useState([]);

    const tilt = useMemo(
        () => d.items.map(() => Math.random() * 6 - 3),
        [d.items]
    );

    return (
        <Section n={3}>
            <h2>{d.title}</h2>
            <p className="task">{d.task}</p>

            <div className="sky">
                {d.items.map(
                    (_, index) =>
                        !popped.includes(index) && (
                            <button
                                key={index}
                                className="bl"
                                style={{
                                    background:
                                        BALLOON_COLORS[index % BALLOON_COLORS.length],
                                }}
                                aria-label={`Gubbara ${index + 1}`}
                                onClick={(event) => {
                                    const rect = event.currentTarget.getBoundingClientRect();

                                    burst(
                                        rect.left + 37,
                                        rect.top + 46,
                                        10,
                                        ["💥", "✨", "🎈"]
                                    );

                                    setPopped((previous) => [...previous, index]);
                                }}
                            >
                                ?
                            </button>
                        )
                )}
            </div>

            <div className="notes">
                {popped.map((index) => (
                    <div
                        key={index}
                        className="note"
                        style={{ transform: `rotate(${tilt[index]}deg)` }}
                    >
                        {d.items[index]}
                    </div>
                ))}

                {popped.length === d.items.length && (
                    <div className="note" style={{ background: "#ffd0e2" }}>
                        {d.finale}
                    </div>
                )}
            </div>
        </Section>
    );
}

/* ---------- 4. photo booth ---------- */

function Sticker({ sticker, frame }) {
    const [position, setPosition] = useState({
        left: `${sticker.x}%`,
        top: `${sticker.y}%`,
    });

    const drag = useRef(null);

    return (
        <span
            className="stk"
            style={{ left: position.left, top: position.top }}
            onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);

                const rect = event.currentTarget.getBoundingClientRect();

                drag.current = {
                    dx: event.clientX - rect.left,
                    dy: event.clientY - rect.top,
                };
            }}
            onPointerMove={(event) => {
                if (!drag.current) return;

                const rect = frame.current.getBoundingClientRect();

                setPosition({
                    left:
                        Math.max(
                            0,
                            Math.min(
                                rect.width - 30,
                                event.clientX - rect.left - drag.current.dx
                            )
                        ) + "px",

                    top:
                        Math.max(
                            0,
                            Math.min(
                                rect.height - 30,
                                event.clientY - rect.top - drag.current.dy
                            )
                        ) + "px",
                });
            }}
            onPointerUp={() => {
                drag.current = null;
            }}
        >
            {sticker.emoji}
        </span>
    );
}

function PhotoBooth({ d }) {
    const [src, setSrc] = useState(d.src || "");
    const [stickers, setStickers] = useState([]);
    const [over, setOver] = useState(false);

    const frame = useRef(null);
    const file = useRef(null);

    useEffect(() => {
        setSrc(d.src || "");
    }, [d.src]);

    const loadPhoto = (selectedFile) => {
        if (!selectedFile || !selectedFile.type.startsWith("image/")) {
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            setSrc(reader.result);
        };

        reader.readAsDataURL(selectedFile);
    };

    return (
        <Section n={4}>
            <h2>{d.title}</h2>
            <p className="task">{d.task}</p>

            <div className="booth card">
                <div
                    ref={frame}
                    className={`frame ${over ? "drop" : ""}`}
                    onDragOver={(event) => {
                        event.preventDefault();
                        setOver(true);
                    }}
                    onDragLeave={() => setOver(false)}
                    onDrop={(event) => {
                        event.preventDefault();
                        setOver(false);
                        loadPhoto(event.dataTransfer.files[0]);
                    }}
                >
                    {src ? (
                        <img key={src} src={src} alt="Hamari photo" />
                    ) : (
                        <span>{d.placeholder}</span>
                    )}

                    {stickers.map((sticker) => (
                        <Sticker
                            key={sticker.id}
                            sticker={sticker}
                            frame={frame}
                        />
                    ))}
                </div>

                <div
                    className="cap"
                    contentEditable
                    suppressContentEditableWarning
                    spellCheck={false}
                >
                    {d.caption}
                </div>
            </div>

            <input
                ref={file}
                type="file"
                accept="image/*"
                hidden
                onChange={(event) => loadPhoto(event.target.files[0])}
            />

            <div className="row">
                {d.stickers.map((emoji, index) => (
                    <button
                        key={`${emoji}-${index}`}
                        className="chip"
                        aria-label={`Sticker ${emoji}`}
                        onClick={() =>
                            setStickers((previous) => [
                                ...previous,
                                {
                                    id: `${Date.now()}-${Math.random()}`,
                                    emoji,
                                    x: 15 + Math.random() * 60,
                                    y: 15 + Math.random() * 60,
                                },
                            ])
                        }
                    >
                        {emoji}
                    </button>
                ))}
            </div>

            <div className="row">
                <button className="btn" onClick={() => file.current?.click()}>
                    📷 Photo chuno
                </button>

                <button
                    className="btn alt"
                    onClick={() => setStickers([])}
                >
                    Stickers hatao
                </button>
            </div>
        </Section>
    );
}

/* ---------- 5. scratch letter ---------- */

function Scratch({ d, burst }) {
    const box = useRef(null);
    const canvas = useRef(null);
    const drawing = useRef(false);
    const started = useRef(false);

    const [gone, setGone] = useState(false);

    const initialize = useCallback(() => {
        if (!canvas.current || !box.current) return;

        const element = canvas.current;
        const rect = box.current.getBoundingClientRect();
        const context = element.getContext("2d");

        if (!context || !rect.width || !rect.height) return;

        element.width = rect.width;
        element.height = rect.height;

        const gradient = context.createLinearGradient(
            0,
            0,
            rect.width,
            rect.height
        );

        gradient.addColorStop(0, "#ff8fb4");
        gradient.addColorStop(0.5, "#ffc93c");
        gradient.addColorStop(1, "#7fd8ff");

        context.globalCompositeOperation = "source-over";
        context.fillStyle = gradient;
        context.fillRect(0, 0, rect.width, rect.height);

        context.font = '800 26px "Baloo 2", sans-serif';
        context.textAlign = "center";
        context.fillStyle = "#3d1230";

        context.fillText(
            d.scratchText,
            rect.width / 2,
            rect.height / 2
        );

        for (let index = 0; index < 30; index++) {
            context.fillStyle = "rgba(255,255,255,.5)";
            context.beginPath();
            context.arc(
                Math.random() * rect.width,
                Math.random() * rect.height,
                5,
                0,
                7
            );
            context.fill();
        }
    }, [d.scratchText]);

    useEffect(() => {
        setGone(false);
        started.current = false;

        const timer = setTimeout(initialize, 300);

        const observer = new ResizeObserver(() => {
            if (!started.current) initialize();
        });

        if (box.current) observer.observe(box.current);

        return () => {
            clearTimeout(timer);
            observer.disconnect();
        };
    }, [initialize, d.paragraphs, d.signature]);

    const scratch = (event) => {
        if (!drawing.current || !canvas.current) return;

        const element = canvas.current;
        const rect = element.getBoundingClientRect();
        const context = element.getContext("2d");

        context.globalCompositeOperation = "destination-out";
        context.beginPath();

        context.arc(
            event.clientX - rect.left,
            event.clientY - rect.top,
            24,
            0,
            7
        );

        context.fill();
    };

    const checkScratch = () => {
        const element = canvas.current;
        if (!element) return;

        const context = element.getContext("2d");
        const pixels = context.getImageData(
            0,
            0,
            element.width,
            element.height
        ).data;

        let transparent = 0;
        let total = 0;

        for (let index = 3; index < pixels.length; index += 160) {
            total++;

            if (pixels[index] < 20) {
                transparent++;
            }
        }

        if (total > 0 && transparent / total > 0.5 && !gone) {
            setGone(true);

            const rect = box.current.getBoundingClientRect();

            burst(
                rect.left + rect.width / 2,
                rect.top + 40,
                26,
                ["💌", "❤️", "✨"]
            );
        }
    };

    return (
        <Section n={5}>
            <h2>{d.title}</h2>

            {!gone && <p className="task">{d.task}</p>}

            <div className="scr" ref={box}>
                <div className="txt">
                    {d.paragraphs.map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                    ))}

                    <div className="sg">{d.signature}</div>
                </div>

                <canvas
                    ref={canvas}
                    className={gone ? "gone" : ""}
                    onPointerDown={(event) => {
                        started.current = true;
                        drawing.current = true;

                        event.currentTarget.setPointerCapture(event.pointerId);
                        scratch(event);
                    }}
                    onPointerMove={scratch}
                    onPointerUp={() => {
                        drawing.current = false;
                        checkScratch();
                    }}
                    onPointerCancel={() => {
                        drawing.current = false;
                    }}
                />
            </div>
        </Section>
    );
}

/* ---------- 6. final question ---------- */

function Finale({ d, boyFur, burst }) {
    const [dodge, setDodge] = useState(0);
    const [position, setPosition] = useState(null);
    const [yes, setYes] = useState(false);

    const mood = yes ? "joy" : dodge ? "sad" : "";

    const run = (event) => {
        event.preventDefault();

        setDodge((previous) => previous + 1);

        setPosition({
            left: 10 + Math.random() * (window.innerWidth - 150),
            top: 10 + Math.random() * (window.innerHeight - 70),
        });
    };

    const sayYes = () => {
        setYes(true);

        [0, 300, 650].forEach((delay) => {
            setTimeout(() => {
                burst(
                    window.innerWidth * (0.25 + Math.random() * 0.5),
                    window.innerHeight * (0.3 + Math.random() * 0.3),
                    40
                );
            }, delay);
        });
    };

    return (
        <Section n={6}>
            <div className={`bears ${yes ? "hug" : ""}`}>
                <div className="slot s1b">
                    <div className="bwrap">
                        <Character type="teddy" fur={boyFur} mood={mood} />
                    </div>
                </div>

                <div className="slot s2b">
                    <div className="bwrap">
                        <Character type="bunny" mood={mood} />
                    </div>
                </div>
            </div>

            <h2>{d.title}</h2>
            <p>{d.text}</p>

            <div className="arena">
                {!yes && (
                    <button
                        className="btn"
                        style={{
                            transform: `scale(${Math.min(1 + dodge * 0.12, 1.8)})`,
                        }}
                        onClick={sayYes}
                    >
                        {d.yes}
                    </button>
                )}

                {!yes && (
                    <button
                        className={`btn alt ${position ? "fly" : ""}`}
                        style={position || undefined}
                        onPointerEnter={run}
                        onPointerDown={run}
                        onFocus={run}
                    >
                        {d.no[Math.min(dodge, d.no.length - 1)]}
                    </button>
                )}
            </div>

            <div className={`yay ${yes ? "on" : ""}`}>
                {yes ? d.answer : ""}
            </div>
        </Section>
    );
}

/* ---------- root component ---------- */

// File: client/src/templates/love-letter/LoveLetter.jsx
// Replace only the existing LoveLetter root component with this code

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function LoveLetter({ data, className = "" }) {
    const location = useLocation();
    const { shareToken } = useParams();

    const [fetchedGift, setFetchedGift] = useState(null);
    const [isGiftLoading, setIsGiftLoading] = useState(false);
    const [giftError, setGiftError] = useState("");

    // Public gift link: fetch saved gift using shareToken
    useEffect(() => {
        if (!shareToken || data) return;

        let isActive = true;

        const fetchGift = async () => {
            try {
                setIsGiftLoading(true);
                setGiftError("");

                const response = await axios.get(
                    `${API_URL}/api/gifts/${shareToken}`
                );

                if (isActive) {
                    setFetchedGift(response.data.gift);
                }
            } catch (error) {
                if (isActive) {
                    setGiftError(
                        error.response?.data?.message || "Gift not found"
                    );
                }
            } finally {
                if (isActive) {
                    setIsGiftLoading(false);
                }
            }
        };

        fetchGift();

        return () => {
            isActive = false;
        };
    }, [shareToken, data]);

    // Prefer the direct data prop (CustomizeGift live preview).
    // Otherwise use Checkout preview data or fetched public gift data.
    const routeLoveLetterData =
        fetchedGift?.customData?.loveLetter ||
        location.state?.customData?.loveLetter ||
        location.state?.gift?.customData?.loveLetter ||
        location.state?.loveLetter ||
        null;

    const finalData = data ?? routeLoveLetterData;

    const [mascotText, setMascotText] = useState("");
    const [mascotJump, setMascotJump] = useState(false);

    const root = useRef(null);
    const [burst, layer] = useBursts();

    const d = useMemo(() => {
        const mergedData = merge(defaultLoveLetterData, finalData);

        // Database photo.url is mapped to photo.src for PhotoBooth.
        return {
            ...mergedData,
            photo: {
                ...mergedData.photo,
                src:
                    mergedData.photo?.src ||
                    mergedData.photo?.url ||
                    "",
            },
        };
    }, [finalData]);

    const jumpMascot = useCallback(() => {
        setMascotJump(true);

        setTimeout(() => {
            setMascotJump(false);
        }, 600);
    }, []);

    useEffect(() => {
        const element = root.current;
        if (!element) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    const sectionNumber = Number(entry.target.dataset.s);

                    setMascotText(d.hints[sectionNumber - 1] || "");
                    jumpMascot();
                });
            },
            { threshold: 0.55 }
        );

        element
            .querySelectorAll("section[data-s]")
            .forEach((section) => observer.observe(section));

        return () => observer.disconnect();
    }, [d.hints, jumpMascot]);

    if (shareToken && isGiftLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-lg text-gray-600">
                    Loading your gift...
                </p>
            </div>
        );
    }

    if (shareToken && giftError) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-lg text-red-500">{giftError}</p>
            </div>
        );
    }

    return (
        <div
            ref={root}
            className={`ll ${className}`}
            onClick={jumpMascot}
        >
            <Hero
                d={d.hero}
                boyName={d.boyName}
                girlName={d.girlName}
                boyFur={d.boyFur}
                burst={burst}
            />

            <Gifts d={d.memories} burst={burst} />

            <Balloons d={d.reasons} burst={burst} />

            <PhotoBooth d={d.photo} />

            <Scratch d={d.letter} burst={burst} />

            <Finale
                d={d.question}
                boyFur={d.boyFur}
                burst={burst}
            />

            {layer}

            <div className={`mas ${mascotJump ? "jump" : ""}`}>
                <div className="bwrap">
                    <Character type="teddy" fur={d.mascotFur} wave />
                </div>

                <div className="mtxt">
                    {mascotText || `Hii! Main ${d.mascotName} hoon 🍬`}
                </div>
            </div>
        </div>
    );
}