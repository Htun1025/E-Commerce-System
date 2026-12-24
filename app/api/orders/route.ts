import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

class OutOfStockError extends Error {
  constructor(public productName: string) {
    super(`${productName} လက်ကျန်မလုံလောက်ပါ`);
  }
}

function normalizePhone(phone?: string | null) {
  return String(phone ?? '').replace(/\D/g, '');
}

function isUniqueConstraintError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = (error as { code?: unknown }).code;
  return code === 'P2002';
}

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Login အရင် ဝင်ရောက်ပါ' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const scope = searchParams.get('scope');
    const rawLimit = Number(searchParams.get('limit') || 0);
    const take =
      Number.isFinite(rawLimit) && rawLimit > 0
        ? Math.min(Math.trunc(rawLimit), 50)
        : undefined;

    const isAdmin = String(user.role || '').toUpperCase() === 'ADMIN';
    const wantAllAdminOrders = isAdmin && scope === 'admin';
    const userPhoneNorm = normalizePhone(user.phone);

    const orders = await db.order.findMany({
      where: wantAllAdminOrders
        ? undefined
        : {
            OR: [
              { userId: user.id },
              ...(userPhoneNorm
                ? [{ AND: [{ userId: null }, { phone: user.phone }] }]
                : []),
            ],
          },
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      ...(take ? { take } : {}),
    });

    const filtered = wantAllAdminOrders
      ? orders
      : orders.filter(
          (o) =>
            o.userId === user.id ||
            (!o.userId &&
              userPhoneNorm &&
              normalizePhone(o.phone) === userPhoneNorm)
        );

    return NextResponse.json({ success: true, data: filtered });
  } catch {
    return NextResponse.json(
      { success: false, message: 'Failed to load orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    const body = await request.json();
    const {
      customerName,
      phone,
      township,
      address,
      paymentMethod,
      transactionId,
      items,
    } = body;

    const rawPhone = String (phone ?? '')
        .trim()
        .replace(/[\s-]/g, '');
        const normalizedPhone = rawPhone.replace(/^(\+?959)/, '09');

    if (!/^09\d{7,9}$/.test(normalizedPhone)){
      return NextResponse.json(
        {
          success: false,
          message: 'ဖုန်းနံပတ်ကို 09 ဖြင့်စ၍ မှန်ကန်စွာ ထည့်ပါ'
        },
        {
          status:400
        }
      );
    }

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, message: 'ခြင်းတောင်းထဲတွင် ပစ္စည်းမရှိပါ' },
        { status: 400 }
      );
    }

    const mergedMap = new Map<string, number>();
    for (const item of items) {
      const productId = String(item?.productId ?? '').trim();
      const quantity = Number(item?.quantity);
      if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
        return NextResponse.json(
          { success: false, message: 'ပစ္စည်းအရေအတွက် မမှန်ကန်ပါ' },
          { status: 400 }
        );
      }
      mergedMap.set(productId, (mergedMap.get(productId) ?? 0) + quantity);
    }

    const mergedItems = Array.from(mergedMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([productId, quantity]) => ({ productId, quantity }));

    let order = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        order = await db.$transaction(async (tx) => {
          const products = await tx.product.findMany({
            where: { id: { in: mergedItems.map((i) => i.productId) } },
            select: { id: true, name: true, price: true },
          });
          const productMap = new Map(products.map((p) => [p.id, p]));

          let subtotal = 0;
          const verifiedItems: {
            productId: string;
            quantity: number;
            price: number;
          }[] = [];

          for (const item of mergedItems) {
            const product = productMap.get(item.productId);
            if (!product) {
              throw new OutOfStockError('ပစ္စည်း');
            }

            const updated = await tx.product.updateMany({
              where: {
                id: item.productId,
                stock: { gte: item.quantity },
              },
              data: {
                stock: { decrement: item.quantity },
              },
            });

            if (updated.count === 0) {
              throw new OutOfStockError(product.name);
            }

            subtotal += product.price * item.quantity;
            verifiedItems.push({
              productId: product.id,
              quantity: item.quantity,
              price: product.price,
            });
          }

          const deliveryFee = subtotal >= 100000 ? 0 : 3000;
          const randomSuffix = Math.floor(Math.random() * 1000)
            .toString()
            .padStart(3, '0');

          return tx.order.create({
            data: {
              orderCode: `ORD-${Date.now().toString().slice(-6)}${randomSuffix}`,
              userId: currentUser?.id ?? null,
              customerName,
              phone: normalizedPhone,
              township,
              address,
              paymentMethod,
              transactionId: transactionId || null,
              deliveryFee,
              totalAmount: subtotal + deliveryFee,
              items: {
                create: verifiedItems,
              },
            },
            include: {
              items: {
                include: { product: true },
              },
            },
          });
        });
        break;
      } catch (error: unknown) {
        if (error instanceof OutOfStockError) {
          throw error;
        }
        if (isUniqueConstraintError(error) && attempt < 2) {
          continue;
        }
        throw error;
      }
    }

    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof OutOfStockError) {
      return NextResponse.json(
        { success: false, code: 'OUT_OF_STOCK', message: error.message },
        { status: 409 }
      );
    }

    const message =
      error instanceof Error ? error.message : 'Order creation failed';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}