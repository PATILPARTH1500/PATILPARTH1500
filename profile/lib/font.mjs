import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const __dirname = dirname(fileURLToPath(import.meta.url));
const MONO_DIR = resolve(__dirname, "../../node_modules/@fontsource/jetbrains-mono/files");
const DISPLAY_DIR = resolve(__dirname, "../../node_modules/@fontsource/space-grotesk/files");

let mono400 = null;
let mono700 = null;
let display500 = null;
let display700 = null;

async function loadFonts() {
  if (!mono400) {
    [mono400, mono700, display500, display700] = await Promise.all([
      readFile(resolve(MONO_DIR, "jetbrains-mono-latin-400-normal.woff2")),
      readFile(resolve(MONO_DIR, "jetbrains-mono-latin-700-normal.woff2")),
      readFile(resolve(DISPLAY_DIR, "space-grotesk-latin-500-normal.woff2")),
      readFile(resolve(DISPLAY_DIR, "space-grotesk-latin-700-normal.woff2")),
    ]);
  }
}

export async function buildFontFaceCss(textSamples) {
  await loadFonts();
  const uniqueChars = [...new Set(textSamples.join("") + " 0123456789.-:/()·↗—°")].join("");

  const [subMono400, subMono700, subDisp500, subDisp700] = await Promise.all([
    subsetFont(mono400, uniqueChars, { targetFormat: "woff2" }),
    subsetFont(mono700, uniqueChars, { targetFormat: "woff2" }),
    subsetFont(display500, uniqueChars, { targetFormat: "woff2" }),
    subsetFont(display700, uniqueChars, { targetFormat: "woff2" }),
  ]);

  return `
@font-face {
  font-family: 'JetBrains Mono';
  font-style: normal;
  font-weight: 400;
  src: url('data:font/woff2;base64,${subMono400.toString("base64")}') format('woff2');
}
@font-face {
  font-family: 'JetBrains Mono';
  font-style: normal;
  font-weight: 700;
  src: url('data:font/woff2;base64,${subMono700.toString("base64")}') format('woff2');
}
@font-face {
  font-family: 'Space Grotesk';
  font-style: normal;
  font-weight: 500;
  src: url('data:font/woff2;base64,${subDisp500.toString("base64")}') format('woff2');
}
@font-face {
  font-family: 'Space Grotesk';
  font-style: normal;
  font-weight: 700;
  src: url('data:font/woff2;base64,${subDisp700.toString("base64")}') format('woff2');
}`;
}
