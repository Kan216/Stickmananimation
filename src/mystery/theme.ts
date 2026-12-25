import "@fontsource/noto-serif-myanmar/500.css";
import "@fontsource/noto-serif-myanmar/900.css";
import "@fontsource/noto-sans-myanmar/500.css";
import "@fontsource/noto-sans-myanmar/700.css";
import "@fontsource/spectral/latin-500.css";
import "@fontsource/spectral/latin-700.css";
import { continueRender, delayRender } from "remotion";

// "Lacquer and leaf": the colours of Burmese lacquerware. Warm lacquer, cinnabar and gold
// leaf carry what is documented; monsoon blue-green carries what nobody can prove. Keep that
// meaning: colour tells the viewer how sure we are.
export const C = {
  lacquer: "#120B0A",
  lacquer2: "#22110F",
  umber: "#3B1E18",
  cinnabar: "#D63A1C",
  leaf: "#E5A62E",
  leafDeep: "#94601A",
  palm: "#E2CC9B",
  bone: "#F5EBD5",
  monsoon0: "#071317",
  monsoon: "#0E2229",
  monsoon2: "#1F4A54",
  mist: "#93B8B7",
} as const;

export const F = {
  display: '"Spectral", "Noto Serif Myanmar", serif',
  text: '"Spectral", "Noto Sans Myanmar", sans-serif',
} as const;

const handle = delayRender("fonts");
export const fontsReady = Promise.all(
  [
    ["900 80px 'Noto Serif Myanmar'", "မြန်မာ"],
    ["500 80px 'Noto Serif Myanmar'", "မြန်မာ"],
    ["500 40px 'Noto Sans Myanmar'", "မြန်မာ"],
    ["700 40px 'Noto Sans Myanmar'", "မြန်မာ"],
    ["500 40px 'Spectral'", "abc 123"],
    ["700 40px 'Spectral'", "abc 123"],
  ].map(([font, sample]) => document.fonts.load(font, sample)),
);
fontsReady.then(() => continueRender(handle));
