import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getSession, getCurrentUser } from "@/lib/session";
import { verifyPassword } from "@/lib/crypto";

async function login(formData: FormData) {
  "use server";
  const id = String(formData.get("id") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || !verifyPassword(password, user.password)) {
    redirect("/login?error=1");
  }

  const session = await getSession();
  session.userId = user.id;
  session.name = user.name;
  session.isAdmin = user.isAdmin;
  await session.save();
  redirect("/journeys");
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const user = await getCurrentUser();
  if (user) redirect("/journeys");

  return (
    <div className="mx-auto mt-10 max-w-sm">
      <h1 className="mb-1 text-2xl font-bold">ログイン</h1>
      <p className="mb-6 text-sm text-slate-500">
        配布された ID とパスワードでログインしてください。
      </p>
      {searchParams.error && (
        <p className="mb-4 rounded bg-rose-50 p-2 text-sm text-rose-600">
          ID またはパスワードが正しくありません。
        </p>
      )}
      <form action={login} className="flex flex-col gap-3">
        <input
          name="id"
          placeholder="ユーザーID"
          autoComplete="username"
          className="rounded border border-slate-300 p-2 text-sm"
          required
        />
        <input
          name="password"
          type="password"
          placeholder="パスワード"
          autoComplete="current-password"
          className="rounded border border-slate-300 p-2 text-sm"
          required
        />
        <button className="rounded bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
          ログイン
        </button>
      </form>
    </div>
  );
}
