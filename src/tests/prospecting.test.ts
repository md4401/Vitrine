import { describe, expect, it } from "vitest";
import { prospectCandidateSchema } from "@/domain/prospecting";
import { scoreCandidate, scoreLead } from "@/services/lead-qualification";
import { buildOutreachDraft, candidateToBusiness, importedLeadToBusiness, presentationForBusiness } from "@/services/prospecting";

const candidate = prospectCandidateSchema.parse({
  externalId: "place-123",
  name: "Barbearia Horizonte",
  category: "Barbearia",
  categories: ["barber_shop"],
  address: "Rua das Flores, 10",
  city: "Campinas",
  state: "SP",
  country: "Brasil",
  latitude: -22.9,
  longitude: -47.06,
  phone: "+55 19 99999-9999",
  website: "",
  googleMapsUrl: "https://maps.google.com/?cid=123",
  googleRating: 4.7,
  googleReviewCount: 82,
  openingHours: [{ day: "segunda-feira", value: "09:00–18:00" }],
  provider: "google_places",
});

describe("qualificação de leads", () => {
  it("prioriza comércio sem site usando apenas sinais explícitos", () => {
    const result = scoreCandidate(candidate);
    expect(result.score).toBe(97);
    expect(result.reasons).toContain("Sem site informado");
  });

  it("limita a pontuação ao intervalo de 0 a 100", () => {
    expect(scoreLead({ websiteStatus: "none", googleReviewCount: 500, googleRating: 5, phone: "1", googleMapsUrl: "x", address: "x" }).score).toBe(97);
  });
});

describe("ingestão de candidatos", () => {
  it("transforma resultado externo em negócio validado com proveniência", () => {
    const business = candidateToBusiness(candidate);
    expect(business.googlePlaceId).toBe("place-123");
    expect(business.websiteStatus).toBe("none");
    expect(business.fieldMetadata.phone).toMatchObject({ source: "google_places", verified: true });
    expect(business.description).toBe("");
  });

  it("marca arquivo importado como não verificado", () => {
    const business = importedLeadToBusiness({ name: "Mercado Central", category: "Mercado", city: "Campinas", state: "SP", phone: "19999999999", website: "" });
    expect(business.source).toBe("imported");
    expect(business.fieldMetadata.name).toMatchObject({ verified: false, confidence: 0.7 });
    expect(business.websiteStatus).toBe("none");
  });

  it("seleciona um template coerente sem inventar conteúdo", () => {
    expect(presentationForBusiness({ category: "Clínica odontológica", categories: [] }).templateId).toBe("sereno");
    expect(presentationForBusiness({ category: "Oficina mecânica", categories: [] }).templateId).toBe("oficina");
  });
});

describe("contato assistido", () => {
  it("gera uma mensagem transparente e inclui o preview", () => {
    const message = buildOutreachDraft({ name: candidate.name, city: candidate.city }, "https://vitrine.test/p/horizonte-123");
    expect(message).toContain("informações públicas");
    expect(message).toContain("precisa ser confirmado");
    expect(message).toContain("https://vitrine.test/p/horizonte-123");
    expect(message).toContain("não receber contato");
  });
});
