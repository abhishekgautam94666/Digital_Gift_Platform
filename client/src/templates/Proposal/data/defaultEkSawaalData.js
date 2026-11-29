// export const defaultEkSawaalData = {
//   name: "Jaan",
//   me: "Tumhara Main",
//   mem: "Pehli mulaqat, wo nervous si smile\nRaat 3 baje tak chalti baatein\nWo baarish jab chhata ek hi tha\nHar din jo tumhare saath khaas bana",
//   sec: "Tum meri pehli pasand ho, aur aakhri bhi ♥",
//   rsn: "Kyunki tumhari hansi mera din bana deti hai\nKyunki tumhare saath chup rehna bhi achha lagta hai\nKyunki tum mujhe behtar insaan banati ho\nKyunki tumhare bina sab adhoora hai\nKyunki dil ne kaha, bas yahi hai",
//   code: "143",
//   hint: "I = 1 akshar, Love = 4, You = 3",
//   prom: "Har subah tumhe muskurata dekhunga\nHar mushkil mein tumhara haath thaamunga\nTumhari har baat dil se sununga\nKabhi tumhe akela mehsoos nahi hone dunga\nHar din tumhe thoda aur pyaar karunga",
//   q: "kya tum hamesha ke liye meri banogi?",
//   fin: "Aaj se meri har subah, har kahani aur har dua mein sirf tum ho. I love you.",
//   th: 0,
// }

// export const EK_SAWAAL_THEMES = [
//   { name: 'Pink', bg: '#ffe9ef', accent: '#d6336c', text: '#5b1636' },
//   { name: 'Lavender', bg: '#f4edff', accent: '#8b4fe0', text: '#3d2266' },
//   { name: 'Red', bg: '#2a0510', accent: '#ff5c7a', text: '#fff1f3' },
//   { name: 'Sunset', bg: '#ffcf8a', accent: '#b8003f', text: '#4a0b2a' },
//   { name: 'Magenta', bg: '#1a0629', accent: '#ff4fb8', text: '#fff0fb' },
//   { name: 'Peacock', bg: '#03222a', accent: '#ff6b9d', text: '#effffb' },
//   { name: 'Royal', bg: '#120e2e', accent: '#ff7aa2', text: '#fbefe2' },
// ]
// // Split multiline text into individual lines
// export const splitLines = (value) =>
//   String(value ?? "")
//     .split("\n")
//     .map((line) => line.trim())
//     .filter(Boolean);


export const STORAGE_KEY = "ek-sawaal-v1";

export const defaultEkSawaalData = {
  name: "Jaan",
  me: "Tumhara Main",
  mem: "Pehli mulaqat, wo nervous si smile\nRaat 3 baje tak chalti baatein\nWo baarish jab chhata ek hi tha\nHar din jo tumhare saath khaas bana",
  sec: "Tum meri pehli pasand ho, aur aakhri bhi ♥",
  rsn: "Kyunki tumhari hansi mera din bana deti hai\nKyunki tumhare saath chup rehna bhi achha lagta hai\nKyunki tum mujhe behtar insaan banati ho\nKyunki tumhare bina sab adhoora hai\nKyunki dil ne kaha, bas yahi hai",
  code: "143",
  hint: "I = 1 akshar, Love = 4, You = 3",
  prom: "Har subah tumhe muskurata dekhunga\nHar mushkil mein tumhara haath thaamunga\nTumhari har baat dil se sununga\nKabhi tumhe akela mehsoos nahi hone dunga\nHar din tumhe thoda aur pyaar karunga",
  q: "kya tum hamesha ke liye meri banogi?",
  fin: "Aaj se meri har subah, har kahani aur har dua mein sirf tum ho. I love you.",
  th: 0,
};

export const EK_SAWAAL_THEMES = [
  { n: "Gulaabi Subah", cs: "light", bg1: "#ffe9ef", bg2: "#ffd6c9", bg3: "#ead9ff", ink: "#5b1636", acc: "#d6336c", gold: "#c9963a", card: "rgba(255,255,255,.58)", ln: "rgba(91,22,54,.16)", btxt: "#ffffff", pet: ["#ff9fb8", "#ffc2d1", "#f37f9d", "#ffd9c7"] },
  { n: "Lavender Sapne", cs: "light", bg1: "#f4edff", bg2: "#e3d5ff", bg3: "#ffd9ec", ink: "#3d2266", acc: "#8b4fe0", gold: "#c98aa8", card: "rgba(255,255,255,.58)", ln: "rgba(61,34,102,.16)", btxt: "#ffffff", pet: ["#c9b0ff", "#ffc2dc", "#a98bf0", "#f1e6ff"] },
  { n: "Laal Ishq", cs: "dark", bg1: "#2a0510", bg2: "#6d0f2a", bg3: "#a3123a", ink: "#fff1f3", acc: "#ff5c7a", gold: "#ffc857", card: "rgba(255,255,255,.1)", ln: "rgba(255,255,255,.22)", btxt: "#2a0510", pet: ["#ff4d6d", "#ff8fa3", "#ffc857", "#ff2d55"] },
  { n: "Sunset Glow", cs: "light", bg1: "#ffcf8a", bg2: "#ff8a8a", bg3: "#ff5fa2", ink: "#4a0b2a", acc: "#b8003f", gold: "#d98a00", card: "rgba(255,255,255,.5)", ln: "rgba(74,11,42,.2)", btxt: "#ffffff", pet: ["#fff1c9", "#ffd0e0", "#ffffff", "#ffb37a"] },
  { n: "Magenta Nights", cs: "dark", bg1: "#1a0629", bg2: "#4a0d5e", bg3: "#8e1a6b", ink: "#fff0fb", acc: "#ff4fb8", gold: "#ffd56b", card: "rgba(255,255,255,.1)", ln: "rgba(255,255,255,.22)", btxt: "#2a0626", pet: ["#ff3cac", "#ffa6e1", "#ffd56b", "#b16cff"] },
  { n: "Mor Pankh", cs: "dark", bg1: "#03222a", bg2: "#06505a", bg3: "#0f7a6e", ink: "#effffb", acc: "#ff6b9d", gold: "#f5c451", card: "rgba(255,255,255,.1)", ln: "rgba(255,255,255,.22)", btxt: "#2a0a1a", pet: ["#3ee6c5", "#f5c451", "#ff8fb5", "#7fd1ff"] },
  { n: "Shahi Raat", cs: "dark", bg1: "#120e2e", bg2: "#2a1747", bg3: "#46163a", ink: "#fbefe2", acc: "#ff7aa2", gold: "#e8c27a", card: "rgba(255,255,255,.09)", ln: "rgba(255,255,255,.2)", btxt: "#2a0d1e", pet: ["#ff8fb1", "#e8c27a", "#ffd0dc", "#c76b98"] },
];

// Har scene ke liye background glow ki position [x%, y%]
export const GLOW_POSITIONS = [[50, 0], [15, 10], [85, 5], [50, 100], [50, 20], [20, 90], [80, 0]];

// Customize panel ke fields
export const CUSTOMIZE_FIELDS = [
  { key: "name", label: "Unka naam", type: "input" },
  { key: "me", label: "Tumhara naam", type: "input" },
  { key: "mem", label: "Hamari kahani (har line ek tasveer, 6 tak)", type: "textarea", rows: 4 },
  { key: "sec", label: "Chhupa raaz (scratch card)", type: "input" },
  { key: "rsn", label: "Gulaab ki wajahein (har line alag, 5)", type: "textarea", rows: 5 },
  { key: "code", label: "Taale ka code (1 se 4 number)", type: "input", inputMode: "numeric", maxLength: 4 },
  { key: "hint", label: "Code ka hint", type: "input" },
  { key: "prom", label: "Vaade (har line alag, 5 diye)", type: "textarea", rows: 5 },
  { key: "q", label: "Sawaal", type: "input" },
  { key: "fin", label: "Haan ke baad ka message", type: "textarea", rows: 3 },
];

export const splitLines = (value) =>
  String(value ?? "").split("\n").map((s) => s.trim()).filter(Boolean);

export const getCode = (value) =>
  (String(value ?? "").replace(/\D/g, "") || "143").slice(0, 4);

export function loadSavedData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && typeof saved === "object") return { ...defaultEkSawaalData, ...saved };
  } catch (e) {
    /* ignore */
  }
  return { ...defaultEkSawaalData };
}

export function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    /* ignore */
  }
}
