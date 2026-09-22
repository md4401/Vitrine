import { z } from "zod";
import { businessSchema } from "@/lib/business-schema";
import { projectStatusSchema } from "./project";

export const createProjectRequestSchema = z.object({
  businessId: z.string().uuid().optional(),
  business: businessSchema,
  projectName: z.string().trim().min(2).max(160).optional(),
});

export const updateProjectRequestSchema = z.object({
  business: businessSchema,
  projectName: z.string().trim().min(2).max(160).optional(),
  status: projectStatusSchema.optional(),
});

export type CreateProjectRequest = z.infer<typeof createProjectRequestSchema>;
export type UpdateProjectRequest = z.infer<typeof updateProjectRequestSchema>;
