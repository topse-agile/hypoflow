import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";

async function createJourney(formData: FormData) {
  "use server";
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const title = String(formData.get("title") ?? "").trim() || "無題のジャーニー";
  const freeText = String(formData.get("freeText") ?? "").trim();
  const journey = await prisma.journey.create({
    data: { userId: user.id, title, freeText },
  });
  redirect(`/journey/${journey.id}`);
}

export default async function JourneysPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const journeys = await prisma.journey.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="grid gap-8 md:grid-cols-[1fr_360px]">
      <section>
        <h1 className="mb-4 text-2xl font-bold">ジャーニー</h1>
        {journeys.length === 0 ? (
          <p className="text-sm text-slate-500">
            まだジャーニーがありません。右のフォームから作成してください。
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {journeys.map((j) => (
              <li key={j.id}>
                <Link
                  href={`/journey/${j.id}`}
                  className="block rounded-lg border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300"
                >
                  <div className="font-semibold">{j.title}</div>
                  {j.freeText && (
                    <div className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {j.freeText}
                    </div>
                  )}
                  <div className="mt-2 text-xs text-slate-400">
                    更新: {j.updatedAt.toLocaleString("ja-JP")}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 font-semibold">新しいジャーニー</h2>
        <form action={createJourney} className="flex flex-col gap-3">
          <input
            name="title"
            placeholder="タイトル"
            className="rounded border border-slate-300 p-2 text-sm"
          />
          <textarea
            name="freeText"
            placeholder="検証したい事業アイデアを自由に記述してください。ここから VPC の叩き台を生成します。"
            className="h-40 rounded border border-slate-300 p-2 text-sm"
          />
          <button className="rounded bg-ink px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">
            作成する
          </button>
        </form>
      </section>
    </div>
  );
}
