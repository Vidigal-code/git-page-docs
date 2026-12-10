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
 * Ask the name of the folder that holds the generated layouts. It is always
 * created in the folder the command was started in: left empty, or answered
 * with that folder itself, the usual name is used; a full path inside it is
 * taken as the folder it names there; anything outside it is asked for again.
 */
export async function askLayoutsDir(current: string, projectRoot: string = process.cwd()): Promise<string> {
  const defaultValue = normalizeLayoutsDir(current);
  const answer = await askText({
    message: `Layouts folder name, created in ${projectRoot.replaceAll("\\", "/")} (leave empty for "${defaultValue}"):`,
    defaultValue,
    validate: (value) => {
      const resolved = resolveProjectFolder(value, projectRoot);
      return "problem" in resolved && !resolved.usesDefault ? resolved.problem : undefined;
    },
  });
  const resolved = resolveProjectFolder(answer, projectRoot);
  return "folder" in resolved ? resolved.folder : defaultValue;
}
