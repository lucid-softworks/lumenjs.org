export function anchor(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
}

export function sectionTitles(text: string) {
  return Array.from(text.matchAll(/^## (.+)$/gm), (match) => match[1]);
}
