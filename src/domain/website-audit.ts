import { z } from "zod";
import { databaseDateTimeSchema } from "./datetime";

export const websiteCheckSchema = z.object({
  code: z.string().min(1).max(80),
  label: z.string().min(1).max(160),
  passed: z.boolean(),
  severity: z.enum(["info", "warning", "critical"]),
  detail: z.string().max(500).default(""),
});

export const websiteAuditResultSchema = z.object({
  requestedUrl: z.string().url(),
  finalUrl: z.string().url(),
  status: z.enum(["active", "outdated", "unavailable"]),
  httpStatus: z.number().int().min(0).max(599).nullable(),
  score: z.number().int().min(0).max(100),
  checks: z.array(websiteCheckSchema),
  extracted: z.object({
    title: z.string().max(300).default(""),
    description: z.string().max(1000).default(""),
    canonicalUrl: z.string().max(1000).default(""),
    headings: z.array(z.string().max(300)).max(20).default([]),
    phones: z.array(z.string().max(80)).max(20).default([]),
    emails: z.array(z.string().email()).max(20).default([]),
    socialLinks: z.array(z.string().url()).max(30).default([]),
  }),
  error: z.string().max(2000).nullable().default(null),
  auditedAt: databaseDateTimeSchema,
});

export const websiteAuditRecordSchema = websiteAuditResultSchema.extend({
  id: z.string().uuid(),
  businessId: z.string().uuid(),
  createdAt: databaseDateTimeSchema,
});

export type WebsiteAuditResult = z.infer<typeof websiteAuditResultSchema>;
export type WebsiteAuditRecord = z.infer<typeof websiteAuditRecordSchema>;
