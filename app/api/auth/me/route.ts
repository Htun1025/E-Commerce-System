import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

async function getSessionUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get("shwemart_session")?.value || null;
}

export async function GET() {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Login ဝင်ရန် လိုအပ်ပါသည်", data: null },
        { status: 401 }
      );
    }

    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        username: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, message: "အကောင့် မတွေ့ပါ", data: null },
        { status: 404 }
      );
    }

    let recentOrders: Array<{
      id: string;
      status: string;
      totalAmount: number;
      createdAt: Date;
    }> = [];

    try {
      recentOrders = await db.order.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          status: true,
          totalAmount: true,
          createdAt: true,
        },
      });
    } catch {
      recentOrders = [];
    }

    return NextResponse.json({
      success: true,
      data: {
        ...user,
        recentOrders,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Profile ဖတ်ရာတွင် အမှားအယွင်း ရှိနေပါသည်" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Login ဝင်ရန် လိုအပ်ပါသည်" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();

    if (!name || phone.length < 7) {
      return NextResponse.json(
        {
          success: false,
          message: "အမည်နှင့် မှန်ကန်သော ဖုန်းနံပါတ် ဖြည့်သွင်းပါ",
        },
        { status: 400 }
      );
    }

    const phoneOwner = await db.user.findFirst({
      where: {
        phone,
        NOT: { id: userId },
      },
      select: { id: true },
    });

    if (phoneOwner) {
      return NextResponse.json(
        {
          success: false,
          message: "ဤဖုန်းနံပါတ်ကို အခြားအကောင့်တွင် အသုံးပြုထားပါသည်",
        },
        { status: 409 }
      );
    }

    const updated = await db.user.update({
      where: { id: userId },
      data: { name, phone },
      select: {
        id: true,
        name: true,
        username: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json(
      { success: false, message: "Profile ပြင်ဆင်ရာတွင် အမှားအယွင်း ရှိနေပါသည်" },
      { status: 500 }
    );
  }
}