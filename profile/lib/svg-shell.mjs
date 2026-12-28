import { buildFontFaceCss } from "./font.mjs";
import { escapeXml } from "./theme.mjs";

export async function wrapCardSvg({
  width,
  height,
  title,
  theme,
  textSamples,
  extraCss = "",
  body,
  showGrid = true,
  showBrackets = true,
}) {
  const fontCss = await buildFontFaceCss(textSamples);
  const gridId = `bgGrid-${width}-${height}`;

  const css = `
${fontCss}
* { box-sizing: border-box; }
.disp { font-family: 'Space Grotesk', system-ui, sans-serif; fill: ${theme.text}; }
.disp-sec { font-family: 'Space Grotesk', system-ui, sans-serif; fill: ${theme.secondary}; }
.disp-inv { font-family: 'Space Grotesk', system-ui, sans-serif; fill: ${theme.accentInv}; }
.mono { font-family: 'JetBrains Mono', monospace; fill: ${theme.text}; }
.mono-sec { font-family: 'JetBrains Mono', monospace; fill: ${theme.secondary}; }
.mono-m { font-family: 'JetBrains Mono', monospace; fill: ${theme.muted}; }
.mono-inv { font-family: 'JetBrains Mono', monospace; fill: ${theme.accentInv}; }
.pulse {
  animation: livePulse 2.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}
@keyframes livePulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.25; }
}
.bar-fill {
  transform-box: fill-box;
  transform-origin: left center;
  animation: barGrow 1.2s cubic-bezier(0.22, 1, 0.36, 1) backwards;
}
@keyframes barGrow {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
.scanline {
  animation: scanMove 6s linear infinite;
}
@keyframes scanMove {
  0% { transform: translateY(-20px); opacity: 0; }
  12% { opacity: 0.35; }
  88% { opacity: 0.35; }
  100% { transform: translateY(310px); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .pulse, .bar-fill, .scanline {
    animation: none !important;
    transform: none !important;
    opacity: 1 !important;
  }
}
${extraCss}
`;

  const brackets = showBrackets
    ? `
  <g stroke="${theme.borderStrong}" stroke-width="1.25" fill="none">
    <path d="M12 22 V12 H22"/>
    <path d="M${width - 22} 12 H${width - 12} V22"/>
    <path d="M12 ${height - 22} V${height - 12} H22"/>
    <path d="M${width - 22} ${height - 12} H${width - 12} V${height - 22}"/>
  </g>`
    : "";

  const gridDef = showGrid
    ? `
  <defs>
    <pattern id="${gridId}" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="${theme.gridLine}" stroke-width="1"/>
    </pattern>
  </defs>`
    : "";

  const gridRect = showGrid
    ? `<rect x="1" y="1" width="${width - 2}" height="${height - 2}" rx="3.5" fill="url(#${gridId})"/>`
    : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
  <title>${escapeXml(title)}</title>
  <style>${css}</style>
  ${gridDef}
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="4" fill="${theme.bg}" stroke="${theme.border}" stroke-width="1"/>
  ${gridRect}
  ${brackets}
  ${body}
</svg>
`;
}

export function renderSectionHeader(theme, width, code, label, rightLabel = "") {
  return `
  <g>
    <text x="36" y="38" font-size="11.5" font-weight="700" letter-spacing="1.6" class="mono-m">${escapeXml(code)} // ${escapeXml(label)}</text>
    ${rightLabel ? `<text x="${width - 36}" y="38" text-anchor="end" font-size="11" font-weight="400" letter-spacing="1.2" class="mono-m">${escapeXml(rightLabel)}</text>` : ""}
    <line x1="36" y1="52" x2="${width - 36}" y2="52" stroke="${theme.border}" stroke-width="1"/>
  </g>`;
}
