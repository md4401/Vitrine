import { describe, expect, it } from "vitest";
import type { SiteProjectRecord } from "@/domain/project";
import { defaultBusiness } from "@/lib/business-schema";
import { previewToProjectContent } from "@/services/transformations";
import { inspectProject } from "@/services/project-qa";
import { assertPublicHttpUrl } from "@/services/safe-web-fetch";

const now = "2026-09-22T12:00:00.000Z";

function project(content = previewToProjectContent(defaultBusiness)): SiteProjectRecord {
  return {
    id: "22222222-2222-4222-8222-222222222222",
    businessId: "11111111-1111-4111-8111-111111111111",
    name: "Site teste",
    slug: "site-teste-a83kd",
    status: "preview_ready",
    templateId: "atelier",
    style: "sofisticado",
    primaryColor: "#315BFF",
    content,
    contentMetadata: content.fieldMetadata,
    publishedUrl: "",
    createdAt: now,
    updatedAt: now,
  };
}

describe("QA de projeto", () => {
  it("bloqueia conteúdo demonstrativo e contato ausente", () => {
    const result = inspectProject(project());
    expect(result.passed).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toContain("copy_unapproved");
    expect(result.issues.map((issue) => issue.code)).toContain("contact_missing");
  });

  it("aprova um projeto com dados essenciais confirmados", () => {
    const content = previewToProjectContent({
      ...defaultBusiness,
      description: "Uma descrição confirmada e detalhada do comércio, seus serviços, sua proposta e a forma de atendimento local.",
      whatsapp: "5519999999999",
      address: "Rua das Flores, 10",
      heroImage: "https://example.com/hero.jpg",
      photos: ["https://example.com/photo.jpg"],
      fieldMetadata: {
        name: { source: "manual", confidence: 1, verified: true },
        description: { source: "manual", confidence: 1, verified: true },
        services: { source: "manual", confidence: 1, verified: true },
        templateCopy: { source: "manual", confidence: 1, verified: true },
      },
    });
    expect(inspectProject(project(content)).passed).toBe(true);
  });
});

describe("proteção da auditoria web", () => {
  it.each(["http://127.0.0.1", "http://localhost:3000", "http://192.168.1.10", "http://100.64.0.1", "http://[::1]", "ftp://example.com"])("rejeita destino inseguro %s", async (url) => {
    await expect(assertPublicHttpUrl(url)).rejects.toThrow();
  });
});
