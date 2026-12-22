export interface OpeningHourRow {
  day: string;
  hours: string;
  isOpen: boolean;
}

export const DEFAULT_OPENING_HOURS: OpeningHourRow[] = [
  { day: "Senin – Kamis", hours: "07.30 – 14.30 WIB", isOpen: true },
  { day: "Jumat", hours: "07.30 – 11.30 WIB", isOpen: true },
  { day: "Sabtu", hours: "07.30 – 13.00 WIB", isOpen: true },
  { day: "Minggu & Hari Libur Nasional", hours: "Tutup", isOpen: false },
];

export function parseOpeningHours(json: string | null | undefined): OpeningHourRow[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is OpeningHourRow =>
        typeof item === "object" &&
        item !== null &&
        typeof item.day === "string" &&
        typeof item.hours === "string" &&
        typeof item.isOpen === "boolean"
    );
  } catch {
    return [];
  }
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTanggalWIB(date: Date | string, includeTime = false): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(includeTime
      ? {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }
      : {}),
  }).format(d);
}
