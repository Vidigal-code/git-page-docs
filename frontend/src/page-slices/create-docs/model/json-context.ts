import { writeJsonContexts } from "@gitpagedocs/tools/json-context";
import type { Project } from "./project";

/**
 * The documentation with the JSON context of each language written again from
 * what it holds by now, as the settings of its site ask: the file it came with
 * is replaced, and a site that turns the file off, or asks for a password,
 * gets none. Every other file is kept as it is.
 */
export async function withJsonContexts(files: Project): Promise<Project> {
  const written: Project = { ...files };
  await writeJsonContexts({
    readText: async path => {
      const body = files[path];
      return typeof body === "string" ? body : null;
    },
    writeText: async (path, text) => {
      written[path] = text;
    },
  });
  return written;
}
