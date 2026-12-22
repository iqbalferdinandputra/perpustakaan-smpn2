import { hash } from "@node-rs/argon2";
import { CopyStatus, LoanCloseOutcome, LoanStatus, MemberType, PrismaClient, ReturnCondition } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Memulai pengisian data uji fiktif Perpustakaan SMP Negeri 2 Pagar Alam...");

  const testPasswordHash = await hash(crypto.randomUUID(), {
    algorithm: 2,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  const admin = await prisma.admin.upsert({
    where: { username: "pustakawan" },
    update: {},
    create: {
      username: "pustakawan",
      email: "pustakawan@smpn2pagaralam.example.sch.id",
      fullName: "Petugas Uji Perpustakaan",
      passwordHash: testPasswordHash,
      isActive: false,
    },
  });

  // Pengaturan & Profil Perpustakaan
  await prisma.librarySetting.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      version: 1,
      studentMaxBooks: 2,
      studentLoanDays: 7,
      teacherMaxBooks: 3,
      teacherLoanDays: 14,
      renewalEnabled: false,
      renewalMaxCount: 1,
      renewalExtraDays: 3,
      fineEnabled: false,
      fineDailyAmount: 500,
      schoolName: "SMP Negeri 2 Pagar Alam",
      address: "Jl. Kombes H. Umar, Kota Pagar Alam, Sumatera Selatan",
      phone: "(0730) 621-000 (Data Uji)",
      email: "perpustakaan@smpn2pagaralam.example.sch.id",
      openingHoursJson: JSON.stringify([
        { day: "Senin – Kamis", hours: "07.30 – 14.30 WIB", isOpen: true },
        { day: "Jumat", hours: "07.30 – 11.30 WIB", isOpen: true },
        { day: "Sabtu", hours: "07.30 – 13.00 WIB", isOpen: true },
        { day: "Minggu & Hari Libur Nasional", hours: "Tutup", isOpen: false },
      ]),
      openWeekdaysJson: "[1,2,3,4,5,6]",
      profileDescription:
        "Perpustakaan Digital SMP Negeri 2 Pagar Alam menyediakan layanan informasi koleksi fisik perpustakaan sekolah secara terbuka bagi seluruh siswa, guru, dan tenaga kependidikan. Pengunjung dapat memeriksa ketersediaan buku serta lokasi rak sebelum meminjam langsung melalui pustakawan di meja layanan.",
      rulesMarkdown:
        "1. Membawa kartu anggota atau menyebutkan NIS/NIP/nomor anggota kepada pustakawan saat peminjaman dan pengembalian.\n2. Memeriksa kondisi fisik buku sebelum meninggalkan meja layanan dan melapor jika terdapat kerusakan.\n3. Menjaga kebersihan, tidak melipat halaman, tidak mencoret-coret, dan mengembalikan buku tepat waktu.\n4. Buku referensi/kamus tertentu hanya dapat dibaca di ruang perpustakaan sesuai petunjuk pustakawan.\n5. Keterlambatan, kerusakan, atau kehilangan buku wajib segera dilaporkan ke pustakawan untuk penyelesaian administrasi.",
      updatedById: admin.id,
    },
  });

  // Kategori
  const categoryData = [
    { name: "Fiksi & Sastra", slug: "fiksi-sastra", description: "Novel remaja, cerita rakyat, kumpulan cerpen, dan karya sastra Indonesia maupun dunia." },
    { name: "Ilmu Pengetahuan Alam", slug: "ilmu-pengetahuan-alam", description: "Buku pengayaan biologi, fisika, kimia dasar, dan ensiklopedia sains SMP." },
    { name: "Matematika & Logika", slug: "matematika-logika", description: "Buku pendamping aljabar, geometri, statistika, dan latihan olimpiade." },
    { name: "Bahasa & Komunikasi", slug: "bahasa-komunikasi", description: "Tata bahasa Indonesia, kamus, Bahasa Inggris, dan keterampilan menulis." },
    { name: "Ilmu Sosial & Sejarah", slug: "ilmu-sosial-sejarah", description: "Sejarah nasional, geografi Indonesia, budaya lokal Sumatera Selatan, dan IPS." },
    { name: "Teknologi & Informatika", slug: "teknologi-informatika", description: "Pengenalan algoritma, literasi digital, keamanan internet, dan pemrograman dasar." },
    { name: "Pendidikan Agama & Budi Pekerti", slug: "pendidikan-agama-budi-pekerti", description: "Bacaan akhlak mulia, sejarah peradaban, dan pembentukan karakter." },
    { name: "Referensi & Kamus", slug: "referensi-kamus", description: "Kamus Besar Bahasa Indonesia, ensiklopedia tematik, dan atlas pelajar." },
  ];

  const categories = new Map<string, string>();
  for (const cat of categoryData) {
    const row = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, description: cat.description },
      create: cat,
    });
    categories.set(cat.slug, row.id);
  }

  // Rak Buku
  const shelfData = [
    { code: "RAK-A1", label: "Rak A1 · Sastra & Fiksi", locationNote: "Sayap Kiri Ruang Baca" },
    { code: "RAK-A2", label: "Rak A2 · Bahasa & Kamus", locationNote: "Sayap Kiri Dekat Jendela" },
    { code: "RAK-B1", label: "Rak B1 · Sains & IPA", locationNote: "Baris Tengah Utara" },
    { code: "RAK-B2", label: "Rak B2 · Matematika & Informatika", locationNote: "Baris Tengah Selatan" },
    { code: "RAK-C1", label: "Rak C1 · Sejarah & IPS", locationNote: "Sayap Kanan Ruang Baca" },
    { code: "RAK-C2", label: "Rak C2 · Agama & Referensi", locationNote: "Dekat Meja Pustakawan" },
  ];

  const shelves = new Map<string, string>();
  for (const shelf of shelfData) {
    const row = await prisma.shelf.upsert({
      where: { code: shelf.code },
      update: { label: shelf.label, locationNote: shelf.locationNote },
      create: shelf,
    });
    shelves.set(shelf.code, row.id);
  }

  // Koleksi Buku & Eksemplar Fisik (Data fiktif terkurasi untuk lingkungan SMP)
  const booksSeed = [
    {
      code: "BK-001",
      slug: "laskar-pelangi-edisi-pelajar",
      title: "Laskar Pelangi (Edisi Pelajar)",
      author: "Andrea Hirata",
      publisher: "Bentang Pustaka",
      publishYear: 2021,
      categorySlug: "fiksi-sastra",
      language: "Indonesia",
      isbn: "978-602-291-001-5",
      isFeatured: true,
      synopsis:
        "Kisah inspiratif sepuluh anak di Belitung yang berjuang mengejar pendidikan dengan keterbatasan fasilitas namun kaya akan semangat dan persahabatan.",
      tableOfContents:
        "Bab 1: Sepuluh Murid Baru\nBab 2: Pohon Filicium\nBab 3: Lintang dan Sepedanya\nBab 4: Karnaval Agustus\nBab 5: Harapan yang Tak Padam",
      copies: [
        { copyCode: "SMPN2-BK001-01", shelfCode: "RAK-A1", status: CopyStatus.TERSEDIA },
        { copyCode: "SMPN2-BK001-02", shelfCode: "RAK-A1", status: CopyStatus.TERSEDIA },
        { copyCode: "SMPN2-BK001-03", shelfCode: "RAK-A1", status: CopyStatus.DIPINJAM },
      ],
    },
    {
      code: "BK-002",
      slug: "mengenal-ekosistem-hutan-bukit-barisan",
      title: "Mengenal Ekosistem Hutan Bukit Barisan",
      author: "Dr. Ratna Sari Dewi",
      publisher: "Pustaka Edukasi Nusantara",
      publishYear: 2023,
      categorySlug: "ilmu-pengetahuan-alam",
      language: "Indonesia",
      isbn: "978-623-410-112-8",
      isFeatured: true,
      synopsis:
        "Panduan bergambar mengenai keanekaragaman hayati, rantai makanan, serta upaya pelestarian flora dan fauna endemik pegunungan Sumatera Selatan.",
      tableOfContents:
        "1. Geografi Bukit Barisan\n2. Lapisan Vegetasi Hutan\n3. Satwa Endemik Sumatera\n4. Konservasi Air dan Tanah\n5. Proyek Pengamatan Siswa",
      copies: [
        { copyCode: "SMPN2-BK002-01", shelfCode: "RAK-B1", status: CopyStatus.TERSEDIA },
        { copyCode: "SMPN2-BK002-02", shelfCode: "RAK-B1", status: CopyStatus.TERSEDIA },
      ],
    },
    {
      code: "BK-003",
      slug: "logika-algoritma-untuk-pelajar-smp",
      title: "Logika & Algoritma untuk Pelajar SMP",
      author: "Budi Santoso, M.Kom.",
      publisher: "Informatika Muda",
      publishYear: 2024,
      categorySlug: "teknologi-informatika",
      language: "Indonesia",
      isbn: "978-623-550-042-1",
      isFeatured: true,
      synopsis:
        "Mengenalkan cara berpikir komputasional melalui teka-teki sehari-hari, diagram alir, representasi data, dan pengantar pemrograman visual.",
      tableOfContents:
        "Bagian 1: Berpikir Komputasional\nBagian 2: Dekomposisi dan Pola\nBagian 3: Diagram Alir Sederhana\nBagian 4: Etika dan Keamanan Digital",
      copies: [
        { copyCode: "SMPN2-BK003-01", shelfCode: "RAK-B2", status: CopyStatus.TERSEDIA },
        { copyCode: "SMPN2-BK003-02", shelfCode: "RAK-B2", status: CopyStatus.DIPINJAM },
        { copyCode: "SMPN2-BK003-03", shelfCode: "RAK-B2", status: CopyStatus.TERSEDIA },
      ],
    },
    {
      code: "BK-004",
      slug: "negeri-5-menara",
      title: "Negeri 5 Menara",
      author: "Ahmad Fuadi",
      publisher: "Gramedia Pustaka Utama",
      publishYear: 2020,
      categorySlug: "fiksi-sastra",
      language: "Indonesia",
      isbn: "978-979-224-861-6",
      isFeatured: true,
      synopsis:
        "Perjalanan Alif dan lima sahabatnya dari berbagai daerah Indonesia yang bertemu di bawah menara pendidikan dan bermimpi menaklukkan dunia.",
      tableOfContents: null,
      copies: [
        { copyCode: "SMPN2-BK004-01", shelfCode: "RAK-A1", status: CopyStatus.DIPINJAM },
        { copyCode: "SMPN2-BK004-02", shelfCode: "RAK-A1", status: CopyStatus.DIPINJAM },
      ],
    },
    {
      code: "BK-005",
      slug: "strategi-cerdas-matematika-smp-kelas-8",
      title: "Strategi Cerdas Matematika SMP Kelas VIII",
      author: "Hendra Wijaya, S.Pd.",
      publisher: "Cahaya Ilmu",
      publishYear: 2023,
      categorySlug: "matematika-logika",
      language: "Indonesia",
      isbn: "978-623-201-774-0",
      isFeatured: false,
      synopsis:
        "Pembahasan konsep persamaan linear, teorema Pythagoras, lingkaran, dan statistika dilengkapi contoh soal kontekstual.",
      tableOfContents:
        "Bab 1: Pola Bilangan\nBab 2: Koordinat Kartesius\nBab 3: Relasi dan Fungsi\nBab 4: Teorema Pythagoras\nBab 5: Statistika dan Peluang",
      copies: [
        { copyCode: "SMPN2-BK005-01", shelfCode: "RAK-B2", status: CopyStatus.TERSEDIA },
        { copyCode: "SMPN2-BK005-02", shelfCode: "RAK-B2", status: CopyStatus.TERSEDIA },
        { copyCode: "SMPN2-BK005-03", shelfCode: "RAK-B2", status: CopyStatus.PERBAIKAN },
      ],
    },
    {
      code: "BK-006",
      slug: "jejak-megalitik-besemah-pagar-alam",
      title: "Jejak Megalitik Besemah di Pagar Alam",
      author: "Tim Peneliti Budaya Sumsel",
      publisher: "Balai Kajian Sejarah Lokal",
      publishYear: 2022,
      categorySlug: "ilmu-sosial-sejarah",
      language: "Indonesia",
      isbn: "978-602-889-310-4",
      isFeatured: true,
      synopsis:
        "Mengulas tinggalan budaya megalitik di dataran tinggi Besemah, Pagar Alam, sebagai sumber belajar sejarah dan kearifan lokal siswa.",
      tableOfContents:
        "1. Lanskap Dataran Tinggi Besemah\n2. Arca dan Menhir Peninggalan Leluhur\n3. Tradisi Lisan Masyarakat Besemah\n4. Pelestarian Situs Cagar Budaya",
      copies: [
        { copyCode: "SMPN2-BK006-01", shelfCode: "RAK-C1", status: CopyStatus.TERSEDIA },
        { copyCode: "SMPN2-BK006-02", shelfCode: "RAK-C1", status: CopyStatus.TERSEDIA },
      ],
    },
    {
      code: "BK-007",
      slug: "kamus-praktis-bahasa-indonesia-pelajar",
      title: "Kamus Praktis Bahasa Indonesia Pelajar",
      author: "Badan Bahasa & Tim Penyusun",
      publisher: "Pustaka Bahasa",
      publishYear: 2021,
      categorySlug: "referensi-kamus",
      language: "Indonesia",
      isbn: "978-602-437-881-2",
      isFeatured: false,
      synopsis:
        "Kamus ringkas berisi kosakata baku EYD V, imbuhan, peribahasa, dan panduan penulisan karya tulis ilmiah tingkat SMP.",
      tableOfContents: null,
      copies: [
        { copyCode: "SMPN2-BK007-01", shelfCode: "RAK-A2", status: CopyStatus.TERSEDIA },
        { copyCode: "SMPN2-BK007-02", shelfCode: "RAK-C2", status: CopyStatus.TERSEDIA },
      ],
    },
    {
      code: "BK-008",
      slug: "english-grammar-for-junior-high",
      title: "English Grammar & Reading for Junior High",
      author: "Siti Aminah, M.Pd.",
      publisher: "Garuda Press",
      publishYear: 2023,
      categorySlug: "bahasa-komunikasi",
      language: "Inggris / Indonesia",
      isbn: "978-623-312-901-7",
      isFeatured: false,
      synopsis:
        "Latihan tata bahasa Inggris dasar, pemahaman teks deskriptif dan naratif, serta kosakata percakapan sehari-hari di sekolah.",
      tableOfContents:
        "Unit 1: Simple Present & Past Tense\nUnit 2: Descriptive & Recount Text\nUnit 3: Narrative Stories\nUnit 4: Everyday School Dialogues",
      copies: [
        { copyCode: "SMPN2-BK008-01", shelfCode: "RAK-A2", status: CopyStatus.TERSEDIA },
        { copyCode: "SMPN2-BK008-02", shelfCode: "RAK-A2", status: CopyStatus.RUSAK },
      ],
    },
    {
      code: "BK-009",
      slug: "fisika-sehari-hari-untuk-remaja",
      title: "Fisika Sehari-hari: Cahaya, Bunyi, dan Energi",
      author: "Ir. Wahyu Prasetyo",
      publisher: "Sains Populer",
      publishYear: 2022,
      categorySlug: "ilmu-pengetahuan-alam",
      language: "Indonesia",
      isbn: "978-602-774-129-3",
      isFeatured: false,
      synopsis:
        "Menjelaskan fenomena optik, gelombang bunyi, dan energi terbarukan melalui eksperimen aman yang dapat dicoba di laboratorium sekolah.",
      tableOfContents: null,
      copies: [
        { copyCode: "SMPN2-BK009-01", shelfCode: "RAK-B1", status: CopyStatus.TERSEDIA },
        { copyCode: "SMPN2-BK009-02", shelfCode: "RAK-B1", status: CopyStatus.TERSEDIA },
      ],
    },
    {
      code: "BK-010",
      slug: "akhlak-mulia-dan-karakter-pelajar",
      title: "Akhlak Mulia & Pembentukan Karakter Pelajar",
      author: "H. Ahmad Fauzi, M.Ag.",
      publisher: "Lentera Pendidikan",
      publishYear: 2021,
      categorySlug: "pendidikan-agama-budi-pekerti",
      language: "Indonesia",
      isbn: "978-602-645-108-9",
      isFeatured: false,
      synopsis:
        "Kumpulan teladan kejujuran, disiplin, hormat kepada guru dan orang tua, serta toleransi dalam kehidupan bermasyarakat.",
      tableOfContents: null,
      copies: [
        { copyCode: "SMPN2-BK010-01", shelfCode: "RAK-C2", status: CopyStatus.TERSEDIA },
        { copyCode: "SMPN2-BK010-02", shelfCode: "RAK-C2", status: CopyStatus.TERSEDIA },
      ],
    },
    {
      code: "BK-011",
      slug: "atlas-nusantara-dan-dunia-pelajar",
      title: "Atlas Nusantara & Geografi Dunia Pelajar",
      author: "Tim Kartografi Edukasi",
      publisher: "Bumi Aksara Pelajar",
      publishYear: 2024,
      categorySlug: "referensi-kamus",
      language: "Indonesia",
      isbn: "978-623-118-502-6",
      isFeatured: false,
      synopsis:
        "Peta provinsi terbaru di Indonesia beserta data geografis, gunung, sungai, dan pengenalan benua-benua di dunia.",
      tableOfContents: null,
      copies: [
        { copyCode: "SMPN2-BK011-01", shelfCode: "RAK-C1", status: CopyStatus.TERSEDIA },
      ],
    },
    {
      code: "BK-012",
      slug: "kumpulan-cerita-rakyat-sumatera-selatan",
      title: "Kumpulan Cerita Rakyat Sumatera Selatan",
      author: "Marlina Kusuma",
      publisher: "Balai Pustaka Daerah",
      publishYear: 2019,
      categorySlug: "fiksi-sastra",
      language: "Indonesia",
      isbn: "978-602-512-088-4",
      isFeatured: false,
      synopsis:
        "Antologi cerita rakyat dari tanah Sriwijaya hingga dataran tinggi Besemah yang sarat pesan moral dan kecintaan terhadap tanah air.",
      tableOfContents: null,
      copies: [
        { copyCode: "SMPN2-BK012-01", shelfCode: "RAK-A1", status: CopyStatus.RUSAK },
      ],
    },
  ];

  const copyIdByCode = new Map<string, { id: string; bookId: string; title: string; categoryName: string }>();

  for (const item of booksSeed) {
    const categoryId = categories.get(item.categorySlug)!;
    const categoryName = categoryData.find((c) => c.slug === item.categorySlug)!.name;

    const book = await prisma.book.upsert({
      where: { code: item.code },
      update: {
        slug: item.slug,
        title: item.title,
        author: item.author,
        publisher: item.publisher,
        publishYear: item.publishYear,
        categoryId,
        language: item.language,
        isbn: item.isbn,
        synopsis: item.synopsis,
        tableOfContents: item.tableOfContents,
        isFeatured: item.isFeatured,
      },
      create: {
        code: item.code,
        slug: item.slug,
        title: item.title,
        author: item.author,
        publisher: item.publisher,
        publishYear: item.publishYear,
        categoryId,
        language: item.language,
        isbn: item.isbn,
        synopsis: item.synopsis,
        tableOfContents: item.tableOfContents,
        isFeatured: item.isFeatured,
        createdById: admin.id,
        updatedById: admin.id,
      },
    });

    for (const c of item.copies) {
      const shelfId = shelves.get(c.shelfCode)!;
      const copy = await prisma.bookCopy.upsert({
        where: { copyCode: c.copyCode },
        update: {
          shelfId,
          status: c.status,
        },
        create: {
          bookId: book.id,
          copyCode: c.copyCode,
          shelfId,
          status: c.status,
          createdById: admin.id,
          updatedById: admin.id,
        },
      });
      copyIdByCode.set(c.copyCode, {
        id: copy.id,
        bookId: book.id,
        title: book.title,
        categoryName,
      });
    }
  }

  // Anggota Dummy (Fiktif, tidak memakai data siswa asli)
  const membersSeed = [
    {
      memberType: MemberType.SISWA,
      identityNumber: "00123",
      name: "Dina Anggraini (Data Uji)",
      className: "VII-A",
      positionTitle: null,
      isActive: true,
    },
    {
      memberType: MemberType.SISWA,
      identityNumber: "00456",
      name: "Rafi Pratama (Data Uji)",
      className: "VIII-B",
      positionTitle: null,
      isActive: true,
    },
    {
      memberType: MemberType.SISWA,
      identityNumber: "00789",
      name: "Nabila Putri (Data Uji)",
      className: "IX-A",
      positionTitle: null,
      isActive: true,
    },
    {
      memberType: MemberType.SISWA,
      identityNumber: "00999",
      name: "Bima Saputra (Nonaktif Uji)",
      className: "IX-C",
      positionTitle: null,
      isActive: false,
    },
    {
      memberType: MemberType.GURU,
      identityNumber: "198504122010012008",
      name: "Sri Wahyuni, S.Pd. (Data Uji)",
      className: null,
      positionTitle: "Guru Bahasa Indonesia",
      isActive: true,
    },
    {
      memberType: MemberType.GURU,
      identityNumber: "198908172015021003",
      name: "Andi Kurniawan, M.Pd. (Data Uji)",
      className: null,
      positionTitle: "Guru IPA",
      isActive: true,
    },
  ];

  const memberByIdentity = new Map<string, { id: string; memberType: MemberType; className: string | null }>();
  for (const m of membersSeed) {
    const row = await prisma.member.upsert({
      where: { identityNumber: m.identityNumber },
      update: {
        name: m.name,
        className: m.className,
        positionTitle: m.positionTitle,
        isActive: m.isActive,
      },
      create: {
        ...m,
        createdById: admin.id,
        updatedById: admin.id,
      },
    });
    memberByIdentity.set(m.identityNumber, {
      id: row.id,
      memberType: row.memberType,
      className: row.className,
    });
  }

  // Transaksi uji agar status DIPINJAM pada seed konsisten dengan loan_items aktif
  const existingLoans = await prisma.loan.count();
  if (existingLoans === 0) {
    const policySnapshot = JSON.stringify({
      version: 1,
      studentMaxBooks: 2,
      studentLoanDays: 7,
      teacherMaxBooks: 3,
      teacherLoanDays: 14,
      fineEnabled: false,
      fineDailyAmount: 500,
    });

    const dina = memberByIdentity.get("00123")!;
    const rafi = memberByIdentity.get("00456")!;
    const sri = memberByIdentity.get("198504122010012008")!;

    const c1 = copyIdByCode.get("SMPN2-BK001-03")!;
    const c2 = copyIdByCode.get("SMPN2-BK003-02")!;
    const c3 = copyIdByCode.get("SMPN2-BK004-01")!;
    const c4 = copyIdByCode.get("SMPN2-BK004-02")!;
    const cReturned = copyIdByCode.get("SMPN2-BK002-01")!;

    const now = new Date();
    const fiveDaysAgo = new Date(now.getTime() - 5 * 86400000);
    const tenDaysAgo = new Date(now.getTime() - 10 * 86400000);
    const twoDaysAhead = new Date(now.getTime() + 2 * 86400000);
    const threeDaysAgo = new Date(now.getTime() - 3 * 86400000);

    // Pinjaman aktif 1 (tepat waktu)
    await prisma.loan.create({
      data: {
        loanNumber: "PJM-202612-0001",
        idempotencyKey: "seed-loan-0001",
        memberId: dina.id,
        adminId: admin.id,
        borrowedAt: fiveDaysAgo,
        status: LoanStatus.TERBUKA,
        memberTypeSnapshot: dina.memberType,
        memberClassSnapshot: dina.className,
        policyVersion: 1,
        policySnapshotJson: policySnapshot,
        items: {
          create: [
            {
              copyId: c1.id,
              activeCopyId: c1.id,
              dueOn: twoDaysAhead,
              titleSnapshot: c1.title,
              categorySnapshot: c1.categoryName,
              copyCodeSnapshot: "SMPN2-BK001-03",
            },
            {
              copyId: c2.id,
              activeCopyId: c2.id,
              dueOn: twoDaysAhead,
              titleSnapshot: c2.title,
              categorySnapshot: c2.categoryName,
              copyCodeSnapshot: "SMPN2-BK003-02",
            },
          ],
        },
      },
    });

    // Pinjaman aktif 2 (terlambat untuk pengujian dashboard/laporan)
    await prisma.loan.create({
      data: {
        loanNumber: "PJM-202612-0002",
        idempotencyKey: "seed-loan-0002",
        memberId: rafi.id,
        adminId: admin.id,
        borrowedAt: tenDaysAgo,
        status: LoanStatus.TERBUKA,
        memberTypeSnapshot: rafi.memberType,
        memberClassSnapshot: rafi.className,
        policyVersion: 1,
        policySnapshotJson: policySnapshot,
        items: {
          create: [
            {
              copyId: c3.id,
              activeCopyId: c3.id,
              dueOn: threeDaysAgo,
              titleSnapshot: c3.title,
              categorySnapshot: c3.categoryName,
              copyCodeSnapshot: "SMPN2-BK004-01",
            },
          ],
        },
      },
    });

    // Pinjaman aktif 3 (guru)
    await prisma.loan.create({
      data: {
        loanNumber: "PJM-202612-0003",
        idempotencyKey: "seed-loan-0003",
        memberId: sri.id,
        adminId: admin.id,
        borrowedAt: fiveDaysAgo,
        status: LoanStatus.TERBUKA,
        memberTypeSnapshot: sri.memberType,
        memberClassSnapshot: sri.className,
        policyVersion: 1,
        policySnapshotJson: policySnapshot,
        items: {
          create: [
            {
              copyId: c4.id,
              activeCopyId: c4.id,
              dueOn: new Date(now.getTime() + 9 * 86400000),
              titleSnapshot: c4.title,
              categorySnapshot: c4.categoryName,
              copyCodeSnapshot: "SMPN2-BK004-02",
            },
          ],
        },
      },
    });

    // Pinjaman selesai (sudah dikembalikan baik)
    const closedLoan = await prisma.loan.create({
      data: {
        loanNumber: "PJM-202612-0004",
        idempotencyKey: "seed-loan-0004",
        memberId: rafi.id,
        adminId: admin.id,
        borrowedAt: tenDaysAgo,
        status: LoanStatus.SELESAI,
        memberTypeSnapshot: rafi.memberType,
        memberClassSnapshot: rafi.className,
        policyVersion: 1,
        policySnapshotJson: policySnapshot,
        items: {
          create: [
            {
              copyId: cReturned.id,
              activeCopyId: null,
              dueOn: threeDaysAgo,
              closedAt: fiveDaysAgo,
              closeOutcome: LoanCloseOutcome.DIKEMBALIKAN_BAIK,
              titleSnapshot: cReturned.title,
              categorySnapshot: cReturned.categoryName,
              copyCodeSnapshot: "SMPN2-BK002-01",
            },
          ],
        },
      },
      include: { items: true },
    });

    await prisma.returnRecord.create({
      data: {
        loanItemId: closedLoan.items[0].id,
        returnedAt: fiveDaysAgo,
        condition: ReturnCondition.BAIK,
        notes: "Kembali dalam kondisi baik (data uji)",
        adminId: admin.id,
      },
    });
  }

  // Pengumuman Publik Aktif
  const existingAnnouncements = await prisma.announcement.count();
  if (existingAnnouncements === 0) {
    const now = new Date();
    const nextMonth = new Date(now.getTime() + 45 * 86400000);
    await prisma.announcement.createMany({
      data: [
        {
          title: "Layanan Katalog Digital Perpustakaan Kini Tersedia",
          content:
            "Siswa dan guru kini dapat mencari judul buku, memeriksa ketersediaan eksemplar, dan mengetahui lokasi rak sebelum datang ke meja layanan perpustakaan.",
          isPublished: true,
          publishedAt: new Date(now.getTime() - 2 * 86400000),
          expiresAt: nextMonth,
          createdById: admin.id,
          updatedById: admin.id,
        },
        {
          title: "Peminjaman Buku Pengayaan Semester Berjalan",
          content:
            "Siswa dapat meminjam maksimal 2 buku selama 7 hari dengan menunjukkan kartu anggota atau menyebutkan NIS kepada pustakawan di meja layanan.",
          isPublished: true,
          publishedAt: new Date(now.getTime() - 1 * 86400000),
          expiresAt: nextMonth,
          createdById: admin.id,
          updatedById: admin.id,
        },
      ],
    });
  }

  console.log("Pengisian data uji selesai!");
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
