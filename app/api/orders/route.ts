import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

function normalizePhone(phone?: string | null) {
  return String(phone ?? '').replace(/\D/g, '');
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

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { success: false, message: 'ခြင်းတောင်းထဲတွင် ပစ္စည်းမရှိပါ' },
        { status: 400 }
      );
    }

    const order = await db.$transaction(async (tx) => {
      let subtotal = 0;
      const verifiedItems: {
        productId: string;
        quantity: number;
        price: number;
      }[] = [];

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
        });

        if (!product || product.stock < item.quantity) {
          throw new Error(`${product?.name || 'ပစ္စည်း'} လက်ကျန်မလုံလောက်ပါ`);
        }

        subtotal += product.price * item.quantity;
        verifiedItems.push({
          productId: product.id,
          quantity: item.quantity,
          price: product.price,
        });

        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      const deliveryFee = subtotal >= 100000 ? 0 : 3000;

      return tx.order.create({
        data: {
          orderCode: `ORD-${Date.now().toString().slice(-6)}`,
          userId: currentUser?.id ?? null,
          customerName,
          phone,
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

    return NextResponse.json({ success: true, data: order }, { status: 201 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Order creation failed';
    return NextResponse.json({ success: false, message }, { status: 400 });
  }
}