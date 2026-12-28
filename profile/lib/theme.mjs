// Obsidian Monolith palette derived directly from Parth's Next.js portfolio
// Dark: void #080808, obsidian #151515, surface #202020, ink #F5F5F5
// Light: paper #F7F7F5, surface #EFEFED, void ink #080808
export const THEMES = {
  light: {
    mode: "light",
    bg: "#F7F7F5",
    surface: "#EFEFED",
    surfaceAlt: "#E7E7E3",
    border: "#D4D4D0",
    borderStrong: "#A8A8A3",
    gridLine: "rgba(8, 8, 8, 0.045)",
    text: "#080808",
    secondary: "#3A3A38",
    muted: "#6E6E6A",
    accent: "#080808",
    accentInv: "#F7F7F5",
    levels: ["#E6E6E2", "#C4C4BF", "#8E8E89", "#474744", "#080808"],
    barShades: ["#080808", "#3F3F3C", "#70706B", "#A1A19C", "#CCCCCA"],
    vignette: "#F7F7F5",
  },
  dark: {
    mode: "dark",
    bg: "#080808",
    surface: "#121212",
    surfaceAlt: "#1A1A1A",
    border: "#262626",
    borderStrong: "#4A4A4A",
    gridLine: "rgba(255, 255, 255, 0.04)",
    text: "#F5F5F5",
    secondary: "#C4C4C4",
    muted: "#858585",
    accent: "#F5F5F5",
    accentInv: "#080808",
    levels: ["#151515", "#2B2B2B", "#545454", "#9E9E9E", "#F5F5F5"],
    barShades: ["#F5F5F5", "#B8B8B8", "#7D7D7D", "#4D4D4D", "#2E2E2E"],
    vignette: "#080808",
  },
};

export function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function wrapText(text, maxChars) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current += " " + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}
