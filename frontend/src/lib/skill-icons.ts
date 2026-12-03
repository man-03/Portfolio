/** Normalize skill labels for icon lookup (case/spacing/punctuation insensitive). */
export function normalizeSkillKey(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[._/\\|+]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Map common technology names to Simple Icons slugs.
 * Icons are loaded from the Simple Icons CDN; unknown skills use a local fallback.
 */
const SKILL_ICON_SLUGS: Record<string, string> = {
  java: "openjdk",
  openjdk: "openjdk",
  "spring boot": "springboot",
  springboot: "springboot",
  spring: "spring",
  "spring framework": "spring",
  microservices: "docker",
  microservice: "docker",
  postgresql: "postgresql",
  postgres: "postgresql",
  mysql: "mysql",
  mongodb: "mongodb",
  redis: "redis",
  kafka: "apachekafka",
  "apache kafka": "apachekafka",
  rabbitmq: "rabbitmq",
  docker: "docker",
  kubernetes: "kubernetes",
  k8s: "kubernetes",
  git: "git",
  github: "github",
  gitlab: "gitlab",
  jenkins: "jenkins",
  maven: "apachemaven",
  gradle: "gradle",
  hibernate: "hibernate",
  jpa: "hibernate",
  jwt: "jsonwebtokens",
  "json web token": "jsonwebtokens",
  "json web tokens": "jsonwebtokens",
  rest: "openapiinitiative",
  "rest api": "openapiinitiative",
  "rest apis": "openapiinitiative",
  graphql: "graphql",
  javascript: "javascript",
  typescript: "typescript",
  react: "react",
  "react js": "react",
  "react.js": "react",
  nextjs: "nextdotjs",
  "next js": "nextdotjs",
  "next.js": "nextdotjs",
  node: "nodedotjs",
  "node js": "nodedotjs",
  "node.js": "nodedotjs",
  html: "html5",
  html5: "html5",
  css: "css",
  css3: "css",
  python: "python",
  go: "go",
  golang: "go",
  rust: "rust",
  c: "c",
  "c++": "cplusplus",
  cpp: "cplusplus",
  "c#": "csharp",
  csharp: "csharp",
  ".net": "dotnet",
  dotnet: "dotnet",
  aws: "amazonwebservices",
  "amazon web services": "amazonwebservices",
  azure: "microsoftazure",
  gcp: "googlecloud",
  "google cloud": "googlecloud",
  linux: "linux",
  nginx: "nginx",
  elasticsearch: "elasticsearch",
  postman: "postman",
  swagger: "swagger",
  openapi: "openapiinitiative",
  junit: "junit5",
  "junit 5": "junit5",
  mockito: "mockito",
  intellij: "intellijidea",
  "intellij idea": "intellijidea",
  vscode: "visualstudiocode",
  "vs code": "visualstudiocode",
  "visual studio code": "visualstudiocode",
  tailwind: "tailwindcss",
  "tailwind css": "tailwindcss",
  bootstrap: "bootstrap",
  sass: "sass",
  sql: "sqlite",
  nosql: "mongodb",
  firebase: "firebase",
  supabase: "supabase",
  prisma: "prisma",
  flyway: "flyway",
  liquibase: "liquibase",
  terraform: "terraform",
  ansible: "ansible",
  prometheus: "prometheus",
  grafana: "grafana",
  "ci cd": "githubactions",
  cicd: "githubactions",
  "github actions": "githubactions",
  "apache tomcat": "apachetomcat",
  tomcat: "apachetomcat",
  servlet: "java",
  "webflux": "spring",
  "spring security": "springsecurity",
  "spring cloud": "spring",
  "spring data": "spring",
  "spring mvc": "spring",
};

export function resolveSkillIconSlug(skillName: string): string | null {
  const key = normalizeSkillKey(skillName);
  if (!key) return null;
  if (SKILL_ICON_SLUGS[key]) return SKILL_ICON_SLUGS[key];

  // Soft match: strip common suffixes like "developer", "programming"
  const stripped = key
    .replace(/\b(language|framework|database|db|developer|programming|engine|service|services)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (stripped && SKILL_ICON_SLUGS[stripped]) return SKILL_ICON_SLUGS[stripped];

  // Compact key without spaces (springboot, postgresql)
  const compact = key.replace(/\s+/g, "");
  if (SKILL_ICON_SLUGS[compact]) return SKILL_ICON_SLUGS[compact];

  return null;
}

/** Simple Icons CDN URL for a known technology slug. */
export function skillIconUrl(slug: string) {
  return `https://cdn.simpleicons.org/${encodeURIComponent(slug)}`;
}
