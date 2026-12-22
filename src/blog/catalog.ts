const sources = import.meta.glob<string>("./*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

export const blog = {
  title: "Blog",
  slug: "blog",
  href: "/blog",
  text: "Engineering notes from the people building Lumen, a JavaScript engine and runtime written in Rust.",
};

function post(slug: string, title: string, category: string, date: string) {
  const text = sources["./" + slug + ".md"];
  if (!text) throw new Error("Missing article for " + slug);
  return { slug, title, text, category, date, href: "/blog/" + slug };
}

export const posts = [
  post("bun", "How Lumen runs Bun APIs", "Compatibility", "2026-12-22"),
  post("packages", "Inside Lumen’s package manager", "Tooling", "2026-12-22"),
  post("startup", "The functions we skip at startup", "Engine", "2026-12-22"),
  post("tiers", "One property read, three execution tiers", "Engine", "2026-12-21"),
  post("microtasks", "The promise that never printed", "Debugging", "2026-12-21"),
  post("rolldown", "Why we build the same React app twice", "Runtime", "2026-12-21"),
];
