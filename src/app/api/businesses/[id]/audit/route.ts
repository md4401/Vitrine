import { NextResponse } from "next/server";
import { businessRepository } from "@/persistence/business-repository";
import { websiteAuditRepository } from "@/persistence/website-audit-repository";
import { agentRunRepository } from "@/persistence/agent-run-repository";
import { auditWebsite } from "@/services/website-audit";
import { scoreLead } from "@/services/lead-qualification";
import { enqueueAgentRun, transitionAgentRun } from "@/services/orchestrator";
import { apiError } from "../../../_shared";
import { requireAdminUser } from "@/services/auth";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    await requireAdminUser();
    return NextResponse.json({ ok: true, audits: await websiteAuditRepository.listByBusinessId((await params).id) });
  } catch (error) {
    return apiError(error);
  }
}

export async function POST(_request: Request, { params }: Context) {
  let run: Awaited<ReturnType<typeof enqueueAgentRun>> | null = null;
  try {
    await requireAdminUser();
    const businessId = (await params).id;
    const business = await businessRepository.getById(businessId);
    if (!business) return NextResponse.json({ ok: false, error: "Negócio não encontrado." }, { status: 404 });
    if (!business.website) return NextResponse.json({ ok: false, error: "O negócio não possui um site informado." }, { status: 409 });

    run = await enqueueAgentRun(agentRunRepository, { agentType: "researcher", businessId, data: { businessId, fields: ["website"] } });
    run = await transitionAgentRun(agentRunRepository, run, "running");
    const result = await auditWebsite(business.website);
    const audit = await websiteAuditRepository.create(businessId, result);
    const qualification = scoreLead({ ...business, websiteStatus: result.status });
    const updatedBusiness = await businessRepository.update(businessId, {
      ...business,
      websiteStatus: result.status,
      leadScore: qualification.score,
      leadStatus: result.status === "active" && business.leadStatus === "new" ? "researched" : business.leadStatus,
      lastResearchedAt: result.auditedAt,
      fieldMetadata: {
        ...business.fieldMetadata,
        websiteStatus: { source: "website", confidence: 1, verified: true, observedAt: result.auditedAt, note: `Auditoria técnica: ${result.score}/100.` },
      },
    });
    const warnings = result.checks.filter((check) => !check.passed).map((check) => check.label);
    await transitionAgentRun(agentRunRepository, run, "completed", { output: { businessId, researchedFields: ["website", "websiteStatus"], warnings } });
    return NextResponse.json({ ok: true, audit, business: updatedBusiness });
  } catch (error) {
    if (run?.status === "running") await transitionAgentRun(agentRunRepository, run, "failed", { error: error instanceof Error ? error.message : "Falha na auditoria." }).catch(() => undefined);
    return apiError(error);
  }
}
