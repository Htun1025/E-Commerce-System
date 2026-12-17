import { NextResponse } from "next/server";
import { randomBytes, scryptSync } from "crypto";
import { Role } from "@prisma/client";
import { db } from "@/lib/db";

const USERNAME_REGEX = /^[a-zA-Z0-9_.-]+$/;

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const username = String(body.username || "").trim();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    if (!name || !username || !phone || password.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message:
            "အမည်၊ Username၊ ဖုန်းနံပါတ်နှင့် အနည်းဆုံး ၆ လုံးရှိ စကားဝှက် လိုအပ်ပါသည်",
        },
        { status: 400 }
      );
    }

    if (username.length < 3 || !USERNAME_REGEX.test(username)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Username သည် အနည်းဆုံး ၃ လုံး ရှိရမည်ဖြစ်ပြီး စာလုံး၊ ဂဏန်းနှင့် _, ., - သာ ခွင့်ပြုပါသည်",
        },
        { status: 400 }
      );
    }

    const existing = await db.user.findFirst({
      where: {
        OR: [{ username }, { phone }],
      },
      select: {
        id: true,
        username: true,
        phone: true,
      },
    });

    if (existing) {
      const isDuplicateUsername = existing.username === username;
      return NextResponse.json(
        {
          success: false,
          message: isDuplicateUsername
            ? "ဤ Username ဖြင့် အကောင့်ရှိပြီးသား ဖြစ်ပါသည်"
            : "ဤဖုန်းနံပါတ်ဖြင့် အကောင့်ရှိပြီးသား ဖြစ်ပါသည်",
        },
        { status: 409 }
      );
    }

    const user = await db.user.create({
      data: {
        name,
        username,
        phone,
        password: hashPassword(password),
        role: Role.CUSTOMER,
      },
      select: {
        id: true,
        name: true,
        username: true,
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