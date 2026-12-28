// Deterministic sample data used only when profile/data/github.json is absent.
// Cards using this data display a "Sample data" badge.

export function createSampleGithubData(username) {
  const weeks = [];
  const baseDate = new Date("2026-01-04T00:00:00Z"); // Sunday
  let total = 0;

  for (let w = 0; w < 52; w++) {
    const contributionDays = [];
    for (let d = 0; d < 7; d++) {
      const dateObj = new Date(baseDate.getTime() + (w * 7 + d) * 86400000);
      const date = dateObj.toISOString().slice(0, 10);
      // Deterministic pattern with a clear 14-day sample streak around weeks 30-31
      const seed = (w * 13 + d * 7 + 5) % 11;
      let count = 0;
      if (w >= 30 && w <= 31) {
        count = 3 + ((w + d) % 4);
      } else if (seed > 3) {
        count = (seed - 3) % 5;
      }
      total += count;
      const level =
        count === 0
          ? "NONE"
          : count === 1
          ? "FIRST_QUARTILE"
          : count <= 3
          ? "SECOND_QUARTILE"
          : count <= 5
          ? "THIRD_QUARTILE"
          : "FOURTH_QUARTILE";
      contributionDays.push({ date, contributionCount: count, contributionLevel: level });
    }
    weeks.push({ contributionDays });
  }

  return {
    isSample: true,
    username,
    stats: {
      commits: 248,
      prs: 24,
      issues: 14,
      stars: 18,
      repos: 16,
      followers: 12,
    },
    contributions: {
      total,
      weeks,
      longestStreak: { count: 14, start: "2026-08-02", end: "2026-08-15" },
      currentStreak: { count: 3, start: "2026-12-21", end: "2026-12-23" },
    },
    languages: [
      { name: "TypeScript", color: "#3178c6", size: 52000 },
      { name: "JavaScript", color: "#f1e05a", size: 22000 },
      { name: "CSS", color: "#563d7c", size: 15000 },
      { name: "Prisma", color: "#2D3748", size: 7000 },
      { name: "Shell", color: "#89e051", size: 4000 },
    ],
  };
}
