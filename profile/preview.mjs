import http from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = resolve(__dirname, "..");
const PORT = Number(process.env.PORT || 4321);

function buildColumn(mode, config) {
  const s = (name) => `/profile/cards/${name}-${mode}.svg`;
  const projectRows = [];
  for (let i = 0; i < config.projects.length; i += 2) {
    const pair = config.projects
      .slice(i, i + 2)
      .map((p, off) => `<img src="${s(`project-${i + off + 1}`)}" alt="${p.name}" class="w-49" />`)
      .join("\n          ");
    projectRows.push(`<div class="row-2">\n          ${pair}\n        </div>`);
  }
  const linkImgs = config.links
    .map((l, i) => `<img src="${s(`link-${i + 1}`)}" alt="${l.label}" class="w-23" />`)
    .join("\n          ");

  return `
    <div class="gh-column ${mode}">
      <div class="gh-badge">${mode.toUpperCase()} MODE · GitHub README width (896px)</div>
      <div class="gh-readme">
        <img src="${s("header")}" alt="Header" class="w-100" />
        <img src="${s("about")}" alt="About" class="w-100" />
        <img src="${s("stack")}" alt="Stack" class="w-100" />
        <div class="row-2">
          <img src="${s("stats")}" alt="Stats" class="w-49" />
          <img src="${s("languages")}" alt="Languages" class="w-49" />
        </div>
        <img src="${s("streak")}" alt="Streak" class="w-100" />
        <img src="${s("projects-heading")}" alt="Projects" class="w-100" />
        ${projectRows.join("\n        ")}
        <div class="row-4">
          ${linkImgs}
        </div>
        <img src="${s("footer")}" alt="Footer" class="w-100" />
      </div>
    </div>
  `;
}

const config = JSON.parse(await readFile(resolve(__dirname, "config.json"), "utf8"));

const HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>GitHub Profile README Preview — ${config.username}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
      background: #080808;
      color: #f5f5f5;
    }
    .toolbar {
      display: flex;
      justify-content: center;
      gap: 12px;
      margin-bottom: 24px;
    }
    .toolbar button {
      padding: 8px 16px;
      border-radius: 6px;
      border: 1px solid #333333;
      background: #151515;
      color: #f5f5f5;
      cursor: pointer;
      font-size: 13px;
      font-weight: 600;
    }
    .toolbar button.active {
      background: #f5f5f5;
      border-color: #f5f5f5;
      color: #080808;
    }
    .grid {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 32px;
    }
    .gh-column {
      width: 896px;
      max-width: 100%;
      border-radius: 10px;
      padding: 16px;
      border: 1px solid #333333;
    }
    .gh-column.light { background: #ffffff; color: #080808; border-color: #d4d4d0; }
    .gh-column.dark { background: #0d1117; color: #f5f5f5; border-color: #30363d; }
    .gh-badge {
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 12px;
      opacity: 0.75;
    }
    .gh-readme {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
    }
    .w-100 { width: 100%; height: auto; display: block; }
    .row-2, .row-4 {
      width: 100%;
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      align-items: center;
    }
    .w-49 { width: 49%; height: auto; display: block; }
    .w-23 { width: 23%; height: auto; display: block; }
  </style>
</head>
<body>
  <div class="toolbar">
    <button onclick="setView('both')" id="btn-both" class="active">Side by Side (Light &amp; Dark)</button>
    <button onclick="setView('light')" id="btn-light">Light Only</button>
    <button onclick="setView('dark')" id="btn-dark">Dark Only</button>
  </div>
  <div class="grid">
    ${buildColumn("light", config)}
    ${buildColumn("dark", config)}
  </div>
  <script>
    function setView(mode) {
      document.querySelectorAll('.toolbar button').forEach(b => b.classList.remove('active'));
      document.getElementById('btn-' + mode).classList.add('active');
      document.querySelector('.gh-column.light').style.display = mode === 'dark' ? 'none' : 'block';
      document.querySelector('.gh-column.dark').style.display = mode === 'light' ? 'none' : 'block';
    }
  </script>
</body>
</html>`;

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  if (urlPath === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(HTML);
    return;
  }

  if (urlPath.startsWith("/profile/cards/") && extname(urlPath) === ".svg") {
    try {
      const filePath = resolve(ROOT_DIR, urlPath.slice(1));
      const svg = await readFile(filePath, "utf8");
      res.writeHead(200, { "Content-Type": "image/svg+xml; charset=utf-8" });
      res.end(svg);
      return;
    } catch {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
  }

  res.writeHead(404);
  res.end("Not found");
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Preview running at http://127.0.0.1:${PORT}`);
});
