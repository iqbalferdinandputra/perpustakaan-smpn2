import "dotenv/config";
import { hash } from "@node-rs/argon2";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function parseArgs(argv: string[]) {
  const args: Record<string, string> = {};
  let command = "";
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith("--") && !command) {
      command = token;
    } else if (token.startsWith("--")) {
      const key = token.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
      args[key] = val;
    }
  }
  return { command, args };
}

async function main() {
  const { command, args } = parseArgs(process.argv.slice(2));
  if(process.env.NEW_ADMIN_PASSWORD) args.password=process.env.NEW_ADMIN_PASSWORD;

  if (command === "create") {
    const { username, email, name, password } = args;
    if (!username || !email || !name || !password) {
      console.error(
        "Penggunaan: npm run admin:manage -- create --username <user> --email <email> --name \"<nama>\" --password <sandi>"
      );
      process.exit(1);
    }
    if (password.length < 12) {
      console.error("Kata sandi minimal 12 karakter.");
      process.exit(1);
    }
    const passwordHash = await hash(password, {
      algorithm: 2, // Argon2id
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });
    const admin = await prisma.admin.create({
      data: {
        username: username.trim().toLowerCase(),
        email: email.trim().toLowerCase(),
        fullName: name.trim(),
        passwordHash,
        isActive: true,
      },
      select: { id: true, username: true, email: true, fullName: true, isActive: true },
    });
    console.log("Akun pustakawan berhasil dibuat:", admin);
    return;
  }

  if (command === "deactivate" || command === "activate") {
    const { username } = args;
    if (!username) {
      console.error(`Penggunaan: npm run admin:manage -- ${command} --username <user>`);
      process.exit(1);
    }
    const isActive = command === "activate";
    const admin = await prisma.admin.update({
      where: { username: username.trim().toLowerCase() },
      data: { isActive },
      select: { id: true, username: true, isActive: true },
    });
    if (!isActive) {
      await prisma.session.updateMany({
        where: { adminId: admin.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    console.log(`Akun ${admin.username} sekarang ${isActive ? "AKTIF" : "NONAKTIF"}.`);
    return;
  }

  if (command === "reset-password") {
    const { username, password } = args;
    if (!username || !password || password.length < 12) {
      console.error(
        "Penggunaan: npm run admin:manage -- reset-password --username <user> --password <sandi_min_8_karakter>"
      );
      process.exit(1);
    }
    const passwordHash = await hash(password, {
      algorithm: 2,
      memoryCost: 19456,
      timeCost: 2,
      parallelism: 1,
    });
    const admin = await prisma.admin.update({
      where: { username: username.trim().toLowerCase() },
      data: { passwordHash },
      select: { id: true, username: true },
    });
    await prisma.session.updateMany({
      where: { adminId: admin.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    console.log(`Kata sandi untuk ${admin.username} berhasil diperbarui dan semua sesi lama dicabut.`);
    return;
  }

  console.log(
    "Perintah tersedia: create | deactivate | activate | reset-password"
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
