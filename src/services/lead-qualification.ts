import type { BusinessInput } from "@/domain/business";
import type { ProspectCandidate } from "@/domain/prospecting";

export type LeadScoreResult = { score: number; reasons: string[] };

export function scoreLead(input: Pick<BusinessInput, "websiteStatus" | "googleReviewCount" | "googleRating" | "phone" | "googleMapsUrl" | "address">): LeadScoreResult {
  let score = 0;
  const reasons: string[] = [];

  if (input.websiteStatus === "none") {
    score += 45;
    reasons.push("Sem site informado");
  } else if (input.websiteStatus === "unavailable") {
    score += 35;
    reasons.push("Site indisponível");
  } else if (input.websiteStatus === "outdated") {
    score += 20;
    reasons.push("Site marcado como desatualizado");
  }

  const reviews = input.googleReviewCount ?? 0;
  if (reviews >= 50) {
    score += 20;
    reasons.push("50 ou mais avaliações na fonte");
  } else if (reviews >= 10) {
    score += 12;
    reasons.push("10 ou mais avaliações na fonte");
  } else if (reviews > 0) {
    score += 6;
    reasons.push("Possui avaliações na fonte");
  }

  const rating = input.googleRating;
  if (rating !== null && rating >= 4.5) {
    score += 12;
    reasons.push("Nota informada igual ou superior a 4,5");
  } else if (rating !== null && rating >= 4) {
    score += 7;
    reasons.push("Nota informada igual ou superior a 4,0");
  }

  if (input.phone) {
    score += 10;
    reasons.push("Telefone público disponível");
  }
  if (input.googleMapsUrl) score += 5;
  if (input.address) score += 5;

  return { score: Math.min(score, 100), reasons };
}

export function scoreCandidate(candidate: ProspectCandidate) {
  return scoreLead({
    websiteStatus: candidate.website ? "active" : "none",
    googleReviewCount: candidate.googleReviewCount,
    googleRating: candidate.googleRating,
    phone: candidate.phone,
    googleMapsUrl: candidate.googleMapsUrl,
    address: candidate.address,
  });
}

