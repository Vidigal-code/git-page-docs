import { trimSlashes } from "../contracts/path-segments.mjs";

function sanitizeDocsPath(docsPath) {
  if (!docsPath || typeof docsPath !== "string") return "";
  const segment = trimSlashes(docsPath).trim();
  return /^[A-Za-z0-9._-]+$/.test(segment) ? segment : "";
}

/** Folders the site build reads; the folders of a project are copied onto them. */
const STANDARD_STRUCTURE = Object.freeze({ docsDir: "gitpagedocs", layoutsDir: "gitpagelayouts" });
const FOLDER_SEGMENT = /^[A-Za-z0-9._-]+$/;
/** The repository of Git Page Docs: the site is built from its source, and its own site is the only one whose home searches repositories. */
const RUNTIME_REPOSITORY = "Vidigal-code/git-page-docs";

/** A folder inside the repository, safe to write into a shell step; anything else falls back to the standard one. */
function sanitizeFolder(folder, fallback) {
  if (typeof folder !== "string") return fallback;
  const segments = trimSlashes(folder).split("/");
  const safe = segments.every((segment) => FOLDER_SEGMENT.test(segment) && segment !== "." && segment !== "..");
  return safe ? segments.join("/") : fallback;
}

/**
 * @param {() => string} getCurrentGitBranch
 * @param {(relativePath: string, content: string) => Promise<void>} writeText
 * @param {string} [docsPath] Path segment the site is published under.
 * @param {{ docsDir?: string, layoutsDir?: string }} [structure] Folders of the project; the standard ones when omitted.
 */
export async function ensureGitHubPagesWorkflow(getCurrentGitBranch, writeText, docsPath = "", structure = STANDARD_STRUCTURE) {
  const pathSegment = sanitizeDocsPath(docsPath);
  const docsDir = sanitizeFolder(structure.docsDir, STANDARD_STRUCTURE.docsDir);
  const layoutsDir = sanitizeFolder(structure.layoutsDir, STANDARD_STRUCTURE.layoutsDir);
  // A folder the project renamed has to exist: without it the build would show the files of the runtime as if they were the project's.
  const missingDocsBranch = docsDir === STANDARD_STRUCTURE.docsDir ? "" : `          else
            echo "::error::The documentation folder ${docsDir} was not found. Generate the documentation again if it was renamed."
            exit 1
`;
  const missingLayoutsBranch = layoutsDir === STANDARD_STRUCTURE.layoutsDir ? "" : `          else
            echo "::warning::The layouts folder ${layoutsDir} was not found. The official layouts are shown instead."
`;
  const buildStepsBlock =
    pathSegment
      ? `      - name: Build static site with target repository path
        run: pnpm exec next build frontend && mv frontend/out out
        working-directory: .gitpagedocs-runtime
        env:
          GITPAGEDOCS_PATH: "${pathSegment}"

      - name: Relocate output to custom docs path
        run: |
          mkdir -p .gitpagedocs-runtime/out_new/${pathSegment}
          mv .gitpagedocs-runtime/out/* .gitpagedocs-runtime/out_new/${pathSegment}/
          rm -rf .gitpagedocs-runtime/out
          mv .gitpagedocs-runtime/out_new .gitpagedocs-runtime/out
          # GitHub Pages only looks for the page of an unknown address at the root of the site.
          cp .gitpagedocs-runtime/out/${pathSegment}/404.html .gitpagedocs-runtime/out/404.html

      - name: Redirect site root to custom docs path
        run: printf '%s' '<!doctype html><meta http-equiv="refresh" content="0; url=./${pathSegment}/"><title>Redirecting</title><a href="./${pathSegment}/">Documentation</a>' > .gitpagedocs-runtime/out/index.html`
      : `      - name: Build static site with target repository path
        run: pnpm exec next build frontend && mv frontend/out out
        working-directory: .gitpagedocs-runtime`;
  const currentBranch = getCurrentGitBranch();
  const workflowPath = ".github/workflows/gitpagedocs-pages.yml";
  const workflowContent = `name: Deploy GitPageDocs

on:
  push:
    branches: ["${currentBranch}"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pages: write
      id-token: write
    env:
      GITHUB_ACTIONS: "true"
      GITHUB_REPOSITORY: \${{ github.repository }}
      # Off: the home of the site is the documentation of this project. Only Git Page Docs itself searches repositories.
      GITPAGEDOCS_REPOSITORY_SEARCH: \${{ github.repository == '${RUNTIME_REPOSITORY}' }}
    steps:
      - name: Checkout target repository
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: "24"

      - name: Setup Pages
        uses: actions/configure-pages@v5
        with:
          enablement: true

      - name: Prepare runtime source
        run: |
          git clone --depth 1 https://github.com/${RUNTIME_REPOSITORY}.git .gitpagedocs-runtime
          cp .gitpagedocs-runtime/gitpagedocs/icon.svg /tmp/default-icon.svg 2>/dev/null || true
          if [ -d "${layoutsDir}" ]; then
            rm -rf .gitpagedocs-runtime/gitpagelayouts
            cp -R "${layoutsDir}" .gitpagedocs-runtime/gitpagelayouts
${missingLayoutsBranch}          fi
          if [ -d "${docsDir}" ]; then
            rm -rf .gitpagedocs-runtime/gitpagedocs
            cp -R "${docsDir}" .gitpagedocs-runtime/gitpagedocs
${missingDocsBranch}          fi
          mkdir -p .gitpagedocs-runtime/frontend/public
          if [ -f icon.svg ]; then
            cp icon.svg .gitpagedocs-runtime/frontend/public/icon.svg
          elif [ -f "${docsDir}/icon.svg" ]; then
            cp "${docsDir}/icon.svg" .gitpagedocs-runtime/frontend/public/icon.svg
          elif [ -f /tmp/default-icon.svg ]; then
            cp /tmp/default-icon.svg .gitpagedocs-runtime/frontend/public/icon.svg
          fi

      - name: Setup pnpm
        uses: pnpm/action-setup@v4
        with:
          package_json_file: .gitpagedocs-runtime/package.json

      - name: Install runtime dependencies
        run: pnpm install --frozen-lockfile
        working-directory: .gitpagedocs-runtime

${buildStepsBlock}

      - name: Add .nojekyll
        run: touch .gitpagedocs-runtime/out/.nojekyll 2>/dev/null || mkdir -p .gitpagedocs-runtime/out && touch .gitpagedocs-runtime/out/.nojekyll

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./.gitpagedocs-runtime/out

  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    permissions:
      pages: write
      id-token: write
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
        with:
          timeout: 900000
          error_count: 30
          reporting_interval: 10000
`;
  await writeText(workflowPath, workflowContent);
}
