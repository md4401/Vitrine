import type { BusinessInput, BusinessRecord } from "@/domain/business";
import type { SiteProjectInput, SiteProjectRecord } from "@/domain/project";
import type { BusinessData } from "@/lib/business-schema";
import { generateUniqueSlug } from "./slug";
import { previewToBusinessInput, previewToProjectContent } from "./transformations";

export interface BusinessStore {
  create(input: BusinessInput): Promise<BusinessRecord>;
  update(id: string, input: BusinessInput): Promise<BusinessRecord>;
  delete(id: string): Promise<void>;
}

export interface ProjectStore {
  getById(id: string): Promise<(SiteProjectRecord & { business: BusinessRecord }) | null>;
  getBySlug(slug: string): Promise<(SiteProjectRecord & { business: BusinessRecord }) | null>;
  create(input: SiteProjectInput): Promise<SiteProjectRecord>;
  update(id: string, input: SiteProjectInput): Promise<SiteProjectRecord>;
  delete(id: string): Promise<void>;
}

export type ProjectServiceDependencies = { businesses: BusinessStore; projects: ProjectStore };

export async function createSiteProject(
  data: BusinessData,
  deps: ProjectServiceDependencies,
  options: { businessId?: string; projectName?: string } = {},
) {
  const ownsCreatedBusiness = !options.businessId;
  const business = options.businessId
    ? await deps.businesses.update(options.businessId, previewToBusinessInput(data))
    : await deps.businesses.create(previewToBusinessInput(data));

  try {
    const slug = await generateUniqueSlug(data.name, async (candidate) => Boolean(await deps.projects.getBySlug(candidate)));
    const project = await deps.projects.create({
      businessId: business.id,
      name: options.projectName ?? `Site de ${data.name}`,
      slug,
      status: "preview_ready",
      templateId: data.templateId,
      style: data.style,
      primaryColor: data.primaryColor,
      content: previewToProjectContent(data),
      contentMetadata: data.fieldMetadata,
      publishedUrl: "",
    });
    return { project, business };
  } catch (error) {
    if (ownsCreatedBusiness) await deps.businesses.delete(business.id).catch(() => undefined);
    throw error;
  }
}

export async function updateSiteProject(
  current: SiteProjectRecord & { business: BusinessRecord },
  data: BusinessData,
  deps: ProjectServiceDependencies,
  options: { projectName?: string; status?: SiteProjectRecord["status"] } = {},
) {
  const business = await deps.businesses.update(current.businessId, previewToBusinessInput(data));
  const project = await deps.projects.update(current.id, {
    businessId: current.businessId,
    name: options.projectName ?? current.name,
    slug: current.slug,
    status: options.status ?? current.status,
    templateId: data.templateId,
    style: data.style,
    primaryColor: data.primaryColor,
    content: previewToProjectContent(data),
    contentMetadata: data.fieldMetadata,
    publishedUrl: current.publishedUrl,
  });
  return { project, business };
}

export async function duplicateSiteProject(current: SiteProjectRecord, deps: Pick<ProjectServiceDependencies, "projects">) {
  const slug = await generateUniqueSlug(current.name, async (candidate) => Boolean(await deps.projects.getBySlug(candidate)));
  return deps.projects.create({
    businessId: current.businessId,
    name: `${current.name} — cópia`,
    slug,
    status: "draft",
    templateId: current.templateId,
    style: current.style,
    primaryColor: current.primaryColor,
    content: current.content,
    contentMetadata: current.contentMetadata,
    publishedUrl: "",
  });
}

export async function loadPublicProject(slug: string, projects: Pick<ProjectStore, "getBySlug">) {
  const project = await projects.getBySlug(slug);
  if (!project || project.status === "archived") return null;
  return project;
}
