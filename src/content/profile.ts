import type { Profile } from "./types.ts";

export const profile: Profile = {
  name: "Agnes Millie",
  siteUrl: "https://agnesmillie.github.io/agnesmillie-portfolio/",
  basePath: "/agnesmillie-portfolio/",
  careerStart: 2016,
  copyrightYear: 2026,
  contact: {
    github: "https://github.com/AgnesMillie",
    email: null,
    linkedin: null,
    resume: null,
  },
  categories: ["docs", "web", "enterprise", "data", "security", "ai"],
  experience: [
    { id: "exp1", from: 2022, to: null },
    { id: "exp2", from: 2019, to: 2022 },
    { id: "exp3", from: 2016, to: 2019 },
  ],
  skills: [
    { id: "architecture", items: ["DDD", "SOLID", "Clean Architecture", "CQRS", "Event-Driven", { term: "scalability" }] },
    { id: "frontend", items: ["HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Angular", "Vue.js", "UX/UI Design"] },
    { id: "backend", items: ["Node.js", "Python", "Java", "REST APIs", "GraphQL", { term: "microservices" }, "Design Patterns"] },
    { id: "data", items: ["MySQL", "PostgreSQL", "SQL Server", "MongoDB", "Redis", { term: "modeling" }] },
    { id: "cloud", items: ["AWS", "Docker", "Kubernetes", "Terraform", "CI/CD", "Git", "GitHub", "Linux"] },
    { id: "security", items: ["Security by Design", "Zero Trust", "OAuth/JWT", { term: "encryption" }, "LGPD/GDPR", { term: "audit" }] },
    { id: "ai", items: ["Machine Learning", "LLMs", "RPA", { term: "automation" }, { term: "analysis" }, "Business Intelligence"] },
    { id: "leadership", items: ["Tech Leadership", "Code Review", "TDD", "Scrum", "Kanban", "Agile"] },
  ],
  certifications: [
    { name: "AWS Certified Solutions Architect", issuer: "Amazon Web Services", year: 2023, credentialUrl: null },
    { name: "Google Cloud Professional Architect", issuer: "Google Cloud", year: 2022, credentialUrl: null },
    { name: "Certified Kubernetes Administrator", issuer: "CNCF", year: 2022, credentialUrl: null },
    { name: "Cybersecurity Fundamentals", issuer: "IBM", year: 2021, credentialUrl: null },
    { name: "Node.js Application Developer", issuer: "OpenJS Foundation", year: 2021, credentialUrl: null },
    { name: "Scrum Master Certified", issuer: "Scrum Alliance", year: 2020, credentialUrl: null },
  ],
  results: ["docs", "enterprise", "data", "ai"],
};
