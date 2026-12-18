import { AdminDashboardContent } from "@/components/organisms/AdminDashboardContent";

export default function AdminDashboardPage() {
  return (
    <main className="max-w-6xl mx-auto px-4 py-2 space-y-6">
      <h1 className="text-xl font-bold text-slate-900">Admin Dashboard</h1>
      <AdminDashboardContent />
    </main>
  );
}

