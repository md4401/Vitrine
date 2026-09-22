import { businessInputSchema, type BusinessInput, type BusinessRecord } from "@/domain/business";
import { projectContentSchema, type ProjectContent, type SiteProjectRecord } from "@/domain/project";
import { businessSchema, type BusinessData } from "@/lib/business-schema";

export function previewToBusinessInput(data: BusinessData): BusinessInput {
  return businessInputSchema.parse(data);
}

export function previewToProjectContent(data: BusinessData): ProjectContent {
  return projectContentSchema.parse(data);
}

export function projectToPreview(project: SiteProjectRecord): BusinessData {
  return businessSchema.parse({
    ...project.content,
    templateId: project.templateId,
    style: project.style,
    primaryColor: project.primaryColor,
  });
}

export function businessToPreview(
  business: BusinessRecord,
  presentation: Pick<BusinessData, "templateId" | "style" | "primaryColor">,
): BusinessData {
  return businessSchema.parse({ ...business, ...presentation });
}
