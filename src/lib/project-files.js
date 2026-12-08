// Every frontend source file, captured at build time, so the admin dashboard always lists
// and exports the real project — including files added after this module was written.
const srcModules = import.meta.glob(["/src/**/*.{js,jsx,css}", "!/src/**/*.server.js"], {
  query: "?raw",
  import: "default",
  eager: true,
});

// The browser bundle cannot read base44/ directly, so the server-side schemas and config
// are kept here as an exact copy for the export.
export const BASE44_FILES = [
  { path: "base44/config.jsonc", text: `{
  // Base44 project configuration
}
` },
];

let cache;

export function projectFiles() {
  if (cache) return cache;
  const src = Object.entries(srcModules).map(([path, text]) => ({
    path: String(path).replace(/^\//, ""),
    text: String(text),
  }));
  cache = [...src, ...BASE44_FILES].sort((a, b) => a.path.localeCompare(b.path));
  return cache;
}

export function folderTree(files) {
  const tree = new Map();
  for (const file of files) {
    const parts = file.path.split("/");
    const folder = parts.slice(0, -1).join("/") || "root";
    if (!tree.has(folder)) tree.set(folder, []);
    tree.get(folder).push({ name: parts[parts.length - 1], path: file.path, size: file.text.length });
  }
  return [...tree.entries()].sort((a, b) => a[0].localeCompare(b[0]));
}