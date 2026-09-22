import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SitePreview } from "@/components/preview/site-preview";
import { projectRepository } from "@/persistence/project-repository";
import { loadPublicProject } from "@/services/project-service";
import { projectToPreview } from "@/services/transformations";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const project = await loadPublicProject((await params).slug, projectRepository);
    if (!project) return { title: "Preview não encontrado — Vitrine" };
    return {
      title: `${project.content.name} — Preview`,
      description: project.content.shortDescription || project.content.description,
      robots: { index: false, follow: false },
    };
  } catch {
    return { title: "Preview — Vitrine", robots: { index: false, follow: false } };
  }
}

export default async function PublicPreviewPage({ params }: Props) {
  const project = await loadPublicProject((await params).slug, projectRepository);
  if (!project) notFound();
  return <main className="public-preview-page"><SitePreview business={projectToPreview(project)} /></main>;
}
