import "dotenv/config";
import { randomBytes, scryptSync } from "crypto";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role } from "@prisma/client";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.NODE_ENV === "production"
      ? { rejectUnauthorized: false }
      : undefined,
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const key = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${key}`;
}

async function main() {
  const adminPasswordHash = hashPassword("Admin@1234");
  const customerPasswordHash = hashPassword("Customer@1234");

  await prisma.user.upsert({
    where: { username: "admin1" },
    update: {
      name: "System Admin",
      phone: "09900000001",
      password: adminPasswordHash,
      role: Role.ADMIN,
    },
    create: {
      name: "System Admin",
      username: "admin1",
      phone: "09900000001",
      password: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { username: "customer1" },
    update: {
      name: "Customer One",
      phone: "09900000002",
      password: customerPasswordHash,
      role: Role.CUSTOMER,
    },
    create: {
      name: "Customer One",
      username: "customer1",
      phone: "09900000002",
      password: customerPasswordHash,
      role: Role.CUSTOMER,
    },
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });