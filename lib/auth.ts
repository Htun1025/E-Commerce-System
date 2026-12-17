import { cookies } from "next/headers";
import { db } from "@/lib/db";

export const SESSION_COOKIE_NAME = "shwemart_session";

export async function getSessionUser() {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!userId) return null;

    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        username: true,
        phone: true,
        role: true,
      },
    });

    return user;
  } catch {
    return null;
  }
}

export const getCurrentUser = getSessionUser;