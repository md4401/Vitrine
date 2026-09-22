import { beforeEach, describe, expect, it, vi } from "vitest";

const { safeFetchHtml } = vi.hoisted(() => ({ safeFetchHtml: vi.fn() }));
vi.mock("@/services/safe-web-fetch", () => ({ safeFetchHtml }));

import { auditWebsite } from "@/services/website-audit";

describe("auditoria de site", () => {
  beforeEach(() => safeFetchHtml.mockReset());

  it("classifica como ativo um site com fundamentos técnicos", async () => {
    safeFetchHtml.mockResolvedValue({
      response: new Response("", { status: 200, headers: { "content-type": "text/html" } }),
      finalUrl: "https://negocio.example/",
      html: `<!doctype html><html><head><title>Barbearia Horizonte Campinas</title><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="description" content="Barbearia local com atendimento personalizado, serviços confirmados e endereço em Campinas."><link rel="canonical" href="https://negocio.example/"></head><body><h1>Barbearia Horizonte</h1><h2>Serviços</h2><p>${"Atendimento profissional e informações do negócio. ".repeat(10)}</p><a href="tel:+5519999999999">Telefone</a><a href="mailto:contato@negocio.example">E-mail</a></body></html>`,
    });
    const result = await auditWebsite("https://negocio.example/");
    expect(result.status).toBe("active");
    expect(result.score).toBe(100);
    expect(result.extracted.phones).toContain("+5519999999999");
    expect(result.extracted.emails).toContain("contato@negocio.example");
  });

  it("registra indisponibilidade sem lançar JSON arbitrário", async () => {
    safeFetchHtml.mockResolvedValue({
      response: new Response("", { status: 503 }),
      finalUrl: "https://negocio.example/",
      html: "",
    });
    const result = await auditWebsite("https://negocio.example/");
    expect(result.status).toBe("unavailable");
    expect(result.httpStatus).toBe(503);
    expect(result.checks[0].severity).toBe("critical");
  });
});
