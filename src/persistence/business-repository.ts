import "server-only";
import { businessInputSchema, type BusinessInput, type BusinessListQuery, type BusinessRecord } from "@/domain/business";
import { getSupabaseAdmin } from "./supabase/server";
import { fromBusinessRow, toBusinessRow } from "./mappers";
import { PersistenceError, toPersistenceError } from "./errors";

export interface BusinessRepository {
  list(): Promise<BusinessRecord[]>;
  listPage(filters: BusinessListQuery): Promise<{ businesses: BusinessRecord[]; total: number }>;
  getById(id: string): Promise<BusinessRecord | null>;
  getByGooglePlaceId(placeId: string): Promise<BusinessRecord | null>;
  create(input: BusinessInput): Promise<BusinessRecord>;
  update(id: string, input: BusinessInput): Promise<BusinessRecord>;
  delete(id: string): Promise<void>;
}

export const businessRepository: BusinessRepository = {
  async list() {
    const businesses: BusinessRecord[] = [];
    let page = 1;
    let total = 0;
    do {
      const result = await this.listPage({ search: "", city: "", page, pageSize: 100 });
      businesses.push(...result.businesses);
      total = result.total;
      page += 1;
      if (result.businesses.length === 0) break;
    } while (businesses.length < total);
    return businesses;
  },
  async listPage(filters) {
    const start = (filters.page - 1) * filters.pageSize;
    let query = getSupabaseAdmin().from("businesses").select("*", { count: "exact" });
    if (filters.search) query = query.ilike("name", `%${filters.search.replaceAll("%", "\\%").replaceAll("_", "\\_")}%`);
    if (filters.city) query = query.eq("city", filters.city);
    if (filters.websiteStatus) query = query.eq("website_status", filters.websiteStatus);
    if (filters.leadStatus) query = query.eq("lead_status", filters.leadStatus);
    const { data, error, count } = await query.order("lead_score", { ascending: false }).order("updated_at", { ascending: false }).range(start, start + filters.pageSize - 1);
    if (error) throw toPersistenceError(error, "listar os negócios");
    return { businesses: (data ?? []).map(fromBusinessRow), total: count ?? 0 };
  },
  async getById(id) {
    const { data, error } = await getSupabaseAdmin().from("businesses").select("*").eq("id", id).maybeSingle();
    if (error) throw toPersistenceError(error, "carregar o negócio");
    return data ? fromBusinessRow(data) : null;
  },
  async getByGooglePlaceId(placeId) {
    const { data, error } = await getSupabaseAdmin().from("businesses").select("*").eq("google_place_id", placeId).maybeSingle();
    if (error) throw toPersistenceError(error, "verificar o negócio pesquisado");
    return data ? fromBusinessRow(data) : null;
  },
  async create(rawInput) {
    const input = businessInputSchema.parse(rawInput);
    const { data, error } = await getSupabaseAdmin().from("businesses").insert(toBusinessRow(input)).select("*").single();
    if (error) throw toPersistenceError(error, "criar o negócio");
    return fromBusinessRow(data);
  },
  async update(id, rawInput) {
    const input = businessInputSchema.parse(rawInput);
    const { data, error } = await getSupabaseAdmin().from("businesses").update(toBusinessRow(input)).eq("id", id).select("*").single();
    if (error) throw toPersistenceError(error, "atualizar o negócio");
    return fromBusinessRow(data);
  },
  async delete(id) {
    const { error, count } = await getSupabaseAdmin().from("businesses").delete({ count: "exact" }).eq("id", id);
    if (error) throw toPersistenceError(error, "excluir o negócio");
    if (count === 0) throw new PersistenceError("Negócio não encontrado.", "NOT_FOUND");
  },
};
