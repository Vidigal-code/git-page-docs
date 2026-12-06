import { getLangMenuLabelFromMenu } from "@/entities/docs/lib/i18n/lang-menu";
import { resolveTranslation } from "@/entities/docs/lib/i18n/resolve-translation";
import type { LoadedDocsData } from "@/entities/docs/model/types";
import { PROJECT_FOOTER_URL } from "@/shared/config/constants";
import type { FooterConfig } from "@/shared/ui/site-footer";

export function buildFooterConfigFromData(
  data: LoadedDocsData,
  language: string,
): FooterConfig {
  const site = data.config.site;
  const fallbackLinkUrl =
    data.activeVersion?.projectLink?.trim() || site.projectLink?.trim() || PROJECT_FOOTER_URL;
  return {
    projectLabel: resolveTranslation(
      data.config.translations?.footer?.footerLabel,
      language,
      getLangMenuLabelFromMenu(site.langmenu, language, "footerLabel", "Project"),
    ),
    linkName: site.footerLinkName?.trim() || "GitPageDocs",
    linkUrl: site.footerLinkUrl?.trim() || fallbackLinkUrl,
    dateMode: site.footerDateMode === "year" || site.footerDateMode === "custom" ? site.footerDateMode : "browser",
    dateCustom: site.footerDateCustom?.trim() || "",
  };
}
