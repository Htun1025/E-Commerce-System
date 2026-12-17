import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { db } from "@/lib/db";

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;

  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = scryptSync(password, salt, 64);

  if (keyBuf.length !== derivedBuf.length) return false;
  return timingSafeEqual(keyBuf, derivedBuf);
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const keyHex = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${keyHex}`;
}

export async function PATCH(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("shwemart_session")?.value;

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Login ဝင်ရန် လိုအပ်ပါသည်" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");

    if (!currentPassword || newPassword.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message:
            "လက်ရှိ စကားဝှက်နှင့် အနည်းဆုံး ၆ လုံးရှိ စကားဝှက်အသစ် လိုအပ်ပါသည်",
        },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      select: { id: true, password: true },
    });

    if (!user || !verifyPassword(currentPassword, user.password)) {
      return NextResponse.json(
        { success: false, message: "လက်ရှိ စကားဝှက် မှားယွင်းနေပါသည်" },
        { status: 401 }
      );
    }

    await db.user.update({
      where: { id: user.id },
      data: { password: hashPassword(newPassword) },
    });

    return NextResponse.json({
      success: true,
      message: "စကားဝှက် ပြောင်းလဲပြီးပါပြီ",
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "စကားဝှက် ပြောင်းရာတွင် အမှားအယွင်း ရှိနေပါသည်",
      },
      { status: 500 }
    );
  }
}