import "dotenv/config";
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const count = await prisma.product.count();
  if (count > 0) return;

  await prisma.product.createMany({
    data: [
      {
        name: "Wireless Noise-Cancelling Headphones",
        description: "Bluetooth 5.3, 30-hour battery life",
        price: 185000,
        stock: 15,
        category: "Electronics",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600",
      },
      {
        name: "Minimalist Canvas Backpack",
        description: "Water-resistant daily commuter bag with laptop sleeve",
        price: 65000,
        stock: 25,
        category: "Fashion",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600",
      },
      {
        name: "Stainless Steel Pour-Over Kettle",
        description: "Gooseneck spout for precision brewing",
        price: 88000,
        stock: 10,
        category: "Home",
        image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=600",
      },
    ],
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });