import type { LoadedDocsData, ShellDocsData } from "../../model/types";

/** The part of a documentation that the screens shown in its place read: none of its pages. */
export function toShellDocsData({ config, activeVersion, activeRepository, availableLanguages, layoutsConfig, themes }: LoadedDocsData): ShellDocsData {
  return {
    config: { site: config.site, ...(config.translations && { translations: { footer: config.translations.footer } }) },
    ...(activeVersion && { activeVersion: { projectLink: activeVersion.projectLink } }),
    activeRepository,
    availableLanguages,
    layoutsConfig,
    themes,
  };
}
