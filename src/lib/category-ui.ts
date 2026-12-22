export type CategoryIconKey =
  | "book-open"
  | "atom"
  | "calculator"
  | "languages"
  | "landmark"
  | "monitor"
  | "heart"
  | "palette"
  | "library";

export interface CategoryVisualTheme {
  iconKey: CategoryIconKey;
  coverGradient: string;
  accentBarClass: string;
  tileBgClass: string;
  tileIconClass: string;
  badgeTextClass: string;
}

const THEMES: Record<CategoryIconKey, Omit<CategoryVisualTheme, "iconKey">> = {
  "book-open": {
    coverGradient: "from-[#173B78] via-[#204B96] to-[#102B59]",
    accentBarClass: "bg-[#E6B83F]",
    tileBgClass: "bg-brand-blue-soft",
    tileIconClass: "text-brand-blue",
    badgeTextClass: "text-[#E6B83F]",
  },
  atom: {
    coverGradient: "from-[#1B6A40] via-[#25834C] to-[#134B2C]",
    accentBarClass: "bg-[#E6B83F]",
    tileBgClass: "bg-brand-green-soft",
    tileIconClass: "text-brand-green",
    badgeTextClass: "text-[#E6B83F]",
  },
  calculator: {
    coverGradient: "from-[#14438A] via-[#173B78] to-[#0E2650]",
    accentBarClass: "bg-[#E6B83F]",
    tileBgClass: "bg-brand-blue-soft",
    tileIconClass: "text-brand-blue",
    badgeTextClass: "text-[#E6B83F]",
  },
  languages: {
    coverGradient: "from-[#1E4B8F] via-[#295EB0] to-[#133263]",
    accentBarClass: "bg-[#E6B83F]",
    tileBgClass: "bg-brand-blue-soft",
    tileIconClass: "text-brand-blue",
    badgeTextClass: "text-[#E6B83F]",
  },
  landmark: {
    coverGradient: "from-[#8F242B] via-[#A92D35] to-[#6E1A20]",
    accentBarClass: "bg-[#E6B83F]",
    tileBgClass: "bg-brand-red-soft",
    tileIconClass: "text-brand-red",
    badgeTextClass: "text-[#E6B83F]",
  },
  monitor: {
    coverGradient: "from-[#173B78] via-[#1E56A0] to-[#0F2954]",
    accentBarClass: "bg-[#25834C]",
    tileBgClass: "bg-brand-blue-soft",
    tileIconClass: "text-brand-blue",
    badgeTextClass: "text-white",
  },
  heart: {
    coverGradient: "from-[#1D6B42] via-[#25834C] to-[#144D2F]",
    accentBarClass: "bg-[#E6B83F]",
    tileBgClass: "bg-brand-green-soft",
    tileIconClass: "text-brand-green",
    badgeTextClass: "text-[#E6B83F]",
  },
  palette: {
    coverGradient: "from-[#9A2B32] via-[#C9363E] to-[#741E23]",
    accentBarClass: "bg-[#E6B83F]",
    tileBgClass: "bg-brand-yellow-soft",
    tileIconClass: "text-brand-blue",
    badgeTextClass: "text-[#E6B83F]",
  },
  library: {
    coverGradient: "from-[#173B78] via-[#224F9E] to-[#102B59]",
    accentBarClass: "bg-[#E6B83F]",
    tileBgClass: "bg-brand-yellow-soft",
    tileIconClass: "text-brand-blue",
    badgeTextClass: "text-[#E6B83F]",
  },
};

export function resolveCategoryVisual(
  slugOrName: string
): CategoryVisualTheme {
  const key = slugOrName.toLowerCase();

  let iconKey: CategoryIconKey = "library";
  if (key.includes("fiksi") || key.includes("sastra")) {
    iconKey = "book-open";
  } else if (key.includes("sejarah") || key.includes("sosial") || key.includes("ips")) {
    iconKey = "landmark";
  } else if (key.includes("alam") || key.includes("ipa") || key.includes("sains")) {
    iconKey = "atom";
  } else if (key.includes("teknologi") || key.includes("informatika") || key.includes("komputer")) {
    iconKey = "monitor";
  } else if (key.includes("matematika") || key.includes("logika")) {
    iconKey = "calculator";
  } else if (key.includes("seni") || key.includes("budaya")) {
    iconKey = "palette";
  } else if (key.includes("bahasa") || key.includes("komunikasi")) {
    iconKey = "languages";
  } else if (key.includes("agama") || key.includes("budi")) {
    iconKey = "heart";
  }

  return {
    iconKey,
    ...THEMES[iconKey],
  };
}
