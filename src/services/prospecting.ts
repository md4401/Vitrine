import { businessInputSchema, type BusinessInput, type BusinessRecord } from "@/domain/business";
import type { ImportedLead, ProspectCandidate } from "@/domain/prospecting";
import type { FieldMetadata } from "@/domain/evidence";
import { scoreCandidate, scoreLead } from "./lead-qualification";
import type { TemplateId } from "@/domain/project";

function evidenceFor(candidate: ProspectCandidate): FieldMetadata {
  const observedAt = new Date().toISOString();
  const evidence = { source: "google_places" as const, confidence: 0.95, verified: true, observedAt };
  const metadata: FieldMetadata = {};
  const present: Array<[string, unknown]> = [
    ["name", candidate.name], ["category", candidate.category], ["categories", candidate.categories],
    ["address", candidate.address], ["city", candidate.city], ["state", candidate.state],
    ["country", candidate.country], ["latitude", candidate.latitude], ["longitude", candidate.longitude],
    ["phone", candidate.phone], ["website", candidate.website], ["googleMapsUrl", candidate.googleMapsUrl],
    ["googleRating", candidate.googleRating], ["googleReviewCount", candidate.googleReviewCount],
    ["openingHours", candidate.openingHours],
  ];
  for (const [field, value] of present) {
    if (value !== "" && value !== null && (!Array.isArray(value) || value.length > 0)) metadata[field] = evidence;
  }
  return metadata;
}

export function candidateToBusiness(candidate: ProspectCandidate): BusinessInput {
  const qualification = scoreCandidate(candidate);
  return businessInputSchema.parse({
    googlePlaceId: candidate.externalId,
    name: candidate.name,
    category: candidate.category,
    categories: candidate.categories,
    address: candidate.address,
    city: candidate.city,
    state: candidate.state,
    country: candidate.country,
    latitude: candidate.latitude,
    longitude: candidate.longitude,
    phone: candidate.phone,
    whatsapp: "",
    email: "",
    instagram: "",
    facebook: "",
    website: candidate.website,
    googleMapsUrl: candidate.googleMapsUrl,
    googleRating: candidate.googleRating,
    googleReviewCount: candidate.googleReviewCount,
    logo: "",
    heroImage: "",
    photos: [],
    services: [],
    openingHours: candidate.openingHours,
    description: "",
    shortDescription: "",
    websiteStatus: candidate.website ? "active" : "none",
    leadScore: qualification.score,
    leadStatus: qualification.score >= 55 ? "qualified" : "new",
    source: "google_places",
    lastResearchedAt: new Date().toISOString(),
    fieldMetadata: evidenceFor(candidate),
  });
}

export function importedLeadToBusiness(lead: ImportedLead): BusinessInput {
  const websiteStatus = lead.website ? "active" : "none";
  const qualification = scoreLead({ websiteStatus, googleReviewCount: null, googleRating: null, phone: lead.phone, googleMapsUrl: "", address: "" });
  const observedAt = new Date().toISOString();
  const metadata = Object.fromEntries(Object.entries(lead).filter(([, value]) => value).map(([field]) => [field, {
    source: "imported" as const, confidence: 0.7, verified: false, observedAt,
    note: "Importado de arquivo; requer confirmação.",
  }]));
  return businessInputSchema.parse({
    googlePlaceId: "", name: lead.name, category: lead.category, categories: [], address: "",
    city: lead.city, state: lead.state, country: "Brasil", latitude: null, longitude: null,
    phone: lead.phone, whatsapp: "", email: "", instagram: "", facebook: "", website: lead.website,
    googleMapsUrl: "", googleRating: null, googleReviewCount: null, logo: "", heroImage: "", photos: [],
    services: [], openingHours: [], description: "", shortDescription: "", websiteStatus,
    leadScore: qualification.score, leadStatus: qualification.score >= 55 ? "qualified" : "new",
    source: "imported", lastResearchedAt: null, fieldMetadata: metadata,
  });
}

export function presentationForBusiness(business: Pick<BusinessRecord, "category" | "categories">): { templateId: TemplateId; style: "acolhedor" | "ousado" | "sofisticado"; primaryColor: string } {
  const haystack = [business.category, ...business.categories].join(" ").toLocaleLowerCase("pt-BR");
  if (/restaurante|lanchonete|pizz|café|cafe|bar\b|comida|confeitaria/.test(haystack)) return { templateId: "sabor", style: "acolhedor", primaryColor: "#B8512E" };
  if (/clínica|clinica|médic|medic|dent|saúde|saude|fisioterapia/.test(haystack)) return { templateId: "sereno", style: "sofisticado", primaryColor: "#39756E" };
  if (/academia|fitness|crossfit|pilates|treino/.test(haystack)) return { templateId: "movimento", style: "ousado", primaryColor: "#B9E600" };
  if (/oficina|mecân|mecan|auto|pneu|carro/.test(haystack)) return { templateId: "oficina", style: "ousado", primaryColor: "#F2B705" };
  if (/barbear|salão|salao|beleza|estética|estetica/.test(haystack)) return { templateId: "atelier", style: "sofisticado", primaryColor: "#8C5C3F" };
  return { templateId: "essencial", style: "sofisticado", primaryColor: "#315BFF" };
}

export function buildOutreachDraft(business: Pick<BusinessRecord, "name" | "city">, previewUrl?: string) {
  const preview = previewUrl ? `\n\nPreparei uma prévia para você avaliar: ${previewUrl}` : "";
  return `Olá! Encontrei a ${business.name} enquanto pesquisava comércios de ${business.city}. Trabalho criando sites simples para negócios locais e gostaria de saber se vocês têm interesse em conhecer uma proposta.${preview}\n\nUsei somente informações públicas e qualquer conteúdo precisa ser confirmado por vocês. Se preferir não receber contato, é só me avisar.`;
}
