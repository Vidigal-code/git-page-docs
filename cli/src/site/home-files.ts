/** The first line of the README of a home: how a folder written by an earlier run is recognized. */
export const HOME_README_TITLE = "# GitPageDocs Home";

export interface HomeSettings {
  /** The home searches the repositories of GitHub. */
  search: boolean;
  /** Path the site is served under; empty for the root. */
  basePath: string;
}

export function homeEnvFile({ search, basePath }: HomeSettings): string {
  return [
    "# Git Page Docs: how this site was built.",
    '# "true" turns the home that searches repositories on.',
    `GITPAGEDOCS_REPOSITORY_SEARCH=${String(search)}`,
    "",
    "# Path the site is served under, as in localhost:3000/git-page-docs.",
    basePath ? `GITPAGEDOCS_PATH=${basePath}` : "# GITPAGEDOCS_PATH=git-page-docs",
    "",
  ].join("\n");
}

export const HOME_DOCKERFILE = ["FROM nginx:alpine", "COPY . /usr/share/nginx/html", "EXPOSE 80", 'CMD ["nginx", "-g", "daemon off;"]', ""].join("\n");

/** Every command of this README runs from the folder the file is in, so it never names that folder. */
export function homeReadme(): string {
  return [
    HOME_README_TITLE,
    "",
    "Static site of Git Page Docs, by Vidigal-code.",
    "",
    "## Quick start",
    "",
    "```bash",
    "npx serve .",
    "```",
    "",
    "## Docker",
    "",
    "```bash",
    "docker build -t gitpagedocshome .",
    "docker run -p 8080:80 gitpagedocshome",
    "```",
    "",
    "## Credits",
    "",
    "Vidigal-code - https://github.com/Vidigal-code/git-page-docs",
    "",
  ].join("\n");
}
