import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "hypoflow",
  description: "A graph-based hypothesis validation engine for startup learning",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  return (
    <html lang="ja">
      <body>
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-3">
            <Link href="/" className="text-lg font-bold tracking-tight">
              hypoflow
            </Link>
            <span className="text-xs text-slate-400">
              hypothesis validation engine
            </span>
            <nav className="ml-auto flex items-center gap-4 text-sm">
              {user ? (
                <>
                  <Link href="/journeys" className="hover:underline">
                    ジャーニー
                  </Link>
                  {user.isAdmin && (
                    <Link href="/admin" className="hover:underline">
                      管理
                    </Link>
                  )}
                  <span className="text-slate-400">{user.name}</span>
                  <form action="/api/auth/logout" method="post">
                    <button className="text-slate-500 hover:underline">
                      ログアウト
                    </button>
                  </form>
                </>
              ) : (
                <Link href="/login" className="hover:underline">
                  ログイン
                </Link>
              )}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}
