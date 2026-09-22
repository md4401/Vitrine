import { NextResponse } from "next/server";
import { prospectSearchSchema } from "@/domain/prospecting";
import { searchGooglePlaces } from "@/integrations/google-places";
import { agentRunRepository } from "@/persistence/agent-run-repository";
import { enqueueAgentRun, transitionAgentRun } from "@/services/orchestrator";
import { scoreCandidate } from "@/services/lead-qualification";
import { apiError, readJson } from "../../_shared";
import { requireAdminUser } from "@/services/auth";
import { enforceRateLimit } from "@/services/rate-limit";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let run: Awaited<ReturnType<typeof enqueueAgentRun>> | null = null;
  try {
    await requireAdminUser();
    await enforceRateLimit(request, "google_places_search", 30, 3600);
    const input = prospectSearchSchema.parse(await readJson(request));
    run = await enqueueAgentRun(agentRunRepository, { agentType: "lead_finder", data: input });
    run = await transitionAgentRun(agentRunRepository, run, "running");
    const candidates = await searchGooglePlaces(input);
    const completedRun = await transitionAgentRun(agentRunRepository, run, "completed", {
      output: {
        businessIds: [],
        rejectedCount: 0,
        candidateCount: candidates.length,
        provider: "google_places",
        externalIds: candidates.map((candidate) => candidate.externalId),
      },
    });
    return NextResponse.json({
      ok: true,
      runId: completedRun.id,
      candidates: candidates.map((candidate) => ({ ...candidate, qualification: scoreCandidate(candidate) })),
    });
  } catch (error) {
    if (run?.status === "running") {
      await transitionAgentRun(agentRunRepository, run, "failed", { error: error instanceof Error ? error.message : "Falha na pesquisa." }).catch(() => undefined);
    }
    return apiError(error);
  }
}
