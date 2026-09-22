import { businessInputSchema, type Service } from "@/domain/business";
import { templateIdSchema, visualStyleSchema } from "@/domain/project";
import { z } from "zod";

export { serviceSchema } from "@/domain/business";
export type { Service } from "@/domain/business";

export const businessSchema = businessInputSchema.extend({
  style: visualStyleSchema,
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  templateId: templateIdSchema,
});

export type BusinessData = z.infer<typeof businessSchema>;

export const defaultBusiness: BusinessData = {
  googlePlaceId: "",
  name: "Novo comércio",
  category: "Comércio local",
  categories: [],
  city: "Campinas",
  state: "SP",
  country: "Brasil",
  address: "",
  latitude: null,
  longitude: null,
  phone: "",
  whatsapp: "",
  email: "",
  instagram: "",
  facebook: "",
  website: "",
  googleMapsUrl: "",
  googleRating: null,
  googleReviewCount: null,
  logo: "",
  heroImage: "",
  photos: [],
  description: "Adicione uma descrição confirmada do comércio ou gere uma sugestão que deverá ser revisada antes de publicar.",
  shortDescription: "",
  services: [
    { id: "service-1", name: "Serviço principal", description: "Descreva o serviço com informações confirmadas." },
  ] satisfies Service[],
  openingHours: [],
  websiteStatus: "unknown",
  leadScore: 0,
  leadStatus: "new",
  source: "manual",
  lastResearchedAt: null,
  fieldMetadata: {
    name: { source: "manual", confidence: 1, verified: false },
    description: { source: "demo", confidence: 0, verified: false },
  },
  style: "sofisticado",
  primaryColor: "#315BFF",
  templateId: "atelier",
};
