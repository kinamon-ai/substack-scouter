// ===== Score Calculation Utilities =====

import { CHECK_ITEMS, CATEGORIES } from "./checkItems";

type CategoryKey = keyof typeof CATEGORIES;

export function getCategoryScores(
  scores: Record<string, number>
): Record<CategoryKey, number> {
  const result: Record<string, number> = {};
  for (const cat of Object.keys(CATEGORIES) as CategoryKey[]) {
    const items = CHECK_ITEMS.filter((i) => i.category === cat);
    if (items.length === 0) {
      result[cat] = 0;
      continue;
    }
    const sum = items.reduce((acc, item) => acc + (scores[item.id] || 0), 0);
    result[cat] = Math.round((sum / (items.length * 5)) * 100);
  }
  return result as Record<CategoryKey, number>;
}

export function getTotalScore(scores: Record<string, number>): number {
  const filled = CHECK_ITEMS.filter((i) => scores[i.id] > 0);
  if (filled.length === 0) return 0;
  const sum = filled.reduce((acc, item) => acc + (scores[item.id] || 0), 0);
  return Math.round((sum / (CHECK_ITEMS.length * 5)) * 100);
}

export function getWeakCategories(
  scores: Record<string, number>
): CategoryKey[] {
  const catScores = getCategoryScores(scores);
  return (Object.entries(catScores) as [CategoryKey, number][])
    .filter(([, v]) => v < 60)
    .sort((a, b) => a[1] - b[1])
    .map(([k]) => k);
}

export function getBarColor(percent: number): string {
  if (percent >= 80) return "#3fb950";
  if (percent >= 60) return "#58a6ff";
  if (percent >= 40) return "#d29922";
  return "#f78166";
}
