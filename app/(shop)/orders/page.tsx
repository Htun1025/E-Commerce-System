import { OrderHistorySection } from "@/components/organisms/OrderHistorySection";

export default function OrdersPage() {
  return (
    <main className="page-container  py-2 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-main">My Orders</h1>
        <p className="text-sm text-subtle mt-1">
          မှာယူထားသော အော်ဒါများနှင့် ပို့ဆောင်မှု အခြေအနေများ
        </p>
      </div>
      <OrderHistorySection />
    </main>
  );
}
