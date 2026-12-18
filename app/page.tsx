import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";

async function RootRedirect(): Promise<never> {
  const user = await getSessionUser();

  if (!user) {
    redirect("/auth/login");
  }

  redirect("/auth/login");
}

export default function RootPage() {
  return (
    <Suspense fallback={<div className="p-4">Loading...</div>}>
      <RootRedirect />
    </Suspense>
  );
}
