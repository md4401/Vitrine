"use client";

import type { BusinessRecord } from "@/domain/business";
import type { SiteProjectRecord } from "@/domain/project";
import { Copy, ExternalLink, Plus, RefreshCw, Trash2, X } from "@/components/ui/icons";
import { Archive, ArchiveRestore } from "lucide-react";

export type ProjectListItem = SiteProjectRecord & { business: BusinessRecord };

const statusLabel: Record<SiteProjectRecord["status"], string> = {
  draft: "Rascunho",
  preview_ready: "Preview pronto",
  approved: "Aprovado",
  building: "Em produção",
  published: "Publicado",
  archived: "Arquivado",
};

type Props = {
  open: boolean;
  projects: ProjectListItem[];
  activeId: string | null;
  loading: boolean;
  error: string;
  onClose: () => void;
  onCreate: () => void;
  onOpen: (project: ProjectListItem) => void;
  onDuplicate: (project: ProjectListItem) => void;
  onArchive: (project: ProjectListItem) => void;
  onDelete: (project: ProjectListItem) => void;
  onRefresh: () => void;
};

export function ProjectDrawer({ open, projects, activeId, loading, error, onClose, onCreate, onOpen, onDuplicate, onArchive, onDelete, onRefresh }: Props) {
  if (!open) return null;

  return (
    <>
      <button className="drawer-backdrop" onClick={onClose} aria-label="Fechar projetos" />
      <aside className="project-drawer" aria-label="Projetos salvos">
        <header>
          <div><span className="eyebrow">Biblioteca</span><h2>Projetos</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Fechar"><X size={18} /></button>
        </header>
        <button className="button button-primary drawer-create" onClick={onCreate}><Plus size={15} /> Novo negócio e projeto</button>

        {loading && <div className="drawer-state"><RefreshCw className="spin" size={18} /><p>Carregando projetos…</p></div>}
        {!loading && error && <div className="drawer-state error-state"><strong>Não foi possível carregar</strong><p>{error}</p><button className="button button-ghost" onClick={onRefresh}>Tentar novamente</button></div>}
        {!loading && !error && projects.length === 0 && <div className="drawer-state"><strong>Nenhum projeto salvo</strong><p>Crie o primeiro projeto e ele aparecerá aqui.</p></div>}

        <div className="project-list">
          {projects.map((project) => (
            <article className={`project-card ${activeId === project.id ? "active" : ""}`} key={project.id}>
              <button className="project-open" onClick={() => onOpen(project)}>
                <span className="project-card-top"><strong>{project.name}</strong><i className={`status-${project.status}`}>{statusLabel[project.status]}</i></span>
                <span>{project.business.name}</span>
                <small>/p/{project.slug}</small>
              </button>
              <div className="project-actions">
                <a href={`/p/${project.slug}`} target="_blank" rel="noreferrer" aria-label="Abrir preview público"><ExternalLink size={14} /></a>
                <button onClick={() => onDuplicate(project)} aria-label="Duplicar projeto"><Copy size={14} /></button>
                <button onClick={() => onArchive(project)} aria-label={project.status === "archived" ? "Reativar projeto" : "Arquivar projeto"}>{project.status === "archived" ? <ArchiveRestore size={14} /> : <Archive size={14} />}</button>
                <button onClick={() => onDelete(project)} aria-label="Excluir projeto"><Trash2 size={14} /></button>
              </div>
            </article>
          ))}
        </div>
      </aside>
    </>
  );
}
