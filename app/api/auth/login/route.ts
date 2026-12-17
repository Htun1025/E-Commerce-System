import { NextResponse } from "next/server";
import { scryptSync, timingSafeEqual } from "crypto";
import { db } from "@/lib/db";

function verifyPassword(password: string, storedHash: string): boolean {
  try {
    if (!storedHash || !storedHash.includes(":")) return false;
    const [salt, keyHex] = storedHash.split(":");
    if (!salt || !keyHex) return false;

    const keyBuf = Buffer.from(keyHex, "hex");
    if (keyBuf.length === 0) return false;

    const derivedBuf = scryptSync(password, salt, 64);
    if (keyBuf.length !== derivedBuf.length) return false;

    return timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!username || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Username နှင့် စကားဝှက် ဖြည့်သွင်းပါ",
        },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({
      where: { username },
    });

    if (!user || !verifyPassword(password, user.password)) {
      return NextResponse.json(
        {
          success: false,
          message: "Username သို့မဟုတ် စကားဝှက် မှားယွင်းနေပါသည်",
        },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      success: true,
      data: {
        id: user.id,
        name: user.name,
        username: user.username,
        phone: user.phone,
        role: user.role,
      },
    });

    response.cookies.set("shwemart_session", user.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("POST /api/auth/login failed:", error);
    return NextResponse.json(
      { success: false, message: "Login ဝင်ရာတွင် အမှားအယွင်း ရှိနေပါသည်" },
      { status: 500 }
    );
  }
}