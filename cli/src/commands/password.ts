import { NodeCryptoService, deriveDocAccessKeys } from "@gitpagedocs/tools";
import { type CliContext, runLogger } from "../context";
import { UsageError } from "../errors";
import { type ProjectOptions, openProject, siteFolders } from "../flows/project";
import { SiteConfig } from "../site/site-config";

const MIN_PASSWORD_LENGTH = 4;

/**
 * `gitpagedocs password`: makes the site ask for a password before it shows
 * the documentation. Two keys are made from the password: the public one goes
 * to the site configuration, the private one is shown once for the person to
 * keep. The password itself is never written.
 */
export async function runPassword(context: CliContext, options: ProjectOptions): Promise<void> {
  if (!context.terminal) throw new UsageError('"gitpagedocs password" asks for the password, so it needs a terminal.');
  const run = await openProject(context, options);
  const { docsFolder } = await siteFolders(context, run, options);
  const siteConfig = new SiteConfig(context.cwd, docsFolder);
  const file = await siteConfig.read();
  if (!file) throw new UsageError(`There is no site in ${docsFolder}/ yet: run "gitpagedocs" first.`);

  const password = await context.prompter.secret({
    message: "Documentation password:",
    validate: (value) => (value.trim().length >= MIN_PASSWORD_LENGTH ? undefined : `Use at least ${MIN_PASSWORD_LENGTH} characters.`),
  });
  const repeated = await context.prompter.secret({ message: "Confirm the password:" });
  if (password !== repeated) throw new UsageError("The two passwords are not the same: nothing was changed.");

  const { privateKey, publicKey } = await deriveDocAccessKeys(password, new NodeCryptoService());
  await siteConfig.writeSite(file, { docsAccess: { enabled: true, publicKey } });
  runLogger(context, run.config).info("documentation protected", { project: run.settings.project, file: file.relativePath });
  context.out.line(
    [
      "",
      `  ${file.relativePath} now asks for the password before it shows the documentation.`,
      "",
      "  Private key (keep it somewhere safe: it opens the documentation too):",
      "",
      `    ${privateKey}`,
      "",
      "  Readers get in with the password or with this key.",
      `  To remove the protection, set site.docsAccess.enabled to false in ${file.relativePath}.`,
      "",
    ].join("\n"),
  );
}
