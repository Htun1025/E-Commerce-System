import { cookies } from "next/headers";
import { OrderHistorySection } from "@/components/organisms/OrderHistorySection";

export default async function OrdersPage() {
  const cookieStore = await cookies();
  const isAdmin = cookieStore.get("role")?.value === "ADMIN";

  return (
    <main className="page-container py-2 space-y-4">
      <OrderHistorySection isAdmin={isAdmin} />
    </main>
  );
}
