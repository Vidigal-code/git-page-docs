import { recordSiteFiles } from "@/processes/site-files";

// Written once, while the site is built: a file of the site like any other.
export const dynamic = "force-static";

/** What the site keeps of the repository it was built from, which the page of that repository reads in one request. */
export async function GET(): Promise<Response> {
  return Response.json(await recordSiteFiles());
}
