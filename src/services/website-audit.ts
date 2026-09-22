import "server-only";
import * as cheerio from "cheerio";
import { websiteAuditResultSchema, type WebsiteAuditResult } from "@/domain/website-audit";
import { safeFetchHtml } from "./safe-web-fetch";

function unique(values: string[]) {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

export async function auditWebsite(url: string): Promise<WebsiteAuditResult> {
  const auditedAt = new Date().toISOString();
  try {
    const { response, html, finalUrl } = await safeFetchHtml(url);
    if (!response.ok || !html) {
      return websiteAuditResultSchema.parse({
        requestedUrl: url, finalUrl, status: "unavailable", httpStatus: response.status, score: 0,
        checks: [{ code: "http_ok", label: "Página disponível", passed: false, severity: "critical", detail: `HTTP ${response.status}` }],
        extracted: {}, error: html ? null : "A resposta não contém uma página HTML.", auditedAt,
      });
    }

    const $ = cheerio.load(html);
    $("script, style, noscript, svg").remove();
    const title = $("title").first().text().trim();
    const description = $('meta[name="description"]').attr("content")?.trim() ?? "";
    const canonicalUrl = $('link[rel="canonical"]').attr("href")?.trim() ?? "";
    const viewport = $('meta[name="viewport"]').attr("content")?.trim() ?? "";
    const bodyText = $("body").text().replace(/\s+/g, " ").trim();
    const headings = unique($("h1, h2").map((_, element) => $(element).text()).get()).slice(0, 20);
    const hrefs = $("a[href]").map((_, element) => $(element).attr("href") ?? "").get();
    const phones = unique(hrefs.filter((href) => href.startsWith("tel:")).map((href) => href.slice(4))).slice(0, 20);
    const emails = unique(hrefs.filter((href) => href.startsWith("mailto:")).map((href) => href.slice(7).split("?")[0])).filter((email) => /^[^@]+@[^@]+\.[^@]+$/.test(email)).slice(0, 20);
    const socialLinks = unique(hrefs.filter((href) => /instagram\.com|facebook\.com|linkedin\.com|tiktok\.com/.test(href))).filter((href) => {
      try { return Boolean(new URL(href)); } catch { return false; }
    }).slice(0, 30);

    const checks = [
      { code: "http_ok", label: "Página disponível", passed: true, severity: "critical" as const, detail: `HTTP ${response.status}` },
      { code: "https", label: "Conexão HTTPS", passed: finalUrl.startsWith("https://"), severity: "warning" as const, detail: finalUrl.startsWith("https://") ? "Conexão segura." : "O endereço final não usa HTTPS." },
      { code: "viewport", label: "Preparado para dispositivos móveis", passed: /width\s*=\s*device-width/i.test(viewport), severity: "warning" as const, detail: viewport || "Meta viewport não encontrada." },
      { code: "title", label: "Título da página", passed: title.length >= 8, severity: "warning" as const, detail: title || "Título não encontrado." },
      { code: "description", label: "Descrição para buscadores", passed: description.length >= 50, severity: "info" as const, detail: description || "Descrição não encontrada." },
      { code: "content", label: "Conteúdo identificável", passed: bodyText.length >= 300 && headings.length > 0, severity: "warning" as const, detail: `${bodyText.length} caracteres e ${headings.length} títulos.` },
      { code: "contact", label: "Contato clicável", passed: phones.length > 0 || emails.length > 0, severity: "info" as const, detail: `${phones.length} telefone(s), ${emails.length} email(s).` },
    ];
    const weights: Record<string, number> = { http_ok: 30, https: 15, viewport: 15, title: 10, description: 10, content: 15, contact: 5 };
    const score = checks.reduce((total, check) => total + (check.passed ? weights[check.code] : 0), 0);
    return websiteAuditResultSchema.parse({
      requestedUrl: url, finalUrl, status: score >= 70 ? "active" : "outdated", httpStatus: response.status, score, checks,
      extracted: { title, description, canonicalUrl, headings, phones, emails, socialLinks }, error: null, auditedAt,
    });
  } catch (error) {
    return websiteAuditResultSchema.parse({
      requestedUrl: url, finalUrl: url, status: "unavailable", httpStatus: null, score: 0,
      checks: [{ code: "fetch", label: "Página acessível", passed: false, severity: "critical", detail: "A página não pôde ser carregada com segurança." }],
      extracted: {}, error: error instanceof Error ? error.message : "Falha desconhecida.", auditedAt,
    });
  }
}

