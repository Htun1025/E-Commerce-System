import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

function parseNonNegativeInt(value: unknown): number | null {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.trunc(num);
}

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

    const data: Prisma.ProductUpdateInput = {};

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) {
        return NextResponse.json(
          { success: false, message: "ပစ္စည်းအမည် ထည့်သွင်းပါ" },
          { status: 400 }
        );
      }
      data.name = name;
    }

    if (body.description !== undefined) {
      data.description = String(body.description).trim();
    }

    if (body.category !== undefined) {
      const category = String(body.category).trim();
      if (!category) {
        return NextResponse.json(
          { success: false, message: "အမျိုးအစား ထည့်သွင်းပါ" },
          { status: 400 }
        );
      }
      data.category = category;
    }

    if (body.price !== undefined) {
      const price = parseNonNegativeInt(body.price);
      if (price === null) {
        return NextResponse.json(
          { success: false, message: "ဈေးနှုန်း မမှန်ကန်ပါ" },
          { status: 400 }
        );
      }
      data.price = price;
    }

    if (body.stock !== undefined) {
      const stock = parseNonNegativeInt(body.stock);
      if (stock === null) {
        return NextResponse.json(
          { success: false, message: "လက်ကျန်အရေအတွက် မမှန်ကန်ပါ" },
          { status: 400 }
        );
      }
      data.stock = stock;
    }

if (body.image !== undefined) {
      data.image =
        body.image === null || body.image === "" ? "" : String(body.image).trim();
    }

    const updated = await db.product.update({
      where: { id },
      data,
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return NextResponse.json(
          { success: false, message: "ပစ္စည်းရှာမတွေ့ပါ" },
          { status: 404 }
        );
      }
    }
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
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") {
        return NextResponse.json(
          { success: false, message: "ပစ္စည်းရှာမတွေ့ပါ" },
          { status: 404 }
        );
      }
      if (error.code === "P2003") {
        return NextResponse.json(
          {
            success: false,
            message: "အော်ဒါမှတ်တမ်းတွင် ပါဝင်နေသဖြင့် ဖျက်၍မရပါ",
          },
          { status: 409 }
        );
      }
    }
    return NextResponse.json(
      { success: false, message: "ပစ္စည်းဖျက်ရာတွင် အမှားအယွင်း ရှိနေပါသည်" },
      { status: 400 }
    );
  }
}