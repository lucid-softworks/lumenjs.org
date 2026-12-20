import {
  Sun,
  Download,
  Terminal,
  FileCode,
  Blocks,
  Globe,
  ArrowDownToLine,
  FolderOpen,
  Timer,
  Database,
  Package,
  Cpu,
  Braces,
  type LucideIcon,
} from "lucide-react";

const sources = import.meta.glob<string>("./*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});
function page(group: string, slug: string, title: string, icon: LucideIcon) {
  const text = sources["./" + slug + ".md"];
  if (!text) throw new Error("Missing docs for " + slug);
  const headings = Array.from(text.matchAll(/^## (.+)$/gm), (match) => match[1]);
  return {
    group,
    slug,
    title,
    icon,
    text,
    headings,
    href: slug === "overview" ? "/docs" : "/docs/" + slug,
  };
}
export const pages = [
  page("Get started", "overview", "Welcome to Lumen", Sun),
  page("Get started", "installation", "Installation", Download),
  page("Get started", "quickstart", "Quickstart", Terminal),
  page("Runtime", "cli", "Command line", FileCode),
  page("Runtime", "modules", "Modules", Blocks),
  page("Runtime", "http", "HTTP server", Globe),
  page("Runtime", "fetch", "Fetch", ArrowDownToLine),
  page("Runtime", "files", "File I/O", FolderOpen),
  page("Runtime", "timers", "Timers", Timer),
  page("Runtime", "sqlite", "SQLite", Database),
  page("Engine & tooling", "executables", "Standalone executables", Package),
  page("Engine & tooling", "execution", "Execution tiers", Cpu),
  page("Engine & tooling", "embedding", "Embedding in Rust", Braces),
];
export type Page = (typeof pages)[number];
export function anchor(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
}
