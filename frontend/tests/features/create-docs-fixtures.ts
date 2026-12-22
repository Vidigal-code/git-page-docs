import { blankProject, format, readConfig, root, versionPath, type JsonObject, type Project } from "@/page-slices/create-docs/model/project";

export const VERSION_FOLDER = "gitpagedocs/docs/versions/9.9.9/";
export const LANGUAGES = ["en", "pt", "es"];

/** A documentation as the official one is kept, small enough to read: one Markdown page, opened by its file. */
export function official(): Project {
  return {
    [root]: format({
      site: { name: "Official", defaultLanguage: "en", languages: { en: true, pt: true, es: true } },
      versionControl: { versions: [{ id: "9.9.9", path: `${VERSION_FOLDER}config.json` }] },
    }),
    [`${VERSION_FOLDER}config.json`]: format({
      routesMd: [{ id: 1, title: { en: "Old" }, path: { en: `${VERSION_FOLDER}en/md/old.md` } }],
      menusHeaderMd: [{ id: 1, en: { title: "Old", pathClick: `${VERSION_FOLDER}en/md/old.md` } }],
    }),
    [`${VERSION_FOLDER}en/md/old.md`]: "# Old",
    "gitpagedocs/langs/en.json": "{}",
    "gitpagedocs/icon.png": new Uint8Array([1]),
  };
}

export const blank = (): Project => blankProject(official(), "Mine");
export const versionOf = (files: Project): JsonObject => readConfig(files, versionPath(files));

/** The documentation with the configuration of its version changed. */
export function withVersion(files: Project, change: (config: JsonObject) => void): Project {
  const config = versionOf(files);
  change(config);
  return { ...files, [versionPath(files)]: format(config) };
}
