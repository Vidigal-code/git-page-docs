"use client";

import type { CSSProperties } from "react";
import dynamic from "next/dynamic";
import { jsonContextAddress, type ContainerMode, type LanguageCode, type LoadedDocsData } from "@/entities/docs";
import { queryWithoutJsonContext, requestedJsonContextLanguage, requestedJsonContextView, resolveJsonContextLabels } from "@/features/json-context";
import { toFullPath } from "@/shared/lib/base-path";

// The JSON context is shown only when an address asks for it: its view is loaded then.
const JsonContextView = dynamic(
  () => import("@/features/json-context/view").then((module) => module.JsonContextView),
  { ssr: false },
);

interface DocsShellJsonContextProps {
  data: LoadedDocsData;
  /** The name of the file the address asks for. */
  fileName: string;
  /** The language being read: the one of the file, unless the address names another. */
  language: LanguageCode;
  searchParams: Pick<URLSearchParams, "get" | "toString">;
  pathname: string;
  /** What the page is drawn with: the theme, and over it what the container style sets. */
  style: CSSProperties;
  containerMode: ContainerMode;
}

/** The JSON context of the documentation, shown in place of its pages. */
export function DocsShellJsonContext({ data, fileName, language, searchParams, pathname, style, containerMode }: Readonly<DocsShellJsonContextProps>) {
  const fileLanguage = requestedJsonContextLanguage(searchParams, data.availableLanguages, language);
  return (
    <div style={style} data-container-mode={containerMode}>
      <JsonContextView
        address={jsonContextAddress(data.jsonContextFolders, fileLanguage, fileName)}
        fileName={fileName}
        backHref={`${toFullPath(pathname)}${queryWithoutJsonContext(new URLSearchParams(searchParams.toString()))}`}
        labels={resolveJsonContextLabels(data.config.site.langmenu, fileLanguage)}
        view={requestedJsonContextView(searchParams, data.config.site.jsonContext)}
      />
    </div>
  );
}
