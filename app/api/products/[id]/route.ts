import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const product = await db.product.findUnique({
      where: { id },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, message: "ပစ္စည်းရှာမတွေ့ပါ" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: product });
  } catch {
    return NextResponse.json(
      { success: false, message: "ပစ္စည်းအချက်အလက် ယူမရပါ" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await request.json();

    const updated = await db.product.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: String(body.name) } : {}),
        ...(body.description !== undefined
          ? { description: String(body.description) }
          : {}),
        ...(body.price !== undefined ? { price: Number(body.price) } : {}),
        ...(body.stock !== undefined ? { stock: Number(body.stock) } : {}),
        ...(body.category !== undefined ? { category: String(body.category) } : {}),
        ...(body.image !== undefined ? { image: String(body.image) } : {}),
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch {
    return NextResponse.json(
      { success: false, message: "ပစ္စည်းပြင်ဆင်မှု မအောင်မြင်ပါ" },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await db.product.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "ပစ္စည်းဖျက်ပြီးပါပြီ" });
  } catch {
    return NextResponse.json(
      { success: false, message: "ပစ္စည်းဖျက်ရာတွင် အမှားအယွင်း ရှိနေပါသည်" },
      { status: 400 }
    );
  }
}