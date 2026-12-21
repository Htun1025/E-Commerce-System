export interface OrderItemRecord {
  id: string;
  quantity: number;
  price: number;
  product?: {
    name?: string;
    image?: string;
  };
}

export interface OrderRecord {
  id: string;
  orderCode: string;
  customerName: string;
  phone: string;
  township: string;
  address?: string | null;
  paymentMethod?: string | null;
  deliveryFee?: number | null;
  totalAmount: number;
  status: string;
  items?: OrderItemRecord[];
}

export interface ProductRecord {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  stock: number;
  category: string;
  image: string;
}

export interface ProductEditDraft {
  name: string;
  description: string;
  price: string;
  stock: string;
  category: string;
  image: string;
}

export const DEFAULT_IMAGE_URL =
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600";

export const ADMIN_INPUT_CLASS =
  "bg-surface text-main placeholder:text-subtle border border-line rounded-btn px-3 py-2 text-sm focus:outline-none focus:border-brand";

export async function safeReadJson(res: Response) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return {
      success: false,
      message: text || `Request failed (${res.status})`,
    };
  }
}