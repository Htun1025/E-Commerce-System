import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "DELIVERING",
  "DELIVERED",
  "CANCELLED",
] as const;

type OrderStatusValue = (typeof ORDER_STATUSES)[number];

const ALLOWED_STATUSES = new Set<string>(ORDER_STATUSES);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Login အရင် ဝင်ရောက်ပါ" },
        { status: 401 }
      );
    }

    if (user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, message: "Admin ခွင့်ပြုချက် လိုအပ်ပါသည်" },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();
    const rawStatus = String(body.status || "").trim();

    if (!ALLOWED_STATUSES.has(rawStatus)) {
      return NextResponse.json(
        { success: false, message: "သတ်မှတ်ထားသော Order Status မဟုတ်ပါ" },
        { status: 400 }
      );
    }

    const updated = await db.order.update({
      where: { id },
      data: { status: rawStatus as OrderStatusValue },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json(
      { success: false, message: "Order Status ပြောင်းလဲမှု မအောင်မြင်ပါ" },
      { status: 400 }
    );
  }
}