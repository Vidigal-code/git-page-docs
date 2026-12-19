import { toShellDocsData } from "@/entities/docs";
import { DocsShell } from "@/widgets/docs-shell";
import { loadDocsRouteData } from "@/processes/docs-loading";
import { ConfigErrorScreen } from "./config-error-screen";
import { RepositorySearchScreen } from "./repository-search-screen";

export async function DocsRoutePage({ repoSlug }: Readonly<{ repoSlug: string[] | undefined }>) {
  const routeData = await loadDocsRouteData(repoSlug);

  // A screen shown in place of the documentation is given what it reads, so its page does not carry every document.
  if (routeData.data.configError) {
    return <ConfigErrorScreen data={toShellDocsData(routeData.data)} error={routeData.data.configError} />;
  }

  if (routeData.shouldShowRepositorySearch) {
    return (
      <RepositorySearchScreen
        data={toShellDocsData(routeData.data)}
        repositoryNotUsingGitPageDocs={routeData.repositoryNotUsingGitPageDocs}
      />
    );
  }

  return <DocsShell data={routeData.data} />;
}
