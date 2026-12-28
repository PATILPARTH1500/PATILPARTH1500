import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { THEMES } from "./lib/theme.mjs";
import { buildPortraitDataUri } from "./lib/avatar.mjs";
import { createSampleGithubData } from "./lib/sample-data.mjs";
import {
  renderHeaderCard,
  renderAboutCard,
  renderStackCard,
  renderStatsCard,
  renderLanguagesCard,
} from "./lib/cards-top.mjs";
import {
  renderStreakCard,
  renderProjectsHeadingCard,
  renderProjectCard,
  renderLinkCard,
  renderFooterCard,
} from "./lib/cards-bottom.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(__dirname, "..");
const CONFIG_PATH = resolve(__dirname, "config.json");
const DATA_PATH = resolve(__dirname, "data", "github.json");
const CARDS_DIR = resolve(__dirname, "cards");
const README_PATH = resolve(ROOT_DIR, "README.md");

async function loadGithubData(username) {
  try {
    const raw = await readFile(DATA_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return { ...parsed, isSample: false };
  } catch {
    console.log("No profile/data/github.json found; using sample data.");
    return createSampleGithubData(username);
  }
}

function pictureTag(name, alt, width) {
  return [
    `<picture>`,
    `  <source media="(prefers-color-scheme: dark)" srcset="profile/cards/${name}-dark.svg" />`,
    `  <source media="(prefers-color-scheme: light)" srcset="profile/cards/${name}-light.svg" />`,
    `  <img alt="${alt}" src="profile/cards/${name}-light.svg" width="${width}" />`,
    `</picture>`,
  ].join("\n");
}

function linkedPictureTag(name, alt, width, href) {
  return `<a href="${href}">\n${pictureTag(name, alt, width)}\n</a>`;
}

function buildReadme(config) {
  const projectRows = [];
  for (let i = 0; i < config.projects.length; i += 2) {
    const pair = config.projects
      .slice(i, i + 2)
      .map((p, offset) =>
        linkedPictureTag(`project-${i + offset + 1}`, `${p.name} — ${p.repo}`, "49%", p.url)
      )
      .join("\n");
    projectRows.push(`<p>\n${pair}\n</p>`);
  }
  const projectLinks = projectRows.join("\n\n");

  const linkButtons = config.links
    .map((l, i) =>
      linkedPictureTag(`link-${i + 1}`, `${l.label} (${l.handle})`, "23%", l.url)
    )
    .join("\n");

  return `<div align="center">

${pictureTag("header", `${config.name} — ${config.role}`, "100%")}

${pictureTag("about", "Chronology — Engineering progression", "100%")}

${pictureTag("stack", "Engineering Arsenal", "100%")}

<p>
${pictureTag("stats", "GitHub Telemetry Metrics", "49%")}
${pictureTag("languages", "Codebase Language Composition", "49%")}
</p>

${pictureTag("streak", "GitHub Contribution Matrix and Streak", "100%")}

${pictureTag("projects-heading", "Shipped Systems", "100%")}

${projectLinks}

<p>
${linkButtons}
</p>

${pictureTag("footer", "System Status — Parth Patil", "100%")}

</div>
`;
}

async function main() {
  const config = JSON.parse(await readFile(CONFIG_PATH, "utf8"));
  const data = await loadGithubData(config.username);
  const portraitUri = await buildPortraitDataUri(resolve(ROOT_DIR, config.avatar));

  await mkdir(CARDS_DIR, { recursive: true });

  const renderTasks = [];

  for (const mode of ["light", "dark"]) {
    const theme = THEMES[mode];
    const writeCard = async (name, svgPromise) => {
      const svg = await svgPromise;
      await writeFile(resolve(CARDS_DIR, `${name}-${mode}.svg`), svg, "utf8");
    };

    renderTasks.push(
      writeCard("header", renderHeaderCard(config, portraitUri, theme)),
      writeCard("about", renderAboutCard(config, theme)),
      writeCard("stack", renderStackCard(config, theme)),
      writeCard("stats", renderStatsCard(data, theme)),
      writeCard("languages", renderLanguagesCard(data, theme)),
      writeCard("streak", renderStreakCard(data, theme)),
      writeCard("projects-heading", renderProjectsHeadingCard(config, theme)),
      writeCard("footer", renderFooterCard(theme))
    );

    config.projects.forEach((project, idx) => {
      renderTasks.push(
        writeCard(`project-${idx + 1}`, renderProjectCard(project, idx, theme))
      );
    });

    config.links.forEach((link, idx) => {
      renderTasks.push(
        writeCard(`link-${idx + 1}`, renderLinkCard(link, idx, theme))
      );
    });
  }

  await Promise.all(renderTasks);
  await writeFile(README_PATH, buildReadme(config), "utf8");
  console.log(`Rendered ${renderTasks.length} Obsidian Monolith SVG cards and updated README.md.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
