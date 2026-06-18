import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/crypto";

const prisma = new PrismaClient();

async function main() {
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin";

  const existing = await prisma.user.findUnique({ where: { id: username } });
  if (existing) {
    console.log(`Admin "${username}" already exists — skipping.`);
    return;
  }

  await prisma.user.create({
    data: {
      id: username,
      name: "管理者",
      password: hashPassword(password),
      isAdmin: true,
    },
  });
  console.log(`Created admin account: id="${username}" password="${password}"`);
  console.log("Log in and change credentials / issue student accounts at /admin");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
