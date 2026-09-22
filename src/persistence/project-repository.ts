import "server-only";
import { siteProjectInputSchema, type SiteProjectInput, type SiteProjectRecord } from "@/domain/project";
import type { BusinessRecord } from "@/domain/business";
import { getSupabaseAdmin } from "./supabase/server";
import { fromBusinessRow, fromProjectRow, toProjectRow } from "./mappers";
import { PersistenceError, toPersistenceError } from "./errors";

export type ProjectWithBusiness = SiteProjectRecord & { business: BusinessRecord };

function withBusiness(row: Record<string, unknown>): ProjectWithBusiness {
  const business = Array.isArray(row.business) ? row.business[0] : row.business;
  if (!business || typeof business !== "object") throw new PersistenceError("Projeto sem negócio vinculado.", "INVALID_RELATION");
  return { ...fromProjectRow(row), business: fromBusinessRow(business as Record<string, unknown>) };
}

const projectSelect = "*, business:businesses(*)";

export interface ProjectRepository {
  list(): Promise<ProjectWithBusiness[]>;
  listByBusinessId(businessId: string): Promise<ProjectWithBusiness[]>;
  getById(id: string): Promise<ProjectWithBusiness | null>;
  getBySlug(slug: string): Promise<ProjectWithBusiness | null>;
  create(input: SiteProjectInput): Promise<SiteProjectRecord>;
  update(id: string, input: SiteProjectInput): Promise<SiteProjectRecord>;
  delete(id: string): Promise<void>;
}

export const projectRepository: ProjectRepository = {
  async list() {
    const { data, error } = await getSupabaseAdmin().from("site_projects").select(projectSelect).order("updated_at", { ascending: false }).limit(200);
    if (error) throw toPersistenceError(error, "listar os projetos");
    return (data ?? []).map((row) => withBusiness(row as Record<string, unknown>));
  },
  async listByBusinessId(businessId) {
    const { data, error } = await getSupabaseAdmin().from("site_projects").select(projectSelect).eq("business_id", businessId).order("updated_at", { ascending: false });
    if (error) throw toPersistenceError(error, "listar os projetos do negócio");
    return (data ?? []).map((row) => withBusiness(row as Record<string, unknown>));
  },
  async getById(id) {
    const { data, error } = await getSupabaseAdmin().from("site_projects").select(projectSelect).eq("id", id).maybeSingle();
    if (error) throw toPersistenceError(error, "carregar o projeto");
    return data ? withBusiness(data as Record<string, unknown>) : null;
  },
  async getBySlug(slug) {
    const { data, error } = await getSupabaseAdmin().from("site_projects").select(projectSelect).eq("slug", slug).maybeSingle();
    if (error) throw toPersistenceError(error, "carregar o preview público");
    return data ? withBusiness(data as Record<string, unknown>) : null;
  },
  async create(rawInput) {
    const input = siteProjectInputSchema.parse(rawInput);
    const { data, error } = await getSupabaseAdmin().from("site_projects").insert(toProjectRow(input)).select("*").single();
    if (error) throw toPersistenceError(error, "criar o projeto");
    return fromProjectRow(data);
  },
  async update(id, rawInput) {
    const input = siteProjectInputSchema.parse(rawInput);
    const { data, error } = await getSupabaseAdmin().from("site_projects").update(toProjectRow(input)).eq("id", id).select("*").single();
    if (error) throw toPersistenceError(error, "salvar o projeto");
    return fromProjectRow(data);
  },
  async delete(id) {
    const { error, count } = await getSupabaseAdmin().from("site_projects").delete({ count: "exact" }).eq("id", id);
    if (error) throw toPersistenceError(error, "excluir o projeto");
    if (count === 0) throw new PersistenceError("Projeto não encontrado.", "NOT_FOUND");
  },
};
