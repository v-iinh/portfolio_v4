// Colours for everything drawn in JavaScript: the SVG engravings and the two canvases.
// Page colours (text, rules, shadows, overlays) are CSS tokens at the top of styles.css.
// Some values appear in both places on purpose; each pair is marked "matches styles.css".
//
// `T` always holds the current theme. App calls setTheme() before each render, so every drawing
// reads its colours from `T` and redraws when the theme changes.

export const THEMES = {
  dark: {
    INK: "#C8A55A",     // gold engraving on the cards
    SKY_INK: "#B9BEC7", // silver for the sky
    PAPER: "#0F0E0D",   // black card stock (matches --card-stock)
    LINE: "#D2B068",    // gold engraving on the box (matches --box-line)
    BOX: ["#030303", "#181818", "#0D0D0D", "#020202"], // the box body, left to right (matches --box-body)
    BOX_WIN: "#070707", // the box's window and ribbon
    // canvas colours as "r,g,b", warm silver so nothing reads as stark white
    DUST: "190,186,174",
    STAR: "204,198,182",
    LINK: "176,172,162",
    REACH: "200,168,98",
    META: "#0A0A0B",    // browser chrome colour (matches --color-paper)
  },
  light: {
    INK: "#1F1B17",
    SKY_INK: "#2A2621",
    PAPER: "#F7F2E7",
    LINE: "#EFE6D2",
    BOX: ["#1E1B18", "#332E28", "#2A2621", "#171512"],
    BOX_WIN: "#221F1B",
    DUST: "42,38,33",
    STAR: "42,38,33",
    LINK: "42,38,33",
    REACH: "122,75,58",
    META: "#EEE7D7",
  },
};

// Font stacks for SVG text (the CSS uses the same families through --font-display and --font-text).
export const FONT = {
  display: "'Cormorant Garamond', Georgia, serif",
  text: "'EB Garamond', Georgia, serif",
};

export const T = { ...THEMES.dark };
export function setTheme(name) {
  Object.assign(T, THEMES[name] || THEMES.dark);
}

// The visitor's choice is remembered; first-time visitors get their system setting.
const STORAGE_KEY = "vinh-tran-theme";

export function initialTheme() {
  if (typeof window === "undefined") return "dark";
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved in THEMES) return saved;
  } catch { /* storage unavailable */ }
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function saveTheme(name) {
  try { window.localStorage.setItem(STORAGE_KEY, name); } catch { /* storage unavailable */ }
}
