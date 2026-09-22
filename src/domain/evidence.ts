import { z } from "zod";
import { databaseDateTimeSchema } from "./datetime";

export const dataSourceSchema = z.enum([
  "manual",
  "google_places",
  "website",
  "instagram",
  "facebook",
  "ai_generated",
  "imported",
  "demo",
  "unknown",
]);

export const fieldEvidenceSchema = z.object({
  source: dataSourceSchema,
  confidence: z.number().min(0).max(1),
  verified: z.boolean(),
  observedAt: databaseDateTimeSchema.optional(),
  note: z.string().max(500).optional(),
});

export const fieldMetadataSchema = z.record(z.string(), fieldEvidenceSchema);

export type DataSource = z.infer<typeof dataSourceSchema>;
export type FieldEvidence = z.infer<typeof fieldEvidenceSchema>;
export type FieldMetadata = z.infer<typeof fieldMetadataSchema>;

export const manualEvidence: FieldEvidence = {
  source: "manual",
  confidence: 1,
  verified: true,
};

export function isFieldVerified(metadata: FieldMetadata | undefined, field: string) {
  return metadata?.[field]?.verified === true;
}
