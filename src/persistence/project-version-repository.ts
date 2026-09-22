import "server-only";
import { projectVersionRecordSchema, type ProjectVersionRecord } from "@/domain/project";
import { getSupabaseAdmin } from "./supabase/server";
import { toPersistenceError } from "./errors";

function fromRow(row: Record<string, unknown>): ProjectVersionRecord {
  return projectVersionRecordSchema.parse({
    id: row.id, projectId: row.project_id, version: row.version, name: row.name, status: row.status,
    templateId: row.template_id, style: row.style, primaryColor: row.primary_color,
    content: row.content, contentMetadata: row.content_metadata, publishedUrl: row.published_url ?? "",
    createdAt: row.created_at,
  });
}

export const projectVersionRepository = {
  async list(projectId: string) {
    const { data, error } = await getSupabaseAdmin().from("project_versions").select("*").eq("project_id", projectId).order("version", { ascending: false }).limit(50);
    if (error) throw toPersistenceError(error, "listar as versões do projeto");
    return (data ?? []).map((row) => fromRow(row as Record<string, unknown>));
  },
  async get(projectId: string, version: number) {
    const { data, error } = await getSupabaseAdmin().from("project_versions").select("*").eq("project_id", projectId).eq("version", version).maybeSingle();
    if (error) throw toPersistenceError(error, "carregar a versão do projeto");
    return data ? fromRow(data as Record<string, unknown>) : null;
  },
};

