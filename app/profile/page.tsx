import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { ProfileView } from "@/components/organisms/ProfileView";

export const dynamic = "force-dynamic";
export const instant = false;

export default async function ProfilePage() {
  const cookieStore = await cookies();
  const sessionUserId = cookieStore.get("shwemart_session")?.value;

  if (!sessionUserId) {
    redirect("/auth/login");
  }

  const user = await db.user.findUnique({
    where: { id: sessionUserId },
    select: {
      id: true,
      name: true,
      username: true,
      phone: true,
      role: true,
      createdAt: true,
    },
  });

  if (!user) {
    redirect("/auth/login");
  }

  let recentOrders: Array<{
    id: string;
    status: string;
    totalAmount: number;
    createdAt: string;
  }> = [];

  try {
    const rows = await db.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        status: true,
        totalAmount: true,
        createdAt: true,
      },
    });
    recentOrders = rows.map((row) => ({
      id: row.id,
      status: String(row.status),
      totalAmount: Number(row.totalAmount),
      createdAt: row.createdAt.toISOString(),
    }));
  } catch {
    recentOrders = [];
  }

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <ProfileView
        initialUser={{
          id: user.id,
          name: user.name,
          username: user.username ?? "",
          phone: user.phone,
          role: String(user.role),
          createdAt: user.createdAt.toISOString(),
        }}
        recentOrders={recentOrders}
      />
    </main>
  );
}
