import "dotenv/config";
import { randomBytes, scryptSync } from "crypto";
import { PrismaClient, Role } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const keyHex = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${keyHex}`;
}

async function upsertUserAccount(params: {
  name: string;
  username: string;
  phone: string;
  password: string;
  role: Role;
}) {
  const passwordHash = hashPassword(params.password);

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [{ username: params.username }, { phone: params.phone }],
    },
  });

  if (existingUser) {
    return prisma.user.update({
      where: { id: existingUser.id },
      data: {
        name: params.name,
        username: params.username,
        phone: params.phone,
        password: passwordHash,
        role: params.role,
      },
    });
  }

  return prisma.user.create({
    data: {
      name: params.name,
      username: params.username,
      phone: params.phone,
      password: passwordHash,
      role: params.role,
    },
  });
}

async function main() {
  const admin = await upsertUserAccount({
    name: process.env.ADMIN_NAME || "SHWE MART Admin",
    username: process.env.ADMIN_USERNAME || "admin",
    phone: process.env.ADMIN_PHONE || "09999999999",
    password: process.env.ADMIN_PASSWORD || "Admin@1234",
    role: Role.ADMIN,
  });

  const customer = await upsertUserAccount({
    name: process.env.CUSTOMER_NAME || "Customer One",
    username: process.env.CUSTOMER_USERNAME || "customer1",
    phone: process.env.CUSTOMER_PHONE || "09111111111",
    password: process.env.CUSTOMER_PASSWORD || "Customer@1234",
    role: Role.CUSTOMER,
  });

  console.log("Seeded accounts:", {
    admin: { id: admin.id, username: admin.username, role: admin.role },
    customer: { id: customer.id, username: customer.username, role: customer.role },
  });
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });