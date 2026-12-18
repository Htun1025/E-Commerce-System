import categoriesJson from "@/data/categories.json";

export interface CategoryPreset {
  id: string;
  label: string;
  aliases?: string[];
}

export const CATEGORY_PRESETS: CategoryPreset[] = categoriesJson.categories;

export function normalizeCategoryInput(
  raw: string,
  extraCategories: string[] = [],
): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const lower = trimmed.toLowerCase();

  for (const preset of CATEGORY_PRESETS) {
    if (preset.label.toLowerCase() === lower) {
      return preset.label;
    }
    if (preset.aliases?.some((alias) => alias.toLowerCase() === lower)) {
      return preset.label;
    }
  }

  const matchedExtra = extraCategories.find(
    (cat) => cat.trim().toLowerCase() === lower,
  );
  if (matchedExtra) {
    return matchedExtra.trim();
  }

  return trimmed;
}