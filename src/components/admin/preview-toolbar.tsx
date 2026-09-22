"use client";

import type { BusinessData } from "@/lib/business-schema";
import { templates, type TemplateId } from "@/lib/templates";
import { Monitor, Smartphone } from "@/components/ui/icons";

export type DeviceMode = "desktop" | "mobile";

type Props = {
  business: BusinessData;
  device: DeviceMode;
  onDeviceChange: (device: DeviceMode) => void;
  onTemplateChange: (templateId: TemplateId) => void;
};

export function PreviewToolbar({ business, device, onDeviceChange, onTemplateChange }: Props) {
  return (
    <div className="preview-toolbar">
      <div className="preview-title">
        <span className="live-dot" />
        <div><strong>Preview ao vivo</strong><small>Alterações aparecem instantaneamente</small></div>
      </div>

      <label className="template-select">
        <span>Modelo</span>
        <select value={business.templateId} onChange={(event) => onTemplateChange(event.target.value as TemplateId)} aria-label="Escolher modelo visual">
          {templates.map((template) => <option key={template.id} value={template.id}>{template.name} · {template.segment}</option>)}
        </select>
      </label>

      <div className="device-switcher" aria-label="Tamanho do preview">
        <button className={device === "desktop" ? "active" : ""} onClick={() => onDeviceChange("desktop")} aria-label="Preview desktop"><Monitor size={17} /></button>
        <button className={device === "mobile" ? "active" : ""} onClick={() => onDeviceChange("mobile")} aria-label="Preview mobile"><Smartphone size={17} /></button>
      </div>
    </div>
  );
}
