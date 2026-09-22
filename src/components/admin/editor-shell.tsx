"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BusinessForm } from "./business-form";
import { PreviewToolbar, type DeviceMode } from "./preview-toolbar";
import { ProjectDrawer, type ProjectListItem } from "./project-drawer";
import { SitePreview } from "@/components/preview/site-preview";
import { defaultBusiness, type BusinessData } from "@/lib/business-schema";
import { projectToPreview } from "@/services/transformations";
import { Check, FolderOpen, LayoutTemplate, Loader2, Save, Share2, Sparkles, WandSparkles, X } from "@/components/ui/icons";
import { History, Search } from "lucide-react";
import { AuthControls } from "@/components/auth/auth-controls";
import type { ProjectVersionRecord } from "@/domain/project";

type ApiResult = { ok: boolean; error?: string; detail?: string; project?: ProjectListItem; projects?: ProjectListItem[] };

export function EditorShell() {
  const [business, setBusiness] = useState<BusinessData>(defaultBusiness);
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState(`Site de ${defaultBusiness.name}`);
  const [device, setDevice] = useState<DeviceMode>("desktop");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [projectError, setProjectError] = useState("");
  const [actionError, setActionError] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [checkingQa, setCheckingQa] = useState(false);
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [versions, setVersions] = useState<ProjectVersionRecord[]>([]);
  const [versionsLoading, setVersionsLoading] = useState(false);

  const activeProject = projects.find((project) => project.id === activeProjectId) ?? null;

  const loadProjects = useCallback(async (selectId?: string) => {
    setLoadingProjects(true);
    setProjectError("");
    try {
      const configResponse = await fetch("/api/config", { cache: "no-store" });
      const configuration = await configResponse.json() as { supabaseConfigured?: boolean; error?: string };
      if (!configResponse.ok) throw new Error(configuration.error || "Falha ao verificar a configuração.");
      if (!configuration.supabaseConfigured) {
        setProjects([]);
        return;
      }
      const response = await fetch("/api/projects", { cache: "no-store" });
      const result = await response.json() as ApiResult;
      if (!response.ok) throw new Error(result.error || "Falha ao carregar os projetos.");
      const nextProjects = result.projects ?? [];
      setProjects(nextProjects);
      const selected = nextProjects.find((project) => project.id === selectId)
        ?? nextProjects.find((project) => project.id === activeProjectId)
        ?? nextProjects[0];
      if (selected && (!activeProjectId || selectId)) {
        setActiveProjectId(selected.id);
        setProjectName(selected.name);
        setBusiness(projectToPreview(selected));
      }
    } catch (error) {
      setProjectError(error instanceof Error ? error.message : "Falha ao carregar os projetos.");
    } finally {
      setLoadingProjects(false);
    }
  }, [activeProjectId]);

  useEffect(() => {
    const task = window.setTimeout(() => void loadProjects(), 0);
    return () => window.clearTimeout(task);
  }, [loadProjects]);

  const completion = useMemo(() => {
    const fields = [business.name, business.category, business.city, business.description];
    const completed = fields.filter((field) => field.trim().length > 2).length;
    return Math.round(((completed + Math.min(business.services.length, 3) + (business.heroImage ? 1 : 0)) / 8) * 100);
  }, [business]);

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  }

  async function saveProject() {
    setSaving(true);
    setSaved(false);
    setActionError("");
    try {
      const response = await fetch(activeProjectId ? `/api/projects/${activeProjectId}` : "/api/projects", {
        method: activeProjectId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ business, projectName }),
      });
      const result = await response.json() as ApiResult;
      if (!response.ok || !result.project) throw new Error(result.error || result.detail || "Não foi possível salvar o projeto.");
      const projectId = result.project.id;
      setActiveProjectId(projectId);
      setSaved(true);
      notify(activeProjectId ? "Alterações salvas no Supabase" : "Projeto criado no Supabase");
      await loadProjects(projectId);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Não foi possível salvar o projeto.");
    } finally {
      setSaving(false);
    }
  }

  function startNewProject() {
    setBusiness(structuredClone(defaultBusiness));
    setActiveProjectId(null);
    setProjectName(`Site de ${defaultBusiness.name}`);
    setActionError("");
    setSaved(false);
    setDrawerOpen(false);
  }

  function openProject(project: ProjectListItem) {
    setBusiness(projectToPreview(project));
    setActiveProjectId(project.id);
    setProjectName(project.name);
    setActionError("");
    setSaved(true);
    setDrawerOpen(false);
  }

  async function duplicateProject(project: ProjectListItem) {
    setProjectError("");
    try {
      const response = await fetch(`/api/projects/${project.id}/duplicate`, { method: "POST" });
      const result = await response.json() as ApiResult;
      if (!response.ok || !result.project) throw new Error(result.error || "Não foi possível duplicar o projeto.");
      notify("Projeto duplicado");
      await loadProjects(result.project.id);
      setDrawerOpen(false);
    } catch (error) {
      setProjectError(error instanceof Error ? error.message : "Não foi possível duplicar o projeto.");
    }
  }

  async function deleteProject(project: ProjectListItem) {
    if (!window.confirm(`Excluir “${project.name}”? Esta ação não pode ser desfeita.`)) return;
    try {
      const response = await fetch(`/api/projects/${project.id}`, { method: "DELETE" });
      if (!response.ok) {
        const result = await response.json() as ApiResult;
        throw new Error(result.error || "Não foi possível excluir o projeto.");
      }
      if (project.id === activeProjectId) startNewProject();
      notify("Projeto excluído");
      await loadProjects();
    } catch (error) {
      setProjectError(error instanceof Error ? error.message : "Não foi possível excluir o projeto.");
    }
  }

  async function toggleArchiveProject(project: ProjectListItem) {
    setProjectError("");
    try {
      const nextStatus = project.status === "archived" ? "draft" : "archived";
      const response = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ business: projectToPreview(project), projectName: project.name, status: nextStatus }),
      });
      const result = await response.json() as ApiResult;
      if (!response.ok) throw new Error(result.error || "Não foi possível alterar o status do projeto.");
      notify(nextStatus === "archived" ? "Projeto arquivado" : "Projeto reativado");
      await loadProjects(project.id);
    } catch (error) {
      setProjectError(error instanceof Error ? error.message : "Não foi possível alterar o status do projeto.");
    }
  }

  async function copyPublicLink() {
    if (!activeProject) return;
    const url = `${window.location.origin}/p/${activeProject.slug}`;
    await navigator.clipboard.writeText(url);
    notify("Link público copiado");
  }

  async function runQa() {
    if (!activeProject) return;
    setCheckingQa(true);
    setActionError("");
    try {
      const response = await fetch(`/api/projects/${activeProject.id}/qa`, { method: "POST" });
      const result = await response.json() as ApiResult & { qa?: { passed: boolean; score: number; issues: Array<{ message: string }> } };
      if (!response.ok || !result.qa) throw new Error(result.error || "Não foi possível revisar o projeto.");
      if (result.qa.passed) notify(`QA aprovado · ${result.qa.score}/100`);
      else setActionError(`QA ${result.qa.score}/100 — ${result.qa.issues[0]?.message ?? "O projeto ainda precisa de revisão."}`);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Não foi possível revisar o projeto.");
    } finally {
      setCheckingQa(false);
    }
  }

  async function openVersions() {
    if (!activeProject) return;
    setVersionsOpen(true);
    setVersionsLoading(true);
    setActionError("");
    try {
      const response = await fetch(`/api/projects/${activeProject.id}/versions`, { cache: "no-store" });
      const result = await response.json() as ApiResult & { versions?: ProjectVersionRecord[] };
      if (!response.ok) throw new Error(result.error || "Não foi possível carregar o histórico.");
      setVersions(result.versions ?? []);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Não foi possível carregar o histórico.");
    } finally {
      setVersionsLoading(false);
    }
  }

  async function restoreVersion(version: ProjectVersionRecord) {
    if (!activeProject || !window.confirm(`Restaurar a versão ${version.version}? O estado atual será preservado no histórico.`)) return;
    setVersionsLoading(true);
    try {
      const response = await fetch(`/api/projects/${activeProject.id}/versions/${version.version}/restore`, { method: "POST" });
      const result = await response.json() as ApiResult;
      if (!response.ok) throw new Error(result.error || "Não foi possível restaurar a versão.");
      setVersionsOpen(false);
      notify(`Versão ${version.version} restaurada`);
      await loadProjects(activeProject.id);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Não foi possível restaurar a versão.");
    } finally {
      setVersionsLoading(false);
    }
  }

  function updateBusiness(next: BusinessData) {
    if (!activeProjectId && projectName === `Site de ${business.name}`) {
      setProjectName(`Site de ${next.name}`);
    }
    setBusiness(next);
    setSaved(false);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup" aria-label="Vitrine"><span className="brand-mark"><span /></span><span className="brand-name">vitrine</span><span className="product-badge">production studio</span></div>
        <div className="pipeline" aria-label="Etapas da automação"><span className="pipeline-item active"><Sparkles size={13} /> Preview</span><span className="pipeline-line" /><span className="pipeline-item">Dados</span><span className="pipeline-line" /><span className="pipeline-item">Agentes</span><span className="pipeline-line" /><span className="pipeline-item">Publicação</span></div>
        <div className="topbar-actions">
          <Link className="button button-ghost prospecting-link" href="/prospeccao"><Search size={15} /> Prospecção</Link>
          <button className="button button-ghost projects-button" onClick={() => setDrawerOpen(true)}><FolderOpen size={15} /> Projetos <span>{projects.length}</span></button>
          {activeProject && <button className="icon-button share-button" onClick={openVersions} aria-label="Abrir histórico de versões" title="Histórico"><History size={16} /></button>}
          {activeProject && <button className="button button-ghost qa-button" onClick={runQa} disabled={checkingQa}>{checkingQa ? <Loader2 className="spin" size={15} /> : <Sparkles size={15} />} QA</button>}
          {activeProject && <button className="icon-button share-button" onClick={copyPublicLink} aria-label="Copiar link público"><Share2 size={16} /></button>}
          <AuthControls />
          <button className="button button-primary save-button" onClick={saveProject} disabled={saving}>{saving ? <Loader2 className="spin" size={16} /> : saved ? <Check size={16} /> : <Save size={16} />}{saving ? "Salvando" : saved ? "Salvo" : activeProjectId ? "Salvar alterações" : "Criar projeto"}</button>
        </div>
      </header>

      {actionError && <div className="global-error" role="alert"><strong>O projeto não foi salvo.</strong><span>{actionError}</span><button onClick={() => setActionError("")} aria-label="Fechar erro"><X size={15} /></button></div>}

      <section className="workspace">
        <aside className={`editor-panel ${panelOpen ? "editor-panel-open" : ""}`}>
          <div className="editor-heading"><div><span className="eyebrow"><WandSparkles size={13} /> {activeProject ? "editar projeto" : "novo projeto"}</span><h1>Conte sobre o comércio</h1><p>Dados confirmados viram uma prévia pública e persistente.</p></div><button className="icon-button mobile-only" onClick={() => setPanelOpen(false)} aria-label="Fechar formulário"><X size={20} /></button></div>
          <label className="project-name-field"><span>Nome interno do projeto</span><input value={projectName} onChange={(event) => { setProjectName(event.target.value); setSaved(false); }} /></label>
          <div className="completion-row"><span>Briefing</span><div className="completion-track"><span style={{ width: `${completion}%` }} /></div><strong>{completion}%</strong></div>
          <BusinessForm value={business} onChange={updateBusiness} />
        </aside>

        <section className="preview-stage">
          <PreviewToolbar business={business} device={device} onDeviceChange={setDevice} onTemplateChange={(templateId) => updateBusiness({ ...business, templateId })} />
          <div className="preview-canvas">
            <div className={`browser-frame device-${device}`}>
              <div className="browser-bar"><div className="browser-dots"><i /><i /><i /></div><div className="browser-url"><span className="lock-dot" />{activeProject ? `vitrine.site/p/${activeProject.slug}` : "preview ainda não salvo"}</div><span className="browser-menu">•••</span></div>
              <div className="preview-scroll"><SitePreview business={business} /></div>
            </div>
          </div>
          <button className="mobile-editor-trigger" onClick={() => setPanelOpen(true)}><LayoutTemplate size={17} /> Editar informações</button>
        </section>
      </section>

      {panelOpen && <button className="panel-backdrop" onClick={() => setPanelOpen(false)} aria-label="Fechar painel" />}
      <ProjectDrawer open={drawerOpen} projects={projects} activeId={activeProjectId} loading={loadingProjects} error={projectError} onClose={() => setDrawerOpen(false)} onCreate={startNewProject} onOpen={openProject} onDuplicate={duplicateProject} onArchive={toggleArchiveProject} onDelete={deleteProject} onRefresh={() => void loadProjects()} />
      {versionsOpen && <><button className="drawer-backdrop" onClick={() => setVersionsOpen(false)} aria-label="Fechar histórico" /><aside className="version-drawer" aria-label="Histórico de versões"><header><div><span className="eyebrow">Recuperação</span><h2>Versões anteriores</h2></div><button className="icon-button" onClick={() => setVersionsOpen(false)} aria-label="Fechar"><X size={18} /></button></header>{versionsLoading && <div className="drawer-state"><Loader2 className="spin" size={18} /><p>Carregando histórico…</p></div>}{!versionsLoading && versions.length === 0 && <div className="drawer-state"><History size={20} /><strong>Nenhuma versão anterior</strong><p>Uma versão será criada automaticamente após a primeira alteração salva.</p></div>}<div className="version-list">{versions.map((version) => <article key={version.id}><div><strong>Versão {version.version}</strong><span>{new Date(version.createdAt).toLocaleString("pt-BR")}</span><small>{version.name} · {version.templateId}</small></div><button className="button button-ghost" onClick={() => void restoreVersion(version)}>Restaurar</button></article>)}</div></aside></>}
      <div className={`toast ${toast ? "toast-visible" : ""}`} role="status"><Check size={16} /> {toast}</div>
    </main>
  );
}
