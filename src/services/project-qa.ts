import type { SiteProjectRecord } from "@/domain/project";
import { isFieldVerified } from "@/domain/evidence";

export type QaIssue = { code: string; message: string; severity: "warning" | "critical" };
export type QaResult = { passed: boolean; score: number; issues: QaIssue[]; checks: number };

export function inspectProject(project: SiteProjectRecord): QaResult {
  const content = project.content;
  const issues: QaIssue[] = [];
  const add = (code: string, message: string, severity: QaIssue["severity"] = "warning") => issues.push({ code, message, severity });

  if (!isFieldVerified(content.fieldMetadata, "name")) add("name_unverified", "Confirme o nome do comércio antes de publicar.", "critical");
  if (!content.description || content.description.length < 80) add("description_incomplete", "Adicione uma descrição confirmada com pelo menos 80 caracteres.");
  if (!isFieldVerified(content.fieldMetadata, "description")) add("description_unverified", "A descrição ainda não está marcada como verificada.");
  if (!isFieldVerified(content.fieldMetadata, "templateCopy")) add("copy_unapproved", "Os textos editoriais do template ainda não foram aprovados.", "critical");
  if (content.services.length === 0) add("services_empty", "Nenhum serviço foi informado.", "critical");
  if (!isFieldVerified(content.fieldMetadata, "services")) add("services_unverified", "Os serviços ainda não foram confirmados.");
  if (!content.address && (content.latitude === null || content.longitude === null) && !content.googleMapsUrl) add("location_missing", "Informe endereço, coordenadas ou link do mapa.");
  if (!content.heroImage) add("hero_image_missing", "A imagem principal ainda é um placeholder.");
  if (content.photos.length === 0) add("gallery_empty", "A galeria ainda usa demonstrações visuais.");
  const whatsappDigits = content.whatsapp.replace(/\D/g, "");
  if (!content.phone && whatsappDigits.length < 10 && !content.email) add("contact_missing", "Informe ao menos um contato válido.", "critical");
  if (content.whatsapp && whatsappDigits.length < 10) add("whatsapp_invalid", "O WhatsApp informado parece incompleto.", "critical");
  if (project.status === "archived") add("project_archived", "O projeto está arquivado.", "critical");

  const critical = issues.filter((issue) => issue.severity === "critical").length;
  const score = Math.max(0, 100 - critical * 22 - (issues.length - critical) * 7);
  return { passed: critical === 0 && score >= 75, score, issues, checks: 11 };
}

