"use server";
import { verify, hash } from "@node-rs/argon2";
import { cookies, headers } from "next/headers";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { prisma as db } from "@/lib/db";
import { requireStaff, opts, digest, cookieName } from "@/lib/staff";
const attempts = new Map<string, { until: number; count: number }>();
export async function login(f: FormData) {
  const identity = String(f.get("identity") || "")
    .trim()
    .toLowerCase();
  const pw = String(f.get("password") || "");
  const key = digest(identity);
  const now = Date.now();
  for (const [k, v] of attempts) if (v.until < now) attempts.delete(k);
  const n = attempts.get(key) ?? { count: 0, until: now + 300000 };
  if (++n.count > 6 || attempts.size > 5000) redirect("/admin/login?e=wait");
  attempts.set(key, n);
  const a = await db.admin.findFirst({
    where: {
      isActive: true,
      OR: [{ username: identity }, { email: identity }],
    },
  });
  if (
    !a ||
    pw.length > 256 ||
    !(await verify(a.passwordHash, pw)) ||
    digest(pw) ===
      "1ac427a59cc5755d0194c3d75aef5406438c3d6fd5da9e203bd176c7c1865687"
  )
    redirect("/admin/login?e=invalid");
  attempts.delete(key);
  const token = randomBytes(32).toString("hex");
  const expires = new Date(now + 8 * 3600000);
  await db.session.create({
    data: { adminId: a.id, tokenHash: digest(token), expiresAt: expires },
  });
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(
    (await headers()).get("host") || "",
  );
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    secure: !local,
    sameSite: "lax",
    expires,
    path: "/",
  });
  redirect("/admin/dashboard");
}
export async function logout() {
  const jar = await cookies(),
    token = jar.get(cookieName)?.value;
  if (token)
    await db.session.updateMany({
      where: { tokenHash: digest(token) },
      data: { revokedAt: new Date() },
    });
  jar.delete(cookieName);
  redirect("/admin/login");
}
export async function change(f: FormData) {
  const a = await requireStaff();
  const user = await db.admin.findUniqueOrThrow({ where: { id: a.id } });
  const pw = String(f.get("new") || "");
  if (
    pw.length < 12 ||
    pw.length > 256 ||
    pw !== f.get("confirm") ||
    !(await verify(user.passwordHash, String(f.get("old"))))
  )
    redirect("/admin/pengaturan?error=Sandi%20tidak%20sesuai");
  const passwordHash = await hash(pw, opts);
  await db.$transaction([
    db.admin.update({ where: { id: a.id }, data: { passwordHash } }),
    db.session.updateMany({
      where: { adminId: a.id },
      data: { revokedAt: new Date() },
    }),
  ]);
  await logout();
}
