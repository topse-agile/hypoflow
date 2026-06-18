import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { getOwnedJourney } from "@/lib/guards";
import { getCurrentUser } from "@/lib/session";
import { toState } from "@/lib/journey";
import { FRAMEWORKS } from "@/frameworks";
import { registry } from "@/lib/registry";
import { edgesProducing, isEdgeRunnable } from "@/engine/graph";
import { FrameworkEditor } from "@/components/FrameworkEditor";
import type { FrameworkValues } from "@/engine/types";

export default async function FrameworkPage({
  params,
}: {
  params: { id: string; frameworkId: string };
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const framework = FRAMEWORKS[params.frameworkId];
  if (!framework) notFound();

  const { journey } = await getOwnedJourney(params.id);
  if (!journey) notFound();

  const state = toState(journey);
  const initialValues: FrameworkValues = state.nodes[framework.id] ?? {};

  const edges = edgesProducing(registry, framework.id).map((e) => ({
    id: e.id,
    label: e.label,
    runnable: isEdgeRunnable(registry, e, state),
  }));

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Link
          href={`/journey/${journey.id}`}
          className="text-sm text-slate-400 hover:underline"
        >
          ← {journey.title}
        </Link>
        <h1 className="text-2xl font-bold">{framework.name}</h1>
        {framework.description && (
          <p className="text-sm text-slate-500">{framework.description}</p>
        )}
      </div>

      <FrameworkEditor
        journeyId={journey.id}
        framework={framework}
        initialValues={initialValues}
        edges={edges}
      />
    </div>
  );
}
