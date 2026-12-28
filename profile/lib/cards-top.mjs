import { wrapCardSvg, renderSectionHeader } from "./svg-shell.mjs";
import { escapeXml, wrapText } from "./theme.mjs";
import { renderIconSvg } from "./icons.mjs";

export async function renderHeaderCard(config, portraitUri, theme) {
  const width = 1280;
  const height = 380;

  const focusLines = wrapText(config.currentFocus, 74).slice(0, 2);
  const focusSvg = focusLines
    .map(
      (line, i) =>
        `<text x="40" y="${224 + i * 24}" font-size="15.5" font-weight="500" class="disp-sec">${escapeXml(line)}</text>`
    )
    .join("");

  const specs = [
    { label: "HANDLE", value: `@${config.username}`, x: 40 },
    { label: "INSTITUTION", value: config.institution, x: 316 },
    { label: "PORTFOLIO", value: config.portfolioDomain, x: 604 },
  ];

  const specSvg = specs
    .map(
      (s, i) => `
  <g>
    ${i > 0 ? `<line x1="${s.x - 18}" y1="296" x2="${s.x - 18}" y2="344" stroke="${theme.border}" stroke-width="1"/>` : ""}
    <text x="${s.x}" y="311" font-size="10" font-weight="700" letter-spacing="1.4" class="mono-m">${escapeXml(s.label)}</text>
    <text x="${s.x}" y="336" font-size="13.5" font-weight="700" class="mono">${escapeXml(s.value)}</text>
  </g>`
    )
    .join("");

  const px = 952;
  const py = 72;
  const pw = 288;
  const ph = 276;
  const imgH = 242;

  const body = `
  <defs>
    <clipPath id="portraitClip">
      <rect x="${px + 4}" y="${py + 4}" width="${pw - 8}" height="${imgH}" rx="1"/>
    </clipPath>
    <linearGradient id="portraitFade" x1="0%" y1="55%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="${theme.vignette}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${theme.vignette}" stop-opacity="0.72"/>
    </linearGradient>
  </defs>

  <!-- Top Editorial Identity Bar -->
  <circle cx="44" cy="34" r="3.5" fill="${theme.accent}" class="pulse"/>
  <text x="58" y="38" font-size="11" font-weight="700" letter-spacing="1.6" class="mono-m">01 // VERIFIED ENGINEERING IDENTITY</text>
  <text x="${width - 40}" y="38" text-anchor="end" font-size="11" font-weight="400" letter-spacing="1.2" class="mono-m">${escapeXml(config.location)} · ${escapeXml(config.coords)}</text>
  <line x1="36" y1="52" x2="${width - 36}" y2="52" stroke="${theme.border}" stroke-width="1"/>

  <!-- Left Column: Display Typography & Specs -->
  <text x="38" y="148" font-size="76" font-weight="700" letter-spacing="-2.5" class="disp">${escapeXml(config.name)}</text>

  <line x1="40" y1="176" x2="82" y2="176" stroke="${theme.accent}" stroke-width="2"/>
  <text x="96" y="181" font-size="13" font-weight="700" letter-spacing="1.4" class="mono-sec">${escapeXml(config.role)}</text>

  ${focusSvg}

  <line x1="40" y1="280" x2="912" y2="280" stroke="${theme.border}" stroke-width="1"/>
  ${specSvg}

  <!-- Right Column: Framed Monochrome Portrait -->
  <rect x="${px}" y="${py}" width="${pw}" height="${ph}" rx="2" fill="${theme.surface}" stroke="${theme.borderStrong}" stroke-width="1"/>
  <image href="${portraitUri}" x="${px + 4}" y="${py + 4}" width="${pw - 8}" height="${imgH}" preserveAspectRatio="xMidYMin slice" clip-path="url(#portraitClip)"/>
  <rect x="${px + 4}" y="${py + 4}" width="${pw - 8}" height="${imgH}" fill="url(#portraitFade)" clip-path="url(#portraitClip)"/>
  <g clip-path="url(#portraitClip)">
    <rect x="${px + 4}" y="${py + 4}" width="${pw - 8}" height="2" fill="${theme.accent}" opacity="0.22" class="scanline"/>
  </g>
  <line x1="${px}" y1="${py + imgH + 4}" x2="${px + pw}" y2="${py + imgH + 4}" stroke="${theme.border}" stroke-width="1"/>
  <text x="${px + 12}" y="${py + ph - 10}" font-size="10" font-weight="700" letter-spacing="1.2" class="mono-m">FIG 01 // ${escapeXml(config.name)}</text>
  <text x="${px + pw - 12}" y="${py + ph - 10}" text-anchor="end" font-size="10" font-weight="700" letter-spacing="1.2" class="mono">ONLINE</text>
`;

  return wrapCardSvg({
    width,
    height,
    title: `${config.name} — ${config.role}`,
    theme,
    textSamples: [
      config.name,
      config.role,
      config.location,
      config.coords,
      config.username,
      config.institution,
      config.portfolioDomain,
      config.currentFocus,
      "01 // VERIFIED ENGINEERING IDENTITY HANDLE INSTITUTION PORTFOLIO FIG ONLINE",
    ],
    body,
  });
}

export async function renderAboutCard(config, theme) {
  const width = 1280;
  const height = 256;
  const cols = config.about.length;
  const gap = 18;
  const startX = 36;
  const colW = Math.floor((width - 72 - gap * (cols - 1)) / cols);
  const railY = 82;

  const textSamples = ["02 // CHRONOLOGY", "PROGRESSION TIMELINE"];

  const itemsSvg = config.about
    .map((item, idx) => {
      const x = startX + idx * (colW + gap);
      const isFirst = idx === 0;
      const lines = wrapText(item.detail, 33).slice(0, 3);
      textSamples.push(item.num, item.period, item.tag, item.title, item.detail);

      const detailSvg = lines
        .map(
          (l, li) =>
            `<text x="${x + 16}" y="${174 + li * 18}" font-size="11.5" font-weight="400" class="mono-m">${escapeXml(l)}</text>`
        )
        .join("");

      const tagW = item.tag.length * 6.8 + 14;

      return `
  <g>
    <!-- Timeline node on horizontal rail -->
    <rect x="${x}" y="${railY - 5}" width="10" height="10" rx="1" fill="${isFirst ? theme.accent : theme.bg}" stroke="${theme.accent}" stroke-width="1.5"/>
    <text x="${x + 18}" y="${railY + 4}" font-size="11" font-weight="700" letter-spacing="1" class="${isFirst ? "mono" : "mono-m"}">${escapeXml(item.period)}</text>

    <!-- Editorial Milestone Column -->
    <rect x="${x}" y="102" width="${colW}" height="128" rx="2" fill="${theme.surface}" stroke="${isFirst ? theme.borderStrong : theme.border}" stroke-width="1"/>
    <text x="${x + 16}" y="124" font-size="11" font-weight="700" letter-spacing="1.2" class="mono-m">${escapeXml(item.num)}</text>
    <rect x="${x + colW - 14 - tagW}" y="110" width="${tagW}" height="18" rx="2" fill="${isFirst ? theme.accent : theme.surfaceAlt}" stroke="${theme.border}" stroke-width="1"/>
    <text x="${x + colW - 14 - tagW / 2}" y="122.5" text-anchor="middle" font-size="9.5" font-weight="700" letter-spacing="0.8" class="${isFirst ? "mono-inv" : "mono-sec"}">${escapeXml(item.tag)}</text>
    <text x="${x + 16}" y="150" font-size="17" font-weight="700" class="disp">${escapeXml(item.title)}</text>
    ${detailSvg}
  </g>`;
    })
    .join("");

  const body = `
  ${renderSectionHeader(theme, width, "02", "CHRONOLOGY", "PROGRESSION TIMELINE")}
  <line x1="${startX + 5}" y1="${railY}" x2="${width - 36}" y2="${railY}" stroke="${theme.border}" stroke-width="1"/>
  ${itemsSvg}
`;

  return wrapCardSvg({
    width,
    height,
    title: "Chronology — Engineering Progression",
    theme,
    textSamples,
    body,
  });
}

export async function renderStackCard(config, theme) {
  const width = 1280;
  const height = 296;
  const groups = config.arsenal;
  const gap = 18;
  const startX = 36;
  const colW = Math.floor((width - 72 - gap * (groups.length - 1)) / groups.length);

  const totalCount = groups.reduce((acc, g) => acc + g.items.length, 0);
  const textSamples = ["03 // ENGINEERING ARSENAL", `${totalCount} CORE TECHNOLOGIES`];

  const colsSvg = groups
    .map((group, gi) => {
      const x = startX + gi * (colW + gap);
      textSamples.push(group.code, group.title);

      const rowsSvg = group.items
        .map((item, ri) => {
          const ry = 114 + ri * 40;
          textSamples.push(item.name);
          return `
    <g>
      ${ri > 0 ? `<line x1="${x + 14}" y1="${ry - 10}" x2="${x + colW - 14}" y2="${ry - 10}" stroke="${theme.border}" stroke-width="1"/>` : ""}
      ${renderIconSvg(item.icon, x + 16, ry - 1, 18, theme.text)}
      <text x="${x + 44}" y="${ry + 13}" font-size="14" font-weight="500" class="disp">${escapeXml(item.name)}</text>
      <text x="${x + colW - 16}" y="${ry + 12}" text-anchor="end" font-size="10" font-weight="400" class="mono-m">0${ri + 1}</text>
    </g>`;
        })
        .join("");

      return `
  <g>
    <rect x="${x}" y="70" width="${colW}" height="198" rx="2" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    <rect x="${x}" y="70" width="${colW}" height="32" rx="2" fill="${theme.surfaceAlt}"/>
    <line x1="${x}" y1="102" x2="${x + colW}" y2="102" stroke="${theme.border}" stroke-width="1"/>
    <text x="${x + 14}" y="90" font-size="10.5" font-weight="700" letter-spacing="1.4" class="mono">${escapeXml(group.code)} / ${escapeXml(group.title)}</text>
    ${rowsSvg}
  </g>`;
    })
    .join("");

  const body = `
  ${renderSectionHeader(theme, width, "03", "ENGINEERING ARSENAL", `${totalCount} CORE TECHNOLOGIES`)}
  ${colsSvg}
`;

  return wrapCardSvg({
    width,
    height,
    title: "Engineering Arsenal",
    theme,
    textSamples,
    body,
  });
}

export async function renderStatsCard(data, theme) {
  const width = 630;
  const height = 320;
  const totalContrib = data.contributions?.total ?? data.stats.commits ?? 0;
  const issuesAndPrs = (data.stats.prs || 0) + (data.stats.issues || 0);

  const kpis = [
    { label: "PUBLIC REPOS", value: String(data.stats.repos) },
    { label: "STARS EARNED", value: String(data.stats.stars) },
    { label: "FOLLOWERS", value: String(data.stats.followers ?? 0) },
    { label: "ISSUES & PRS", value: String(issuesAndPrs) },
  ];

  const textSamples = [
    "04.1 // TELEMETRY",
    "GITHUB METRICS",
    "TOTAL CONTRIBUTIONS",
    "TRAILING 12-MONTH ACTIVITY",
    String(totalContrib),
  ];

  const cellW = 271;
  const cellH = 54;
  const cellGap = 16;

  const kpiSvg = kpis
    .map((k, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 36 + col * (cellW + cellGap);
      const y = 182 + row * (cellH + 12);
      textSamples.push(k.label, k.value);

      return `
  <g>
    <rect x="${x}" y="${y}" width="${cellW}" height="${cellH}" rx="2" fill="${theme.surface}" stroke="${theme.border}" stroke-width="1"/>
    <text x="${x + 16}" y="${y + 23}" font-size="10" font-weight="700" letter-spacing="1.2" class="mono-m">${escapeXml(k.label)}</text>
    <text x="${x + 16}" y="${y + 42}" font-size="10" font-weight="400" class="mono-m">VERIFIED</text>
    <text x="${x + cellW - 16}" y="${y + 37}" text-anchor="end" font-size="26" font-weight="700" class="disp">${escapeXml(k.value)}</text>
  </g>`;
    })
    .join("");

  const body = `
  ${renderSectionHeader(theme, width, "04.1", "TELEMETRY", "GITHUB METRICS")}

  <!-- Hero Contribution Readout -->
  <rect x="36" y="70" width="558" height="96" rx="2" fill="${theme.surface}" stroke="${theme.borderStrong}" stroke-width="1"/>
  <text x="56" y="132" font-size="52" font-weight="700" letter-spacing="-1.5" class="disp">${escapeXml(String(totalContrib))}</text>
  <text x="574" y="106" text-anchor="end" font-size="12" font-weight="700" letter-spacing="1.4" class="mono">TOTAL CONTRIBUTIONS</text>
  <text x="574" y="126" text-anchor="end" font-size="10.5" font-weight="400" class="mono-m">TRAILING 12-MONTH ACTIVITY</text>
  <rect x="56" y="148" width="518" height="4" rx="1" fill="${theme.surfaceAlt}"/>
  <rect x="56" y="148" width="${Math.min(518, Math.max(80, Math.round(Math.log10(totalContrib + 10) * 165)))}" height="4" rx="1" fill="${theme.accent}" class="bar-fill"/>

  ${kpiSvg}
`;

  return wrapCardSvg({
    width,
    height,
    title: "GitHub Telemetry Metrics",
    theme,
    textSamples,
    body,
  });
}

export async function renderLanguagesCard(data, theme) {
  const width = 630;
  const height = 320;
  const rawLangs = data.languages.length ? data.languages : [{ name: "Python", size: 1 }];
  const totalSize = rawLangs.reduce((sum, l) => sum + l.size, 0) || 1;

  const top = rawLangs.slice(0, 4).map((l) => ({ ...l }));
  const restSize = rawLangs.slice(4).reduce((sum, l) => sum + l.size, 0);
  if (restSize > 0) {
    top.push({ name: "Other", size: restSize });
  }

  const exact = top.map((l) => (l.size / totalSize) * 100);
  const floors = exact.map((v) => Math.floor(v));
  const remainder = 100 - floors.reduce((a, b) => a + b, 0);
  const order = exact
    .map((v, i) => ({ i, frac: v - floors[i] }))
    .sort((a, b) => b.frac - a.frac);
  for (let k = 0; k < remainder; k++) {
    floors[order[k % order.length].i] += 1;
  }

  const entries = top.map((l, i) => ({
    name: l.name,
    pct: floors[i],
    color: theme.barShades[i % theme.barShades.length],
  }));

  const barX = 36;
  const barY = 74;
  const barW = 558;
  const segGap = 3;
  const usableW = barW - segGap * (entries.length - 1);

  let cursor = barX;
  const segSvg = entries
    .map((e, i) => {
      const w = i === entries.length - 1 ? Math.max(4, barX + barW - cursor) : Math.max(4, Math.round((e.pct / 100) * usableW));
      const rect = `<rect x="${cursor}" y="${barY}" width="${w}" height="14" rx="1" fill="${e.color}" class="bar-fill" style="animation-delay:${(i * 0.08).toFixed(2)}s"/>`;
      cursor += w + segGap;
      return rect;
    })
    .join("");

  const textSamples = ["04.2 // COMPOSITION", "BY BYTE SHARE"];
  const rowsSvg = entries
    .map((e, i) => {
      const ry = 116 + i * 38;
      const fillW = Math.max(6, Math.round((e.pct / 100) * barW));
      textSamples.push(e.name, `${e.pct}%`);

      return `
  <g>
    <rect x="${barX}" y="${ry + 1}" width="10" height="10" rx="1" fill="${e.color}"/>
    <text x="${barX + 18}" y="${ry + 11}" font-size="14" font-weight="500" class="disp">${escapeXml(e.name)}</text>
    <text x="${width - 36}" y="${ry + 11}" text-anchor="end" font-size="13" font-weight="700" class="mono">${e.pct}%</text>
    <rect x="${barX}" y="${ry + 20}" width="${barW}" height="4" rx="1" fill="${theme.surfaceAlt}"/>
    <rect x="${barX}" y="${ry + 20}" width="${fillW}" height="4" rx="1" fill="${e.color}" class="bar-fill" style="animation-delay:${(0.15 + i * 0.08).toFixed(2)}s"/>
  </g>`;
    })
    .join("");

  const body = `
  ${renderSectionHeader(theme, width, "04.2", "COMPOSITION", "BY BYTE SHARE")}
  ${segSvg}
  ${rowsSvg}
`;

  return wrapCardSvg({
    width,
    height,
    title: "Codebase Language Composition",
    theme,
    textSamples,
    body,
  });
}
