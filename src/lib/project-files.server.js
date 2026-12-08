// Server-only: the raw source of the app's server modules, for the admin project export.
const serverModules = import.meta.glob("/src/**/*.server.js", { query: "?raw", import: "default", eager: true });

export function serverSourceFiles() {
  return Object.entries(serverModules).map(([path, text]) => ({
    path: String(path).replace(/^\//, ""),
    text: String(text),
  }));
}