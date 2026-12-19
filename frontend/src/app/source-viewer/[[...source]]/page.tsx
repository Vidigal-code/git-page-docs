import { notFound } from "next/navigation";
import { toShellDocsData } from "@/entities/docs";
import { parseSourceViewerRoute } from "@/entities/source-viewer";
import { SourceViewerPage } from "@/page-slices/source-viewer";
import { loadDocsRouteData } from "@/processes/docs-loading";
import { isRepositorySearchEnabled } from "@/shared/lib/repository-search";

interface PageProps {
  params: Promise<{ source?: string[] }>;
}

export const dynamic = "force-static";

export function generateStaticParams(): Array<{ source: string[] }> {
  return [
    { source: [] },
    { source: ["Vidigal-code", "git-page-docs", "tree", "main"] },
  ];
}

export default async function SourceViewerRoutePage({ params }: Readonly<PageProps>) {
  if (!isRepositorySearchEnabled()) {
    notFound();
  }

  const { source } = await params;
  const { data } = await loadDocsRouteData(undefined);
  // The viewer reads the settings of the site and its layouts: none of the documents.
  return <SourceViewerPage data={toShellDocsData(data)} initialRoute={parseSourceViewerRoute(source)} />;
}
