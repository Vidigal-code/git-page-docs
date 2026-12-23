const navigation = {
  "site": {
    "name": "Navigation",
    "defaultLanguage": "en",
    "documentNavigation": {
      "mode": "markdown",
      "position": "right"
    },
    "containerPagination": {
      "display": "icon",
      "showCount": true,
      "controls": {
        "first": true,
        "previous": true,
        "next": true,
        "last": true
      }
    }
  },
  "pages": [{"id":39,"blocks":[{"id":"firstPdf","type":"pdf","routeId":23},{"id":"lastPdf","type":"pdf","routeId":23,"backToTop":{"enabled":true}}]}],
  "routesMd": [
    {"id":51,"path":{"en":"gitpagedocs/docs/versions/0.0.60/en/md/pagination-first.md"},"backToTop":{"enabled":true},"pagination":{"replaceDocumentNavigation":true,"items":[{"routeId":51},{"routeId":1},{"routeId":13}]}},
    {"id":1,"path":{"en":"gitpagedocs/docs/versions/0.0.60/en/md/getting-started.md"}},
    {"id":13,"path":{"en":"gitpagedocs/docs/versions/0.0.60/en/md/configuration.md"}}
  ],
  "routesPdf": [{"id":23,"pdf":{"pathPdf":{"en":"gitpagedocs/docs/versions/0.0.60/en/pdfs/gitpagedocs-project-guide.pdf"}}}],
  "menusHeaderMd": [
    {"id":51,"en":{"title":"Lessons","pathClick":"gitpagedocs/docs/versions/0.0.60/en/md/pagination-first.md"}},
    {"id":1,"en":{"title":"Getting started","pathClick":"gitpagedocs/docs/versions/0.0.60/en/md/getting-started.md"}},
    {"id":13,"en":{"title":"Configuration","pathClick":"gitpagedocs/docs/versions/0.0.60/en/md/configuration.md"}},
    {"id":39,"en":{"title":"PDFs","pathClick":"page:39"}}
  ]
};

export default navigation;
