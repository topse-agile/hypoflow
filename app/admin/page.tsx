import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { AdminPanel } from "@/components/AdminPanel";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!user.isAdmin) redirect("/journeys");

  const userCount = await prisma.user.count({ where: { isAdmin: false } });

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">管理</h1>
      <AdminPanel userCount={userCount} />
    </div>
  );
}
