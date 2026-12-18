import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

function parseNonNegativeInt(value: unknown): number | null {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.trunc(num);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category')?.trim();
    const q = searchParams.get('q')?.trim();

    const products = await db.product.findMany({
      where: {
        ...(category && category !== 'ALL' ? { category } : {}),
        ...(q ? { name: { contains: q, mode: 'insensitive' } } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: products });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to load products' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const category =
      typeof body.category === 'string' ? body.category.trim() : '';
    const price = parseNonNegativeInt(body.price);
    const stock = parseNonNegativeInt(body.stock);

    if (!name || !category || price === null || stock === null) {
      return NextResponse.json(
        {
          success: false,
          message: 'အမည်၊ အမျိုးအစား၊ ဈေးနှုန်းနှင့် လက်ကျန် မှန်ကန်စွာ ထည့်ပါ',
        },
        { status: 400 }
      );
    }

    const image =
      typeof body.image === 'string' ? body.image.trim() : '';

    const product = await db.product.create({
      data: {
        name,
        description:
          typeof body.description === 'string' ? body.description.trim() : '',
        price,
        stock,
        category,
        image,
      },
    });

    return NextResponse.json({ success: true, data: product }, { status: 201 });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to create product' },
      { status: 400 }
    );
  }
}