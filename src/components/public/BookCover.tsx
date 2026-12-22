"use client";

import { useState } from "react";
import { CategoryIcon } from "@/components/public/CategoryIcon";
import { resolveCategoryVisual } from "@/lib/category-ui";

interface BookCoverProps {
  title: string;
  author: string;
  category: string;
  categorySlug?: string;
  coverKey: string | null;
  size?: "mini" | "card" | "detail";
}

function resolveCoverSrc(coverKey: string): string {
  if (coverKey.startsWith("/") || coverKey.startsWith("http://") || coverKey.startsWith("https://")) {
    return coverKey;
  }
  return `/api/covers/${encodeURIComponent(coverKey)}`;
}

export function BookCover({
  title,
  author,
  category,
  categorySlug,
  coverKey,
  size = "card",
}: BookCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const theme = resolveCategoryVisual(categorySlug || category);
  const trimmedKey = coverKey?.trim() || "";
  const showImage = Boolean(trimmedKey) && !imgFailed;

  const containerSizeClass =
    size === "mini"
      ? "w-10 aspect-[2/3] rounded-lg"
      : size === "detail"
        ? "w-full max-w-[260px] aspect-[2/3] rounded-2xl"
        : "w-full aspect-[2/3] rounded-xl";

  if (showImage) {
    return (
      <div
        className={`relative overflow-hidden border border-slate-200/90 bg-brand-blue-tint shadow-sm shrink-0 flex items-center justify-center ${containerSizeClass}`}
      >
        <img
          src={resolveCoverSrc(trimmedKey)}
          alt={`Sampul buku ${title}`}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  if (size === "mini") {
    return (
      <div
        className={`relative flex flex-col items-center justify-between overflow-hidden border border-black/10 bg-brand-blue bg-gradient-to-br ${theme.coverGradient} p-1.5 text-white shadow-sm shrink-0 ${containerSizeClass}`}
      >
        <div
          className={`absolute inset-x-0 top-0 h-1 ${theme.accentBarClass}`}
          aria-hidden="true"
        />
        <div className="mt-1.5 flex flex-1 items-center justify-center">
          <CategoryIcon
            iconKey={theme.iconKey}
            className={`h-4 w-4 ${theme.badgeTextClass}`}
          />
        </div>
        <span className="w-full truncate text-center text-[8px] font-bold tracking-tight text-white/90">
          {title.slice(0, 6)}
        </span>
      </div>
    );
  }

  const isDetail = size === "detail";

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden border border-black/10 bg-brand-blue bg-gradient-to-br ${theme.coverGradient} text-white shadow-sm shrink-0 ${containerSizeClass} ${
        isDetail ? "p-6" : "p-4"
      }`}
    >
      {/* Aksen garis atas konsisten per kategori */}
      <div
        className={`absolute inset-x-0 top-0 h-1.5 ${theme.accentBarClass}`}
        aria-hidden="true"
      />
      {/* Garis tulang buku halus */}
      <div
        className="absolute inset-y-0 left-0 w-2 bg-black/15"
        aria-hidden="true"
      />
      <div
        className="absolute -right-8 -bottom-8 h-28 w-28 rounded-full bg-white/10"
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-center justify-between gap-2 pl-1.5 pt-1">
        <span className="inline-block rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white line-clamp-1">
          {category}
        </span>
        <CategoryIcon
          iconKey={theme.iconKey}
          className={`h-4 w-4 shrink-0 ${theme.badgeTextClass}`}
        />
      </div>

      <div className="relative z-10 my-auto py-3 pl-1.5">
        <p
          className={`font-bold leading-snug text-white ${
            isDetail ? "text-xl" : "text-sm sm:text-base line-clamp-4"
          }`}
        >
          {title}
        </p>
      </div>

      <div className="relative z-10 border-t border-white/20 pt-2.5 pl-1.5">
        <p className="text-xs font-medium text-white/90 line-clamp-1">{author}</p>
        <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/75">
          SMPN 2 Pagar Alam
        </p>
      </div>
    </div>
  );
}
