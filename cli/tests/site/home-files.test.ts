import { describe, expect, it } from "vitest";
import { HOME_DOCKERFILE, HOME_README_TITLE, homeEnvFile, homeReadme } from "../../src/site/home-files";

describe("the files written next to a home", () => {
  it("records in .env how the site was built: the search and the path it is served under", () => {
    const standard = homeEnvFile({ search: false, basePath: "" });
    const portal = homeEnvFile({ search: true, basePath: "portal" });

    expect(standard).toContain("GITPAGEDOCS_REPOSITORY_SEARCH=false\n");
    expect(standard).toContain("# GITPAGEDOCS_PATH=git-page-docs\n");
    expect(portal).toContain("GITPAGEDOCS_REPOSITORY_SEARCH=true\n");
    expect(portal).toMatch(/^GITPAGEDOCS_PATH=portal$/m);
  });

  it("serves the folder with nginx", () => {
    expect(HOME_DOCKERFILE).toBe('FROM nginx:alpine\nCOPY . /usr/share/nginx/html\nEXPOSE 80\nCMD ["nginx", "-g", "daemon off;"]\n');
  });

  it("explains how to serve the folder from inside it, so the README never names the folder", () => {
    const readme = homeReadme();

    expect(readme.startsWith(`${HOME_README_TITLE}\n`)).toBe(true);
    expect(readme).toContain("npx serve .");
    expect(readme).toContain("docker build -t gitpagedocshome .");
    expect(readme).not.toContain("cd ");
  });
});
