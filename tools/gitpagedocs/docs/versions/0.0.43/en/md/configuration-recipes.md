# Configuration recipes

This guide builds a small multilingual documentation site with two Markdown pages and a menu three levels deep. Start from generated configuration, review your changes and keep the original files in version control. The examples use IDs 101 and 102 so they can be distinguished from the bundled pages.

## 1. Generate and inspect the scaffold

The scaffold includes versions 0.0.59, 0.0.58, 0.0.57, 0.0.56, 0.0.55, 0.0.54, 0.0.53, 0.0.52, 0.0.51, 0.0.50, 0.0.49, 0.0.48, 0.0.47, 0.0.46, 0.0.45, 0.0.44, 0.0.43, 0.0.42, 0.0.41, 0.0.40, 0.0.39, 0.0.38, 0.0.37, 0.0.36, 0.0.35, 0.0.34, 0.0.33, 0.0.32, 0.0.31, 0.0.30, 0.0.29, 0.0.28, 0.0.27, 0.0.26, 0.0.25, 0.0.24, 0.0.23, 0.0.22, 0.0.21, 0.0.20, 0.0.19, 0.0.18, 0.0.17, 0.0.16, 0.0.15, 0.0.14, 0.0.13, 0.0.12, 0.0.11, 0.0.10 and 0.0.9 in the version selector, newest first. All versions contain the current examples; the package version is 0.0.59. Their paths and version badges are generated for the selected documentation version. Older existing version folders are not deleted.

Run `npx --yes @gitpagedocs/cli@0.0.59 --no-interactive --owner YOUR_USER --repo YOUR_REPOSITORY` in a new project directory. In this source repository, `node cli/index.mjs` runs the checked-out version. Generation writes configuration and documentation; it does not start the Next.js viewer.

Use the following complete JSON as a minimal root-config example in `gitpagedocs/config.json`. For an existing site, merge the relevant fields and preserve its repository identity, deployment settings, themes and other versions.

```json
{
  "site": {
    "name": "Documentação • Guía • Documentation",
    "docsVersion": "0.0.43",
    "languages": {
      "en": true,
      "pt": true,
      "es": true
    },
    "nestedMenusEnabled": true,
    "activeNavigation": true,
    "routeGuide": true,
    "focusMode": {
      "enabled": true,
      "copyEnabled": true,
      "downloadEnabled": true,
      "sectionNavigationEnabled": true,
      "documentNavigationEnabled": true
    },
    "icons": {
      "defaults": {
        "reactIcon": true,
        "size": "22px",
        "colorDark": "currentColor",
        "colorLight": "currentColor"
      },
      "languageSelector": {
        "tag": "SiGoogletranslate"
      },
      "themeSelector": {
        "tag": "LuPencil"
      },
      "versionSelector": {
        "tag": "LuGitBranch"
      },
      "focusMode": {
        "tag": "LuScanEye"
      },
      "quickNavigation": {
        "tag": "LuSearch"
      },
      "pdfDownload": {
        "tag": "LuDownload"
      },
      "pdfOpenInNewTab": {
        "tag": "LuExternalLink"
      },
      "documentPrevious": {
        "tag": "LuChevronLeft"
      },
      "documentNext": {
        "tag": "LuChevronRight"
      }
    },
    "pdf": {
      "enabled": true,
      "previewEnabled": true,
      "downloadEnabled": true,
      "openInNewTabEnabled": true
    }
  },
  "versionControl": {
    "versions": [
      {
        "id": "0.0.43",
        "path": "gitpagedocs/docs/versions/0.0.43/config.json"
      }
    ]
  }
}
```

The nine entries inherit the common icon presentation from `icons.defaults`. To display text for one action, add `"reactIcon": false` to that entry. Do not change a shared default just to alter one button. Existing flat icon fields win over compact fields, so remove or update an old conflicting field deliberately.

## 2. Create the version configuration

Save the next complete JSON document at the version-config path shown above. A menu category has a title and `submenus`; a leaf has a localized `pathClick`. Categories do not need a route. Markdown leaves point to actual Markdown paths rather than `page:<id>` aliases.

```json
{
  "routeDefaults": {
    "routeGuide": true
  },
  "routesMd": [
    {
      "id": 101,
      "title": {
        "en": "Start",
        "pt": "Início",
        "es": "Inicio"
      },
      "path": {
        "en": "gitpagedocs/docs/versions/0.0.43/en/md/start.md",
        "pt": "gitpagedocs/docs/versions/0.0.43/pt/md/start.md",
        "es": "gitpagedocs/docs/versions/0.0.43/es/md/start.md"
      }
    },
    {
      "id": 102,
      "title": {
        "en": "Next steps",
        "pt": "Próximos passos",
        "es": "Próximos pasos"
      },
      "path": {
        "en": "gitpagedocs/docs/versions/0.0.43/en/md/next-steps.md",
        "pt": "gitpagedocs/docs/versions/0.0.43/pt/md/next-steps.md",
        "es": "gitpagedocs/docs/versions/0.0.43/es/md/next-steps.md"
      }
    }
  ],
  "menusHeaderMd": [
    {
      "id": 3100,
      "en": {
        "title": "Guides"
      },
      "pt": {
        "title": "Guias"
      },
      "es": {
        "title": "Guías"
      },
      "submenus": [
        {
          "id": 3101,
          "en": {
            "title": "Getting started"
          },
          "pt": {
            "title": "Primeiros passos"
          },
          "es": {
            "title": "Primeros pasos"
          },
          "submenus": [
            {
              "id": 101,
              "en": {
                "title": "Start",
                "pathClick": "gitpagedocs/docs/versions/0.0.43/en/md/start.md"
              },
              "pt": {
                "title": "Início",
                "pathClick": "gitpagedocs/docs/versions/0.0.43/pt/md/start.md"
              },
              "es": {
                "title": "Inicio",
                "pathClick": "gitpagedocs/docs/versions/0.0.43/es/md/start.md"
              }
            },
            {
              "id": 102,
              "en": {
                "title": "Next steps",
                "pathClick": "gitpagedocs/docs/versions/0.0.43/en/md/next-steps.md"
              },
              "pt": {
                "title": "Próximos passos",
                "pathClick": "gitpagedocs/docs/versions/0.0.43/pt/md/next-steps.md"
              },
              "es": {
                "title": "Próximos pasos",
                "pathClick": "gitpagedocs/docs/versions/0.0.43/es/md/next-steps.md"
              }
            }
          ]
        }
      ]
    }
  ]
}
```

Create `start.md` and `next-steps.md` in each of the version's `en`, `pt` and `es` folders: six files in total. Write the corresponding language in each file and save it as UTF-8. Start each page with a heading; add `##` sections to exercise the focus reader. The generated `langs/` bundles provide interface text separately from document content.

## 3. Change presentation without losing destinations

With `nestedMenusEnabled: true`, readers expand Guides → Getting started → page. Setting it to `false` exposes the same destinations as a flat menu. Add further `submenus` recursively when the content justifies it; there is no fixed configured depth limit. Keep sibling identities distinct and avoid repeating the same destination merely to make the tree deeper.

Breadcrumbs use `site.routeGuide`, then version `routeDefaults.routeGuide`, then the individual route. The most specific explicit value wins. The separate outline uses `routeGuideBrand` and `routeGuideTags`; set `["h1", "h2", "h3"]` on a Markdown route to index its first three heading levels, as in the official documentation. See [Configure the document guide](route-guide.md) for other tags and explicit markers. Footer previous/next arrows follow available menu destinations and center the active item in an unlocked desktop or mobile menu; `activeNavigation` controls quick navigation and Ctrl+K.

## 4. Add media and verify the result

Use the PDF documents reference to add `routesPdf` and `menusHeaderPdf`; its `page:23` example points to the bundled English file. Preview, download and new-tab controls are independent of their icon appearance. External PDF files need CORS for all three actions; local repository PDFs under `gitpagedocs/` are staged during Next.js dev/build.

Check every language, expand all menu groups and follow each leaf. Try direct page URLs, text/icon overrides, focus first/previous/next/last controls and the disabled navigation boundaries. Inspect the generated version config when a label works but a destination does not. Commit the reviewed configuration together with all referenced documents and assets.

> Version: 0.0.43
