import type { Project } from "./types.ts";

/**
 * Projetos na ordem de relevância da coleção.
 *
 * metric aceita um indicador de resultado somente com a fonte da medição:
 * { text: { "pt-br": "...", en: "...", es: "..." }, source: "origem e período" }.
 */
export const projects: readonly Project[] = [
  {
    id: "p1", slug: "assinatura-eletronica", year: 2023, featured: true,
    categories: ["docs"],
    stack: ["Node.js", "React", "PostgreSQL", "AWS S3"],
    metric: null,
  },
  {
    id: "p16", slug: "dashboard-executivo", year: 2023, featured: true,
    categories: ["data"],
    stack: ["React", "Python", "PostgreSQL", "Chart.js"],
    metric: null,
  },
  {
    id: "p26", slug: "documentos-ia-ocr", year: 2023, featured: true,
    categories: ["ai", "docs"],
    stack: ["Python", "React", "PostgreSQL", "Tesseract OCR"],
    metric: null,
  },
  {
    id: "p19", slug: "autenticacao-controle-acesso", year: 2022, featured: true,
    categories: ["security"],
    stack: ["Node.js", "React", "PostgreSQL", "OAuth2"],
    metric: null,
  },
  {
    id: "p9", slug: "contratos-digitais", year: 2023, featured: false,
    categories: ["docs", "enterprise"],
    stack: ["React", "Node.js", "SQL Server", "PDF.js"],
    metric: null,
  },
  {
    id: "p18", slug: "monitoramento-operacional", year: 2023, featured: false,
    categories: ["data", "ai"],
    stack: ["Node.js", "React", "MongoDB", "WebSocket"],
    metric: null,
  },
  {
    id: "p20", slug: "integracoes-apis-nuvem", year: 2023, featured: false,
    categories: ["security"],
    stack: ["Node.js", "Python", "REST/GraphQL", "OAuth2"],
    metric: null,
  },
  {
    id: "p4", slug: "ecommerce", year: 2021, featured: false,
    categories: ["web"],
    stack: ["React", "Node.js", "MongoDB", "Stripe"],
    metric: null,
  },
  {
    id: "p23", slug: "erp", year: 2022, featured: false,
    categories: ["enterprise"],
    stack: ["React", "Node.js", "SQL Server", "Docker"],
    metric: null,
  },
  {
    id: "p17", slug: "business-intelligence", year: 2022, featured: false,
    categories: ["data"],
    stack: ["Python", "React", "PostgreSQL", "Apache Spark"],
    metric: null,
  },
  {
    id: "p5", slug: "automacao-processos", year: 2023, featured: false,
    categories: ["ai", "enterprise"],
    stack: ["Node.js", "Python", "SQL", "RPA"],
    metric: null,
  },
  {
    id: "p21", slug: "ia-automacao", year: 2023, featured: false,
    categories: ["ai", "docs"],
    stack: ["Python", "TensorFlow", "Node.js", "OpenAI API"],
    metric: null,
  },
  {
    id: "p8", slug: "biblioteca-digital-corporativa", year: 2021, featured: false,
    categories: ["docs"],
    stack: ["React", "Node.js", "MongoDB", "ElasticSearch"],
    metric: null,
  },
  {
    id: "p11", slug: "gestao-projetos-equipes", year: 2023, featured: false,
    categories: ["enterprise"],
    stack: ["Vue.js", "Node.js", "MongoDB", "WebSocket"],
    metric: null,
  },
  {
    id: "p22", slug: "crm", year: 2022, featured: false,
    categories: ["enterprise"],
    stack: ["React", "Node.js", "PostgreSQL", "Email API"],
    metric: null,
  },
  {
    id: "p10", slug: "gestao-financeira", year: 2022, featured: false,
    categories: ["enterprise"],
    stack: ["React", "Python", "PostgreSQL"],
    metric: null,
  },
  {
    id: "p13", slug: "help-desk", year: 2022, featured: false,
    categories: ["enterprise"],
    stack: ["Angular", "Node.js", "PostgreSQL", "Email API"],
    metric: null,
  },
  {
    id: "p15", slug: "onboarding-treinamento", year: 2023, featured: false,
    categories: ["enterprise"],
    stack: ["Vue.js", "Python", "PostgreSQL", "FFmpeg"],
    metric: null,
  },
  {
    id: "p12", slug: "estoque-logistica", year: 2021, featured: false,
    categories: ["enterprise"],
    stack: ["React", "Node.js", "MySQL", "Barcode API"],
    metric: null,
  },
  {
    id: "p6", slug: "ponto-eletronico", year: 2022, featured: false,
    categories: ["enterprise"],
    stack: ["React", "Node.js", "PostgreSQL", "GPS API"],
    metric: null,
  },
  {
    id: "p14", slug: "portal-colaboradores", year: 2021, featured: false,
    categories: ["enterprise"],
    stack: ["React", "Node.js", "MongoDB"],
    metric: null,
  },
  {
    id: "p2", slug: "assinatura-eletronica-rh", year: 2022, featured: false,
    categories: ["docs", "enterprise"],
    stack: ["TypeScript", "Vue.js", "MySQL", "JWT"],
    metric: null,
  },
  {
    id: "p24", slug: "agendamento-atendimentos", year: 2021, featured: false,
    categories: ["enterprise"],
    stack: ["Vue.js", "Node.js", "MySQL", "WhatsApp API"],
    metric: null,
  },
  {
    id: "p7", slug: "gestao-ferias", year: 2022, featured: false,
    categories: ["enterprise"],
    stack: ["Vue.js", "Node.js", "MySQL"],
    metric: null,
  },
  {
    id: "p3", slug: "websites-corporativos", year: 2022, featured: false,
    categories: ["web"],
    stack: ["HTML5", "CSS3", "JavaScript", "SEO"],
    metric: null,
  },
  {
    id: "p25", slug: "sistemas-personalizados", year: 2023, featured: false,
    categories: ["enterprise"],
    stack: ["React", "Node.js", "AWS"],
    metric: null,
  },
];
