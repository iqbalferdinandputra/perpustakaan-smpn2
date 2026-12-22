import { PublicAvailabilityStatus } from "@/lib/catalog";

interface AvailabilityBadgeProps {
  status: PublicAvailabilityStatus;
  availableCount?: number;
  compact?: boolean;
}

export function AvailabilityBadge({
  status,
  availableCount,
  compact = false,
}: AvailabilityBadgeProps) {
  if (status === "TERSEDIA") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-green-soft px-3 py-1 text-xs font-semibold text-brand-green border border-brand-green/20">
        <span className="h-2 w-2 rounded-full bg-brand-green" aria-hidden="true" />
        {compact || typeof availableCount !== "number"
          ? "Tersedia"
          : `Tersedia (${availableCount})`}
      </span>
    );
  }

  if (status === "SEDANG_DIPINJAM") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-yellow-soft px-3 py-1 text-xs font-semibold text-slate-900 border border-brand-yellow/60">
        <span className="h-2 w-2 rounded-full bg-brand-yellow" aria-hidden="true" />
        Sedang dipinjam
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-red-soft px-3 py-1 text-xs font-semibold text-brand-red border border-brand-red/20">
      <span className="h-2 w-2 rounded-full bg-brand-red" aria-hidden="true" />
      Tidak tersedia
    </span>
  );
}
