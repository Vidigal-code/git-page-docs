import { resolve } from "node:path";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { loadWorkspaceLayouts } from "@/processes/docs-loading";
import { isRepositorySearchEnabled } from "@/shared/lib/repository-search";
import { Studio } from "@/page-slices/create-docs";
import { readOfficialProject } from "@/page-slices/create-docs/server";

export const dynamic = "force-static";
export const metadata = { title: "Create documentation" };

export default async function CreateDocs() {
  if (!isRepositorySearchEnabled()) notFound();
  const { files, layoutsSettings } = readOfficialProject(resolve(process.cwd(), "tools"));
  // The studio draws the documentation with the layouts of the workspace, as the site itself does.
  const layouts = await loadWorkspaceLayouts(layoutsSettings);
  // The documentation reads its address, which a page built ahead of time has only in the browser.
  return <Suspense fallback={null}><Studio initial={files} layouts={layouts} /></Suspense>;
}
