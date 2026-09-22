import { z } from "zod";
import { databaseDateTimeSchema } from "./datetime";

export const prospectSearchSchema = z.object({
  query: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(120),
  categories: z.array(z.string().trim().min(1).max(120)).max(10).default([]),
  limit: z.number().int().min(1).max(20).default(10),
});

export const prospectCandidateSchema = z.object({
  externalId: z.string().min(1).max(300),
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(120),
  categories: z.array(z.string().trim().min(1).max(120)).max(30).default([]),
  address: z.string().trim().max(500).default(""),
  city: z.string().trim().min(2).max(120),
  state: z.string().trim().max(120).default(""),
  country: z.string().trim().min(2).max(120).default("Brasil"),
  latitude: z.number().min(-90).max(90).nullable().default(null),
  longitude: z.number().min(-180).max(180).nullable().default(null),
  phone: z.string().trim().max(80).default(""),
  website: z.union([z.literal(""), z.string().url()]).default(""),
  googleMapsUrl: z.union([z.literal(""), z.string().url()]).default(""),
  googleRating: z.number().min(0).max(5).nullable().default(null),
  googleReviewCount: z.number().int().min(0).nullable().default(null),
  openingHours: z.array(z.object({ day: z.string().min(1), value: z.string().min(1) })).max(31).default([]),
  provider: z.literal("google_places"),
});

export const importProspectsSchema = z.object({
  candidates: z.array(prospectCandidateSchema).min(1).max(20),
});

export const importedLeadSchema = z.object({
  name: z.string().trim().min(2).max(160),
  category: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(120),
  state: z.string().trim().max(120).default(""),
  phone: z.string().trim().max(80).default(""),
  website: z.union([z.literal(""), z.string().url()]).default(""),
});

export const importLeadFileSchema = z.object({
  leads: z.array(importedLeadSchema).min(1).max(100),
});

export type ImportedLead = z.infer<typeof importedLeadSchema>;

export const outreachStatusSchema = z.enum([
  "needs_review",
  "approved",
  "contacted",
  "replied",
  "interested",
  "declined",
  "do_not_contact",
]);
export const outreachChannelSchema = z.enum(["not_selected", "whatsapp", "email", "instagram", "phone", "other"]);
export const contactPermissionSchema = z.enum(["unknown", "granted", "denied", "not_applicable"]);

export const outreachInputSchema = z.object({
  businessId: z.string().uuid(),
  projectId: z.string().uuid().nullable().default(null),
  status: outreachStatusSchema.default("needs_review"),
  channel: outreachChannelSchema.default("not_selected"),
  contactPermission: contactPermissionSchema.default("unknown"),
  recipient: z.string().trim().max(320).default(""),
  message: z.string().trim().min(10).max(4000),
  notes: z.string().trim().max(3000).default(""),
  sentAt: databaseDateTimeSchema.nullable().default(null),
  repliedAt: databaseDateTimeSchema.nullable().default(null),
});

export const createOutreachSchema = z.object({
  businessId: z.string().uuid(),
  projectId: z.string().uuid().nullable().optional(),
  channel: outreachChannelSchema.optional(),
  contactPermission: contactPermissionSchema.optional(),
  recipient: z.string().trim().max(320).optional(),
  message: z.string().trim().max(4000).optional(),
  notes: z.string().trim().max(3000).optional(),
});

export const updateOutreachSchema = z.object({
  status: outreachStatusSchema.optional(),
  channel: outreachChannelSchema.optional(),
  contactPermission: contactPermissionSchema.optional(),
  recipient: z.string().trim().max(320).optional(),
  message: z.string().trim().min(10).max(4000).optional(),
  notes: z.string().trim().max(3000).optional(),
});

export const outreachRecordSchema = outreachInputSchema.extend({
  id: z.string().uuid(),
  createdAt: databaseDateTimeSchema,
  updatedAt: databaseDateTimeSchema,
});

export type ProspectSearch = z.infer<typeof prospectSearchSchema>;
export type ProspectCandidate = z.infer<typeof prospectCandidateSchema>;
export type OutreachInput = z.infer<typeof outreachInputSchema>;
export type OutreachRecord = z.infer<typeof outreachRecordSchema>;
export type OutreachStatus = z.infer<typeof outreachStatusSchema>;
