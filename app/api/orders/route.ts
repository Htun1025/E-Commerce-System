import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const orders = await db.order.findMany({
      include: {
        items: {
          include: { product: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: orders });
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