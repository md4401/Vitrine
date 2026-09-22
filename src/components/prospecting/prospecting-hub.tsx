"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import Papa from "papaparse";
import {
  ArrowRight, Building2, Check, ChevronDown, Clipboard, ExternalLink, Globe2,
  Download, Inbox, Loader2, MapPin, Plus, RefreshCw, Search, ShieldCheck, Sparkles, Upload, X,
} from "lucide-react";
import type { BusinessRecord } from "@/domain/business";
import type { OutreachRecord, ProspectCandidate } from "@/domain/prospecting";
import type { SiteProjectRecord } from "@/domain/project";
import { AuthControls } from "@/components/auth/auth-controls";
import type { WebsiteAuditRecord } from "@/domain/website-audit";

type Candidate = ProspectCandidate & { qualification: { score: number; reasons: string[] } };
type ProjectItem = SiteProjectRecord & { business: BusinessRecord };
type Config = { supabaseConfigured: boolean; googlePlacesConfigured: boolean; authConfigured?: boolean; authRequired?: boolean };
type ApiPayload = {
  ok: boolean;
  error?: string;
  detail?: string;
  businesses?: BusinessRecord[];
  candidates?: Candidate[];
  projects?: ProjectItem[];
  outreach?: OutreachRecord[];
  project?: ProjectItem;
};

const leadLabels: Record<BusinessRecord["leadStatus"], string> = {
  new: "Novo", researched: "Pesquisado", qualified: "Qualificado", contacted: "Contatado",
  won: "Cliente", lost: "Sem interesse", archived: "Arquivado",
};

const queueLabels: Record<OutreachRecord["status"], string> = {
  needs_review: "Revisar", approved: "Aprovado", contacted: "Contatado", replied: "Respondeu",
  interested: "Interessado", declined: "Recusou", do_not_contact: "Não contatar",
};

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Não foi possível concluir a operação.";
}

async function jsonRequest<T extends ApiPayload>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: "no-store", ...init });
  const body = await response.json() as T;
  if (!response.ok) throw new Error(body.error || body.detail || "Não foi possível concluir a operação.");
  return body;
}

export function ProspectingHub() {
  const [businesses, setBusinesses] = useState<BusinessRecord[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [outreach, setOutreach] = useState<OutreachRecord[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [config, setConfig] = useState<Config | null>(null);
  const [activeView, setActiveView] = useState<"leads" | "queue">("leads");
  const [query, setQuery] = useState("barbearias");
  const [city, setCity] = useState("Campinas");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [workingId, setWorkingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [manualOpen, setManualOpen] = useState(false);
  const [manual, setManual] = useState({ name: "", category: "", city: "", phone: "", website: "" });
  const [leadSearch, setLeadSearch] = useState("");
  const [leadFilter, setLeadFilter] = useState<"all" | "without_site" | "qualified" | "with_preview" | "contacted">("all");
  const [auditReview, setAuditReview] = useState<{ business: BusinessRecord; audit: WebsiteAuditRecord } | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const configuration = await jsonRequest<Config & ApiPayload>("/api/config");
      setConfig(configuration);
      if (!configuration.supabaseConfigured) return;
      const [businessResult, projectResult, outreachResult] = await Promise.all([
        jsonRequest<ApiPayload>("/api/businesses"),
        jsonRequest<ApiPayload>("/api/projects"),
        jsonRequest<ApiPayload>("/api/outreach"),
      ]);
      setBusinesses(businessResult.businesses ?? []);
      setProjects(projectResult.projects ?? []);
      setOutreach(outreachResult.outreach ?? []);
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const task = window.setTimeout(() => void reload(), 0);
    return () => window.clearTimeout(task);
  }, [reload]);

  const projectByBusiness = useMemo(() => new Map(projects.map((project) => [project.businessId, project])), [projects]);
  const businessById = useMemo(() => new Map(businesses.map((business) => [business.id, business])), [businesses]);
  const stats = useMemo(() => ({
    leads: businesses.length,
    withoutSite: businesses.filter((item) => item.websiteStatus === "none").length,
    qualified: businesses.filter((item) => item.leadStatus === "qualified").length,
    previews: projects.length,
  }), [businesses, projects]);
  const visibleBusinesses = useMemo(() => businesses.filter((business) => {
    const search = leadSearch.trim().toLocaleLowerCase("pt-BR");
    const matchesSearch = !search || [business.name, business.category, business.city].some((value) => value.toLocaleLowerCase("pt-BR").includes(search));
    const matchesFilter = leadFilter === "all"
      || (leadFilter === "without_site" && business.websiteStatus === "none")
      || (leadFilter === "qualified" && business.leadStatus === "qualified")
      || (leadFilter === "with_preview" && projectByBusiness.has(business.id))
      || (leadFilter === "contacted" && business.leadStatus === "contacted");
    return matchesSearch && matchesFilter;
  }), [businesses, leadFilter, leadSearch, projectByBusiness]);

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3000);
  }

  function exportLeads() {
    const columns: Array<[string, (business: BusinessRecord) => string | number]> = [
      ["name", (item) => item.name], ["category", (item) => item.category], ["city", (item) => item.city],
      ["state", (item) => item.state], ["phone", (item) => item.phone], ["website", (item) => item.website],
      ["website_status", (item) => item.websiteStatus], ["lead_score", (item) => item.leadScore],
      ["lead_status", (item) => item.leadStatus], ["source", (item) => item.source],
    ];
    const cell = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
    const csv = [columns.map(([name]) => cell(name)).join(","), ...visibleBusinesses.map((business) => columns.map(([, read]) => cell(read(business))).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `vitrine-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showNotice(`${visibleBusinesses.length} lead(s) exportado(s).`);
  }

  async function importLeadFile(file: File) {
    setWorkingId("import-file");
    setError("");
    try {
      const rows = await new Promise<Record<string, string>[]>((resolve, reject) => {
        Papa.parse<Record<string, string>>(file, {
          header: true,
          skipEmptyLines: true,
          transformHeader: (header) => header.trim().toLocaleLowerCase("pt-BR"),
          complete: (result) => result.errors.length ? reject(new Error(result.errors[0].message)) : resolve(result.data),
          error: (cause) => reject(cause),
        });
      });
      const read = (row: Record<string, string>, ...keys: string[]) => keys.map((key) => row[key]).find(Boolean)?.trim() ?? "";
      const leads = rows.map((row) => ({
        name: read(row, "name", "nome"),
        category: read(row, "category", "categoria"),
        city: read(row, "city", "cidade"),
        state: read(row, "state", "estado", "uf"),
        phone: read(row, "phone", "telefone", "whatsapp"),
        website: read(row, "website", "site"),
      }));
      const result = await jsonRequest<ApiPayload & { duplicates?: Array<{ name: string }> }>("/api/prospects/import-file", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ leads }),
      });
      showNotice(`${result.businesses?.length ?? 0} lead(s) importado(s); ${result.duplicates?.length ?? 0} duplicado(s).`);
      await reload();
    } catch (cause) {
      setError(`Não foi possível importar o arquivo. ${errorMessage(cause)}`);
    } finally {
      setWorkingId("");
    }
  }

  async function searchProspects(event: React.FormEvent) {
    event.preventDefault();
    setSearching(true);
    setError("");
    setCandidates([]);
    setSelected([]);
    try {
      const result = await jsonRequest<ApiPayload>("/api/prospects/search", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, city, categories: [], limit: 10 }),
      });
      setCandidates(result.candidates ?? []);
      setSelected((result.candidates ?? []).filter((item) => !item.website).map((item) => item.externalId));
      if (!result.candidates?.length) showNotice("Nenhum resultado encontrado para esta pesquisa.");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setSearching(false);
    }
  }

  async function importSelected() {
    const chosen = candidates.filter((candidate) => selected.includes(candidate.externalId));
    if (!chosen.length) return;
    setWorkingId("import");
    setError("");
    try {
      const result = await jsonRequest<ApiPayload & { duplicates?: BusinessRecord[] }>("/api/prospects/import", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ candidates: chosen }),
      });
      showNotice(`${result.businesses?.length ?? 0} lead(s) adicionado(s); ${result.duplicates?.length ?? 0} já existiam.`);
      setCandidates([]);
      setSelected([]);
      await reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setWorkingId("");
    }
  }

  async function createManualLead(event: React.FormEvent) {
    event.preventDefault();
    setWorkingId("manual");
    setError("");
    try {
      const website = manual.website.trim();
      await jsonRequest<ApiPayload>("/api/businesses", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          googlePlaceId: "", name: manual.name, category: manual.category, categories: [], address: "",
          city: manual.city, state: "", country: "Brasil", latitude: null, longitude: null,
          phone: manual.phone, whatsapp: "", email: "", instagram: "", facebook: "", website,
          googleMapsUrl: "", googleRating: null, googleReviewCount: null, logo: "", heroImage: "", photos: [],
          services: [], openingHours: [], description: "", shortDescription: "",
          websiteStatus: website ? "active" : "none", leadScore: website ? 10 : 45, leadStatus: "new",
          source: "manual", lastResearchedAt: null,
          fieldMetadata: {
            name: { source: "manual", confidence: 1, verified: true },
            category: { source: "manual", confidence: 1, verified: true },
            city: { source: "manual", confidence: 1, verified: true },
          },
        }),
      });
      setManual({ name: "", category: "", city: "", phone: "", website: "" });
      setManualOpen(false);
      showNotice("Lead cadastrado.");
      await reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setWorkingId("");
    }
  }

  async function ensurePreview(business: BusinessRecord) {
    const current = projectByBusiness.get(business.id);
    if (current) return current;
    setWorkingId(`preview-${business.id}`);
    try {
      const result = await jsonRequest<ApiPayload>(`/api/prospects/${business.id}/preview`, { method: "POST" });
      if (!result.project) throw new Error("O preview não foi criado.");
      await reload();
      showNotice("Preview público criado.");
      return result.project;
    } finally {
      setWorkingId("");
    }
  }

  async function prepareContact(business: BusinessRecord) {
    setWorkingId(`contact-${business.id}`);
    setError("");
    try {
      const project = await ensurePreview(business);
      await jsonRequest<ApiPayload>("/api/outreach", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ businessId: business.id, projectId: project.id }),
      });
      showNotice("Contato preparado para revisão.");
      setActiveView("queue");
      await reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setWorkingId("");
    }
  }

  async function auditBusinessWebsite(business: BusinessRecord) {
    setWorkingId(`audit-${business.id}`);
    setError("");
    try {
      const result = await jsonRequest<ApiPayload & { audit?: WebsiteAuditRecord }>(`/api/businesses/${business.id}/audit`, { method: "POST" });
      showNotice(`Auditoria concluída: ${result.audit?.score ?? 0}/100 · ${result.audit?.status ?? "revisado"}.`);
      if (result.audit) setAuditReview({ business, audit: result.audit });
      await reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setWorkingId("");
    }
  }

  async function applyAuditEvidence() {
    if (!auditReview) return;
    const { business, audit } = auditReview;
    const description = business.description || audit.extracted.description;
    const phone = business.phone || audit.extracted.phones[0] || "";
    const email = business.email || audit.extracted.emails[0] || "";
    const observedAt = audit.auditedAt;
    const fieldMetadata = { ...business.fieldMetadata };
    if (!business.description && description) fieldMetadata.description = { source: "website", confidence: 0.9, verified: true, observedAt, note: `Aprovado após auditoria de ${audit.finalUrl}.` };
    if (!business.phone && phone) fieldMetadata.phone = { source: "website", confidence: 0.9, verified: true, observedAt };
    if (!business.email && email) fieldMetadata.email = { source: "website", confidence: 0.9, verified: true, observedAt };
    setWorkingId("apply-audit");
    try {
      await jsonRequest<ApiPayload>(`/api/businesses/${business.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...business, description, shortDescription: business.shortDescription || description.slice(0, 240), phone, email, leadStatus: "researched", lastResearchedAt: observedAt, fieldMetadata }),
      });
      setAuditReview(null);
      showNotice("Dados aprovados e aplicados ao negócio.");
      await reload();
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setWorkingId("");
    }
  }

  async function patchOutreach(item: OutreachRecord, patch: Partial<OutreachRecord>) {
    setWorkingId(item.id);
    setError("");
    try {
      await jsonRequest<ApiPayload>(`/api/outreach/${item.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch),
      });
      await reload();
      showNotice("Fila atualizada.");
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setWorkingId("");
    }
  }

  return (
    <main className="prospecting-shell">
      <header className="prospecting-topbar">
        <Link href="/" className="brand-lockup" aria-label="Vitrine — editor"><span className="brand-mark"><span /></span><span className="brand-name">vitrine</span><span className="product-badge">central de prospecção</span></Link>
        <nav className="admin-nav" aria-label="Áreas da plataforma"><Link href="/">Studio</Link><Link className="active" href="/prospeccao">Prospecção</Link></nav>
        <div className="connection-state"><span className={config?.supabaseConfigured ? "online" : "offline"} />{config?.supabaseConfigured ? "Banco conectado" : "Configuração pendente"}<AuthControls /></div>
      </header>

      <section className="prospecting-heading">
        <div><span className="eyebrow"><Sparkles size={13} /> operação assistida</span><h1>Encontre bons negócios.<br /><em>Decida com contexto.</em></h1><p>A pesquisa organiza sinais públicos, calcula a prioridade e prepara um preview. Nada é enviado sem sua revisão.</p></div>
        <div className="prospecting-stats">
          <article><strong>{stats.leads}</strong><span>leads salvos</span></article>
          <article><strong>{stats.withoutSite}</strong><span>sem site</span></article>
          <article><strong>{stats.qualified}</strong><span>qualificados</span></article>
          <article><strong>{stats.previews}</strong><span>previews</span></article>
        </div>
      </section>

      {!config?.supabaseConfigured && !loading && <div className="setup-banner"><ShieldCheck size={19} /><div><strong>Conecte o Supabase para começar</strong><p>Preencha o arquivo <code>.env.local</code> e aplique as seis migrations. A interface não cria dados simulados.</p></div></div>}
      {error && <div className="prospecting-error" role="alert"><strong>Algo precisa de atenção.</strong><span>{error}</span><button onClick={() => setError("")} aria-label="Fechar"><X size={16} /></button></div>}

      <section className="prospecting-grid">
        <aside className="search-studio">
          <div className="section-kicker"><Search size={15} /><span>Nova pesquisa</span></div>
          <form onSubmit={searchProspects}>
            <label><span>O que procurar</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex.: barbearias" required /></label>
            <label><span>Cidade</span><input value={city} onChange={(event) => setCity(event.target.value)} placeholder="Ex.: Campinas" required /></label>
            <button className="prospecting-primary" disabled={searching || !config?.supabaseConfigured || !config?.googlePlacesConfigured}>{searching ? <Loader2 className="spin" size={16} /> : <Search size={16} />}{searching ? "Pesquisando" : "Pesquisar negócios"}</button>
          </form>
          {!config?.googlePlacesConfigured && <div className="provider-note"><Globe2 size={16} /><p><strong>Google Places ainda não conectado.</strong> Adicione a chave no servidor para habilitar a pesquisa oficial.</p></div>}
          <label className={`csv-import ${!config?.supabaseConfigured ? "disabled" : ""}`}><Upload size={15} /><span>{workingId === "import-file" ? "Importando arquivo…" : "Importar CSV"}</span><input type="file" accept=".csv,text/csv" disabled={!config?.supabaseConfigured || workingId === "import-file"} onChange={(event) => { const file = event.target.files?.[0]; if (file) void importLeadFile(file); event.target.value = ""; }} /></label>
          <button className="manual-toggle" onClick={() => setManualOpen((value) => !value)}><Plus size={15} /> Cadastrar lead manualmente <ChevronDown className={manualOpen ? "rotate" : ""} size={14} /></button>
          {manualOpen && <form className="manual-form" onSubmit={createManualLead}>
            <label><span>Nome</span><input value={manual.name} onChange={(event) => setManual({ ...manual, name: event.target.value })} required /></label>
            <div className="field-pair"><label><span>Categoria</span><input value={manual.category} onChange={(event) => setManual({ ...manual, category: event.target.value })} required /></label><label><span>Cidade</span><input value={manual.city} onChange={(event) => setManual({ ...manual, city: event.target.value })} required /></label></div>
            <label><span>Telefone público</span><input value={manual.phone} onChange={(event) => setManual({ ...manual, phone: event.target.value })} /></label>
            <label><span>Site, se houver</span><input type="url" value={manual.website} onChange={(event) => setManual({ ...manual, website: event.target.value })} /></label>
            <button className="prospecting-secondary" disabled={workingId === "manual" || !config?.supabaseConfigured}>{workingId === "manual" ? <Loader2 className="spin" size={15} /> : <Check size={15} />}Salvar lead</button>
          </form>}
        </aside>

        <section className="pipeline-board">
          {candidates.length > 0 && <div className="candidate-review">
            <header><div><span className="section-kicker">Resultados da fonte</span><h2>Revise antes de importar</h2></div><button className="prospecting-primary" onClick={importSelected} disabled={!selected.length || workingId === "import"}>{workingId === "import" ? <Loader2 className="spin" size={15} /> : <Inbox size={15} />}Adicionar {selected.length}</button></header>
            <div className="candidate-list">{candidates.map((candidate) => <label className={`candidate-card ${selected.includes(candidate.externalId) ? "selected" : ""}`} key={candidate.externalId}>
              <input type="checkbox" checked={selected.includes(candidate.externalId)} onChange={() => setSelected((items) => items.includes(candidate.externalId) ? items.filter((id) => id !== candidate.externalId) : [...items, candidate.externalId])} />
              <span className="candidate-check"><Check size={12} /></span>
              <span className="candidate-copy"><strong>{candidate.name}</strong><small><MapPin size={11} />{candidate.address || candidate.city}</small><em>{candidate.website ? "Site encontrado" : "Sem site informado pela fonte"}</em></span>
              <span className="score-orbit">{candidate.qualification.score}<small>/100</small></span>
            </label>)}</div>
          </div>}

          <div className="board-tabs"><button className={activeView === "leads" ? "active" : ""} onClick={() => setActiveView("leads")}><Building2 size={15} />Leads <span>{businesses.length}</span></button><button className={activeView === "queue" ? "active" : ""} onClick={() => setActiveView("queue")}><Inbox size={15} />Fila de contatos <span>{outreach.length}</span></button><button className="refresh-board" onClick={() => void reload()} aria-label="Atualizar"><RefreshCw className={loading ? "spin" : ""} size={15} /></button></div>

          {loading && <div className="board-empty"><Loader2 className="spin" size={22} /><strong>Carregando sua operação</strong></div>}
          {!loading && activeView === "leads" && businesses.length === 0 && <div className="board-empty"><Building2 size={25} /><strong>Nenhum lead salvo</strong><p>Conecte a busca ou cadastre um comércio manualmente para iniciar o funil.</p></div>}
          {!loading && activeView === "leads" && businesses.length > 0 && <div className="lead-tools"><label><Search size={14} /><input value={leadSearch} onChange={(event) => setLeadSearch(event.target.value)} placeholder="Buscar nome, categoria ou cidade" /></label><select value={leadFilter} onChange={(event) => setLeadFilter(event.target.value as typeof leadFilter)}><option value="all">Todos os leads</option><option value="without_site">Sem site</option><option value="qualified">Qualificados</option><option value="with_preview">Com preview</option><option value="contacted">Contatados</option></select><button onClick={exportLeads}><Download size={14} />Exportar CSV</button></div>}
          {!loading && activeView === "leads" && businesses.length > 0 && visibleBusinesses.length === 0 && <div className="board-empty compact-empty"><Search size={22} /><strong>Nenhum lead neste filtro</strong><p>Altere a busca ou escolha outro filtro.</p></div>}
          {!loading && activeView === "leads" && visibleBusinesses.length > 0 && <div className="lead-table">
            <div className="lead-table-head"><span>Negócio</span><span>Sinal digital</span><span>Prioridade</span><span>Etapa</span><span>Ações</span></div>
            {visibleBusinesses.map((business) => {
              const project = projectByBusiness.get(business.id);
              return <article className="lead-row" key={business.id}>
                <div className="lead-identity"><span className="lead-avatar">{business.name.slice(0, 2).toUpperCase()}</span><span><strong>{business.name}</strong><small>{business.category} · {business.city}</small></span></div>
                <div className="website-signal"><i className={`signal-${business.websiteStatus}`} />{business.websiteStatus === "none" ? "Sem site" : business.websiteStatus === "active" ? "Site encontrado" : "Não verificado"}</div>
                <div className="lead-score"><strong>{business.leadScore}</strong><span><i style={{ width: `${business.leadScore}%` }} /></span></div>
                <span className={`lead-status status-${business.leadStatus}`}>{leadLabels[business.leadStatus]}</span>
                <div className="lead-actions">
                  {business.website && <button onClick={() => void auditBusinessWebsite(business)} disabled={workingId === `audit-${business.id}`} title="Auditar site informado">{workingId === `audit-${business.id}` ? <Loader2 className="spin" size={15} /> : <ShieldCheck size={15} />}</button>}
                  {project ? <a href={`/p/${project.slug}`} target="_blank" rel="noreferrer" title="Abrir preview"><ExternalLink size={15} /></a> : <button onClick={() => void ensurePreview(business)} disabled={workingId === `preview-${business.id}`} title="Criar preview">{workingId === `preview-${business.id}` ? <Loader2 className="spin" size={15} /> : <Sparkles size={15} />}</button>}
                  <button className="advance" onClick={() => void prepareContact(business)} disabled={workingId.includes(business.id)}><span>Preparar contato</span><ArrowRight size={15} /></button>
                </div>
              </article>;
            })}
          </div>}

          {!loading && activeView === "queue" && outreach.length === 0 && <div className="board-empty"><Inbox size={25} /><strong>A fila está vazia</strong><p>Escolha um lead e prepare o contato. A mensagem ficará aqui para revisão.</p></div>}
          {!loading && activeView === "queue" && outreach.length > 0 && <div className="outreach-list">{outreach.map((item) => {
            const business = businessById.get(item.businessId);
            const project = item.projectId ? projects.find((entry) => entry.id === item.projectId) : undefined;
            return <article className="outreach-card" key={item.id}>
              <header><div><span className={`queue-status queue-${item.status}`}>{queueLabels[item.status]}</span><h3>{business?.name ?? "Negócio removido"}</h3><p>{business?.category} · {business?.city}</p></div>{project && <a href={`/p/${project.slug}`} target="_blank" rel="noreferrer">Ver preview <ExternalLink size={13} /></a>}</header>
              <textarea aria-label={`Mensagem para ${business?.name ?? "lead"}`} defaultValue={item.message} onBlur={(event) => { if (event.target.value !== item.message) void patchOutreach(item, { message: event.target.value }); }} />
              <div className="outreach-controls">
                <label><span>Canal</span><select value={item.channel} onChange={(event) => void patchOutreach(item, { channel: event.target.value as OutreachRecord["channel"] })}><option value="not_selected">Escolher</option><option value="whatsapp">WhatsApp</option><option value="email">E-mail</option><option value="instagram">Instagram</option><option value="phone">Telefone</option><option value="other">Outro</option></select></label>
                <label><span>Permissão</span><select value={item.contactPermission} onChange={(event) => void patchOutreach(item, { contactPermission: event.target.value as OutreachRecord["contactPermission"] })}><option value="unknown">Não confirmada</option><option value="granted">Autorizado</option><option value="denied">Negado</option><option value="not_applicable">Não aplicável</option></select></label>
                <button onClick={async () => { await navigator.clipboard.writeText(item.message); showNotice("Mensagem copiada; nenhum envio foi realizado."); }}><Clipboard size={14} />Copiar</button>
              </div>
              {item.channel === "whatsapp" && item.contactPermission !== "granted" && <p className="permission-warning"><ShieldCheck size={13} />O sistema não registra envio por WhatsApp sem autorização confirmada.</p>}
              <footer><button onClick={() => void patchOutreach(item, { status: "approved" })}>Aprovar texto</button><button disabled={item.channel === "whatsapp" && item.contactPermission !== "granted"} onClick={() => void patchOutreach(item, { status: "contacted" })}>Marcar contato</button><button onClick={() => void patchOutreach(item, { status: "interested" })}>Interessado</button><button onClick={() => void patchOutreach(item, { status: "declined" })}>Recusou</button><button className="danger" onClick={() => void patchOutreach(item, { status: "do_not_contact", contactPermission: "denied" })}>Não contatar</button>{workingId === item.id && <Loader2 className="spin" size={15} />}</footer>
            </article>;
          })}</div>}
        </section>
      </section>

      <div className={`prospecting-toast ${notice ? "visible" : ""}`} role="status"><Check size={15} />{notice}</div>
      {auditReview && <><button className="drawer-backdrop" onClick={() => setAuditReview(null)} aria-label="Fechar auditoria" /><aside className="audit-drawer" aria-label="Revisão da auditoria"><header><div><span className="eyebrow">Researcher · evidências</span><h2>{auditReview.business.name}</h2><p>Auditoria {auditReview.audit.score}/100 · {auditReview.audit.status}</p></div><button className="icon-button" onClick={() => setAuditReview(null)} aria-label="Fechar"><X size={18} /></button></header><div className="audit-checks">{auditReview.audit.checks.map((check) => <article className={check.passed ? "passed" : "failed"} key={check.code}><span>{check.passed ? <Check size={13} /> : <X size={13} />}</span><div><strong>{check.label}</strong><p>{check.detail}</p></div></article>)}</div><section className="audit-evidence"><span className="section-kicker">Dados encontrados</span><dl><div><dt>Título</dt><dd>{auditReview.audit.extracted.title || "Não encontrado"}</dd></div><div><dt>Descrição</dt><dd>{auditReview.audit.extracted.description || "Não encontrada"}</dd></div><div><dt>Telefones</dt><dd>{auditReview.audit.extracted.phones.join(", ") || "Não encontrados"}</dd></div><div><dt>E-mails</dt><dd>{auditReview.audit.extracted.emails.join(", ") || "Não encontrados"}</dd></div></dl></section><button className="prospecting-primary audit-apply" onClick={() => void applyAuditEvidence()} disabled={workingId === "apply-audit"}>{workingId === "apply-audit" ? <Loader2 className="spin" size={15} /> : <Check size={15} />}Aprovar e aplicar campos vazios</button><p className="audit-footnote">Campos já preenchidos não serão substituídos. Os dados aplicados ficam registrados com fonte e data.</p></aside></>}
    </main>
  );
}
