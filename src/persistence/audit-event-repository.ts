import "server-only";
import { getSupabaseAdmin } from "./supabase/server";
import { toPersistenceError } from "./errors";

export type AuditEventRecord = {
  id: number;
  entityType: string;
  entityId: string;
  action: "insert" | "update" | "delete";
  actorId: string | null;
  beforeData: Record<string, unknown> | null;
  afterData: Record<string, unknown> | null;
  createdAt: string;
};

export const auditEventRepository = {
  async list(filters: { entityType?: string; entityId?: string; limit?: number } = {}): Promise<AuditEventRecord[]> {
    let query = getSupabaseAdmin().from("audit_events").select("*").order("created_at", { ascending: false }).limit(Math.max(1, Math.min(filters.limit ?? 100, 200)));
    if (filters.entityType) query = query.eq("entity_type", filters.entityType);
    if (filters.entityId) query = query.eq("entity_id", filters.entityId);
    const { data, error } = await query;
    if (error) throw toPersistenceError(error, "listar o histórico de alterações");
    return (data ?? []).map((row) => ({
      id: Number(row.id), entityType: String(row.entity_type), entityId: String(row.entity_id), action: row.action,
      actorId: row.actor_id ?? null, beforeData: row.before_data ?? null, afterData: row.after_data ?? null,
      createdAt: String(row.created_at),
    }));
  },
};

