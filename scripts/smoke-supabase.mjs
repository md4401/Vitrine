import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

function parseEnvFile(content) {
  return Object.fromEntries(
    content
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const [key, ...rest] = line.split("=");
        return [key, rest.join("=").replace(/^['"]|['"]$/g, "")];
      }),
  );
}

async function loadEnv() {
  const files = [".env.local", ".env"];
  for (const file of files) {
    try {
      return parseEnvFile(await readFile(resolve(process.cwd(), file), "utf8"));
    } catch (error) {
      if (error?.code !== "ENOENT") throw error;
    }
  }
  return {};
}

function assertOk(condition, message) {
  if (!condition) throw new Error(message);
}

function throwSupabaseError(error, action) {
  if (error) throw new Error(`${action}: ${error.message}`);
}

const env = await loadEnv();
const supabaseUrl = env.SUPABASE_URL;
const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY;

assertOk(supabaseUrl, "SUPABASE_URL não foi encontrado em .env.local ou .env.");
assertOk(serviceRoleKey, "SUPABASE_SERVICE_ROLE_KEY não foi encontrado em .env.local ou .env.");

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});

const suffix = randomUUID().replaceAll("-", "").slice(0, 8);
const slug = `smoke-vitrine-${suffix}`;
const created = { businessId: null, projectId: null, agentRunId: null };

try {
  const { data: buckets, error: bucketError } = await supabase.storage.listBuckets();
  throwSupabaseError(bucketError, "Verificar buckets");
  assertOk(buckets.some((bucket) => bucket.id === "business-media" && bucket.public), "Bucket business-media ausente ou não público.");

  const { error: businessCheckError } = await supabase.from("businesses").select("id", { head: true }).limit(1);
  throwSupabaseError(businessCheckError, "Verificar tabela businesses");
  const { error: projectCheckError } = await supabase.from("site_projects").select("id,slug,content", { head: true }).limit(1);
  throwSupabaseError(projectCheckError, "Verificar tabela site_projects");
  const { error: agentCheckError } = await supabase.from("agent_runs").select("id,agent_type,status,input", { head: true }).limit(1);
  throwSupabaseError(agentCheckError, "Verificar tabela agent_runs");

  const { data: business, error: createBusinessError } = await supabase
    .from("businesses")
    .insert({
      name: "Smoke Vitrine",
      category: "Comercio local",
      categories: ["Teste"],
      city: "Campinas",
      state: "SP",
      country: "Brasil",
      address: "Rua de Teste, 123",
      phone: "5519999999999",
      whatsapp: "5519999999999",
      description: "Registro temporario para validar a base do Vitrine.",
      short_description: "Smoke test do Vitrine.",
      photos: [],
      services: [{ id: "svc-1", name: "Servico de teste", description: "Validacao temporaria." }],
      opening_hours: [{ day: "Segunda a sexta", value: "09:00 as 18:00" }],
      website_status: "none",
      lead_status: "new",
      lead_score: 10,
      source: "manual",
      field_metadata: { name: { source: "manual", confidence: 1, verified: true } },
    })
    .select("*")
    .single();
  throwSupabaseError(createBusinessError, "Criar negócio temporário");
  created.businessId = business.id;

  const content = {
    name: "Smoke Vitrine",
    category: "Comercio local",
    city: "Campinas",
    state: "SP",
    country: "Brasil",
    address: "Rua de Teste, 123",
    whatsapp: "5519999999999",
    phone: "5519999999999",
    email: "",
    instagram: "",
    facebook: "",
    website: "",
    googleMapsUrl: "",
    latitude: null,
    longitude: null,
    googleRating: null,
    googleReviewCount: null,
    logo: "",
    heroImage: "",
    photos: [],
    services: [{ id: "svc-1", name: "Servico de teste", description: "Validacao temporaria." }],
    openingHours: [{ day: "Segunda a sexta", value: "09:00 as 18:00" }],
    description: "Registro temporario para validar a base do Vitrine.",
    shortDescription: "Smoke test do Vitrine.",
    fieldMetadata: { name: { source: "manual", confidence: 1, verified: true } },
  };

  const { data: project, error: createProjectError } = await supabase
    .from("site_projects")
    .insert({
      business_id: created.businessId,
      name: "Site Smoke Vitrine",
      slug,
      status: "preview_ready",
      template_id: "atelier",
      style: "sofisticado",
      primary_color: "#315BFF",
      content,
      content_metadata: content.fieldMetadata,
    })
    .select("*")
    .single();
  throwSupabaseError(createProjectError, "Criar projeto temporário");
  created.projectId = project.id;

  const { data: loadedProject, error: loadProjectError } = await supabase
    .from("site_projects")
    .select("id,slug,content,business:businesses(id,name)")
    .eq("slug", slug)
    .single();
  throwSupabaseError(loadProjectError, "Ler preview temporário por slug");
  assertOk(loadedProject.content?.name === "Smoke Vitrine", "Snapshot do preview não foi salvo corretamente.");
  assertOk(loadedProject.business?.name === "Smoke Vitrine", "Projeto não retornou negócio vinculado.");

  const { data: run, error: createRunError } = await supabase
    .from("agent_runs")
    .insert({
      agent_type: "qa",
      business_id: created.businessId,
      project_id: created.projectId,
      status: "queued",
      input: { schemaVersion: 1, data: { projectId: created.projectId, checks: ["smoke"] } },
      output: null,
    })
    .select("*")
    .single();
  throwSupabaseError(createRunError, "Criar execução temporária de agente");
  created.agentRunId = run.id;

  const { data: claimed, error: claimError } = await supabase.rpc("claim_agent_run", {
    p_worker: `smoke-${suffix}`,
    p_agent_types: ["qa"],
  });
  throwSupabaseError(claimError, "Reservar execução temporária de agente");
  assertOk(Array.isArray(claimed) && claimed[0]?.id === created.agentRunId, "Fila de agentes não reservou o job temporário.");

  console.log(`Smoke OK: Supabase, storage, projeto público e fila de agentes validados. Slug temporário: /p/${slug}`);
} finally {
  if (created.agentRunId) await supabase.from("agent_runs").delete().eq("id", created.agentRunId);
  if (created.projectId) await supabase.from("site_projects").delete().eq("id", created.projectId);
  if (created.businessId) await supabase.from("businesses").delete().eq("id", created.businessId);

  const { data: leftovers } = await supabase.from("site_projects").select("id").eq("slug", slug);
  if (leftovers?.length) {
    console.warn(`Aviso: ${leftovers.length} registro(s) temporário(s) ainda existem para ${slug}.`);
  }
}
