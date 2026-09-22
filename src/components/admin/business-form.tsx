"use client";

import type { BusinessData, Service } from "@/lib/business-schema";
import { businessPresets, presetTemplateIds } from "@/lib/business-presets";
import { getTemplate } from "@/lib/templates";
import { Plus, Trash2 } from "@/components/ui/icons";
import { GalleryField, ImageField } from "./media-fields";

type Props = { value: BusinessData; onChange: (value: BusinessData) => void };

const categories = ["Barbearia", "Restaurante", "Clínica", "Consultório", "Salão de beleza", "Academia", "Oficina", "Outro"];
const trackedFields = new Set<keyof BusinessData>([
  "name", "category", "address", "city", "state", "country", "phone", "whatsapp", "email", "instagram",
  "facebook", "website", "googleMapsUrl", "googleRating", "googleReviewCount", "description", "shortDescription",
  "services", "openingHours", "logo", "heroImage", "photos",
]);
const verificationFields = ["name", "address", "whatsapp", "description", "services", "openingHours"] as const;

export function BusinessForm({ value, onChange }: Props) {
  function setField<K extends keyof BusinessData>(field: K, next: BusinessData[K]) {
    const updated = { ...value, [field]: next };
    if (trackedFields.has(field)) {
      updated.fieldMetadata = {
        ...value.fieldMetadata,
        [field]: { source: "manual", confidence: 1, verified: true },
      };
      if (value.source === "demo") updated.source = "manual";
    }
    onChange(updated);
  }

  function updateService(id: string, field: keyof Service, next: string) {
    setField("services", value.services.map((service) => service.id === id ? { ...service, [field]: next } : service));
  }

  function addService() {
    setField("services", [...value.services, { id: crypto.randomUUID(), name: "Novo serviço", description: "" }]);
  }

  const allCoreVerified = verificationFields.every((field) => value.fieldMetadata[field]?.verified);

  function setCoreVerification(verified: boolean) {
    const fieldMetadata = { ...value.fieldMetadata };
    for (const field of verificationFields) {
      fieldMetadata[field] = { source: value.source === "demo" ? "manual" : value.source, confidence: verified ? 1 : .5, verified };
    }
    onChange({ ...value, source: value.source === "demo" ? "manual" : value.source, fieldMetadata });
  }

  return (
    <form className="business-form" onSubmit={(event) => event.preventDefault()}>
      <fieldset className="form-section preset-section">
        <legend><span>07</span> Modelos prontos</legend>
        <p className="form-section-intro">Exemplos são marcados como demonstração até você confirmar os dados.</p>
        <div className="preset-grid">
          {presetTemplateIds.map((templateId) => {
            const template = getTemplate(templateId);
            const preset = businessPresets[templateId];
            return (
              <button type="button" className={`preset-card preset-${templateId} ${value.templateId === templateId ? "selected" : ""}`} key={templateId} onClick={() => preset && onChange(structuredClone(preset))}>
                <span className="preset-swatch" />
                <span><strong>{template.segment}</strong><small>{template.name} · {template.description}</small></span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="form-section">
        <legend><span>01</span> Identidade</legend>
        <label className="field"><span>Nome do comércio</span><input value={value.name} onChange={(event) => setField("name", event.target.value)} /></label>
        <div className="field-grid">
          <label className="field"><span>Categoria principal</span><input list="categories" value={value.category} onChange={(event) => setField("category", event.target.value)} /><datalist id="categories">{categories.map((category) => <option key={category} value={category} />)}</datalist></label>
          <label className="field"><span>Categorias adicionais</span><input value={value.categories.join(", ")} onChange={(event) => setField("categories", event.target.value.split(",").map((item) => item.trim()).filter(Boolean))} placeholder="Café, almoço, delivery" /></label>
        </div>
        <label className="field"><span>Descrição curta</span><input value={value.shortDescription} onChange={(event) => setField("shortDescription", event.target.value)} maxLength={500} /></label>
        <label className="field"><span>Descrição completa</span><textarea rows={4} value={value.description} onChange={(event) => setField("description", event.target.value)} maxLength={3000} /><small className="character-count">{value.description.length}/3000</small></label>
      </fieldset>

      <fieldset className="form-section">
        <legend><span>02</span> Contato e localização</legend>
        <label className="field"><span>Endereço</span><input value={value.address} onChange={(event) => setField("address", event.target.value)} placeholder="Rua, número — bairro" /></label>
        <div className="field-grid">
          <label className="field"><span>Cidade</span><input value={value.city} onChange={(event) => setField("city", event.target.value)} /></label>
          <label className="field"><span>Estado</span><input value={value.state} onChange={(event) => setField("state", event.target.value)} placeholder="SP" /></label>
        </div>
        <label className="field"><span>País</span><input value={value.country} onChange={(event) => setField("country", event.target.value)} /></label>
        <div className="field-grid">
          <label className="field"><span>Telefone</span><input type="tel" value={value.phone} onChange={(event) => setField("phone", event.target.value)} /></label>
          <label className="field"><span>WhatsApp</span><input type="tel" value={value.whatsapp} onChange={(event) => setField("whatsapp", event.target.value)} placeholder="5511999999999" /></label>
        </div>
        <label className="field"><span>E-mail</span><input type="email" value={value.email} onChange={(event) => setField("email", event.target.value)} /></label>
        <label className="field"><span>Site atual</span><input type="url" value={value.website} onChange={(event) => setField("website", event.target.value)} placeholder="https://" /></label>
        <div className="field-grid">
          <label className="field"><span>Instagram</span><input value={value.instagram} onChange={(event) => setField("instagram", event.target.value)} placeholder="@seunegocio" /></label>
          <label className="field"><span>Facebook</span><input type="url" value={value.facebook} onChange={(event) => setField("facebook", event.target.value)} placeholder="https://" /></label>
        </div>
        <label className="field"><span>Link do Google Maps</span><input type="url" value={value.googleMapsUrl} onChange={(event) => setField("googleMapsUrl", event.target.value)} placeholder="https://maps.google.com/..." /></label>
        <div className="field-grid">
          <label className="field"><span>Latitude</span><input type="number" step="any" value={value.latitude ?? ""} onChange={(event) => setField("latitude", event.target.value === "" ? null : Number(event.target.value))} /></label>
          <label className="field"><span>Longitude</span><input type="number" step="any" value={value.longitude ?? ""} onChange={(event) => setField("longitude", event.target.value === "" ? null : Number(event.target.value))} /></label>
        </div>
        <div className="field-grid">
          <label className="field"><span>Nota Google</span><input type="number" min="0" max="5" step="0.1" value={value.googleRating ?? ""} onChange={(event) => setField("googleRating", event.target.value === "" ? null : Number(event.target.value))} /></label>
          <label className="field"><span>Total de avaliações</span><input type="number" min="0" value={value.googleReviewCount ?? ""} onChange={(event) => setField("googleReviewCount", event.target.value === "" ? null : Number(event.target.value))} /></label>
        </div>
      </fieldset>

      <fieldset className="form-section">
        <legend><span>03</span> Serviços e horários</legend>
        <div className="service-editor-list">
          {value.services.map((service, index) => (
            <div className="service-editor" key={service.id}>
              <div className="service-index">{String(index + 1).padStart(2, "0")}</div>
              <div className="service-fields"><input aria-label={`Nome do serviço ${index + 1}`} value={service.name} onChange={(event) => updateService(service.id, "name", event.target.value)} /><input aria-label={`Descrição do serviço ${index + 1}`} value={service.description} onChange={(event) => updateService(service.id, "description", event.target.value)} /></div>
              <button type="button" className="icon-button subtle" onClick={() => setField("services", value.services.filter((item) => item.id !== service.id))} aria-label="Excluir serviço" disabled={value.services.length === 1}><Trash2 size={15} /></button>
            </div>
          ))}
        </div>
        <button type="button" className="button button-ghost add-service" onClick={addService}><Plus size={15} /> Adicionar serviço</button>
        <div className="hours-editor">
          {value.openingHours.map((item, index) => (
            <div className="hours-row" key={`${item.day}-${index}`}>
              <input aria-label={`Dias ${index + 1}`} value={item.day} onChange={(event) => { const hours = [...value.openingHours]; hours[index] = { ...item, day: event.target.value }; setField("openingHours", hours); }} />
              <input aria-label={`Horário ${index + 1}`} value={item.value} onChange={(event) => { const hours = [...value.openingHours]; hours[index] = { ...item, value: event.target.value }; setField("openingHours", hours); }} />
              <button type="button" className="icon-button subtle" onClick={() => setField("openingHours", value.openingHours.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Excluir horário ${index + 1}`}><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
        <button type="button" className="button button-ghost add-service" onClick={() => setField("openingHours", [...value.openingHours, { day: "Seg — Sex", value: "09h — 18h" }])}><Plus size={15} /> Adicionar horário</button>
      </fieldset>

      <fieldset className="form-section">
        <legend><span>04</span> Imagens</legend>
        <ImageField label="Logo" value={value.logo} onChange={(url) => setField("logo", url)} hint="Upload para o bucket business-media ou use uma URL pública." />
        <ImageField label="Imagem principal" value={value.heroImage} onChange={(url) => setField("heroImage", url)} />
        <GalleryField value={value.photos} onChange={(photos) => setField("photos", photos)} />
      </fieldset>

      <fieldset className="form-section">
        <legend><span>05</span> Qualidade dos dados</legend>
        <label className="field"><span>Origem principal</span><select value={value.source} onChange={(event) => onChange({ ...value, source: event.target.value as BusinessData["source"] })}><option value="manual">Informado manualmente</option><option value="google_places">Google Places</option><option value="website">Site oficial</option><option value="instagram">Instagram</option><option value="facebook">Facebook</option><option value="ai_generated">Gerado por IA</option><option value="imported">Importado</option><option value="demo">Demonstração</option><option value="unknown">Desconhecido</option></select></label>
        <label className="verification-control"><input type="checkbox" checked={allCoreVerified} onChange={(event) => setCoreVerification(event.target.checked)} /><span><strong>Dados essenciais conferidos</strong><small>Confirma nome, endereço, contato, descrição, serviços e horários.</small></span></label>
        <label className="verification-control"><input type="checkbox" checked={value.fieldMetadata.templateCopy?.verified === true} onChange={(event) => onChange({ ...value, fieldMetadata: { ...value.fieldMetadata, templateCopy: { source: "manual", confidence: event.target.checked ? 1 : .5, verified: event.target.checked } } })} /><span><strong>Textos editoriais aprovados</strong><small>Confirma diferenciais, chamadas, perguntas frequentes e demais sugestões do template.</small></span></label>
        <div className="evidence-list">
          {verificationFields.map((field) => <span key={field} className={value.fieldMetadata[field]?.verified ? "verified" : "unverified"}>{field} · {value.fieldMetadata[field]?.verified ? "verificado" : "revisar"}</span>)}
        </div>
      </fieldset>

      <fieldset className="form-section style-section">
        <legend><span>06</span> Direção visual</legend>
        <div className="style-options" role="radiogroup" aria-label="Estilo visual">
          {(["acolhedor", "ousado", "sofisticado"] as const).map((style) => <button type="button" role="radio" aria-checked={value.style === style} className={`style-pill ${value.style === style ? "selected" : ""}`} key={style} onClick={() => setField("style", style)}>{style}</button>)}
        </div>
        <label className="color-field"><span>Cor da marca</span><div className="color-control"><input type="color" value={value.primaryColor} onChange={(event) => setField("primaryColor", event.target.value)} /><input value={value.primaryColor.toUpperCase()} onChange={(event) => /^#[0-9a-fA-F]{0,6}$/.test(event.target.value) && setField("primaryColor", event.target.value)} aria-label="Código hexadecimal da cor" /></div></label>
      </fieldset>
    </form>
  );
}
