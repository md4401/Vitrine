import type { BusinessData } from "./business-schema";

export type TemplateId = BusinessData["templateId"];

type Highlight = { title: string; text: string };
type Step = { title: string; text: string };
type Faq = { question: string; answer: string };

export type TemplateContent = {
  topStatus: string;
  heroTitle: string;
  heroImageLabel: string;
  heroStamp: [string, string];
  primaryAction: string;
  navAction: string;
  secondaryAction: string;
  marquee: string[];
  aboutLabel: string;
  aboutTitle: string;
  aboutFacts: [string, string][];
  highlights: Highlight[];
  servicesLabel: string;
  servicesTitle: string;
  servicesIntro: string;
  journeyLabel: string;
  journeyTitle: string;
  journeyIntro: string;
  steps: Step[];
  galleryLabel: string;
  galleryTitle: string;
  galleryItems: string[];
  faqLabel: string;
  faqTitle: string;
  faqIntro: string;
  faqs: Faq[];
  locationLabel: string;
  finalLabel: string;
  finalTitle: string;
  finalAction: string;
  footerTagline: string;
  whatsappIntent: string;
};

export type TemplateDefinition = {
  id: TemplateId;
  name: string;
  segment: string;
  description: string;
  className: string;
  content: TemplateContent;
};

const localBusinessContent: TemplateContent = {
  topStatus: "Comércio local em",
  heroTitle: "Um clássico, feito do seu jeito.",
  heroImageLabel: "foto principal",
  heroStamp: ["feito", "com cuidado"],
  primaryAction: "Falar no WhatsApp",
  navAction: "Agendar",
  secondaryAction: "Conheça os serviços",
  marquee: ["Atendimento com hora marcada", "Experiência local", "Qualidade em cada detalhe"],
  aboutLabel: "Nossa história",
  aboutTitle: "Feito por quem leva o ofício a sério.",
  aboutFacts: [["Atendimento", "personalizado"], ["Experiência", "sem pressa"]],
  highlights: [
    { title: "Qualidade de verdade", text: "Cuidado consistente em cada etapa do atendimento." },
    { title: "Feito para você", text: "Uma experiência atenta, próxima e sem pressa." },
    { title: "Ofício e experiência", text: "Técnica, repertório e atenção aos pequenos detalhes." },
  ],
  servicesLabel: "O que fazemos",
  servicesTitle: "Serviços pensados para você.",
  servicesIntro: "Escolha o que precisa e chame a gente. Ajudamos você a encontrar a melhor opção.",
  journeyLabel: "Como funciona",
  journeyTitle: "Simples do começo ao fim.",
  journeyIntro: "Sem formulários longos ou espera desnecessária. Você fala diretamente com a nossa equipe.",
  steps: [
    { title: "Escolha o serviço", text: "Veja as opções e encontre o cuidado ideal para o seu momento." },
    { title: "Chame no WhatsApp", text: "Tire dúvidas e combine o melhor dia e horário em poucos minutos." },
    { title: "Aproveite a experiência", text: "Chegue, fique à vontade e deixe o restante com a gente." },
  ],
  galleryLabel: "Por aqui",
  galleryTitle: "Um pouco do nosso espaço.",
  galleryItems: ["Ambiente", "Detalhes", "Experiência"],
  faqLabel: "Antes de vir",
  faqTitle: "Dúvidas frequentes.",
  faqIntro: "Não encontrou o que procurava? Chame no WhatsApp e respondemos rapidinho.",
  faqs: [
    { question: "Como faço para agendar?", answer: "É só clicar no botão de WhatsApp, escolher o serviço e combinar o melhor horário com a equipe." },
    { question: "Preciso marcar com antecedência?", answer: "Recomendamos reservar antes para garantir seu horário, especialmente nos dias mais movimentados." },
    { question: "Quais são as formas de pagamento?", answer: "Consulte as opções disponíveis diretamente pelo WhatsApp antes da sua visita." },
  ],
  locationLabel: "Venha nos visitar",
  finalLabel: "Vamos conversar?",
  finalTitle: "Seu próximo horário começa com um oi.",
  finalAction: "Chamar no WhatsApp",
  footerTagline: "Feito com cuidado, perto de você.",
  whatsappIntent: "gostaria de agendar um horário",
};

const saborContent: TemplateContent = {
  ...localBusinessContent,
  topStatus: "Restaurante em",
  heroTitle: "Comida que chega à mesa com história.",
  heroImageLabel: "prato da casa",
  heroStamp: ["feito", "agora"],
  primaryAction: "Reservar uma mesa",
  navAction: "Reservar",
  secondaryAction: "Ver o cardápio",
  marquee: ["Ingredientes frescos", "Receitas da casa", "Mesa boa é mesa compartilhada"],
  aboutLabel: "Da nossa cozinha",
  aboutTitle: "Receitas honestas, ingredientes bem escolhidos.",
  aboutFacts: [["Ingredientes", "sempre frescos"], ["Cozinha", "feita na casa"]],
  highlights: [
    { title: "Da estação", text: "Ingredientes escolhidos no melhor momento de cada safra." },
    { title: "Receita de casa", text: "Sabores afetivos preparados com técnica e personalidade." },
    { title: "Mesa acolhedora", text: "Serviço próximo para almoços tranquilos e noites especiais." },
  ],
  servicesLabel: "Nosso cardápio",
  servicesTitle: "Escolhas para todos os apetites.",
  servicesIntro: "Conheça os destaques da cozinha. Para o cardápio completo e restrições alimentares, fale conosco.",
  journeyLabel: "Sua experiência",
  journeyTitle: "Da reserva ao último brinde.",
  journeyIntro: "Organizamos cada detalhe para que você só precise chegar, sentar e aproveitar.",
  steps: [
    { title: "Escolha o momento", text: "Almoço, jantar ou uma ocasião especial: conte para a gente." },
    { title: "Reserve pelo WhatsApp", text: "Confirme data, horário e quantidade de pessoas rapidamente." },
    { title: "Sente-se à mesa", text: "A cozinha e o salão cuidam do restante da experiência." },
  ],
  galleryLabel: "Sabores e encontros",
  galleryTitle: "Uma prévia do que espera por você.",
  galleryItems: ["Pratos da casa", "Nosso salão", "Ingredientes"],
  faqLabel: "Planeje sua visita",
  faqTitle: "Antes de sentar à mesa.",
  faqIntro: "Reservas, grupos e restrições alimentares: tire suas dúvidas antes de chegar.",
  faqs: [
    { question: "Vocês aceitam reservas?", answer: "Sim. Envie pelo WhatsApp a data, o horário e o número de pessoas para consultar disponibilidade." },
    { question: "Há opções vegetarianas?", answer: "Temos opções para diferentes preferências. Consulte o cardápio atual e informe restrições à equipe." },
    { question: "Recebem grupos e comemorações?", answer: "Recebemos grupos mediante reserva. Fale conosco para combinarmos o formato ideal." },
  ],
  locationLabel: "Nossa mesa espera por você",
  finalLabel: "Faça sua reserva",
  finalTitle: "A próxima boa conversa começa à mesa.",
  finalAction: "Reservar pelo WhatsApp",
  footerTagline: "Cozinha local, memória à mesa.",
  whatsappIntent: "gostaria de reservar uma mesa",
};

const serenoContent: TemplateContent = {
  ...localBusinessContent,
  topStatus: "Clínica em",
  heroTitle: "Escuta, clareza e cuidado em cada etapa.",
  heroImageLabel: "equipe de cuidado",
  heroStamp: ["fale", "conosco"],
  primaryAction: "Agendar consulta",
  navAction: "Agendar",
  secondaryAction: "Ver especialidades",
  marquee: ["Atendimento humanizado", "Equipe especializada", "Cuidado integrado"],
  aboutLabel: "Nosso cuidado",
  aboutTitle: "Saúde começa com uma boa escuta.",
  aboutFacts: [["Consultas", "com tempo e atenção"], ["Cuidado", "integrado e contínuo"]],
  highlights: [
    { title: "Escuta cuidadosa", text: "Consultas conduzidas com atenção à sua história e rotina." },
    { title: "Equipe integrada", text: "Especialidades que conversam para um cuidado mais completo." },
    { title: "Orientação clara", text: "Informação acessível para decisões conscientes sobre sua saúde." },
  ],
  servicesLabel: "Especialidades",
  servicesTitle: "Cuidado completo para cada fase.",
  servicesIntro: "Conheça nossas frentes de atendimento e encontre o profissional adequado para você.",
  journeyLabel: "Sua jornada",
  journeyTitle: "Acolhimento desde o primeiro contato.",
  journeyIntro: "Nossa equipe orienta você em cada passo, do agendamento ao acompanhamento.",
  steps: [
    { title: "Conte o que precisa", text: "Fale com a recepção e receba orientação sobre a especialidade ideal." },
    { title: "Agende sua consulta", text: "Escolha entre os horários disponíveis e receba a confirmação." },
    { title: "Siga com acompanhamento", text: "Você recebe orientações claras para continuar seu cuidado." },
  ],
  galleryLabel: "Nossa estrutura",
  galleryTitle: "Um espaço tranquilo para cuidar de você.",
  galleryItems: ["Recepção", "Consultórios", "Equipe"],
  faqLabel: "Informações úteis",
  faqTitle: "Antes da consulta.",
  faqIntro: "A recepção também pode orientar sobre preparo, documentos e disponibilidade.",
  faqs: [
    { question: "Como agendo uma consulta?", answer: "Fale com a recepção pelo WhatsApp, informe a especialidade desejada e escolha um horário disponível." },
    { question: "Quais documentos devo levar?", answer: "Leve um documento com foto, carteirinha do convênio quando aplicável e exames anteriores relevantes." },
    { question: "A clínica atende convênios?", answer: "Consulte a recepção para confirmar os convênios e modalidades atendidos por cada profissional." },
  ],
  locationLabel: "Encontre a clínica",
  finalLabel: "Estamos aqui para ajudar",
  finalTitle: "Dê o primeiro passo para cuidar de você.",
  finalAction: "Falar com a recepção",
  footerTagline: "Informação clara. Cuidado humano.",
  whatsappIntent: "gostaria de agendar uma consulta",
};

const movimentoContent: TemplateContent = {
  ...localBusinessContent,
  topStatus: "Treinos e modalidades em",
  heroTitle: "Sua meta pede movimento. Comece agora.",
  heroImageLabel: "energia em treino",
  heroStamp: ["aula", "teste"],
  primaryAction: "Agendar aula experimental",
  navAction: "Começar",
  secondaryAction: "Conheça os treinos",
  marquee: ["Treino com propósito", "Evolução acompanhada", "Uma equipe que puxa junto"],
  aboutLabel: "Nosso ritmo",
  aboutTitle: "Treino bom é aquele que cabe na sua vida.",
  aboutFacts: [["Planos", "para diferentes metas"], ["Equipe", "presente no treino"]],
  highlights: [
    { title: "Treino orientado", text: "Profissionais por perto para ajustar técnica, carga e evolução." },
    { title: "Ritmo possível", text: "Programas adaptáveis ao seu momento e à sua experiência." },
    { title: "Energia coletiva", text: "Um ambiente que incentiva sem transformar treino em competição." },
  ],
  servicesLabel: "Modalidades",
  servicesTitle: "Encontre o treino que move você.",
  servicesIntro: "Força, condicionamento ou mobilidade: combine modalidades e construa uma rotina consistente.",
  journeyLabel: "Primeiro passo",
  journeyTitle: "Comece com direção.",
  journeyIntro: "Você conhece o espaço, conversa sobre suas metas e experimenta o treino antes de decidir.",
  steps: [
    { title: "Conte sua meta", text: "Fale sobre rotina, experiência e o que você quer conquistar." },
    { title: "Faça uma aula teste", text: "Conheça a equipe, a estrutura e o método na prática." },
    { title: "Monte seu plano", text: "Escolha a frequência e as modalidades que funcionam para você." },
  ],
  galleryLabel: "Dentro da arena",
  galleryTitle: "Estrutura feita para colocar você em movimento.",
  galleryItems: ["Área de força", "Aulas coletivas", "Equipe em ação"],
  faqLabel: "Antes do primeiro treino",
  faqTitle: "Chegue preparado.",
  faqIntro: "Quer saber sobre planos, horários ou nível de condicionamento? Fale com a equipe.",
  faqs: [
    { question: "Posso fazer uma aula experimental?", answer: "Sim. Agende pelo WhatsApp para conhecer a estrutura e experimentar uma modalidade." },
    { question: "Preciso já ter experiência?", answer: "Não. Os treinos são adaptados ao seu nível e você recebe orientação desde o início." },
    { question: "Quais são os planos disponíveis?", answer: "Os planos variam por frequência e modalidade. A equipe indica a melhor opção para sua rotina." },
  ],
  locationLabel: "Venha sentir o ritmo",
  finalLabel: "Sua primeira repetição",
  finalTitle: "Não espere motivação. Crie movimento.",
  finalAction: "Agendar aula teste",
  footerTagline: "Movimento consistente muda tudo.",
  whatsappIntent: "gostaria de agendar uma aula experimental",
};

const oficinaContent: TemplateContent = {
  ...localBusinessContent,
  topStatus: "Oficina em",
  heroTitle: "Diagnóstico claro. Serviço bem executado.",
  heroImageLabel: "oficina em ação",
  heroStamp: ["orçamento", "rápido"],
  primaryAction: "Pedir orçamento",
  navAction: "Orçamento",
  secondaryAction: "Ver serviços",
  marquee: ["Diagnóstico responsável", "Peças de procedência", "Prazo combinado é compromisso"],
  aboutLabel: "Nossa oficina",
  aboutTitle: "Confiança se constrói com transparência.",
  aboutFacts: [["Diagnóstico", "explicado sem enrolação"], ["Serviço", "com garantia e cuidado"]],
  highlights: [
    { title: "Diagnóstico preciso", text: "Investigação técnica antes de trocar qualquer componente." },
    { title: "Orçamento transparente", text: "Você entende o serviço, as peças e os custos antes de aprovar." },
    { title: "Execução garantida", text: "Processos organizados e conferência antes da entrega do veículo." },
  ],
  servicesLabel: "Serviços automotivos",
  servicesTitle: "Seu carro pronto para seguir.",
  servicesIntro: "Da manutenção preventiva ao diagnóstico eletrônico, cuidamos do que mantém você em movimento.",
  journeyLabel: "Na oficina",
  journeyTitle: "Você acompanha cada decisão.",
  journeyIntro: "Nada é feito no escuro: avaliamos, explicamos e só começamos depois da sua aprovação.",
  steps: [
    { title: "Descreva o problema", text: "Envie pelo WhatsApp os sintomas do veículo e combine a avaliação." },
    { title: "Receba o diagnóstico", text: "Nossa equipe identifica a causa e apresenta o orçamento detalhado." },
    { title: "Autorize o serviço", text: "Executamos o combinado e mantemos você informado até a entrega." },
  ],
  galleryLabel: "Dentro do box",
  galleryTitle: "Estrutura, processo e cuidado técnico.",
  galleryItems: ["Diagnóstico", "Equipe técnica", "Entrega revisada"],
  faqLabel: "Antes de trazer o carro",
  faqTitle: "Dúvidas de quem dirige.",
  faqIntro: "Conte o que está acontecendo com o veículo e nossa equipe orienta o próximo passo.",
  faqs: [
    { question: "Preciso agendar a avaliação?", answer: "O agendamento ajuda a reduzir a espera. Fale pelo WhatsApp e combine o melhor horário." },
    { question: "O orçamento tem custo?", answer: "A política pode variar conforme o diagnóstico necessário. Consulte a equipe antes de levar o veículo." },
    { question: "Os serviços têm garantia?", answer: "Sim, conforme o tipo de serviço e as peças utilizadas. Os detalhes constam na ordem de serviço." },
  ],
  locationLabel: "Traga seu veículo",
  finalLabel: "Seu carro precisa de atenção?",
  finalTitle: "Conte o sintoma. A gente encontra a causa.",
  finalAction: "Pedir orçamento",
  footerTagline: "Mecânica transparente, estrada tranquila.",
  whatsappIntent: "gostaria de solicitar um orçamento para meu veículo",
};

export const templates: TemplateDefinition[] = [
  { id: "atelier", name: "Ateliê", segment: "Beleza", description: "Editorial e elegante", className: "template-atelier", content: localBusinessContent },
  { id: "pulso", name: "Pulso", segment: "Serviços", description: "Enérgico e direto", className: "template-pulso", content: { ...localBusinessContent, heroTitle: "Presença que se nota. Qualidade que fica." } },
  { id: "essencial", name: "Essencial", segment: "Local", description: "Claro e minimalista", className: "template-essencial", content: { ...localBusinessContent, heroTitle: "Seu momento, cuidado em cada detalhe." } },
  { id: "sabor", name: "Sabor", segment: "Restaurante", description: "Caloroso e gastronômico", className: "template-sabor", content: saborContent },
  { id: "sereno", name: "Sereno", segment: "Clínica", description: "Calmo e confiável", className: "template-sereno", content: serenoContent },
  { id: "movimento", name: "Movimento", segment: "Academia", description: "Atlético e energético", className: "template-movimento", content: movimentoContent },
  { id: "oficina", name: "Oficina", segment: "Automotivo", description: "Técnico e robusto", className: "template-oficina", content: oficinaContent },
];

export function getTemplate(templateId: TemplateId) {
  return templates.find((template) => template.id === templateId) ?? templates[0];
}
