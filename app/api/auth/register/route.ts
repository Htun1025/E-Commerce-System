import { NextResponse } from "next/server";
import { randomBytes, scryptSync } from "crypto";
import { db } from "@/lib/db";

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    if (!name || !phone || password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "အမည်၊ ဖုန်းနံပါတ်နှင့် အနည်းဆုံး ၆ လုံးရှိ စကားဝှက် လိုအပ်ပါသည်",
        },
        { status: 400 }
      );
    }

    const existing = await db.user.findUnique({
      where: { phone },
    });

    if (existing) {
      return NextResponse.json(
        {
          success: false,
          message: "ဤဖုန်းနံပါတ်ဖြင့် အကောင့်ရှိပြီးသား ဖြစ်ပါသည်",
        },
        { status: 409 }
      );
    }

    const user = await db.user.create({
      data: {
        name,
        phone,
        password: hashPassword(password),
        role: "CUSTOMER",
      },
      select: {
        id: true,
        name: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      { success: true, data: user },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Register လုပ်ရာတွင် အမှားအယွင်း ရှိနေပါသည်" },
      { status: 500 }
    );
  }
}