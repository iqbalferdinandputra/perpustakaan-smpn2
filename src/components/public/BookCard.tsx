import Link from "next/link";
import { MapPin } from "lucide-react";
import { PublicBookSummary } from "@/lib/catalog";
import { AvailabilityBadge } from "@/components/public/AvailabilityBadge";
import { BookCover } from "@/components/public/BookCover";

interface BookCardProps {
  book: PublicBookSummary;
  returnQuery?: string;
}

export function BookCard({ book, returnQuery }: BookCardProps) {
  const href = returnQuery
    ? `/katalog/${book.slug}?kembali=${encodeURIComponent(returnQuery)}`
    : `/katalog/${book.slug}`;

  const shelfSummary =
    book.shelves.length > 0
      ? book.shelves.map((s) => s.shelfLabel).join(", ")
      : "Rak belum ditentukan";

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-brand-blue/30 hover:shadow-floating">
      <Link href={href} className="block">
        <BookCover
          title={book.title}
          author={book.author}
          category={book.category.name}
          categorySlug={book.category.slug}
          coverKey={book.coverKey}
          size="card"
        />
      </Link>

      <div className="mt-3.5 flex flex-1 flex-col gap-2">
        <div className="flex flex-col items-start gap-1.5">
          <span className="inline-block max-w-full truncate rounded-md bg-brand-blue-soft px-2.5 py-0.5 text-[11px] font-semibold text-brand-blue">
            {book.category.name}
          </span>
          <AvailabilityBadge
            status={book.availabilityStatus}
            availableCount={book.availableCount}
          />
        </div>

        <h3 className="text-base font-bold leading-snug text-slate-900 group-hover:text-brand-blue line-clamp-2">
          <Link href={href}>{book.title}</Link>
        </h3>

        <p className="text-sm text-slate-600 line-clamp-1">{book.author}</p>

        <div className="mt-auto pt-2">
          <div className="flex items-start gap-1.5 rounded-xl bg-brand-blue-tint px-3 py-2 text-xs text-slate-700">
            <MapPin
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-blue"
              aria-hidden="true"
            />
            <span className="line-clamp-2 font-medium">{shelfSummary}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
