import { wrapCardSvg, renderSectionHeader } from "./svg-shell.mjs";
import { escapeXml, wrapText } from "./theme.mjs";
import { renderIconSvg } from "./icons.mjs";

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

function formatRange(start, end) {
  if (!start || !end) return "NO ACTIVE RUN";
  return `${start} — ${end}`;
}

export async function renderStreakCard(data, theme) {
  const width = 1280;
  const height = 270;
  const weeks = data.contributions.weeks.slice(-53);
  const cell = 13;
  const gap = 3;
  const gx = 52;
  const gy = 86;

  const longestStart = data.contributions.longestStreak?.start;
  const longestEnd = data.contributions.longestStreak?.end;

  const squares = [];
  for (let w = 0; w < weeks.length; w++) {
    const days = weeks[w].contributionDays;
    for (let d = 0; d < days.length; d++) {
      const day = days[d];
      const level = LEVEL_MAP[day.contributionLevel] ?? 0;
      const x = gx + w * (cell + gap);
      const y = gy + d * (cell + gap);
      const inLongest =
        longestStart && longestEnd && day.date >= longestStart && day.date <= longestEnd;

      squares.push(
        `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="1.5" fill="${
          inLongest ? theme.accent : theme.levels[level]
        }"${inLongest ? ` stroke="${theme.bg}" stroke-width="1"` : ""}/>`
      );
    }
  }

  const allDays = weeks.flatMap((w) => w.contributionDays);
  const firstDate = allDays[0]?.date ?? "";
  const lastDate = allDays[allDays.length - 1]?.date ?? "";
  const rangeLabel = firstDate && lastDate ? `${firstDate} — ${lastDate}` : "LAST 52 WEEKS";

  const total = data.contributions.total;
  const cur = data.contributions.currentStreak;
  const lng = data.contributions.longestStreak;

  const rx = 928;
  const rw = 316;

  const blocks = [
    {
      label: "TOTAL OUTPUT",
      value: `${total}`,
      sub: rangeLabel,
      y: 72,
      highlight: false,
    },
    {
      label: "CURRENT STREAK",
      value: `${cur.count}d`,
      sub: formatRange(cur.start, cur.end),
      y: 132,
      highlight: false,
    },
    {
      label: "LONGEST RUN",
      value: `${lng.count}d`,
      sub: formatRange(lng.start, lng.end),
      y: 192,
      highlight: true,
    },
  ];

  const textSamples = ["04.3 // CONTRIBUTION MATRIX", rangeLabel, "LESS", "MORE"];

  const rightPanel = blocks
    .map((b) => {
      textSamples.push(b.label, b.value, b.sub);
      return `
  <g>
    <rect x="${rx}" y="${b.y}" width="${rw}" height="52" rx="2" fill="${b.highlight ? theme.accent : theme.surface}" stroke="${b.highlight ? theme.accent : theme.border}" stroke-width="1"/>
    <text x="${rx + 14}" y="${b.y + 20}" font-size="10" font-weight="700" letter-spacing="1.2" class="${b.highlight ? "mono-inv" : "mono-m"}">${escapeXml(b.label)}</text>
    <text x="${rx + 14}" y="${b.y + 39}" font-size="10" font-weight="400" class="${b.highlight ? "mono-inv" : "mono-m"}" opacity="${b.highlight ? "0.78" : "1"}">${escapeXml(b.sub)}</text>
    <text x="${rx + rw - 14}" y="${b.y + 36}" text-anchor="end" font-size="26" font-weight="700" class="${b.highlight ? "disp-inv" : "disp"}">${escapeXml(b.value)}</text>
  </g>`;
    })
    .join("");

  const legend = theme.levels
    .map(
      (col, idx) =>
        `<rect x="${gx + 38 + idx * 15}" y="223" width="11" height="11" rx="1.5" fill="${col}"/>`
    )
    .join("");

  const body = `
  ${renderSectionHeader(theme, width, "04.3", "CONTRIBUTION MATRIX", rangeLabel)}
  <rect x="36" y="72" width="874" height="138" rx="2" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
  <g>${squares.join("")}</g>
  <text x="${gx}" y="232" font-size="10" font-weight="700" letter-spacing="1" class="mono-m">LESS</text>
  ${legend}
  <text x="${gx + 120}" y="232" font-size="10" font-weight="700" letter-spacing="1" class="mono-m">MORE</text>
  ${rightPanel}
`;

  return wrapCardSvg({
    width,
    height,
    title: "Contribution Matrix & Streak",
    theme,
    textSamples,
    body,
  });
}

export async function renderProjectsHeadingCard(config, theme) {
  const width = 1280;
  const height = 62;
  const count = String(config.projects.length).padStart(2, "0");

  const body = `
  <text x="36" y="37" font-size="12" font-weight="700" letter-spacing="1.8" class="mono">05 // SHIPPED SYSTEMS</text>
  <line x1="258" y1="33" x2="900" y2="33" stroke="${theme.border}" stroke-width="1"/>
  <text x="${width - 36}" y="37" text-anchor="end" font-size="11" font-weight="400" letter-spacing="1.2" class="mono-m">${count} FLAGSHIP BUILDS · CLICK TO INSPECT ↗</text>
`;

  return wrapCardSvg({
    width,
    height,
    title: "Shipped Systems",
    theme,
    textSamples: ["05 // SHIPPED SYSTEMS", `${count} FLAGSHIP BUILDS · CLICK TO INSPECT ↗`],
    showGrid: false,
    body,
  });
}

export async function renderProjectCard(project, _index, theme) {
  const width = 630;
  const height = 276;
  const descLines = wrapText(project.description, 56).slice(0, 3);
  const stackLine = project.tags.map((t) => t.toUpperCase()).join("  ·  ");

  const textSamples = [
    project.code,
    project.name,
    project.repo,
    project.visibility,
    project.status,
    project.language,
    stackLine,
    "↗",
    ...descLines,
  ];

  const descSvg = descLines
    .map(
      (line, i) =>
        `<text x="32" y="${144 + i * 20}" font-size="12.5" font-weight="400" class="mono-sec">${escapeXml(line)}</text>`
    )
    .join("");

  const statusW = project.status.length * 7 + 18;

  const body = `
  <!-- Top System Header -->
  <text x="32" y="34" font-size="10.5" font-weight="700" letter-spacing="1.4" class="mono-m">${escapeXml(project.code)} // ${escapeXml(project.visibility)}</text>
  <rect x="${width - 54 - statusW}" y="19" width="${statusW}" height="21" rx="2" fill="${theme.surfaceAlt}" stroke="${theme.border}" stroke-width="1"/>
  <text x="${width - 54 - statusW / 2}" y="33" text-anchor="middle" font-size="9.5" font-weight="700" letter-spacing="1" class="mono-sec">${escapeXml(project.status)}</text>
  <text x="${width - 30}" y="34" text-anchor="end" font-size="14" font-weight="700" class="mono">↗</text>
  <line x1="32" y1="48" x2="${width - 32}" y2="48" stroke="${theme.border}" stroke-width="1"/>

  <!-- System Title & Repo -->
  <text x="32" y="88" font-size="28" font-weight="700" letter-spacing="-0.8" class="disp">${escapeXml(project.name)}</text>
  <text x="32" y="110" font-size="11.5" font-weight="400" class="mono-m">${escapeXml(project.repo)}</text>

  <!-- Summary -->
  ${descSvg}

  <!-- Bottom Inline Stack & Primary Language -->
  <line x1="32" y1="214" x2="${width - 32}" y2="214" stroke="${theme.border}" stroke-width="1"/>
  <text x="32" y="242" font-size="10.5" font-weight="700" letter-spacing="1" class="mono-m">${escapeXml(stackLine)}</text>
  <rect x="${width - 32 - project.language.length * 7.4 - 16}" y="233" width="8" height="8" rx="1" fill="${theme.accent}"/>
  <text x="${width - 32}" y="241" text-anchor="end" font-size="11" font-weight="700" class="mono">${escapeXml(project.language)}</text>
`;

  return wrapCardSvg({
    width,
    height,
    title: `${project.name} — ${project.repo}`,
    theme,
    textSamples,
    body,
  });
}

export async function renderLinkCard(link, _index, theme) {
  const width = 300;
  const height = 84;
  const handleFontSize = link.handle.length > 22 ? 10 : 11;

  const body = `
  <rect x="16" y="18" width="48" height="48" rx="2" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
  ${renderIconSvg(link.icon, 28, 30, 24, theme.text)}
  <text x="78" y="34" font-size="16" font-weight="700" class="disp">${escapeXml(link.label)}</text>
  <text x="78" y="54" font-size="${handleFontSize}" font-weight="400" class="mono-m">${escapeXml(link.handle)}</text>
  <text x="${width - 18}" y="30" text-anchor="end" font-size="12" font-weight="700" class="mono-m">${escapeXml(link.num)} ↗</text>
`;

  return wrapCardSvg({
    width,
    height,
    title: `${link.label} — ${link.handle}`,
    theme,
    textSamples: [link.num, link.label, link.handle, "↗"],
    showGrid: false,
    body,
  });
}

export async function renderFooterCard(theme) {
  const width = 1280;
  const height = 68;

  const body = `
  <circle cx="42" cy="34" r="3.5" fill="${theme.accent}" class="pulse"/>
  <text x="56" y="38" font-size="11" font-weight="700" letter-spacing="1.4" class="mono-m">SYSTEM STATUS: OPERATIONAL  //  OBSIDIAN MONOLITH  //  AUTO-SYNCED VIA GITHUB ACTIONS</text>
  <text x="${width - 36}" y="38" text-anchor="end" font-size="11.5" font-weight="700" letter-spacing="1.6" class="mono">PARTH PATIL  //  2026</text>
`;

  return wrapCardSvg({
    width,
    height,
    title: "System Status — Parth Patil",
    theme,
    textSamples: [
      "SYSTEM STATUS: OPERATIONAL // OBSIDIAN MONOLITH // AUTO-SYNCED VIA GITHUB ACTIONS",
      "PARTH PATIL // 2026",
    ],
    showGrid: false,
    body,
  });
}
