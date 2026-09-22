import { describe, expect, it, vi } from "vitest";
import { businessInputSchema, type BusinessRecord } from "@/domain/business";
import type { SiteProjectRecord } from "@/domain/project";
import { defaultBusiness } from "@/lib/business-schema";
import { createSiteProject, loadPublicProject, type BusinessStore, type ProjectStore } from "@/services/project-service";
import { generateUniqueSlug, slugify } from "@/services/slug";
import { previewToBusinessInput, previewToProjectContent, projectToPreview } from "@/services/transformations";
import { agentRunInputSchema } from "@/domain/agent";
import { fromProjectRow } from "@/persistence/mappers";

const now = "2026-09-22T12:00:00.000Z";
const businessId = "11111111-1111-4111-8111-111111111111";
const projectId = "22222222-2222-4222-8222-222222222222";

function businessRecord(): BusinessRecord {
  return { ...previewToBusinessInput(defaultBusiness), id: businessId, createdAt: now, updatedAt: now };
}

function projectRecord(overrides: Partial<SiteProjectRecord> = {}): SiteProjectRecord {
  return {
    id: projectId,
    businessId,
    name: "Site de Novo comércio",
    slug: "novo-comercio-a83kd",
    status: "preview_ready",
    templateId: defaultBusiness.templateId,
    style: defaultBusiness.style,
    primaryColor: defaultBusiness.primaryColor,
    content: previewToProjectContent(defaultBusiness),
    contentMetadata: defaultBusiness.fieldMetadata,
    publishedUrl: "",
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe("BusinessData", () => {
  it("aceita um negócio estruturado e preserva metadados de fonte", () => {
    const parsed = businessInputSchema.parse(previewToBusinessInput(defaultBusiness));
    expect(parsed.fieldMetadata.name.source).toBe("manual");
    expect(parsed.services).toHaveLength(1);
  });

  it("rejeita nota e confiança fora dos limites", () => {
    const invalid = { ...previewToBusinessInput(defaultBusiness), googleRating: 6, fieldMetadata: { name: { source: "manual", confidence: 2, verified: true } } };
    expect(() => businessInputSchema.parse(invalid)).toThrow();
  });
});

describe("slugs públicos", () => {
  it("normaliza acentos e caracteres especiais", () => {
    expect(slugify("Clínica São João & Filhos")).toBe("clinica-sao-joao-filhos");
  });

  it("tenta outro sufixo quando há colisão", async () => {
    const suffixes = ["abc12", "def34"];
    const slug = await generateUniqueSlug("Café Central", async (candidate) => candidate.endsWith("abc12"), () => suffixes.shift() ?? "final9");
    expect(slug).toBe("cafe-central-def34");
  });
});

describe("projetos persistentes", () => {
  it("cria negócio e projeto com snapshot validado", async () => {
    const createdBusiness = businessRecord();
    const businesses: BusinessStore = {
      create: vi.fn(async () => createdBusiness),
      update: vi.fn(async () => createdBusiness),
      delete: vi.fn(async () => undefined),
    };
    const projects: ProjectStore = {
      getById: vi.fn(async () => null),
      getBySlug: vi.fn(async () => null),
      create: vi.fn(async (input) => projectRecord({ ...input, id: projectId, createdAt: now, updatedAt: now })),
      update: vi.fn(async () => projectRecord()),
      delete: vi.fn(async () => undefined),
    };

    const result = await createSiteProject(defaultBusiness, { businesses, projects });
    expect(result.project.businessId).toBe(businessId);
    expect(result.project.content.name).toBe(defaultBusiness.name);
    expect(projects.create).toHaveBeenCalledOnce();
  });
});

describe("preview público", () => {
  it("carrega projeto disponível e bloqueia projeto arquivado", async () => {
    const active = { ...projectRecord(), business: businessRecord() };
    const store = { getBySlug: vi.fn(async () => active) };
    expect((await loadPublicProject(active.slug, store))?.id).toBe(projectId);

    store.getBySlug.mockResolvedValue({ ...active, status: "archived" });
    expect(await loadPublicProject(active.slug, store)).toBeNull();
  });
});

describe("transformações", () => {
  it("mantém conteúdo e apresentação ao converter projeto para preview", () => {
    const preview = projectToPreview(projectRecord({ templateId: "sabor", primaryColor: "#D64B2A" }));
    expect(preview.templateId).toBe("sabor");
    expect(preview.primaryColor).toBe("#D64B2A");
    expect(preview.name).toBe(defaultBusiness.name);
  });

  it("aceita datas do Supabase com offset ao mapear projetos", () => {
    const mapped = fromProjectRow({
      id: projectId,
      business_id: businessId,
      name: "Site teste",
      slug: "site-teste-a83kd",
      status: "preview_ready",
      template_id: defaultBusiness.templateId,
      style: defaultBusiness.style,
      primary_color: defaultBusiness.primaryColor,
      content: previewToProjectContent(defaultBusiness),
      content_metadata: defaultBusiness.fieldMetadata,
      published_url: null,
      created_at: "2026-09-22T12:00:00+00:00",
      updated_at: "2026-09-22T12:00:00+00:00",
    });

    expect(mapped.createdAt).toBe("2026-09-22T12:00:00+00:00");
  });
});

describe("contratos de agentes", () => {
  it("rejeita JSON arbitrário que não corresponde ao tipo do agente", () => {
    const result = agentRunInputSchema.safeParse({
      agentType: "researcher",
      businessId,
      projectId: null,
      status: "queued",
      input: { schemaVersion: 1, data: { qualquerCoisa: true } },
      output: null,
      error: null,
      startedAt: null,
      finishedAt: null,
    });
    expect(result.success).toBe(false);
  });
});
