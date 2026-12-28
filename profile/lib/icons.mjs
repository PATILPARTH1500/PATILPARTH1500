import * as simpleIcons from "simple-icons";

// Build slug -> icon map from simple-icons exports
const ICON_MAP = new Map();
for (const value of Object.values(simpleIcons)) {
  if (value && typeof value === "object" && value.slug && value.path) {
    ICON_MAP.set(value.slug, value.path);
  }
}

// Simple 24x24 line-icon fallbacks for items not in simple-icons
const FALLBACK_PATHS = {
  browserextension:
    '<path d="M4 6a2 2 0 0 1 2-2h4v2a2 2 0 1 0 4 0V4h4a2 2 0 0 1 2 2v4h-2a2 2 0 1 0 0 4h2v4a2 2 0 0 1-2 2h-4v-2a2 2 0 1 0-4 0v2H6a2 2 0 0 1-2-2v-4h2a2 2 0 1 0 0-4H4V6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
  zustand:
    '<circle cx="12" cy="13" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="7" cy="7" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="7" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="10" cy="12" r="0.9" fill="currentColor"/><circle cx="14" cy="12" r="0.9" fill="currentColor"/><path d="M10.5 15c.9.7 2.1.7 3 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  antigravity:
    '<path d="M12 3L4 20h3.2l1.8-4h6l1.8 4H20L12 3zm0 5.5L14.2 14H9.8L12 8.5z" fill="currentColor"/>',
  stitch:
    '<rect x="4" y="4" width="7" height="7" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M13 16.5h7M16.5 13v7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  linkedin:
    '<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 11v6M8 7.5v.5M12 17v-6m0 2c0-1.5 1-2.5 2.5-2.5S17 11.5 17 13v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  instagram:
    '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>',
  default:
    '<rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor"/>',
};

export function renderIconSvg(slug, x, y, size, color) {
  const pathData = ICON_MAP.get(slug);
  const scale = size / 24;
  if (pathData) {
    return `<g transform="translate(${x}, ${y}) scale(${scale.toFixed(4)})"><path d="${pathData}" fill="${color}"/></g>`;
  }
  const fallback = FALLBACK_PATHS[slug] ?? FALLBACK_PATHS.default;
  return `<g transform="translate(${x}, ${y}) scale(${scale.toFixed(4)})" style="color:${color}">${fallback}</g>`;
}
