import { NextResponse } from "next/server";
import { isGooglePlacesConfigured } from "@/integrations/google-places";
import { getAdminEmails, isSupabaseAuthConfigured } from "@/persistence/supabase/auth-config";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/persistence/supabase/server";
import { requireAdminUser } from "@/services/auth";
import { apiError } from "../../_shared";

export const dynamic = "force-dynamic";

const databaseChecks = [
  ["businesses", "id,field_metadata,website_status,lead_status"],
  ["site_projects", "id,slug,version,content_metadata"],
  ["agent_runs", "id,agent_type,max_attempts,last_heartbeat_at"],
  ["outreach_queue", "id,status,contact_permission"],
  ["website_audits", "id,score,checks"],
  ["project_versions", "id,version,content"],
  ["audit_events", "id,entity_type,action"],
  ["rate_limit_counters", "key,request_count"],
] as const;

export async function GET() {
  try {
    await requireAdminUser();
    const serverConfigured = isSupabaseConfigured();
    const authConfigured = isSupabaseAuthConfigured();
    const hasAdmins = getAdminEmails().size > 0;
    const placesConfigured = isGooglePlacesConfigured();
    const checks: Array<{ name: string; ready: boolean; detail: string }> = [
      { name: "supabase_server", ready: serverConfigured, detail: serverConfigured ? "Configurado" : "Variáveis do servidor ausentes" },
      { name: "supabase_auth", ready: authConfigured, detail: authConfigured ? "Configurado" : "Variáveis públicas de autenticação ausentes" },
      { name: "admin_allowlist", ready: hasAdmins, detail: hasAdmins ? "Configurada" : "VITRINE_ADMIN_EMAILS vazio" },
      { name: "google_places", ready: placesConfigured, detail: placesConfigured ? "Configurado" : "Opcional; pesquisa externa desativada" },
    ];

    if (serverConfigured) {
      const supabase = getSupabaseAdmin();
      const results = await Promise.all(databaseChecks.map(async ([table, columns]) => {
        const { error } = await supabase.from(table).select(columns, { head: true, count: "estimated" }).limit(1);
        return { name: `database_${table}`, ready: !error, detail: error ? "Tabela ou colunas da migration ainda não estão disponíveis" : "Disponível" };
      }));
      checks.push(...results);
      const { data: buckets, error: storageError } = await supabase.storage.listBuckets();
      const mediaBucket = !storageError && buckets.some((bucket) => bucket.id === "business-media" && bucket.public);
      checks.push({ name: "storage_business_media", ready: mediaBucket, detail: mediaBucket ? "Bucket público disponível" : "Bucket ausente ou não público" });
    }

    const ready = checks.filter((check) => check.name !== "google_places").every((check) => check.ready);
    return NextResponse.json({ ok: true, ready, checks, checkedAt: new Date().toISOString() });
  } catch (error) {
    return apiError(error);
  }
}
