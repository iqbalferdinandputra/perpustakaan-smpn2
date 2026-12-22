import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

const MIME_BY_EXT: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ key: string }> }
) {
  const { key } = await context.params;
  const safeName = path.basename(key);
  if (!safeName || safeName !== key || safeName.includes("..")) {
    return NextResponse.json({ error: "Berkas tidak valid" }, { status: 400 });
  }

  const ext = path.extname(safeName).toLowerCase();
  const contentType = MIME_BY_EXT[ext];
  if (!contentType) {
    return NextResponse.json({ error: "Format tidak didukung" }, { status: 400 });
  }

  const storageRoot = process.env.STORAGE_DIR || "./storage";
  const filePath = path.resolve(storageRoot, "covers", safeName);

  try {
    const buffer = await readFile(filePath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch {
    return NextResponse.json({ error: "Sampul tidak ditemukan" }, { status: 404 });
  }
}
