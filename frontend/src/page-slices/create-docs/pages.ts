import { format, root, versionPath, type Project } from "./project";

interface Route {
  id: number;
  path: Record<string, string>;
  title?: Record<string, string>;
}
interface Menu {
  id: number;
}
interface Site {
  name: string;
  defaultLanguage: string;
  defaultThemeMode: string;
  containerMode?: { defaultMode: string };
}

function routes(files: Project) {
  const config = JSON.parse(String(files[versionPath(files)]));
  const list: Route[] = config.routesMd ?? [];
  const menus: Menu[] = config.menusHeaderMd ?? [];
  return { list, menus, config };
}

export function settings(files: Project): Site {
  const site: Site = JSON.parse(String(files[root])).site;
  if (typeof site?.name !== "string" || typeof site.defaultLanguage !== "string") throw new Error("Invalid site config");
  return site;
}

export function pages(files: Project): string[] {
  const { list } = routes(files);
  const paths = list.flatMap(route => Object.values(route.path ?? {}));
  return [...new Set([...paths, ...Object.keys(files)])].filter(path => typeof files[path] === "string" && /\.md$/i.test(path));
}

export function movePage(files: Project, from: string, to: string): Project {
  const { list, menus } = routes(files);
  const find = (path: string) => list.find(item => Object.values(item.path).includes(path));
  const source = find(from);
  const target = find(to);
  if (!source || !target) throw new Error("Choose two registered pages");
  function reorder(items: Menu[]): void {
    const start = items.findIndex(item => item.id === source?.id);
    const end = items.findIndex(item => item.id === target?.id);
    if (start >= 0 && end >= 0) items.splice(end, 0, ...items.splice(start, 1));
  }
  reorder(list);
  reorder(menus);
  const key = versionPath(files);
  return { ...files, [key]: format({ ...JSON.parse(String(files[key])), routesMd: list, menusHeaderMd: menus }) };
}

function removeTranslation(route: Route, path: string, menu?: Menu): void {
  for (const [lang, file] of Object.entries(route.path)) {
    if (file !== path) continue;
    delete route.path[lang];
    if (route.title) delete route.title[lang];
    if (menu) Reflect.deleteProperty(menu, lang);
  }
}

export function removePage(files: Project, path: string): Project {
  const { list, menus, config } = routes(files);
  const route = list.find(item => Object.values(item.path).includes(path));
  if (route) {
    const menu = menus.find(item => item.id === route.id);
    removeTranslation(route, path, menu);
    if (!Object.keys(route.path).length) {
      for (const page of config.pages ?? []) {
        if (page.blocks?.some((block: { type: string; routeId: number }) => block.type === "md" && block.routeId === route.id)) {
          throw new Error("Remove the reference in page " + page.id + " before deleting this route");
        }
      }
      config.routesMd = list.filter(item => item !== route);
      config.menusHeaderMd = menus.filter(item => item !== menu);
    }
  }
  const next = { ...files, [versionPath(files)]: format(config) };
  delete next[path];
  return next;
}

export function inspect(files: Project) {
  try {
    return { site: settings(files), documents: pages(files), error: "" };
  } catch (error) {
    return { site: undefined, documents: Object.keys(files).filter(key => key.endsWith(".md")), error: String(error) };
  }
}
