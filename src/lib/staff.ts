import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash } from "node:crypto";
import { prisma } from "./db";
export const cookieName = "smp2_session";
export const digest = (s: string) =>
  createHash("sha256").update(s).digest("hex");
export async function staff() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: digest(token) },
    include: {
      admin: {
        select: { id: true, fullName: true, isActive: true, username: true },
      },
    },
  });
  return session &&
    !session.revokedAt &&
    session.expiresAt > new Date() &&
    session.admin.isActive
    ? session.admin
    : null;
}
export async function requireStaff() {
  const a = await staff();
  if (!a) redirect("/admin/login");
  return a;
}
export const opts = {
  algorithm: 2,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;
