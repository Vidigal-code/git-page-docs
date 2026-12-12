"use client";

import { useMemo, useReducer } from "react";
import { PROJECT_FOOTER_URL } from "@/shared/config/constants";
import { downloadTextFile } from "@/shared/lib/text-file-actions";
import { FiArrowLeft } from "@/shared/ui/fallback-icons";
import { CodeContainer, useCopyFeedback } from "@/widgets/docs-shell";
import { useStandaloneShell } from "@/widgets/search-shell-header";
import { SearchShellLayout } from "@/widgets/search-shell-layout";
import { getStudioTexts, type StudioTexts } from "../content";
import { configFile, createDraft, draftToDocument, reduceDraft, routeSnippet, sourceFile, type CodeDraft, type DraftFile } from "../model/code-draft";
import { CodeStudioForm } from "./code-studio-form";
import styles from "./code-studio.module.css";

const FIRST_LANGUAGE = "javascript";
/** Folder of the documentation the route of the example points to. */
const EXAMPLE_FOLDER = "gitpagedocs/docs/versions/0.0.1/en/code";
/** The container shows the title the user wrote. */
const PREVIEW_ROUTE = { id: 0, titleIsVisible: true } as const;
const download = (file: DraftFile) => downloadTextFile(file.text, { name: file.name, mimeType: file.mimeType });

/** The files of the draft and what to add to a site so the program becomes a page of it. */
function StudioFiles({ draft, texts }: Readonly<{ draft: CodeDraft; texts: StudioTexts }>) {
  const snippet = routeSnippet(draft, EXAMPLE_FOLDER);
  const { state, copy } = useCopyFeedback();
  const copied = state === "copied";
  return (
    <section className={styles.panel} aria-label={texts.files}>
      <h2 className={styles.sectionTitle}>{texts.files}</h2>
      <div className={styles.actions}>
        <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => download(configFile(draft))} data-testid="studio-download-config">{texts.downloadConfig}</button>
        <button type="button" className={styles.button} onClick={() => download(sourceFile(draft))} data-testid="studio-download-source">{texts.downloadSource}</button>
      </div>
      <h3 className={styles.sectionTitle}>{texts.useInSite}</h3>
      <p className={styles.hint}>{texts.useInSiteHint}</p>
      <pre className={styles.snippet} data-testid="studio-snippet"><code>{snippet}</code></pre>
      <div className={styles.actions}>
        <button type="button" className={styles.button} onClick={() => void copy(snippet)} data-testid="studio-copy-snippet">{copied ? texts.copied : texts.copy}</button>
        <output className={styles.visuallyHidden} aria-live="polite">{copied ? texts.copied : ""}</output>
      </div>
    </section>
  );
}

/** A page of its own where a program is written from nothing and seen in the code container as it is written. */
export function CodeStudioPage() {
  const { siteConfig, language, mode, activeTheme, activeThemeId, cssVars, basePath, header } = useStandaloneShell();
  const [draft, dispatch] = useReducer(reduceDraft, FIRST_LANGUAGE, createDraft);
  const document = useMemo(() => draftToDocument(draft), [draft]);
  const texts = getStudioTexts(language);

  return (
    <SearchShellLayout header={header} footerEnabled projectFooterUrl={PROJECT_FOOTER_URL} language={language} style={cssVars} theme={activeTheme} backgroundEffects={siteConfig?.backgroundEffects} siteConfig={siteConfig ?? undefined}>
      <div className={styles.page} data-testid="code-studio">
        <header className={styles.hero}>
          <a className={styles.backLink} href={basePath ? `${basePath}/` : "/"} data-testid="studio-back"><FiArrowLeft aria-hidden />{texts.backToSearch}</a>
          <h1 className={styles.title}>{texts.title}</h1>
          <p className={styles.lead}>{texts.lead}</p>
        </header>
        <div className={styles.columns}>
          <CodeStudioForm draft={draft} texts={texts} dispatch={dispatch} />
          <div className={styles.result}>
            <section className={styles.panel} aria-label={texts.preview}>
              <h2 className={styles.sectionTitle}>{texts.preview}</h2>
              <p className={styles.hint}>{texts.previewHint}</p>
              {/* A new program is a new container: nothing of the one before is kept. */}
              <CodeContainer
                key={JSON.stringify(document)}
                document={document}
                language={language}
                config={PREVIEW_ROUTE}
                langmenu={siteConfig.langmenu}
                isDarkMode={mode === "dark"}
                activeThemeId={activeThemeId}
                fullscreenCloseLabel={texts.close}
                fullscreenExpandLabel={texts.fullscreen}
              />
            </section>
            <StudioFiles draft={draft} texts={texts} />
          </div>
        </div>
      </div>
    </SearchShellLayout>
  );
}
