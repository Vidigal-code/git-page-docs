export type Project = Record<string, string | Uint8Array>;
export const root = "gitpagedocs/config.json";
export const version = "0.0.59";
export const folder = "gitpagedocs/docs/versions/";
export const format = (value: unknown): string => JSON.stringify(value, null, 2) + "\n";

export function versionPath(files: Project): string {
  if (files[root]) {
    const config = JSON.parse(String(files[root]));
    const versions: { id: string; path: string }[] = config.versionControl?.versions ?? [];
    const target = versions.find(entry => entry.id === config.site?.docsVersion) ?? versions[0];
    if (!target || typeof files[target.path] !== "string") throw new Error("Missing active version configuration");
    return target.path;
  }
  const path = Object.keys(files).find(key => key.startsWith(folder) && key.split("/").length === 5 && key.endsWith("/config.json"));
  if (!path) throw new Error("Missing version config.json");
  return path;
}

export function addPage(files: Project, title: string, language: string): Project {
  const slug = title.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  if (!slug || !/^[a-z]{2,3}(-\w+)?$/i.test(language)) throw new Error("Invalid title or language");
  const file = pageDirectory(files, language) + slug + ".md";
  return registerPage(files, { title, file, language, body: "# " + title + "\n" });
}

export function pageDirectory(files: Project, language: string): string {
  return versionPath(files).replace(/config\.json$/, "") + language + "/md/";
}

interface Page {
  title: string;
  file: string;
  language: string;
  body: string;
}

export function registerPage(files: Project, { title, file, language, body }: Page): Project {
  const path = versionPath(files);
  const config = JSON.parse(String(files[path]));
  if (Object.hasOwn(files, file)) throw new Error("Page already exists");
  const routes: {id: number}[] = Object.entries(config)
    .filter(([key, entries]) => key.startsWith("routes") && Array.isArray(entries))
    .flatMap(([, entries]) => entries as {id: number}[]);
  const id = routes.reduce((max, route) => Math.max(max, Number(route.id) || 0), 0) + 1;
  config.routesMd ??= [];
  config.menusHeaderMd ??= [];
  config.routesMd.push({ id, title: { [language]: title }, path: { [language]: file }, fullscreenEnabled: true });
  config.menusHeaderMd.push({ id, [language]: { title, pathClick: file } });
  return { ...files, [path]: format(config), [file]: body };
}
