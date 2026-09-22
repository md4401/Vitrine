import { NextResponse } from "next/server";
import { projectRepository } from "@/persistence/project-repository";
import { agentRunRepository } from "@/persistence/agent-run-repository";
import { enqueueAgentRun, transitionAgentRun } from "@/services/orchestrator";
import { inspectProject } from "@/services/project-qa";
import { apiError } from "../../../_shared";
import { requireAdminUser } from "@/services/auth";

type Context = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: Context) {
  let run: Awaited<ReturnType<typeof enqueueAgentRun>> | null = null;
  try {
    await requireAdminUser();
    const projectId = (await params).id;
    const project = await projectRepository.getById(projectId);
    if (!project) return NextResponse.json({ ok: false, error: "Projeto não encontrado." }, { status: 404 });
    run = await enqueueAgentRun(agentRunRepository, {
      agentType: "qa", businessId: project.businessId, projectId,
      data: { projectId, checks: ["facts", "copy", "services", "contact", "location", "media"] },
    });
    run = await transitionAgentRun(agentRunRepository, run, "running");
    const result = inspectProject(project);
    await transitionAgentRun(agentRunRepository, run, "completed", {
      output: { projectId, passed: result.passed, issues: result.issues.map(({ code, message }) => ({ code, message })) },
    });
    return NextResponse.json({ ok: true, qa: result });
  } catch (error) {
    if (run?.status === "running") await transitionAgentRun(agentRunRepository, run, "failed", { error: error instanceof Error ? error.message : "Falha no QA." }).catch(() => undefined);
    return apiError(error);
  }
}
