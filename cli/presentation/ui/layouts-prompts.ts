/** Layout-related prompts: where layouts come from and where they are written. */
import { askSelect, askText } from "./clack";
import { DEFAULT_LAYOUTS_DIR, normalizeLayoutsDir } from "../../contracts/layouts-paths.mjs";
import { resolveProjectFolder } from "../../contracts/project-folder.mjs";

type LayoutsSource = "official" | "local";

/** Ask whether layouts come from the official remote source or a local folder. */
export async function askLayoutsSource(useLocal: boolean): Promise<boolean> {
  const choice = await askSelect<LayoutsSource>(
    "Layout source",
    [
      {
        value: "official",
        label: "Official layouts (remote)",
        hint: "nothing is written to your repository",
      },
      {
        value: "local",
        label: "Local layouts",
        hint: `generated into ${DEFAULT_LAYOUTS_DIR}/`,
      },
    ],
    useLocal ? "local" : "official",
  );
  return choice === "local";
}

/**
 * Ask which folder of the project should hold the generated layouts. A full
 * path inside the project is taken as the folder it names there; the project
 * folder itself and anything outside it are asked for again.
 */
export async function askLayoutsDir(current: string, projectRoot: string = process.cwd()): Promise<string> {
  const defaultValue = normalizeLayoutsDir(current);
  const answer = await askText({
    message: "Layouts folder (inside the project):",
    defaultValue,
    validate: (value) => {
      const resolved = resolveProjectFolder(value, projectRoot);
      return "problem" in resolved ? resolved.problem : undefined;
    },
  });
  const resolved = resolveProjectFolder(answer, projectRoot);
  return "folder" in resolved ? resolved.folder : defaultValue;
}
