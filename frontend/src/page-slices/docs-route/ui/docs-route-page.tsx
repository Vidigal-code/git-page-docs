import { DocsShell } from "@/widgets/docs-shell";
import { loadDocsRouteData } from "@/processes/docs-loading";
import { ConfigErrorScreen } from "./config-error-screen";
import { RepositorySearchScreen } from "./repository-search-screen";

export async function DocsRoutePage({ repoSlug }: Readonly<{ repoSlug: string[] | undefined }>) {
  const routeData = await loadDocsRouteData(repoSlug);

  if (routeData.data.configError) {
    return <ConfigErrorScreen data={routeData.data} error={routeData.data.configError} />;
  }

  if (routeData.shouldShowRepositorySearch) {
    return (
      <RepositorySearchScreen
        data={routeData.data}
        repositoryNotUsingGitPageDocs={routeData.repositoryNotUsingGitPageDocs}
      />
    );
  }

  return <DocsShell data={routeData.data} />;
}
