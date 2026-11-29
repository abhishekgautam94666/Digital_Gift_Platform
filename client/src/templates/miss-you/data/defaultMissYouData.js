
// Miss You template: default data, themes aur chhote helpers

const dateAfterDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

// List wale fields array bhi ho sakte hain ya "\n" se alag ki hui string bhi
export const toList = (value) =>
  (Array.isArray(value) ? value : String(value ?? "").split("\n"))
    .map((s) => String(s).trim())
    .filter(Boolean);

export const initial = (name) =>
  (String(name ?? "").trim()[0] || "?").toUpperCase();

const DARK = {
  card: "rgba(255,255,255,.08)",
  star: "#ffffff",
  sh: "#ffffff",
};

const LIGHT = {
  card: "rgba(255,255,255,.6)",
  btxt: "#ffffff",
};

export const MISS_YOU_THEMES = {
  "laal-ishq": {
    label: "Laal Ishq",
    scheme: "light",
    vars: {
      card: "rgba(255,255,255,.08)",
      star: "#ffb3bd",
      sh: "#ffe1e5",
      bg1: "#1a0508",
      bg2: "#62101f",
      acc: "#ff4058",
      acc2: "#f7c56b",
      fg: "#fff0f1",
      btxt: "#2a0508",
      ln: "rgba(255,180,190,.22)",
      b1: "#ff1e3c",
      b2: "#9e0029",
      b3: "#ff6a3d",
    },
  },

  "laal-gulaab": {
    label: "Laal Gulaab",
    scheme: "light",
    vars: {
      ...LIGHT,
      bg1: "#fff2f2",
      bg2: "#ffd0d4",
      acc: "#d90429",
      acc2: "#ff4d6d",
      fg: "#4a0d14",
      ln: "rgba(160,20,40,.2)",
      star: "#ff6b81",
      sh: "#ff8fa0",
      b1: "#ff9aa8",
      b2: "#ffc2c2",
      b3: "#ffb3a0",
    },
  },

  "blush-pastel": {
    label: "Blush Pastel",
    scheme: "light",
    vars: {
      ...LIGHT,
      bg1: "#fff3f7",
      bg2: "#ffd9ea",
      acc: "#e0457b",
      acc2: "#a970ff",
      fg: "#5a2142",
      ln: "rgba(140,40,90,.2)",
      star: "#ff8fbf",
      sh: "#ff9ec4",
      b1: "#ffb0d0",
      b2: "#dcc4ff",
      b3: "#ffd1b0",
    },
  },

  "gulabi-aurora": {
    label: "Gulabi Aurora",
    scheme: "light",
    vars: {
      card: "rgba(255,255,255,.8)",
      star: "#a77be8",
      sh: "#eadcff",
      bg1: "#f5edff",
      bg2: "#e9dcff",
      acc: "#a45de0",
      acc2: "#e76ba8",
      fg: "#38234f",
      btxt: "#ffffff",
      ln: "rgba(130,85,180,.22)",
      b1: "#d9a5ff",
      b2: "#a77be8",
      b3: "#ffb0c8",
    },
  },
};

export const DEFAULT_THEME = "laal-ishq";

export const defaultMissYouData = {
  recipientName:"Uska Naam",
  senderName: "Main",

  letter:
    "Pata hai, aaj phir tumhari yaad aayi. Chai banate waqt, gaana sunte waqt, aur raat ko chaand dekhte waqt bhi.\nYe chhoti si chitthi bas ye kehne ke liye hai ki tum bahut, bahut yaad aate ho.",

  distanceKm: 1200,

  memories: [
    "Wo pehli chai",
    "Late night ki baatein",
    "Baarish wali walk",
    "Tumhari hansi",
    "Hamari pagal masti",
  ],

  reasons: [
    "Tumhari hansi",
    "Tumhara 'khana khaya?' poochna",
    "Tumhari aankhein",
    "Tumhari bematlab baatein",
    "Tumhara pyaara sa gussa",
    "Tumhara saath, hamesha",
  ],

  voiceMessage:
    "Hello... bas yaad aa rahi thi. Tumhare bina sab adhoora lagta hai. Jaldi milte hain, tab tak apna khayal rakhna.",

  meetDate: dateAfterDays(14),

  finalLine: "Tab tak bas itna yaad rakhna: tum mere dil mein ho.",

  theme: DEFAULT_THEME,
};

export default defaultMissYouData;
