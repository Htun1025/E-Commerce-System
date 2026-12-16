import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const orderId = String(body.orderId || "").trim();
    const transactionId = String(body.transactionId || "").trim();

    if (!orderId || transactionId.length < 6) {
      return NextResponse.json(
        {
          success: false,
          message: "Order ID နှင့် အနည်းဆုံး ၆ လုံးရှိ Transaction ID လိုအပ်ပါသည်",
        },
        { status: 400 }
      );
    }

    const updated = await db.order.update({
      where: { id: orderId },
      data: {
        transactionId,
        status: "CONFIRMED",
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json(
      { success: false, message: "Payment အတည်ပြုခြင်း မအောင်မြင်ပါ" },
      { status: 400 }
    );
  }
}