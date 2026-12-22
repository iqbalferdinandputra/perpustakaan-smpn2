import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

(globalThis as unknown as { React: typeof React }).React = React;

import { BookCover } from "../src/components/public/BookCover";
import { resolveCategoryVisual } from "../src/lib/category-ui";

test("resolveCategoryVisual bersifat deterministik dan konsisten per kategori", () => {
  const a1 = resolveCategoryVisual("fiksi-sastra");
  const a2 = resolveCategoryVisual("fiksi-sastra");
  const b = resolveCategoryVisual("ilmu-pengetahuan-alam");

  assert.deepEqual(a1, a2);
  assert.equal(a1.iconKey, "book-open");
  assert.equal(b.iconKey, "atom");
  assert.notEqual(a1.coverGradient, b.coverGradient);
});

test("BookCover merender sampul otomatis saat coverKey kosong", () => {
  const html = renderToStaticMarkup(
    React.createElement(BookCover, {
      title: "Laskar Pelangi (Edisi Pelajar)",
      author: "Andrea Hirata",
      category: "Fiksi & Sastra",
      categorySlug: "fiksi-sastra",
      coverKey: null,
      size: "card",
    })
  );

  assert.ok(html.includes("Laskar Pelangi (Edisi Pelajar)"));
  assert.ok(html.includes("Andrea Hirata"));
  assert.ok(html.includes("aspect-[2/3]"));
  assert.ok(!html.includes("<img"));
});

test("BookCover memprioritaskan gambar asli bila coverKey tersedia", () => {
  const html = renderToStaticMarkup(
    React.createElement(BookCover, {
      title: "Buku Uji Sampul Asli",
      author: "Penulis Uji",
      category: "Ilmu Pengetahuan Alam",
      categorySlug: "ilmu-pengetahuan-alam",
      coverKey: "sample-cover.webp",
      size: "card",
    })
  );

  assert.ok(html.includes("<img"));
  assert.ok(html.includes("/api/covers/sample-cover.webp"));
  assert.ok(html.includes("object-contain"));
  assert.ok(html.includes("aspect-[2/3]"));
});

test("BookCover varian mini dan detail merender sesuai aturan", () => {
  const miniHtml = renderToStaticMarkup(
    React.createElement(BookCover, {
      title: "Judul Panjang Sekali Untuk Ringkasan",
      author: "Penulis",
      category: "Matematika",
      categorySlug: "matematika-logika",
      coverKey: null,
      size: "mini",
    })
  );
  assert.ok(miniHtml.includes("w-10 aspect-[2/3]"));

  const detailHtml = renderToStaticMarkup(
    React.createElement(BookCover, {
      title: "Judul Lengkap Yang Tidak Boleh Terpotong Pada Halaman Detail",
      author: "Penulis",
      category: "Sejarah",
      categorySlug: "ilmu-sosial-sejarah",
      coverKey: null,
      size: "detail",
    })
  );
  assert.ok(detailHtml.includes("Judul Lengkap Yang Tidak Boleh Terpotong Pada Halaman Detail"));
  assert.ok(!detailHtml.includes("line-clamp-4"));
});
