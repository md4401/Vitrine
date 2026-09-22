import { defaultBusiness, type BusinessData } from "./business-schema";
import type { TemplateId } from "./templates";

const commonHours = [
  { day: "Seg — Sex", value: "08h — 19h" },
  { day: "Sábado", value: "08h — 13h" },
  { day: "Domingo", value: "Fechado" },
];

const demoMetadata = {
  name: { source: "demo" as const, confidence: 0, verified: false },
  address: { source: "demo" as const, confidence: 0, verified: false },
  phone: { source: "demo" as const, confidence: 0, verified: false },
  whatsapp: { source: "demo" as const, confidence: 0, verified: false },
  description: { source: "demo" as const, confidence: 0, verified: false },
  services: { source: "demo" as const, confidence: 0, verified: false },
  openingHours: { source: "demo" as const, confidence: 0, verified: false },
};

export const businessPresets: Partial<Record<TemplateId, BusinessData>> = {
  sabor: {
    ...defaultBusiness,
    name: "Brasa da Vila", category: "Restaurante brasileiro", city: "Campinas, SP",
    address: "Rua das Palmeiras, 112 — Cambuí", whatsapp: "5519998765432", instagram: "@brasadavila",
    description: "Cozinha brasileira contemporânea, ingredientes frescos e receitas feitas para reunir pessoas em volta da mesa.",
    services: [
      { id: "menu-1", name: "Menu executivo", description: "Entrada, prato principal e sobremesa nos almoços da semana." },
      { id: "menu-2", name: "Jantar à la carte", description: "Receitas da casa, vinhos e pratos para compartilhar." },
      { id: "menu-3", name: "Celebrações", description: "Menus personalizados para pequenos grupos e datas especiais." },
    ],
    openingHours: [{ day: "Ter — Qui", value: "12h — 23h" }, { day: "Sex — Sáb", value: "12h — 00h" }, { day: "Domingo", value: "12h — 17h" }],
    source: "demo", fieldMetadata: demoMetadata, style: "acolhedor", primaryColor: "#D64B2A", templateId: "sabor",
  },
  sereno: {
    ...defaultBusiness,
    name: "Clínica Horizonte", category: "Clínica integrada", city: "Campinas, SP",
    address: "Av. Norte-Sul, 740 — Cambuí", whatsapp: "5519997654321", instagram: "@clinicahorizonte",
    description: "Cuidado integrado com escuta, informação clara e uma equipe preparada para acompanhar você em cada fase.",
    services: [
      { id: "care-1", name: "Clínica médica", description: "Avaliação completa, prevenção e acompanhamento contínuo." },
      { id: "care-2", name: "Nutrição", description: "Planos alimentares possíveis, personalizados para sua rotina." },
      { id: "care-3", name: "Psicologia", description: "Um espaço seguro de escuta, acolhimento e desenvolvimento." },
    ],
    openingHours: commonHours, source: "demo", fieldMetadata: demoMetadata, style: "sofisticado", primaryColor: "#317E78", templateId: "sereno",
  },
  movimento: {
    ...defaultBusiness,
    name: "Arena Norte", category: "Academia e treinamento", city: "Campinas, SP",
    address: "Rua dos Ipês, 540 — Taquaral", whatsapp: "5519996543210", instagram: "@arenanortetreino",
    description: "Treinamento inteligente, acompanhamento próximo e uma comunidade que ajuda você a construir uma rotina forte.",
    services: [
      { id: "fit-1", name: "Musculação", description: "Treinos planejados e orientação presente em todos os níveis." },
      { id: "fit-2", name: "Funcional", description: "Força, mobilidade e condicionamento em aulas dinâmicas." },
      { id: "fit-3", name: "Personal", description: "Acompanhamento individual para metas e necessidades específicas." },
    ],
    openingHours: [{ day: "Seg — Sex", value: "05h30 — 23h" }, { day: "Sábado", value: "08h — 16h" }, { day: "Domingo", value: "09h — 13h" }],
    source: "demo", fieldMetadata: demoMetadata, style: "ousado", primaryColor: "#C8F000", templateId: "movimento",
  },
  oficina: {
    ...defaultBusiness,
    name: "Oficina 42", category: "Centro automotivo", city: "Campinas, SP",
    address: "Av. Orosimbo Maia, 1420 — Centro", whatsapp: "5519995432109", instagram: "@oficina42",
    description: "Manutenção automotiva com diagnóstico responsável, orçamento transparente e serviço explicado sem complicação.",
    services: [
      { id: "auto-1", name: "Revisão preventiva", description: "Checagem completa para evitar falhas e manter a segurança." },
      { id: "auto-2", name: "Diagnóstico eletrônico", description: "Leitura precisa e investigação da causa antes do reparo." },
      { id: "auto-3", name: "Freios e suspensão", description: "Avaliação, substituição e regulagem com peças de procedência." },
    ],
    openingHours: commonHours, source: "demo", fieldMetadata: demoMetadata, style: "ousado", primaryColor: "#F2B705", templateId: "oficina",
  },
};

export const presetTemplateIds = ["sabor", "sereno", "movimento", "oficina"] as const;
