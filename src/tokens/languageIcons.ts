export type LanguageIconId =
  | "typescript"
  | "javascript"
  | "astro"
  | "rust"
  | "python"
  | "cplusplus"
  | "csharp"
  | "kotlin"
  | "linux"
  | "webgl"
  | "hlsl"
  | "go"
  | "shell"
  | "html"
  | "css"
  | "docker"
  | "react"
  | "svelte";

export const LANGUAGE_ICON_ASSETS: Readonly<Record<LanguageIconId, string>> = {
  typescript: "/icons/languages/typescript.svg",
  javascript: "/icons/languages/javascript.svg",
  astro: "/icons/languages/astro.svg",
  rust: "/icons/languages/rust.svg",
  python: "/icons/languages/python.svg",
  cplusplus: "/icons/languages/cplusplus.svg",
  csharp: "/icons/languages/csharp.svg",
  kotlin: "/icons/languages/kotlin.svg",
  linux: "/icons/languages/linux.svg",
  webgl: "/icons/languages/webgl.svg",
  hlsl: "/icons/languages/hlsl.svg",
  go: "/icons/languages/go.svg",
  shell: "/icons/languages/shell.svg",
  html: "/icons/languages/html.svg",
  css: "/icons/languages/css.svg",
  docker: "/icons/languages/docker.svg",
  react: "/icons/languages/react.svg",
  svelte: "/icons/languages/svelte.svg",
};

const LANGUAGE_ALIASES: Readonly<Record<string, LanguageIconId>> = {
  typescript: "typescript",
  ts: "typescript",
  javascript: "javascript",
  js: "javascript",
  astro: "astro",
  rust: "rust",
  python: "python",
  py: "python",
  "c++": "cplusplus",
  cpp: "cplusplus",
  "c++ / esp32": "cplusplus",
  "c#": "csharp",
  csharp: "csharp",
  kotlin: "kotlin",
  linux: "linux",
  webgl: "webgl",
  hlsl: "hlsl",
  glsl: "hlsl",
  shaderlab: "hlsl",
  go: "go",
  golang: "go",
  shell: "shell",
  bash: "shell",
  sh: "shell",
  html: "html",
  css: "css",
  scss: "css",
  docker: "docker",
  dockerfile: "docker",
  react: "react",
  svelte: "svelte",
};

export function resolveLanguageIconId(language: string): LanguageIconId | undefined {
  const normalized = language.trim().toLowerCase();
  return Object.hasOwn(LANGUAGE_ALIASES, normalized) ? LANGUAGE_ALIASES[normalized] : undefined;
}
