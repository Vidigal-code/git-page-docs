import { notFound } from "next/navigation";
import { CodeStudioPage } from "@/page-slices/code-studio";
import { isRepositorySearchEnabled } from "@/shared/lib/repository-search";

export const dynamic = "force-static";

/**
 * The code studio only exists in repository-search builds, beside the introduction
 * guide. In the build of a single repository the route is not found.
 */
export default function CodeStudioRoute() {
  if (!isRepositorySearchEnabled()) {
    notFound();
  }
  return <CodeStudioPage />;
}
