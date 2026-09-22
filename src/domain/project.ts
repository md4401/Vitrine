import { z } from "zod";
import { databaseDateTimeSchema } from "./datetime";
import { fieldMetadataSchema } from "./evidence";

export const templateIdSchema = z.enum(["atelier", "pulso", "essencial", "sabor", "sereno", "movimento", "oficina"]);
export const visualStyleSchema = z.enum(["acolhedor", "ousado", "sofisticado"]);
export const projectStatusSchema = z.enum(["draft", "preview_ready", "approved", "building", "published", "archived"]);

export const projectContentSchema = z.object({
  name: z.string().min(2),
  category: z.string().min(2),
  city: z.string().min(2),
  state: z.string().default(""),
  country: z.string().default("Brasil"),
  address: z.string().default(""),
  whatsapp: z.string().default(""),
  phone: z.string().default(""),
  email: z.string().default(""),
  instagram: z.string().default(""),
  facebook: z.string().default(""),
  website: z.string().default(""),
  googleMapsUrl: z.string().default(""),
  latitude: z.number().nullable().default(null),
  longitude: z.number().nullable().default(null),
  googleRating: z.number().nullable().default(null),
  googleReviewCount: z.number().int().nullable().default(null),
  logo: z.string().default(""),
  heroImage: z.string().default(""),
  photos: z.array(z.string()).default([]),
  services: z.array(z.object({ id: z.string(), name: z.string(), description: z.string() })).default([]),
  openingHours: z.array(z.object({ day: z.string(), value: z.string() })).default([]),
  description: z.string().default(""),
  shortDescription: z.string().default(""),
  fieldMetadata: fieldMetadataSchema.default({}),
});

export const siteProjectInputSchema = z.object({
  businessId: z.string().uuid(),
  name: z.string().trim().min(2).max(160),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).min(4).max(100),
  status: projectStatusSchema.default("draft"),
  templateId: templateIdSchema,
  style: visualStyleSchema,
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  content: projectContentSchema,
  contentMetadata: fieldMetadataSchema.default({}),
  publishedUrl: z.union([z.literal(""), z.string().url()]).default(""),
});

export const siteProjectRecordSchema = siteProjectInputSchema.extend({
  id: z.string().uuid(),
  createdAt: databaseDateTimeSchema,
  updatedAt: databaseDateTimeSchema,
});

export const projectVersionRecordSchema = z.object({
  id: z.string().uuid(),
  projectId: z.string().uuid(),
  version: z.number().int().min(1),
  name: z.string().min(2),
  status: projectStatusSchema,
  templateId: templateIdSchema,
  style: visualStyleSchema,
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  content: projectContentSchema,
  contentMetadata: fieldMetadataSchema,
  publishedUrl: z.string(),
  createdAt: databaseDateTimeSchema,
});

export const projectWithBusinessSchema = siteProjectRecordSchema.extend({
  business: z.record(z.string(), z.unknown()),
});

export type TemplateId = z.infer<typeof templateIdSchema>;
export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type ProjectContent = z.infer<typeof projectContentSchema>;
export type SiteProjectInput = z.infer<typeof siteProjectInputSchema>;
export type SiteProjectRecord = z.infer<typeof siteProjectRecordSchema>;
export type ProjectVersionRecord = z.infer<typeof projectVersionRecordSchema>;
