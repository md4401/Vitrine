import "server-only";
import { outreachInputSchema, outreachRecordSchema, type OutreachInput, type OutreachRecord } from "@/domain/prospecting";
import { getSupabaseAdmin } from "./supabase/server";
import { PersistenceError, toPersistenceError } from "./errors";

type Row = Record<string, unknown>;

function toRow(input: OutreachInput) {
  return {
    business_id: input.businessId,
    project_id: input.projectId,
    status: input.status,
    channel: input.channel,
    contact_permission: input.contactPermission,
    recipient: input.recipient || null,
    message: input.message,
    notes: input.notes || null,
    sent_at: input.sentAt,
    replied_at: input.repliedAt,
  };
}

function fromRow(row: Row): OutreachRecord {
  return outreachRecordSchema.parse({
    id: row.id,
    businessId: row.business_id,
    projectId: row.project_id ?? null,
    status: row.status,
    channel: row.channel,
    contactPermission: row.contact_permission,
    recipient: row.recipient ?? "",
    message: row.message,
    notes: row.notes ?? "",
    sentAt: row.sent_at ?? null,
    repliedAt: row.replied_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}

export const outreachRepository = {
  async list(): Promise<OutreachRecord[]> {
    const { data, error } = await getSupabaseAdmin().from("outreach_queue").select("*").order("updated_at", { ascending: false }).limit(200);
    if (error) throw toPersistenceError(error, "listar a fila de contatos");
    return (data ?? []).map((row) => fromRow(row as Row));
  },
  async getById(id: string): Promise<OutreachRecord | null> {
    const { data, error } = await getSupabaseAdmin().from("outreach_queue").select("*").eq("id", id).maybeSingle();
    if (error) throw toPersistenceError(error, "carregar o contato");
    return data ? fromRow(data as Row) : null;
  },
  async listByBusinessId(businessId: string): Promise<OutreachRecord[]> {
    const { data, error } = await getSupabaseAdmin().from("outreach_queue").select("*").eq("business_id", businessId).order("created_at", { ascending: false });
    if (error) throw toPersistenceError(error, "verificar o histórico de contato");
    return (data ?? []).map((row) => fromRow(row as Row));
  },
  async create(rawInput: OutreachInput): Promise<OutreachRecord> {
    const input = outreachInputSchema.parse(rawInput);
    const { data, error } = await getSupabaseAdmin().from("outreach_queue").insert(toRow(input)).select("*").single();
    if (error) throw toPersistenceError(error, "criar o contato");
    return fromRow(data as Row);
  },
  async update(id: string, rawInput: OutreachInput): Promise<OutreachRecord> {
    const input = outreachInputSchema.parse(rawInput);
    const { data, error } = await getSupabaseAdmin().from("outreach_queue").update(toRow(input)).eq("id", id).select("*").single();
    if (error) throw toPersistenceError(error, "atualizar o contato");
    return fromRow(data as Row);
  },
  async delete(id: string) {
    const { error, count } = await getSupabaseAdmin().from("outreach_queue").delete({ count: "exact" }).eq("id", id);
    if (error) throw toPersistenceError(error, "excluir o contato");
    if (count === 0) throw new PersistenceError("Contato não encontrado.", "NOT_FOUND");
  },
};
