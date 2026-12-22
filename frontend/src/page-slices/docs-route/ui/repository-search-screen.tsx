"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FiBookOpen } from "@react-icons/all-files/fi/FiBookOpen";
import { FiEdit3 } from "@react-icons/all-files/fi/FiEdit3";
import { FiTerminal } from "@react-icons/all-files/fi/FiTerminal";
import { getLangMenuLabelFromMenu, type ShellDocsData } from "@/entities/docs";
import { RepositorySearchForm } from "@/features/repository-search-form";
import { SourceViewerLink } from "@/features/source-viewer-link";
import {
  DEFAULT_SOURCE_VIEWER_BRANCH,
  SOURCE_VIEWER_BASE_PATH,
  buildSourceViewerPath,
} from "@/entities/source-viewer";
import { CODE_STUDIO_PATH, INTRODUCTION_GUIDE_PATH, THEME_URL_PARAM } from "@/shared/config/constants";
import { trimSlashes } from "@/shared/lib/base-path";
import { EntryLink, EntryLinkGroup } from "@/shared/ui/entry-link";
import { DocsRouteFrame, STANDALONE_LANGUAGES, type DocsRouteFrameContext } from "./docs-route-frame";
import styles from "./repository-search-screen.module.css";

interface RepositorySearchScreenProps {
  data: ShellDocsData;
  repositoryNotUsingGitPageDocs: boolean;
}

const NOT_INSTALLED_MESSAGE = {
  pt: "GitPageDocs Não instalado.",
  en: "GitPageDocs is not installed.",
  es: "GitPageDocs no está instalado.",
};

const SEARCH_DESCRIPTION = {
  pt: "Informe usuario e repositorio para abrir a documentacao remota.",
  en: "Enter owner and repository to open remote documentation.",
  es: "Ingresa usuario y repositorio para abrir la documentacion remota.",
};

export function RepositorySearchScreen({ data, repositoryNotUsingGitPageDocs }: Readonly<RepositorySearchScreenProps>) {
  const languages = repositoryNotUsingGitPageDocs ? STANDALONE_LANGUAGES : data.availableLanguages;
  return (
    <DocsRouteFrame data={data} languages={languages}>
      {(context) => (
        <RepositorySearchCard data={data} repositoryNotUsingGitPageDocs={repositoryNotUsingGitPageDocs} {...context} />
      )}
    </DocsRouteFrame>
  );
}

function RepositorySearchCard({
  data,
  repositoryNotUsingGitPageDocs,
  language,
  activeLayout,
}: Readonly<RepositorySearchScreenProps & DocsRouteFrameContext>) {
  const router = useRouter();
  const [ownerInput, setOwnerInput] = useState(data.activeRepository.owner ?? "");
  const [repoInput, setRepoInput] = useState(data.activeRepository.repo ?? "");
  const { langmenu } = data.config.site;

  const notInstalledMessage = NOT_INSTALLED_MESSAGE[language as keyof typeof NOT_INSTALLED_MESSAGE];
  const searchDescription = SEARCH_DESCRIPTION[language as keyof typeof SEARCH_DESCRIPTION];

  // Point the viewer at whatever the visitor already typed, so the reference
  // continues their search instead of restarting it on the default repository.
  const sourceViewerHref = useMemo(() => {
    const owner = ownerInput.trim();
    const repo = repoInput.trim();
    if (!owner || !repo) {
      return SOURCE_VIEWER_BASE_PATH;
    }
    return buildSourceViewerPath({ owner, repo, branch: DEFAULT_SOURCE_VIEWER_BRANCH, path: "" });
  }, [ownerInput, repoInput]);

  // Read #/owner/repo only once to avoid URL/React state races after first mount.
  useEffect(() => {
    if (globalThis.window !== undefined && globalThis.location.hash.startsWith("#/")) {
      const parts = globalThis.location.hash.slice(2).split("/").filter(Boolean);
      if (parts.length >= 2 && (!ownerInput || !repoInput)) {
        setOwnerInput(parts[0]);
        setRepoInput(parts[1]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only sync from legacy hash route.
  }, []);

  function onSearch() {
    const owner = trimSlashes(ownerInput.trim());
    const repo = trimSlashes(repoInput.trim());
    if (!owner || !repo) {
      return;
    }
    const targetPath = `/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/`;
    const params = new URLSearchParams();
    if (activeLayout) {
      params.set(THEME_URL_PARAM, activeLayout.id);
      if (activeLayout.mode) params.set("modetheme", activeLayout.mode);
    }
    const query = params.toString();
    router.push(query ? `${targetPath}?${query}` : targetPath);
  }

  return (
    <section className={styles.card}>
      <h1 className={styles.title}>{repositoryNotUsingGitPageDocs ? notInstalledMessage : "GitPageDocs"}</h1>
      <p className={styles.description}>{repositoryNotUsingGitPageDocs ? notInstalledMessage : searchDescription}</p>
      <RepositorySearchForm
        owner={ownerInput}
        repo={repoInput}
        ownerLabel={getLangMenuLabelFromMenu(langmenu, language, "searchOwnerLabel", "Owner")}
        repoLabel={getLangMenuLabelFromMenu(langmenu, language, "searchRepoLabel", "Repository")}
        searchLabel={getLangMenuLabelFromMenu(langmenu, language, "searchButtonLabel", "Search")}
        onOwnerChange={setOwnerInput}
        onRepoChange={setRepoInput}
        onSubmit={onSearch}
        classNames={{
          form: styles.form,
          input: styles.input,
          button: styles.button,
        }}
      />
      <EntryLinkGroup testId="search-entries">
        <EntryLink
          href={INTRODUCTION_GUIDE_PATH}
          hint={getLangMenuLabelFromMenu(langmenu, language, "introductionGuideEntryHint", "See what GitPageDocs does, step by step.")}
          actionLabel={getLangMenuLabelFromMenu(langmenu, language, "introductionGuideEntryAction", "Introduction")}
          icon={<FiBookOpen aria-hidden />}
          testId="open-introduction-guide"
        />
        <SourceViewerLink
          href={sourceViewerHref}
          hint={getLangMenuLabelFromMenu(
            langmenu,
            language,
            "sourceViewerEntryHint",
            "Browse a repository's files without opening its documentation.",
          )}
          actionLabel={getLangMenuLabelFromMenu(langmenu, language, "sourceViewerEntryAction", "Open the source viewer")}
        />
        <EntryLink
          href={CODE_STUDIO_PATH}
          hint={getLangMenuLabelFromMenu(langmenu, language, "codeStudioEntryHint", "Write a code example from nothing and see it run.")}
          actionLabel={getLangMenuLabelFromMenu(langmenu, language, "codeStudioEntryAction", "Open the code studio")}
          icon={<FiTerminal aria-hidden />}
          testId="open-code-studio"
        />
        <EntryLink
          href="/create-docs"
          hint={getLangMenuLabelFromMenu(langmenu, language, "docsStudioEntryHint", "Edit the official documentation or write yours from nothing, and export it.")}
          actionLabel={getLangMenuLabelFromMenu(langmenu, language, "docsStudioEntryAction", "Open the documentation studio")}
          icon={<FiEdit3 aria-hidden />}
          testId="open-create-docs"
        />
      </EntryLinkGroup>
    </section>
  );
}
