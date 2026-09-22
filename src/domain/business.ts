import { z } from "zod";
import { databaseDateTimeSchema } from "./datetime";
import { dataSourceSchema, fieldMetadataSchema } from "./evidence";

const optionalText = z.string().trim().max(500).default("");
const optionalUrl = z.union([z.literal(""), z.string().url()]).default("");

export const serviceSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1).max(120),
  description: z.string().trim().max(500).default(""),
});

export const openingHourSchema = z.object({
  day: z.string().trim().min(1).max(80),
  value: z.string().trim().min(1).max(120),
});

export const websiteStatusSchema = z.enum(["unknown", "none", "unavailable", "outdated", "active"]);
export const leadStatusSchema = z.enum(["new", "researched", "qualified", "contacted", "won", "lost", "archived"]);

export const businessInputSchema = z.object({
  googlePlaceId: optionalText,
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(120),
  categories: z.array(z.string().trim().min(1).max(120)).max(30).default([]),
  address: optionalText,
  city: z.string().trim().min(2).max(120),
  state: optionalText,
  country: z.string().trim().min(2).max(120).default("Brasil"),
  latitude: z.number().min(-90).max(90).nullable().default(null),
  longitude: z.number().min(-180).max(180).nullable().default(null),
  phone: optionalText,
  whatsapp: optionalText,
  email: z.union([z.literal(""), z.string().email()]).default(""),
  instagram: optionalText,
  facebook: optionalUrl,
  website: optionalUrl,
  googleMapsUrl: optionalUrl,
  googleRating: z.number().min(0).max(5).nullable().default(null),
  googleReviewCount: z.number().int().min(0).nullable().default(null),
  logo: optionalUrl,
  heroImage: optionalUrl,
  photos: z.array(z.string().url()).max(30).default([]),
  services: z.array(serviceSchema).max(50).default([]),
  openingHours: z.array(openingHourSchema).max(31).default([]),
  description: z.string().trim().max(3000).default(""),
  shortDescription: z.string().trim().max(500).default(""),
  websiteStatus: websiteStatusSchema.default("unknown"),
  leadScore: z.number().int().min(0).max(100).default(0),
  leadStatus: leadStatusSchema.default("new"),
  source: dataSourceSchema.default("manual"),
  lastResearchedAt: databaseDateTimeSchema.nullable().default(null),
  fieldMetadata: fieldMetadataSchema.default({}),
});

export const businessRecordSchema = businessInputSchema.extend({
  id: z.string().uuid(),
  createdAt: databaseDateTimeSchema,
  updatedAt: databaseDateTimeSchema,
});

export const businessListQuerySchema = z.object({
  search: z.string().trim().max(120).default(""),
  city: z.string().trim().max(120).default(""),
  websiteStatus: websiteStatusSchema.optional(),
  leadStatus: leadStatusSchema.optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(100),
});

export type Service = z.infer<typeof serviceSchema>;
export type OpeningHour = z.infer<typeof openingHourSchema>;
export type BusinessInput = z.infer<typeof businessInputSchema>;
export type BusinessRecord = z.infer<typeof businessRecordSchema>;
export type BusinessListQuery = z.infer<typeof businessListQuerySchema>;
