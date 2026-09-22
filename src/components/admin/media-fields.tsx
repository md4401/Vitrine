"use client";

import { useId, useState } from "react";
import { ImagePlus, Loader2, Plus, Trash2 } from "@/components/ui/icons";

type ImageFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
};

async function uploadImage(file: File) {
  const form = new FormData();
  form.set("file", file);
  const response = await fetch("/api/uploads", { method: "POST", body: form });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Falha no envio da imagem.");
  return result.url as string;
}

export function ImageField({ label, value, onChange, hint }: ImageFieldProps) {
  const id = useId();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleFile(file?: File) {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      onChange(await uploadImage(file));
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Falha no envio da imagem.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="media-field">
      <span>{label}</span>
      <div className="media-row">
        <input value={value} onChange={(event) => onChange(event.target.value)} placeholder="https://..." aria-label={`${label} por URL`} />
        <label className="media-upload" htmlFor={id} aria-label={`Enviar ${label.toLowerCase()}`}>
          {loading ? <Loader2 className="spin" size={15} /> : <ImagePlus size={15} />}
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => handleFile(event.target.files?.[0])} disabled={loading} />
        </label>
      </div>
      {hint && <small>{hint}</small>}
      {error && <small className="field-error">{error}</small>}
    </div>
  );
}

export function GalleryField({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  const id = useId();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function addUrl() {
    try {
      const normalized = new URL(url).toString();
      onChange([...value, normalized]);
      setUrl("");
      setError("");
    } catch {
      setError("Informe uma URL completa e válida.");
    }
  }

  async function addFile(file?: File) {
    if (!file) return;
    setLoading(true);
    setError("");
    try {
      onChange([...value, await uploadImage(file)]);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Falha no envio da imagem.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="gallery-editor">
      <span>Galeria</span>
      {value.length > 0 && (
        <div className="gallery-file-list">
          {value.map((photo, index) => (
            <div key={`${photo}-${index}`}><span>Foto {index + 1}</span><small>{photo}</small><button type="button" onClick={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remover foto ${index + 1}`}><Trash2 size={13} /></button></div>
          ))}
        </div>
      )}
      <div className="gallery-add-row">
        <input value={url} onChange={(event) => setUrl(event.target.value)} placeholder="Cole uma URL de imagem" aria-label="URL da foto" />
        <button type="button" onClick={addUrl} disabled={!url}><Plus size={14} /></button>
        <label htmlFor={id} className="media-upload" aria-label="Enviar foto para galeria">
          {loading ? <Loader2 className="spin" size={15} /> : <ImagePlus size={15} />}
          <input id={id} type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={(event) => addFile(event.target.files?.[0])} disabled={loading} />
        </label>
      </div>
      {error && <small className="field-error">{error}</small>}
    </div>
  );
}
