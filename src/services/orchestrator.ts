import { agentPayloadSchema, agentRunInputSchema, type AgentRunInput, type AgentRunStatus, type AgentType } from "@/domain/agent";

export interface AgentRunRecord extends AgentRunInput { id: string; createdAt: string }

export interface AgentRunStore {
  create(input: AgentRunInput): Promise<AgentRunRecord>;
  update(id: string, patch: Partial<AgentRunInput>): Promise<AgentRunRecord>;
}

const allowedTransitions: Record<AgentRunStatus, AgentRunStatus[]> = {
  queued: ["running", "cancelled"],
  running: ["completed", "failed", "cancelled"],
  completed: [],
  failed: [],
  cancelled: [],
};

export async function enqueueAgentRun(
  store: AgentRunStore,
  params: { agentType: AgentType; businessId?: string; projectId?: string; data: Record<string, unknown> },
) {
  const input = agentRunInputSchema.parse({
    agentType: params.agentType,
    businessId: params.businessId ?? null,
    projectId: params.projectId ?? null,
    status: "queued",
    input: agentPayloadSchema.parse({ schemaVersion: 1, data: params.data }),
    output: null,
    error: null,
    startedAt: null,
    finishedAt: null,
  });
  return store.create(input);
}

export async function transitionAgentRun(
  store: AgentRunStore,
  run: AgentRunRecord,
  status: AgentRunStatus,
  options: { output?: Record<string, unknown>; error?: string } = {},
) {
  if (!allowedTransitions[run.status].includes(status)) {
    throw new Error(`Transição inválida de ${run.status} para ${status}.`);
  }

  const now = new Date().toISOString();
  return store.update(run.id, {
    status,
    startedAt: status === "running" ? now : run.startedAt,
    finishedAt: ["completed", "failed", "cancelled"].includes(status) ? now : null,
    output: options.output ? { schemaVersion: 1, data: options.output } : run.output,
    error: options.error ?? null,
  });
}

export const futureAgentFlow: AgentType[] = ["lead_finder", "researcher", "website_builder", "sales"];
