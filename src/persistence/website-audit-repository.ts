import "server-only";
import { websiteAuditRecordSchema, type WebsiteAuditRecord, type WebsiteAuditResult } from "@/domain/website-audit";
import { getSupabaseAdmin } from "./supabase/server";
import { toPersistenceError } from "./errors";

export const websiteAuditRepository = {
  async listByBusinessId(businessId: string): Promise<WebsiteAuditRecord[]> {
    const { data, error } = await getSupabaseAdmin().from("website_audits").select("*").eq("business_id", businessId).order("created_at", { ascending: false }).limit(20);
    if (error) throw toPersistenceError(error, "listar as auditorias do site");
    return (data ?? []).map((row) => websiteAuditRecordSchema.parse({
      id: row.id, businessId: row.business_id, requestedUrl: row.requested_url, finalUrl: row.final_url,
      status: row.status, httpStatus: row.http_status, score: row.score, checks: row.checks,
      extracted: row.extracted, error: row.error, auditedAt: row.audited_at, createdAt: row.created_at,
    }));
  },
  async create(businessId: string, result: WebsiteAuditResult): Promise<WebsiteAuditRecord> {
    const { data, error } = await getSupabaseAdmin().from("website_audits").insert({
      business_id: businessId, requested_url: result.requestedUrl, final_url: result.finalUrl,
      status: result.status, http_status: result.httpStatus, score: result.score, checks: result.checks,
      extracted: result.extracted, error: result.error, audited_at: result.auditedAt,
    }).select("*").single();
    if (error) throw toPersistenceError(error, "salvar a auditoria do site");
    return websiteAuditRecordSchema.parse({
      id: data.id, businessId: data.business_id, requestedUrl: data.requested_url, finalUrl: data.final_url,
      status: data.status, httpStatus: data.http_status, score: data.score, checks: data.checks,
      extracted: data.extracted, error: data.error, auditedAt: data.audited_at, createdAt: data.created_at,
    });
  },
};

