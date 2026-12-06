"use client";

import type { ConfigError, LoadedDocsData } from "@/entities/docs";
import { ConfigErrorNotice, resolveConfigErrorLabels } from "@/features/config-error";
import { DocsRouteFrame, STANDALONE_LANGUAGES } from "./docs-route-frame";

interface ConfigErrorScreenProps {
  data: LoadedDocsData;
  error: ConfigError;
}

/** Shown in place of documentation whose configuration cannot be rendered. */
export function ConfigErrorScreen({ data, error }: Readonly<ConfigErrorScreenProps>) {
  return (
    <DocsRouteFrame data={data} languages={STANDALONE_LANGUAGES}>
      {({ language }) => (
        <ConfigErrorNotice error={error} labels={resolveConfigErrorLabels(data.config.site.langmenu, language)} />
      )}
    </DocsRouteFrame>
  );
}
