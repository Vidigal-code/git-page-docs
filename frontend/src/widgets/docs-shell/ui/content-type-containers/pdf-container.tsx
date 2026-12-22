"use client";

import type { ReactNode } from "react";
import type { LanguageCode, PdfOptions, SiteConfig } from "@/entities/docs";
import { FiDownload } from "@react-icons/all-files/fi/FiDownload";
import { FiExternalLink } from "@react-icons/all-files/fi/FiExternalLink";
import { resolveControlIcon, type ControlIconSettings } from "@/shared/lib/icons/resolve-control-icon";
import { ControlIcon, type ControlIconConfig } from "@/shared/ui/control-icon";
import { PdfLoading, PdfPages } from "@/features/pdf-pages";
import { useMediaQuery } from "@/shared/lib/use-media-query";
import { ActionBar, ActionButton } from "@/shared/ui/action-bar";
import { resolvePdfSource } from "../../model/pdf-source";
import { usePdfDocument } from "../../model/use-pdf-document";
import { usePdfActions } from "../../model/use-pdf-actions";
import { resolvePdfLabels, type PdfLabels } from "../../model/pdf-labels";
import type { RouteContainerFrameProps } from "./container-wrapper-props";
import { resolveContentHeaderText } from "./content-header-text";
import { MediaCard } from "./route-content-frame";
import styles from "./pdf-container.module.css";
import shellStyles from "../../docs-shell.module.css";

interface PdfContainerProps extends RouteContainerFrameProps {
  pathPdf: string;
  language: LanguageCode;
  isDarkMode?: boolean;
  sitePdf?: PdfOptions;
  siteIconSettings?: ControlIconSettings;
  langmenu?: SiteConfig["langmenu"];
}

/** Where the reader of the browser does not fit, shows only the first page, or does not exist. */
const COMPACT_READER_QUERY = "(max-width: 767px), (pointer: coarse)";

interface PdfPreviewProps {
  document: { url: string; blob: Blob };
  title: string;
  labels: PdfLabels;
}

function PdfPreview({ document, title, labels }: Readonly<PdfPreviewProps>) {
  const isCompact = useMediaQuery(COMPACT_READER_QUERY);
  if (isCompact || navigator.pdfViewerEnabled === false) {
    return <PdfPages blob={document.blob} title={title} labels={{ pages: labels.pages, loading: labels.downloading, unavailable: labels.unavailable }} />;
  }
  return <iframe className={styles.preview} title={title} src={document.url} />;
}

interface PdfDocumentProps {
  source: string;
  title: string;
  previewEnabled: boolean;
  downloadEnabled: boolean;
  openInNewTabEnabled: boolean;
  labels: PdfLabels;
  icons: { download?: ControlIconConfig; openInNewTab?: ControlIconConfig };
}

interface PdfActionProps {
  label: string;
  /** The icon of the site for this action; without one the action is a button with its name. */
  icon?: ControlIconConfig;
  fallback: ReactNode;
  busy: boolean;
  onClick: () => void;
}

function PdfAction({ label, icon, fallback, busy, onClick }: Readonly<PdfActionProps>) {
  const behavior = { onClick, disabled: busy, "aria-busy": busy };
  return icon
    ? <ActionButton label={label} {...behavior}><ControlIcon icon={icon} fallback={fallback} /></ActionButton>
    : <button type="button" className={shellStyles.button} title={label} {...behavior}>{label}</button>;
}

function PdfDocument({ source, title, previewEnabled, downloadEnabled, openInNewTabEnabled, labels, icons }: Readonly<PdfDocumentProps>) {
  const resource = usePdfDocument(source, { previewEnabled });
  const actions = usePdfActions(source, resource);
  return <>
    <ActionBar>
      {downloadEnabled && <PdfAction label={labels.download} icon={icons.download} fallback={<FiDownload aria-hidden />}
        busy={actions.downloading} onClick={() => void actions.download()} />}
      {openInNewTabEnabled && <PdfAction label={labels.openInNewTab} icon={icons.openInNewTab} fallback={<FiExternalLink aria-hidden />}
        busy={actions.opening} onClick={() => void actions.openInNewTab()} />}
    </ActionBar>
    {actions.downloadError && <p role="alert">{labels.downloadError}</p>}
    {actions.openError && <p role="alert">{labels.openError}</p>}
    {previewEnabled && resource.document && <PdfPreview document={resource.document} title={title} labels={labels} />}
    {/* A document that is only downloaded or opened elsewhere takes no place here: its button says it is busy. */}
    {previewEnabled && resource.state === "loading" && <PdfLoading label={labels.downloading} />}
    {previewEnabled && resource.state === "error" && <output>{labels.unavailable}</output>}
  </>;
}

export function PdfContainer(props: Readonly<PdfContainerProps>) {
  const { pathPdf, language, config, isDarkMode = false, sitePdf } = props;
  if (sitePdf?.enabled === false) return null;
  const previewEnabled = config?.pdf?.previewEnabled ?? sitePdf?.previewEnabled ?? true;
  const downloadEnabled = config?.pdf?.downloadEnabled ?? sitePdf?.downloadEnabled ?? true;
  const openInNewTabEnabled = config?.pdf?.openInNewTabEnabled ?? sitePdf?.openInNewTabEnabled ?? true;
  const header = resolveContentHeaderText(config, language, isDarkMode);
  const labels = resolvePdfLabels(props.langmenu, language);
  const source = resolvePdfSource(pathPdf);
  const mode = isDarkMode ? "dark" : "light";
  const icons = {
    download: resolveControlIcon(props.siteIconSettings, { name: "PdfDownload", mode }),
    openInNewTab: resolveControlIcon(props.siteIconSettings, { name: "PdfOpenInNewTab", mode }),
  };
  if (!source) {
    return <MediaCard frame={props} header={header}><output>{labels.unavailable}</output></MediaCard>;
  }
  return (
    <MediaCard frame={props} header={header}>
      <PdfDocument
        key={`${source}:${previewEnabled}`}
        source={source}
        title={header.title?.trim() || labels.title}
        previewEnabled={previewEnabled}
        downloadEnabled={downloadEnabled}
        openInNewTabEnabled={openInNewTabEnabled}
        labels={labels}
        icons={icons}
      />
    </MediaCard>
  );
}
