import "server-only";
import { agentRunInputSchema, type AgentRunInput, type AgentType } from "@/domain/agent";
import type { AgentRunRecord, AgentRunStore } from "@/services/orchestrator";
import { getSupabaseAdmin } from "./supabase/server";
import { toPersistenceError } from "./errors";

type Row = Record<string, unknown>;

function toRow(input: AgentRunInput) {
  return {
    agent_type: input.agentType,
    business_id: input.businessId,
    project_id: input.projectId,
    status: input.status,
    input: input.input,
    output: input.output,
    error: input.error,
    started_at: input.startedAt,
    finished_at: input.finishedAt,
  };
}

function fromRow(row: Row): AgentRunRecord {
  return {
    id: String(row.id),
    createdAt: String(row.created_at),
    ...agentRunInputSchema.parse({
      agentType: row.agent_type,
      businessId: row.business_id ?? null,
      projectId: row.project_id ?? null,
      status: row.status,
      input: row.input,
      output: row.output ?? null,
      error: row.error ?? null,
      startedAt: row.started_at ?? null,
      finishedAt: row.finished_at ?? null,
    }),
  };
}

export const agentRunRepository: AgentRunStore & {
  list(): Promise<AgentRunRecord[]>;
  getById(id: string): Promise<AgentRunRecord | null>;
  claimNext(workerId: string, agentTypes?: AgentType[]): Promise<AgentRunRecord | null>;
  heartbeat(id: string, workerId: string): Promise<void>;
  requeueStale(staleMinutes?: number): Promise<number>;
} = {
  async list() {
    const { data, error } = await getSupabaseAdmin().from("agent_runs").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) throw toPersistenceError(error, "listar as execuções");
    return (data ?? []).map(fromRow);
  },
  async getById(id) {
    const { data, error } = await getSupabaseAdmin().from("agent_runs").select("*").eq("id", id).maybeSingle();
    if (error) throw toPersistenceError(error, "carregar a execução");
    return data ? fromRow(data) : null;
  },
  async claimNext(workerId, agentTypes) {
    const { data, error } = await getSupabaseAdmin().rpc("claim_agent_run", { p_worker: workerId, p_agent_types: agentTypes ?? null });
    if (error) throw toPersistenceError(error, "reservar a próxima execução");
    const row = Array.isArray(data) ? data[0] : null;
    return row ? fromRow(row as Row) : null;
  },
  async heartbeat(id, workerId) {
    const { error, count } = await getSupabaseAdmin().from("agent_runs").update({ last_heartbeat_at: new Date().toISOString() }, { count: "exact" }).eq("id", id).eq("locked_by", workerId).eq("status", "running");
    if (error) throw toPersistenceError(error, "atualizar o heartbeat da execução");
    if (count === 0) throw new Error("A execução não está reservada por este worker.");
  },
  async requeueStale(staleMinutes = 10) {
    const minutes = Math.max(1, Math.min(120, Math.round(staleMinutes)));
    const { data, error } = await getSupabaseAdmin().rpc("requeue_stale_agent_runs", { p_stale_after: `${minutes} minutes` });
    if (error) throw toPersistenceError(error, "recuperar execuções abandonadas");
    return Number(data ?? 0);
  },
  async create(rawInput) {
    const input = agentRunInputSchema.parse(rawInput);
    const { data, error } = await getSupabaseAdmin().from("agent_runs").insert(toRow(input)).select("*").single();
    if (error) throw toPersistenceError(error, "registrar a execução");
    return fromRow(data);
  },
  async update(id, patch) {
    const current = await this.getById(id);
    if (!current) throw new Error("Execução não encontrada.");
    const currentInput = agentRunInputSchema.parse(current);
    const next = agentRunInputSchema.parse({ ...currentInput, ...patch });
    const row: Record<string, unknown> = toRow(next);
    if (["completed", "failed", "cancelled"].includes(next.status)) {
      row.locked_at = null;
      row.locked_by = null;
      row.last_heartbeat_at = null;
    }
    const { data, error } = await getSupabaseAdmin().from("agent_runs").update(row).eq("id", id).select("*").single();
    if (error) throw toPersistenceError(error, "atualizar a execução");
    return fromRow(data);
  },
};
