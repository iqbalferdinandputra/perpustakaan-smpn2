import { CopyStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type PublicAvailabilityStatus =
  | "TERSEDIA"
  | "SEDANG_DIPINJAM"
  | "TIDAK_TERSEDIA";

export interface PublicShelfCount {
  shelfId: string;
  shelfCode: string;
  shelfLabel: string;
  locationNote: string | null;
  availableCount: number;
  totalActiveCount: number;
}

export interface PublicBookSummary {
  id: string;
  code: string;
  slug: string;
  title: string;
  author: string;
  publisher: string | null;
  publishYear: number | null;
  language: string;
  coverKey: string | null;
  isFeatured: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  availableCount: number;
  borrowedCount: number;
  totalActiveCount: number;
  availabilityStatus: PublicAvailabilityStatus;
  shelves: PublicShelfCount[];
}

export interface PublicBookDetail extends PublicBookSummary {
  isbn: string | null;
  synopsis: string | null;
  tableOfContents: string | null;
}

type CopyWithShelfPublic = {
  status: CopyStatus;
  shelf: {
    id: string;
    code: string;
    label: string;
    locationNote: string | null;
  };
};

function computeAvailability(copies: CopyWithShelfPublic[]): {
  availableCount: number;
  borrowedCount: number;
  totalActiveCount: number;
  availabilityStatus: PublicAvailabilityStatus;
  shelves: PublicShelfCount[];
} {
  const shelfMap = new Map<string, PublicShelfCount>();
  let availableCount = 0;
  let borrowedCount = 0;

  for (const copy of copies) {
    if (copy.status === CopyStatus.TERSEDIA) {
      availableCount += 1;
    } else if (copy.status === CopyStatus.DIPINJAM) {
      borrowedCount += 1;
    }

    const existing = shelfMap.get(copy.shelf.id);
    if (existing) {
      existing.totalActiveCount += 1;
      if (copy.status === CopyStatus.TERSEDIA) {
        existing.availableCount += 1;
      }
    } else {
      shelfMap.set(copy.shelf.id, {
        shelfId: copy.shelf.id,
        shelfCode: copy.shelf.code,
        shelfLabel: copy.shelf.label,
        locationNote: copy.shelf.locationNote,
        availableCount: copy.status === CopyStatus.TERSEDIA ? 1 : 0,
        totalActiveCount: 1,
      });
    }
  }

  const totalActiveCount = copies.length;
  let availabilityStatus: PublicAvailabilityStatus = "TIDAK_TERSEDIA";
  if (availableCount > 0) {
    availabilityStatus = "TERSEDIA";
  } else if (borrowedCount > 0) {
    availabilityStatus = "SEDANG_DIPINJAM";
  }

  const shelves = Array.from(shelfMap.values()).sort((a, b) =>
    a.shelfLabel.localeCompare(b.shelfLabel, "id")
  );

  return {
    availableCount,
    borrowedCount,
    totalActiveCount,
    availabilityStatus,
    shelves,
  };
}

export async function getHomeCatalogPreview() {
  const [totalTitles, totalAvailableCopies, featuredRaw, categoriesRaw] = await Promise.all([
    prisma.book.count({
      where: { archivedAt: null },
    }),
    prisma.bookCopy.count({
      where: {
        archivedAt: null,
        status: CopyStatus.TERSEDIA,
        book: { archivedAt: null },
      },
    }),
    prisma.book.findMany({
      where: { archivedAt: null },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take: 8,
      select: {
        id: true,
        code: true,
        slug: true,
        title: true,
        author: true,
        publisher: true,
        publishYear: true,
        language: true,
        coverKey: true,
        isFeatured: true,
        category: {
          select: { id: true, name: true, slug: true },
        },
        copies: {
          where: { archivedAt: null },
          select: {
            status: true,
            shelf: {
              select: { id: true, code: true, label: true, locationNote: true },
            },
          },
        },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        slug: true,
        _count: {
          select: {
            books: {
              where: { archivedAt: null },
            },
          },
        },
      },
    }),
  ]);

  const books: PublicBookSummary[] = featuredRaw.map((book) => {
    const stats = computeAvailability(book.copies);
    return {
      id: book.id,
      code: book.code,
      slug: book.slug,
      title: book.title,
      author: book.author,
      publisher: book.publisher,
      publishYear: book.publishYear,
      language: book.language,
      coverKey: book.coverKey,
      isFeatured: book.isFeatured,
      category: book.category,
      ...stats,
    };
  });

  const categories = categoriesRaw.map((cat) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    bookCount: cat._count.books,
  }));

  return {
    totalTitles,
    totalAvailableCopies,
    heroBooks: books.slice(0, 3),
    featuredBooks: books,
    categories,
  };
}

export interface CatalogQueryParams {
  q?: string;
  kategori?: string;
  tahun?: string;
  status?: string;
  urut?: string;
  halaman?: number;
  perHalaman?: number;
}

export async function getPublicCatalog(params: CatalogQueryParams) {
  const q = (params.q ?? "").trim();
  const categorySlug = (params.kategori ?? "").trim();
  const yearNum = params.tahun ? Number.parseInt(params.tahun, 10) : NaN;
  const availabilityFilter = (params.status ?? "").trim();
  const sortKey = params.urut === "z-a" ? "z-a" : params.urut === "terbaru" ? "terbaru" : "a-z";
  const pageSize = Math.min(Math.max(params.perHalaman ?? 12, 1), 24);
  const currentPage = Math.max(params.halaman ?? 1, 1);

  const where: Prisma.BookWhereInput = {
    archivedAt: null,
  };

  if (q) {
    where.OR = [
      { title: { contains: q } },
      { author: { contains: q } },
      { category: { name: { contains: q } } },
    ];
  }

  if (categorySlug) {
    where.category = { slug: categorySlug };
  }

  if (!Number.isNaN(yearNum) && yearNum > 0) {
    where.publishYear = yearNum;
  }

  if (availabilityFilter === "tersedia") {
    where.copies = {
      some: {
        archivedAt: null,
        status: CopyStatus.TERSEDIA,
      },
    };
  } else if (availabilityFilter === "dipinjam") {
    where.AND = [
      {
        copies: {
          none: {
            archivedAt: null,
            status: CopyStatus.TERSEDIA,
          },
        },
      },
      {
        copies: {
          some: {
            archivedAt: null,
            status: CopyStatus.DIPINJAM,
          },
        },
      },
    ];
  }

  const orderBy: Prisma.BookOrderByWithRelationInput[] =
    sortKey === "z-a"
      ? [{ title: "desc" }]
      : sortKey === "terbaru"
        ? [{ createdAt: "desc" }, { title: "asc" }]
        : [{ title: "asc" }];

  const [totalItems, booksRaw, categories, yearsRaw] = await Promise.all([
    prisma.book.count({ where }),
    prisma.book.findMany({
      where,
      orderBy,
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        code: true,
        slug: true,
        title: true,
        author: true,
        publisher: true,
        publishYear: true,
        language: true,
        coverKey: true,
        isFeatured: true,
        category: {
          select: { id: true, name: true, slug: true },
        },
        copies: {
          where: { archivedAt: null },
          select: {
            status: true,
            shelf: {
              select: { id: true, code: true, label: true, locationNote: true },
            },
          },
        },
      },
    }),
    prisma.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    prisma.book.findMany({
      where: { archivedAt: null, publishYear: { not: null } },
      distinct: ["publishYear"],
      orderBy: { publishYear: "desc" },
      select: { publishYear: true },
    }),
  ]);

  const items: PublicBookSummary[] = booksRaw.map((book) => {
    const stats = computeAvailability(book.copies);
    return {
      id: book.id,
      code: book.code,
      slug: book.slug,
      title: book.title,
      author: book.author,
      publisher: book.publisher,
      publishYear: book.publishYear,
      language: book.language,
      coverKey: book.coverKey,
      isFeatured: book.isFeatured,
      category: book.category,
      ...stats,
    };
  });

  const years = yearsRaw
    .map((y) => y.publishYear)
    .filter((y): y is number => typeof y === "number");

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  return {
    items,
    totalItems,
    totalPages,
    currentPage: Math.min(currentPage, totalPages),
    pageSize,
    categories,
    years,
  };
}

export async function getPublicBookBySlug(
  slug: string
): Promise<PublicBookDetail | null> {
  const book = await prisma.book.findFirst({
    where: {
      slug,
      archivedAt: null,
    },
    select: {
      id: true,
      code: true,
      slug: true,
      title: true,
      author: true,
      publisher: true,
      publishYear: true,
      language: true,
      isbn: true,
      synopsis: true,
      tableOfContents: true,
      coverKey: true,
      isFeatured: true,
      category: {
        select: { id: true, name: true, slug: true },
      },
      copies: {
        where: { archivedAt: null },
        select: {
          status: true,
          shelf: {
            select: { id: true, code: true, label: true, locationNote: true },
          },
        },
      },
    },
  });

  if (!book) return null;

  const stats = computeAvailability(book.copies);

  return {
    id: book.id,
    code: book.code,
    slug: book.slug,
    title: book.title,
    author: book.author,
    publisher: book.publisher,
    publishYear: book.publishYear,
    language: book.language,
    isbn: book.isbn,
    synopsis: book.synopsis,
    tableOfContents: book.tableOfContents,
    coverKey: book.coverKey,
    isFeatured: book.isFeatured,
    category: book.category,
    ...stats,
  };
}

export async function getPublicLibraryInfo() {
  const now = new Date();
  const [settings, announcements] = await Promise.all([
    prisma.librarySetting.findUnique({
      where: { id: 1 },
      select: {
        schoolName: true,
        address: true,
        phone: true,
        email: true,
        openingHoursJson: true,
        profileDescription: true,
        rulesMarkdown: true,
        studentMaxBooks: true,
        studentLoanDays: true,
        teacherMaxBooks: true,
        teacherLoanDays: true,
        renewalEnabled: true,
        renewalMaxCount: true,
        renewalExtraDays: true,
        fineEnabled: true,
        fineDailyAmount: true,
      },
    }),
    prisma.announcement.findMany({
      where: {
        isPublished: true,
        AND: [
          {
            OR: [{ publishedAt: null }, { publishedAt: { lte: now } }],
          },
          {
            OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
          },
        ],
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: 6,
      select: {
        id: true,
        title: true,
        content: true,
        publishedAt: true,
        createdAt: true,
      },
    }),
  ]);

  return { settings, announcements };
}
