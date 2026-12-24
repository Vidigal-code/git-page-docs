# Changelog

All notable changes to Git Page Docs are documented here. Versions follow semver and count from the
0.0.1 baseline below.

## 0.0.60 - 2026-12-24 - A documentation studio, Classic and Modern containers and the documentation in one JSON file

- Security: the Markdown of a repository that is visited could run a script in the page of the viewer. A front matter written as a program is no longer run, and the ids, the links and the sections of a rendered text are written on its parsed HTML, never on its letters.
- Studio: `/create-docs`, in a site that searches repositories, edits a documentation in the browser. It opens with the official documentation, drawn as the site draws it, and keeps what is written between visits. A bar above each container edits what it shows and its options, copies it below itself, moves it, gives it another page it shows after itself and removes it; a pencil beside each row of the menu edits the menu and its hierarchy; the bar of the studio undoes, redoes, adds a container of any type, a page made of containers or a version, and opens the header, the footer, the navigation, the look, the themes and the settings of the site. A second view searches everything the documentation has.
- Studio: a part is edited beside the page, or under it on a narrow screen, with its form above and the JSON of that part alone below, each writing the other, and a sheet for the file of each language. The page draws what is typed before it is saved; Save keeps it, Cancel leaves the page as it was, and both have keys. The header and the navigation list what they draw, each with a switch and an icon chosen among every icon there is.
- Studio: `Edit by click`, the way it opens, changes each thing where the page draws it. A press on a text writes over it there, with a bar for its kind, bold, italic, code, links and alignment, and for what is added after it, moved and removed; only what changed is written to the file. A program, a drawing and a piece of HTML are written as their source and drawn again as they are written, a line across the page is moved and removed like a text, and F2 goes from one text to the next. A press on a title, the guide, the buttons of a container, Previous and Next, the breadcrumb, the header or the footer opens what is set of it: its place, its alignment, its icons, its texts and whether it is shown, for the page being read or for every page. `Content` opens the editor with the form of what the page shows, and a press then opens that editor.
- Studio: a container is given buttons of its own, each to a page, to a point of a page or to an address, with an icon chosen among every icon there is; the entries and the tags of the guide are chosen on the page; a language is added as a copy of the one being read, to be translated.
- Studio: a theme that is made is worn by the page at that moment, and every change to its colors, its texts, its components and its motion is drawn before it is saved. A motion is added to the background or to the entrance of the containers in one press, or written frame by frame.
- Studio: a change that would break the layout or take a text out of the margins is neither drawn nor saved, and its field says the limits; what a documentation already said when it came in stays. Reset, clearing and bringing in a whole documentation start as a first visit does, theme, style, page and menu included, and undo brings the documentation back.
- Studio: an HTML container that shows the page of an address in place of a file opens on that address, written for each language, where what it shows is asked for.
- Studio: a links container and a downloads container edit, copy, move and remove each card where it is drawn and add one under the list; a code container and a diagram container offer their own editor and keep what is written in it; and a bin beside each row of the menu removes the row with what only it led to. A small screen lists what is done to a card at the center of the page.
- Studio: a documentation is imported from files, a folder or a ZIP and exported as one, reset to the official one, or cleared to start from nothing. Themes are made as copies, alone or as a light and dark pair, brought in from a template file or chosen among the official ones, and the folders of the documentation and of the layouts are named. The studio speaks English, Portuguese and Spanish.
- Containers: `site.containerMode` chooses between the `classic` style and `modern`, a flat page whose whole look is set under `modern` with camelCase keys of its own. `allowedModes` lists the styles a site allows: one that allows both starts with `defaultMode`, and with `enabled: true` readers choose with the style control or with `?containerMode=modern` and `?containerMode=classic`; one that allows a single style, `["classic"]` or `["modern"]`, is always drawn in it, with no style control and no address that changes it. The Modern style keeps the proportions of the Classic one and opens its menu over the page unless the site docks it.
- Containers: `site.containerActions` and `actions` on a route set what stands above a container (copy, download, open on its own and full screen), its side, its icons and their size, for every type and for the reading mode. `site.containerButtons` and `buttons` on a route put buttons of the author on a container, to a page (`route`), to a heading (`anchor`) or to an address (`url`), opened in place, in the tab, in another tab or inside the page.
- Containers: a cover can be aligned at its `end`; a cover, a links container and a PDF have the full screen only where their route says `fullscreenEnabled: true`, however the documentation is loaded; the icons of every control stand in the middle of their button; in the Modern style the line of the guide stands at the side its entries are aligned to, and the entries have the same room at both sides.
- Containers: the room at the sides of a Modern box is at most 8% of the window, a letter sized by a CSS option at most 14% of it, and the Modern header keeps at least 960 pixels where the window has them, so a look chosen on a wide screen keeps the texts readable on a phone.
- Themes: a theme is drawn with everything it says: typeface and sizes of text, header, footer, cards, buttons, selects, task boxes, pace and glow. An option that repeats what the official templates say keeps the look it had, so 252 of the 254 official themes do not change and the two of the `duet` pair are drawn as they describe themselves; a site with a template of its own that says something else sees it drawn, and the templates written with 0.0.1 to 0.0.3 keep the look they had. `animations.containers` moves the containers when a page opens, `frames` writes a movement frame by frame there or in a layer of the background, and the colors `success` and `error` say what went well and what failed, the tick of a finished copy included, and are read on the page of every theme. What a theme wrote on the page goes away with it.
- JSON context: writing the site also writes, for each language, one JSON file with the whole documentation of the newest version, to hand to an AI model or to read with a program: the site and its settings, the layouts of the project, every menu and submenu with its id, and every page with its title, its address, what its files say and every address it names. An address shows it as a JSON file with `?jsoncontext=<file name>`, the button of the header with the exclamation mark opens the file of each language in a dialog, to read it, copy it, save it or open the stored file, it lists where the buttons of a container lead among the links of a page, and `site.jsonContext` sets what it carries (`enabled`, `fileName`, `siteAddress`, `versions`, `indent`, `maxFileCharacters`, `view`, `include` and `contentTypes`). `gitpagedocs context` writes it again after a change made by hand, the generation with an AI provider writes it with the documentation, and the studio writes it into what it exports.
- Header: `site.headerControls` leaves any control out of the header by its name (`projectLink`, `versionLinks`, `info`, `preview`, `jsonContext`, `audioPlayer`, `quickNavigation`, `versionSelector`, `languageSelector`, `containerModeSelector`, `themeSelector` and `themeModeToggle`), on every screen. A control that is left out keeps what it does: the keys, the address and the pages go on as they were.
- Navigation: a link of a Markdown page to another document, as in `[Themes](themes.md)`, opens the page that shows it, in the language being read and at the heading it names; it led to a page that does not exist before. A link to the file of a PDF, a video or an audio opens the page that shows it. Such a link, a button of a container and a link of the cover open in place, do not open the menu over the text, keep the reading mode open and leave the page being read one step back in the browser. Back and Forward show a page without loading the site again. A link followed from a content over the whole screen shows its page, and one opened in another tab keeps the version and the look being read.
- Navigation: the focus stays on Previous and Next from one page to the other, and what was left open in a page is not open in the next one.
- Navigation: `site.documentNavigation.enabled` shows or hides Previous and Next, and `display` draws them as `icon` or `text`.
- Navigation: `site.documentNavigation.mode` is `linear` (previous and next, the default), `markdown` (the four controls across the Markdown documents) or `pagination` (across every page of the menu). In a Markdown route, `pagination.replaceDocumentNavigation: true` replaces the footer navigation while the pages of the route are shown, and `backToTop.enabled` is set on a route or on one entry of `pages[].blocks[]`.
- Viewer: a build that knows its commit writes `site-files.json`, every file the documentation of the repository asks for while it loads, as that commit holds it. The page of that repository loads from that one file and asks the hosts of the repository only for what the build did not keep, such as another version.
- Viewer: a text is rendered when it is shown and not when the documentation loads, so a documentation with many pages opens sooner; the guide of a page is prepared once.
- Viewer: a page whose data is still arriving is no longer started over for each part of it. On a slow connection, the scripts of the official documentation work about half as long until it is in use.
- Viewer: the first load is lighter, a PDF and the source tree appear with a transition instead of a text that says they are loading, and the HTML of a Markdown already rendered is remembered by its text. Fullscreen keeps its controls on the right and one scroll, the list of themes has a search field, the diagram container is aligned with the others, and the mode of a theme stays in the address of a standalone page as it was written.
- Viewer: on a small screen a table of five or more columns keeps room for a word in each and is moved sideways in its own place. The radio and the chat stay together in the menu there and the actions of a Markdown stay on the right; an embedded player fills its frame. The search of repositories gives `git-page-docs` as its example of a repository.
- Viewer: the coloring of a line of code is bounded by its length instead of a clock: a line of more than 2,000 characters is shown as plain text, and nothing depends on how fast the machine is.
- CLI: a generation reads the documents again after it writes them, so what was edited by hand is kept. Configuration reads are reused, file searches are bounded, and the MCP tools and resources share the choice of the model.

## 0.0.59 - 2026-12-20 - An interactive CLI around one configuration file

- CLI: rebuilt as one interactive program. In a terminal, `gitpagedocs` asks, in English, for what the command line leaves out: where the layouts come from, the GitHub owner and repository, whether an AI provider writes the documentation, the path the site is published under and whether to publish it now. `-y`, `--yes` or `--no-interactive` asks nothing, and nothing is asked without a terminal.
- CLI: every setting lives in one file, `.gitpagedocsconfig`, kept in `<home>/.gitpagedocs/` on Windows, macOS and Linux. `global` holds what every project starts from, an entry of `projects` what one project changes (`provider`, `model`, `languages`, `paths`, `outputDir`, `contextPrompt`, `publishPath`) and `config` how the CLI behaves (`interactive`, `autoUpdate`, `versionControl`, `backup`, `overwrite`, `logging`, `documentation`, `ai`). `version` and `filePrefix` are gone. The files earlier versions kept at the root of a project and in the configuration folder of the system are no longer read; `gitpagedocs doctor` names the one left in a project and the docs folder it set.
- CLI: the first run in a terminal asks where the file is kept and which defaults to set now or later, and `gitpagedocs setup` asks again. `gitpagedocs config` changes every setting step by step; `config path <folder>` moves the file, `config keys` lists every key, and `config show`, `get`, `set` and `clear` do one thing each. `config language` accepts the name and the action in either order.
- CLI: an AI command asks for the key of the provider in a masked prompt each time it runs, or reads the provider's environment variable where nobody can answer. The key stays sealed in memory with AES-256-GCM for that run and is never written to the configuration, the log files or the documentation.
- CLI: with `config.logging`, the log file of the day (`<home>/.gitpagedocs/logs/`) notes what a command wrote, published or changed, and why one failed; the `debug` level adds each request sent to the provider.
- CLI: `gitpagedocs ai` and `gitpagedocs document` write a complete site (`config.json`, `langs/`, `icon.svg` and `docs/versions/<version>/`) from what `paths` names: folders and files of the project, GitHub folders (`https://github.com/<owner>/<repo>/tree/<branch>/<folder>`) and web pages. Files that hold credentials, `credentials.json` and `secrets.yml` among them, are never sent to a model. The pages are written in the first language and translated to the others. `document repo`, `document file <path>` and `document folder <path>` document one scope, and `--push` publishes the result.
- CLI: a request the provider cannot answer now is sent again after the wait the provider asks for. When the provider stops answering before the documentation is complete, the run names what is missing and asks before it writes the rest; where nobody can answer, nothing is written. A page the model declines is left out and named.
- CLI: a saved model and endpoint are used only with the provider they were saved with. In `languages`, `br` and `pt-br` mean `pt`.
- CLI: documentation that already exists is replaced only after the run says what changes and the person agrees, or with `config.overwrite` where nobody can answer. `config.backup` keeps a copy of what is replaced and `config.versionControl` keeps the earlier versions listed beside the new one.
- CLI: a site that is written again keeps what is the person's: every setting of its `config.json` (the password included), the texts in `langs/`, `icon.svg` and the layouts folder. Deleting one of these files has it written anew. Without an AI provider, documentation the site can show stays too, with its list of versions. A `config.json` that cannot be read stops the command, which names it, and the question about the layouts starts from the ones the site has.
- CLI: `deploy`, `pages deploy` and `--push` read the repository from `--owner` and `--repo`, else from the `origin` of the clone, and commit with the message `docs: publish the documentation site`. A publication stops, before anything is written, when the origin is not that repository on GitHub, in a folder inside another git repository and in a clone that is on no branch. `deploy` stops as well when the site cannot show what the documentation folder holds. Git no longer prints a line for each file it adds. `--path`, or `publishPath` of the project, names the folder of the address the site is served under, and a repository named `<owner>.github.io` is served at the root of `https://<owner>.github.io/`.
- GitHub Pages: the workflow the CLI writes builds the site of the project. Its home is the documentation instead of the search of repositories, each version also has an address of its own (`/v/<version>/`), and an unknown address shows the 404 page of the site, also with `--path`. To get it in a project published before, run `gitpagedocs deploy`: the workflow is replaced, and the command tells how to read what it said.
- Viewer: `GITPAGEDOCS_REPOSITORY_SEARCH=false` is followed in a GitHub Pages build too. Left out, such a build searches repositories as before. Such a build writes a page for the home and for each version, and leaves the address of a repository to the 404 page, which reads it, so each version is stored once.
- Viewer: in a site without the source viewer, its address shows the 404 page instead of opening itself again and again, and an address outside the folder a site is served under is no longer read as a repository. Only the repository named after its owner (`<owner>.github.io`) is built for the root of the address.
- MCP: the tools that read and write files refuse data files named after credentials (`credentials.json`, `secrets.yml`, `service-account.json`), as they refuse `.env` and private keys.
- CLI: `info [topic] [--json]`, `doctor`, `provider [id]`, `models [provider]`, `chat [question]`, `password`, `docs`, `mcp start`, `version` and `update` are kept, and `help [command]` describes each command. `chat --project` answers from the same files `document` reads, so from the source code of any language too, and no longer from the documentation and the layouts the project holds. It reads up to 50 MB of text and says when a project has more. With `config.autoUpdate`, a terminal is told once a day when a newer version exists. `--provider`, `--model` and `--project-name` choose the provider, the model and the entry of the configuration for one run.
- CLI: `--build`, `--serve`, `--full`, `--ai`, `--pages-actions`, `--user`, the `--<owner> --<repo>` shortcut, `init` and the `providers` alias are removed and refused with a message. The package no longer has a `prebuilt/` folder, and `pnpm start` runs `next start frontend` over a build made in the same mode, so its home is found at `/git-page-docs/`.
- CLI: Node.js 22.12 or newer is required. The entry loads the TypeScript sources in its own process instead of starting a second one.
- AI providers: the default model of Anthropic is `claude-opus-5-5`, and the catalog lists the Claude 5 models. A temperature is sent only to the models that accept one, an answer has room for 32,000 tokens, and a refusal or an error in the middle of an answer is reported instead of ending it as if it were complete.
- Layouts: the index no longer repeats the background of a theme family for its dark and its light layout. A layout names another by its id in `extends`, starts from what that layout changes and writes only what differs (an item of a list such as `layers` is joined with the one of the same `id`), and a text of `overrides` names a color of the palette as `{primary}` or `{primary|0.5}`, so each layout draws the shared description with its own colors. `gitpagelayouts/config.json` went from 717 KB and 27 190 lines to 418 KB and 12 442 lines, and a group or a list that fits in one line is written in one line. The templates, the list of layouts a published site reads and the data compiled for the CLI did not change.
- Configuration in several files: a language file names another language by its code in `extends` (`{ "extends": "pt", "langmenu": { "backToTop": "Topo" } }`), beside files by their path, to start from the texts of that language and write only the ones that change. The language is read from wherever its file is, in any format, even when it is turned off. The configuration file of a container (cover, links, downloads, code and diagram) names other files in `extends` too, in any format of a configuration part, and is now also accepted as `.txt` and `.ini`; an `.xml` file of a container names each file in an `<extends>` element. A file that cannot be used is named in the place of the container, and a language with that problem is skipped.
- Document guide: `routeGuideBrandAlignment` aligns the entries inside the guide at the `left`, the `center` or the `right`, on every screen width. It is set on a route, in `routeDefaults`, or for the whole site with `site.routeGuideBrandAlignmentDefault`, in any configuration format, and is apart from `routeGuideBrandPosition`, which says where the guide stands. With `right`, a deeper heading steps in from the right and the mark of the entry being read stands at the right. A guide that sets none keeps the look it had.
- Cover: the cover generated with the documentation keeps more room at its sides when it is opened on its own (`only=home`): `sideMargin` of 24px on a phone, 6% of the width in between and up to 112px on a wide screen. Other content, and a cover that sets no `sideMargin`, keep 20px to 64px.
- HTML container: a published site that shows the repository it was built from by its address (`/OWNER/REPOSITORY`) reads that documentation at the commit of the build, whatever the repository holds later, and frames its HTML pages as its own, as a local build does. They fill their frame in the device toolbar of Chrome, where a page kept apart from the site is drawn smaller than its frame. The build records the repository and the commit in `NEXT_PUBLIC_GITPAGEDOCS_SITE_REPOSITORY` and `NEXT_PUBLIC_GITPAGEDOCS_SITE_COMMIT`, from `GITHUB_REPOSITORY` and `GITHUB_SHA`; without both, and for any other repository, the documentation is read as it is and its HTML stays isolated from the site.
- Documentation: the guides and the READMEs name every configuration key as it is read now. Some of them still showed names of the earlier format, such as `ProjectLink` and `RouteGuide`, which lead to the error page of the configuration.
- Documentation: the HTML container page says why a framed page of another site, or the HTML of a visited repository, is drawn smaller than its frame in the device toolbar of recent versions of Chrome when the device pixel ratio chosen there is higher than the one of the screen, and how to see it at its real size.
- Loading: the official themes are drawn from the layouts index, with the shared values, the palette rules and the overrides it carries, so a site asks for one file instead of one for each of the 254 themes. A project that keeps its own layouts is read from its files as before. `@gitpagedocs/tools/layouts` exports the expansion the generator and the viewer share.
- Loading: the pages of a visited repository are read six at a time instead of one after another, and its layouts at the same time; the pages and their paths keep the order of the routes.
- Loading: the search home, the configuration error page and the source viewer no longer carry every document of the documentation, only the site settings and the themes they show. A link from one page of the site to another asks for that page when the reader goes there, not while the link is on the screen.
- HTML container: opened on its own (`only=html`), an HTML page, inline or of another address, takes the whole screen, whatever `container` says, without the card, the link and the margins around it. In the documentation the frame takes the whole of its area on every screen, so a small screen has one thing to scroll, the page inside the frame.
- Themes: a browser that refuses to keep data, as a private window with storage blocked or a frame without an origin does, starts on the theme of the site and on the mode its address asks for (`modetheme`), instead of the first theme of the catalogue.
- Containers: any container can end with a button that returns to the top of a long page, right after its pagination when it has one. `site.containerBackToTop` holds its options for every container (`enabled`, `minPageHeightViewports`, `alignment`, `display`, `icon` and `iconSize`) and is off by default; `backToTop` on a route of any collection turns it on or changes it for that container, and `routeDefaults` does it for a whole version. The keys are the same in every configuration format. The button stays beside the pagination controls on a phone, and a container in fullscreen does not show it. The paginated containers example turns it on in its PDF container.
- Configuration formats: every configuration file is accepted in `.json`, `.js`, `.ts`, `.xml`, `.txt` and `.ini`, with the same camelCase keys: the main file (looked for in that order, the JSON one first and alone), a version configuration, a language bundle, the layouts index and its templates. `.ini` is new: a `[section]` names where the keys after it go. Parts named in `extends` accept it too. Files of a visited repository are read as data and never executed.
- Links container: a `routesLinks` route shows one card for each link, which opens in a new tab or in place of the documentation, never in a frame. Its configuration is a `.json`, `.xml`, `.config.js` or `.config.ts` file in the `links` folder of each language, and only `http` and `https` addresses are accepted. Its cards follow the layout of the downloads ones, which now share the same list of cards. Menu list `menusHeaderLinks`, hierarchy key `links`, content-only view `only=links`.
- HTML container: a route with `url` shows a whole page of another address, with its scripts, forms, dialogs and downloads, as tall as the screen; a link under the frame always opens the page in a new tab, since its site decides whether it may be framed. Only `http` and `https` addresses are framed, and a page of the site's own origin named by a visited repository is given no origin. A new example route (94) frames the introduction guide.
- Paginated containers: changing the page of a container keeps it in place. The site no longer moves when the start of the container is on screen, and a container whose start is above the screen is brought back into view. While a new page loads, the container keeps the height it had. Every kind of container can be paginated, a cover included.
- Introduction guide: a button with an icon copies the install command.
- Layouts: the official catalog is written as small files under `gitpagelayouts/source/`, one with the shared values and one per theme family, joined through `extends`. `pnpm run layouts:sync` joins them into `gitpagelayouts/config.json`, which stays the one complete index sites read, so a site already published is not affected.
- Configuration in several files: a tool that reads its own files from disk can raise the limits of `extends` (128 files and 4 levels by default).
- Content-only view (`only=`): every container keeps a small space at its left and at its right, 20px on a phone and up to 64px on a wide screen. A cover sets its own with `sideMargin` (`min`, `max` and `fluid`) in its configuration.
- Source viewer: only the lines on screen are in the page, whatever the size of the file, so a large file opens and scrolls without holding the page on a slow computer or a phone. A line too long for one row, as in a minified bundle, continues on the rows below with a mark instead of a number, and no character is left out.
- Source viewer: a file is colored block by block while it is already readable, files of any size are colored, and a line over 2,000 characters stays plain text.
- Source viewer: the search over the files answers each key at once and draws 200 results at a time, with a button for the next ones.
- Themes: 80 new themes, the Horizon collection: 40 parallax families, each with a dark and a light variant of the same animated composition. The catalog now has 254 themes, 190 of them animated. Their text keeps a contrast of at least 7:1 over the page and the cards, and accents at least 4.5:1.
- Configuration: any configuration file can name other files in `extends`, so a large file can be kept as several small ones: the site configuration, the configuration of a version, a language file and the index of the layouts. The files can be `.json`, `.xml`, `.js`, `.mjs`, `.ts` or `.txt`, are read as data, and must be inside the folder of the file that names them. A file that cannot be used is named on an error page, and stops the build of your own site. A file without `extends` is read as before.
- Official site: the search screen has an "Introduction" entry that opens `/introduction-guide`. The three entries have one size: side by side on a wide screen, one under the other on a narrow one.
- Official site: a repository can keep its documentation in folders with any name. `gitpagedocsconfig.json`, `.xml`, `.js` or `.ts` at its root points to them (`{ "gitpagedocs": "docs", "gitpagelayouts": "layouts" }`); script files are read as data. Without the file, `gitpagedocs/` and `gitpagelayouts/` are read as before.
- Official site: the page of a repository that is not installed says what the site looks for, and why a `gitpagedocsconfig` file could not be used.
- Viewer: the layouts of a project, in `gitpagelayouts/` or in the folder named in `gitpagedocsconfig`, are shown before the official ones, also when `layoutsConfigPathOfficial` is `true`. Remove the folder to see the official ones.
- Viewer: when a file of the project's layouts is missing or broken, none of them is rendered: the official layouts are shown and a message names the file.
- Viewer: `GITPAGEDOCS_LAYOUTS_SOURCE` is gone; the development server always shows the layouts of the checkout.
- Official site: the docs folder and the layouts folder are independent, so either can be renamed, and the docs folder can be inside `gitpagedocs/`, such as `gitpagedocs/docs`.
- CLI: the Pages workflow of a project with a renamed docs folder stops when that folder is missing, instead of publishing the documentation of the viewer.
- CLI: other folder names are declared in `gitpagedocsconfig.json`, and every command follows the folders that file names. `doctor` checks the docs folder in use.
- CLI: `deploy` commits the docs folder of the project instead of always `gitpagedocs/`, together with the file that declares it and the layouts folder it may name.
- Containers: the buttons over a content (copy, download, open on its own, fullscreen) are squares of one size in every container: 44px on small and touch screens, 36px elsewhere. They take a row of their own above the content, so they never cover it, and wrap where they do not fit.
- Containers: the icon buttons of the audio and PDF containers have that size too. On a phone the actions of the code and Mermaid containers are icons side by side instead of a column; the debugger and the scenario player keep theirs.
- Focus mode: copy, download and close stand on one line, with one size, and a long title wraps beside them.
- Fullscreen: the close button no longer covers the corner of the content.
- Markdown documents: the previous, next and back to top buttons grow with the actions over the document on small and touch screens.
- Markdown container: the link that opens a page on its own is shown also when fullscreen is turned off.
- AI chat: `site.aiChatEraseOnLock` (default `true`) erases the conversation, the attachments, the key, the password and the chosen provider after the idle time, in the drawer and in the `/ai` console. The key then lives only in the memory of the page. With `false`, the chat only locks, as before.
- AI chat: `site.aiChatAutoLockSeconds` is now 10 by default instead of 30. A limit under twenty seconds is half quiet, half countdown.
- AI chat: `site.aiChatServer` sends the questions to a server of your own, so that no provider key reaches the browser. The reader is recognized by an `HttpOnly` cookie, or by a JWT from `tokenEndpoint` or `tokenStorageKey`. Only the configuration of the site itself is used, never the one of a visited repository, which cannot turn the erasing off either. The documentation explains how to write the server.
- AI chat: the guide tells the risks of each mode, in Portuguese, English and Spanish, and what a site cannot erase.
- AI chat: answers are cleaned before they are shown, so that scripts, forms, frames and images in them do not run or load.
- AI chat: the padlock locks without erasing, also with `aiChatEraseOnLock: true`. The keys and the conversations stay encrypted until the password brings them back, and the idle time does not erase a locked chat.
- AI chat: "Reset password" is a button under the one that creates the password or unlocks, with the same size.
- AI chat: several conversations at once, each one in a tab with its own draft, and a history by day, with a search, in a dialog in the middle of the window. The history lasts for the session.
- AI chat: the settings choose the AI of every conversation or only of the current one, and the composer shows which one answers.
- AI chat: a gear in each tab and in each entry of the history chooses the AI of that conversation. It can begin with one provider and go on with another, which receives what was said, or go back to the AI of all.
- AI chat: the history has pages, and its entries have the same buttons in the same place on every screen.
- AI chat: a reply cancelled before its first word is no longer sent with the next question, which some providers refused.
- AI chat: the guide of the chat that asks for a key tells who publishes the site how to answer through `site.aiChatServer`, without a key in the browser, in Portuguese, English and Spanish.
- AI chat: an audio sent to Gemini is no longer left as an empty question when another provider goes on with the conversation.
- AI chat: a button of the header goes back to the chat from the guide and from the settings. "Erase all data" erases every key and conversation with `aiChatEraseOnLock: false` too, as its text says.
- PDF container: on narrow and touch screens the site draws the pages itself, at the width of the container and with a text for screen readers. The reader of the browser did not fit there, and many phones do not have one. Wider screens keep it, with its search, zoom and printing.
- PDF container: its buttons stay on the same side as the ones of every other container.
- Video container: the height follows the width, so that a small screen has no empty space under the video.
- Mermaid container: the question mark of a node opens a dialog in the middle of the window, over a darker page, on any screen. It was a panel at the side.
- Security: the inline HTML pages of a visited repository run isolated from the site that shows them, so they cannot read its storage, a key being typed or the session of the reader. Pages of the site itself keep working as before; a visited page that uses `localStorage` no longer can.
- AI chat: a reply that stops arriving for two minutes ends with an error instead of waiting forever.
- Official site: the text of "Search" and "Try again", in the page of a repository without documentation, is readable on every theme. On Carbon it was white over white.
- Official site: "Try again", and searching the same repository again, look at the repository again instead of loading forever.

## 0.0.58 - 2026-12-14 - Cover links that open in place, in the tab or in a new tab

- Cover container: `open` says how a call to action, a link of the navigation, a link of a section and a card open. `direct` shows the page in place, without loading the site again, as the previous and next buttons of the documentation do; `sameTab` loads the address in the tab; `newTab` opens a new tab.
- Cover container: a `route` opens as `direct` and a `url` as `newTab` unless the link says otherwise. Only a `route` can be `direct`; a `url` asked to open in place is reported to the reader.
- Cover container: a `direct` link is still a link. Its address can be copied, Ctrl, Shift or the middle button open it elsewhere, and a cover shown on its own loads the page.
- Cover container: `newTab` is still read as a short form of `open`, and `open` is read from `.json`, `.xml`, `.config.js` and `.config.ts`.
- Containers: the buttons that open a content on its own and in fullscreen, shown over its corner, get a strip of their own above the content on every screen and for every kind of content, so they never cover a title or a text.

## 0.0.57 - 2026-12-14 - A cover with videos of any platform, audio and its own motion

- Cover container: a `video` whose address belongs to YouTube, Vimeo, TikTok, X, LinkedIn or Instagram is played by the player of that platform, told by the site of the address or named in `provider`; `provider: "iframe"` embeds the `https` player of any other platform. A file keeps the player of the browser.
- Cover container: `audio` plays a sound under the calls to action and a section of type `audio` plays one further down, from a file or from an address of Spotify, SoundCloud, Bandcamp, Deezer or another platform.
- Cover container: `motion` is `true`, `false` or an object with `effect` (`rise`, `fade`, `slide`, `zoom`), `duration`, `delay`, `stagger`, `distance`, `ease`, `once`, `amount`, `hoverLift` and `pressScale`; a section may have a `motion` of its own, which starts from the one of the cover.
- Cover container: the player of a platform is kept apart from the page, is loaded only when it is near the screen and is named for assistive technology; a wrong platform, a platform for a file and a player that is not `https` are reported to the reader.
- Cover container: media and motion are read from `.json`, `.xml` (`<audio>`, `provider`, `<motion>`), `.config.js` and `.config.ts`; the language menu gains `homeAudio`.
- Video and audio routes: the id of a YouTube video is also read from shorts, live, player and privacy-mode addresses.

## 0.0.56 - 2026-12-13 - A cover with a previous and a next link

- Cover container: `navigation` gives a cover a link back and a link forward, with the look of the previous and next buttons of the documentation. Each one opens a page of the documentation (`route`) or sends the reader to a web address (`url`), and has its own label, icon, `newTab` and CSS; a navigation has one of them or both.
- Cover container: `alignment` puts the links at the left, the center, the right or one at each end (`between`); `placement` shows the navigation above the introduction, under the sections or in both places; `display` shows icons, texts or both, and `iconSize` sizes the icons.
- Cover container: the navigation is read from `.json`, `.xml` (`<navigation>` with `<previous>` and `<next>`), `.config.js` and `.config.ts`, and its name for assistive technology is `homeNavigation` of the language menu.
- Generator: the cover of the default site ends with a link forward to the first steps, and the guide of the container documents the navigation.
- Repository: the contributor guide and the changelog describe the quality step in neutral words, and a local tool configuration is no longer tracked.

## 0.0.55 - 2026-12-13 - A cover built from sections: text, images, video, links and cards

- Cover container: `sections` lists the parts of a cover under its highlights, in the order they are shown. A section is a `text`, `images`, a `video`, `links` or `cards`, with a title, a text and its own `css`, `lightCss` and `darkCss`. A card may have an icon and an image, and opens a page of the documentation or a web address when it is given one.
- Cover container: `image` shows an image beside the introduction on a cover without a video, with what it shows (`alt`) and a caption.
- Cover container: `align` starts or centers the introduction, `mediaPosition` puts the video or the image before or after it, and `fullHeight: false` makes the first screen as tall as what it shows.
- Cover container: a problem found in an entry names that entry as the configuration does (`sections[2].cards[1].image`), also when entries before it were left out.
- Cover container: sections, the image and the layout are read from `.json`, `.xml`, `.config.js` and `.config.ts`; in XML each `<section>` holds its `<image>`, `<video>`, `<link>` or `<card>` elements.
- Generator: the cover of the default site has a section of cards that open its first pages and a section with a picture of the site, and the guide of the container (route 48) documents every new key.

## 0.0.54 - 2026-12-12 - The cover comes first and the two entries of the search screen sit side by side

- Order: `home` is the first content type of the default `hierarchyPage` and `hierarchyMenu`, so the cover is listed above the Markdown pages in the menu. A site that sets its own order keeps it.
- Search screen: the entries that open the source viewer and the code studio sit side by side, without a line of text above each one; what each entry offers is the tooltip of its link. On a narrow screen they are one under the other, as wide as the card.

## 0.0.53 - 2026-12-11 - A cover container, a narrated introduction and the code studio one click from the search

- Cover container: a `routesHome` route is the cover of a documentation, as tall as the screen: a short line, a title, a subtitle, an introduction, a command to copy, calls to action that open a page or an address, a video and a row of highlights. It is described in `.json`, `.xml`, `.config.js` or `.config.ts`, kept in the `home` folder of each language, and opens on its own with `?only=home`.
- Cover container: its parts fade and rise into place with a light entrance, loaded apart from the page and switched off by `motion: false` or by the reduced-motion preference of the reader. A value that is wrong in the configuration is shown to the reader.
- Video: on a narrow screen the video of a cover opens in fullscreen as soon as it plays.
- Introduction guide: a narrated video of the project, with captions, in English and Portuguese; the Spanish page plays the English narration with Spanish captions. The same video is on the cover of the official documentation.
- Search screen: a second entry opens the code studio, and the code studio has a button that goes back to the search.
- Themes: the chosen theme and its mode are saved in the browser at the moment they change, and a page left open follows the theme chosen in another tab or on another page, family included, instead of only its mode.
- Generator: the default site has one cover (route 100), written in `home.json` for each language, and a guide page for the container (route 48). The texts of the cover are in the language menu (`titleHeaderMenuHome`, `homeIssues`, `homeCopyCommand`, `homeCommandCopied`, `homeVideo`, `homeFeatures`, `codeStudioEntryHint`, `codeStudioEntryAction`).

## 0.0.52 - 2026-12-11 - Downloads that adapt to the number of files and a content on its own in the middle of the screen

- Viewer: a content opened on its own (`?only=<type>`) stands in the middle of the screen, across and down, for every container: Markdown, source viewer, HTML, video, audio, PDF, Mermaid, code and downloads. A content taller than the screen starts at the top, so its beginning is never cut.
- Downloads container: the cards of a row that is not full grow to fill it. Three files are two above and one below, as wide as both; two stand side by side; one takes the whole width.
- Downloads container: without `columns`, the number of files decides how many cards a row has: 2 for 2 to 4 files, 3 for 5 to 9 and 4 beyond. `columns` still sets it by hand.
- Downloads container: on a narrow screen the files are shown one page at a time, four to a page, with buttons to move between the pages; four files or fewer show no pages. `pageSize` in the configuration changes how many a page holds. The texts of the pages are in the language menu (`downloadsPages`, `downloadsPage`, `downloadsPreviousPage`, `downloadsNextPage`).

## 0.0.51 - 2026-12-10 - A downloads container: files of any format with a title, a description and a configurable button

- Viewer: downloads is a content type of its own. A `routesDownloads` route shows a title, a description and one card for each file: what the file is, its name, its size and a button that saves it. A route lists one file or many, of any format (`.txt`, `.zip`, `.rar`, `.png`, an installer). `menusHeaderDownloads` puts the route in the menu, `downloads` takes its place in `hierarchyPage` and `hierarchyMenu`, and `?only=downloads` opens the container on its own.
- Viewer: the route points to a configuration written in `.json`, `.xml`, `.config.js` or `.config.ts`, with `title`, `description`, `columns` (1 to 4), `button` and `items`. Each item has `title`, `description`, `size`, `fileName` and its file as `file` (a path inside the folder of the configuration) or `url` (an `http` or `https` address). A path that leaves the folder, an absolute path and any other kind of address are refused, and the container tells which file had the problem.
- Viewer: the button is configurable for all files and for each one: `label`, `icon` (a React icon tag), `iconVisible`, `width` (`full` or `auto`), `css`, `lightCss` and `darkCss`. Its default text comes from the language menu (`downloadsDownload`).
- Viewer: the button fetches the file and saves it with its name, so a text or a picture is saved instead of opened. A file on a site that does not allow that is opened in a new tab, and the container says so.
- Viewer: on a wide page the cards sit side by side with the same height and their buttons on one line; on a narrow screen they stand one under the other, centered, each with a button as wide as the card.
- Viewer: a local build serves every file of a `downloads` folder, whatever its format.
- Command line: the files of a version gain the `downloads` folder in each language. The generated documentation has four example routes, one per configuration format, with the same four files (a text, a JSON file, a picture and a compressed folder), and a guide page of the container in English, Portuguese and Spanish.

## 0.0.50 - 2026-12-10 - Narrow screens: cleaner chapter numerals, more room between the parts of a page and the radio playlist in the middle

- Introduction guide: on narrow screens the numeral of a chapter is smaller and filled with a soft tone of the accent. As an outline, a small numeral showed the lines where the strokes of a digit cross (6, 8, 9).
- Viewer: on narrow screens there is more room between the parts of a page: between containers (16px to 32px), between the title, the description and the content, around the breadcrumb of the route guide, between the route guide and the container after it, and around the pagination buttons.
- Viewer: on narrow screens the radio playlist opens in the middle of the screen, and at the top only when it is taller than the screen.

## 0.0.49 - 2026-12-10 - A code studio to write an example from nothing and the files of a version kept in one folder per kind

- Viewer: the public viewer has a new page, `/code-studio`, beside `/introduction-guide`. The user chooses one of the nine languages, writes the program, its input and its expected output, and adds the steps of the debugger (line, variables, call stack, what was printed and a note). The code container beside the form shows the result while it is written, with the play button, the debugger and, for JavaScript, a real run in the browser. A step whose line is not a number is told as a problem instead of being dropped.
- Viewer: the studio downloads the configuration (`code-<language>.json`, the program included) and the program alone, and shows the route and the menu entry to add to the configuration of a version.
- Code container: the run button and the play button are icon buttons like the others of the toolbar, in the colors of the layout, instead of a filled button of their own.
- Generated documentation: inside the folder of each language, the files of a version are kept apart by kind: `md/`, `html/`, `mmd/`, `code/`, `pdfs/` and `audio/`. The routes and menus of the generated configuration point to the new places, and the pages written with AI go to `md/`. The viewer reads the path written in each route, so a version kept in one folder per language still opens.
- Generated documentation: the "Code container" guide page describes the studio, and the folder contract lists the new folders, in English, Portuguese and Spanish.

## 0.0.48 - 2026-12-10 - A play button for every program, an example the reader can rewrite and a guided command line in one pattern

- Code container: a program that cannot be run in the page (a language without a run service) gets a play button beside Edit. It takes the steps straight to the last one, past every breakpoint, so the reader sees how the program ends: the last line, the final output and the final variables. Where the program can be run, the same place holds the Run button. A program without steps, or one the reader changed, has that button turned off, and a changed one tells that it needs a run service.
- Code container: with `editable`, the edit button opens the program, its input and its expected output for writing, in every language. After a run, or at the last step, what was printed is compared with the expected output, also when the program or the input was changed, and a difference is told as an error. Restore brings the program, the input and the expected output back as the author wrote them.
- Command line: the guided flow asks, in this order, the layout source, `GitHub owner (optional)`, `GitHub repo (optional)`, `GitHub config I.A (optional)` (yes or no), `GitHub Generate Documentation (optional)` (the prompt for the documentation), `GitHub public (optional)` (yes or no) and `GitHub public path (optional)`. The questions about AI and publishing come only when the owner and the repository were answered, and each can be skipped: no AI, the default instructions, no publishing, the root of the site. The address the site will have is shown before anything is pushed. With AI chosen, its own questions (provider, model, what to read) follow and do not ask for the prompt or the publishing again.
- Generated documentation: the "Code container" guide page describes the button in English, Portuguese and Spanish, and its name is a new text of the language menu.

## 0.0.47 - 2026-12-10 - Information on the nodes of a diagram and code buttons in one column on a phone

- Mermaid container: a diagram configuration takes `details`, an object of node ids. Each value is a text, or a `title` with its `text`. A node named there gets a question mark on its corner; a click, a touch or Enter opens a panel at the side of the window with the title and the text of that node. The X, Escape or a click outside closes it and the focus returns to the mark. The marks are hidden while the diagram is edited and are left out of the downloaded SVG.
- Mermaid container: the checkout example of the generated documentation brings information on three of its nodes, and the Mermaid guide page describes `details` in English, Portuguese and Spanish.
- Code container: on a narrow page and on a phone the actions of the program and the buttons of the debugger go one below the other, with the same width, height, gap and corners; the speed takes a row of its own.
- Code container: Run is an icon button like the others; its name stays as a tooltip and for screen readers.

## 0.0.46 - 2026-12-10 - A code container with input, output and a debugger, Markdown closer to GitHub and a guided command line

- Code container: a new content type, `code`, with `routesCode`, `menusHeaderCode`, its place in `hierarchyPage` and `hierarchyMenu`, and `?only=code`. A route opens a program with colors and line numbers, its input, its output, a Run button and a debugger: restart, step back, play or pause, step, continue to the next breakpoint, stop and speed, with the current line marked, the variables (the one that just changed is highlighted), the call stack, the output so far and a note per step. A click on a line number sets a breakpoint. Java, Rust, Python, C#, C++, TypeScript, JavaScript, Go and C are known.
- Code container: `path` names a source file or a configuration with the program, its input, its expected output and its steps, written with the same camelCase keys in `.json`, `.xml`, `.config.js` or `.config.ts`. Script configurations are read as data and never executed; every problem of a file is shown above the container and what is valid is kept.
- Code container: JavaScript runs in the reader's browser, in a worker that is ended after `runner.timeoutMs`. The other languages run on the service named by `runner.url`, which takes the request of the Piston execution engine; without one, the program, its expected output and its steps are still shown. After a run the container tells whether the output matches the expected one. `editable` lets the reader change the program; the steps wait until the original is restored.
- Code container: follows the active layout and its light or dark mode. On a wide page the program sits beside its panels; on a narrow one and on a phone everything stacks in one column and the buttons take the size of a finger.
- Generated documentation: nine code examples (the same program in each language, in the four configuration formats), a "Code container" guide page and every text of the container in English, Portuguese and Spanish.
- Markdown: a quote that starts with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]` is shown as an alert, footnotes (`[^1]`) are linked to their references and back, tables get alternating rows and every code block gets a copy button.
- Markdown: a Mermaid diagram inside a page gets zoom in, zoom out, reset, four arrows to move it and full screen; a mouse or a pen also drags it. The controls are named in the language of the reader.
- CLI: the guided flow asks, after the owner and the repository, whether to write the documentation with AI and whether to publish to GitHub Pages; it then asks the path of the site (empty for the root of the repository's site), shows the address the site will have and asks to confirm it before anything is pushed. The AI flow asks the same path.
- CLI: the "Layouts folder" question takes a name, created in the folder the command runs in; an empty answer uses the default name.
- Update packages and documentation to 0.0.46 while preserving earlier documentation versions.

## 0.0.45 - 2026-12-08 - Full paths for the layouts folder on Linux and macOS

- CLI: a full path given in `--layouts-dir` on Linux and macOS is read as the folder it names inside the project, and the project folder itself or a folder outside it is refused, as on Windows. Before, the path lost its first slash and a folder with the whole path was created inside the project.
- Update packages and documentation to 0.0.45 while preserving earlier documentation versions.

## 0.0.44 - 2026-12-08 - The published command line starts again

- CLI: the published package includes its `settings` folder. Since 0.0.38 it was left out, so the installed command stopped at start with `Cannot find module '../../settings/project-settings-store'`; running from the source repository was not affected. A test now checks that every file the package's sources import is among the published files.
- Update packages and documentation to 0.0.44 while preserving earlier documentation versions.

## 0.0.43 - 2026-12-08 - A complete flowchart editor, diagrams that open whole and centered, and a command line that says what is wrong

- Mermaid container: a diagram opens whole and centered, with a margin around it, and stays so as the window changes until it is zoomed. A diagram too wide for a phone opens at 50%, centered on its middle, so its text stays readable. The reset button and the `0` key return to that view.
- Mermaid container: the zoom goes from 25% to 800% and its percentage is a field: type a value and press Enter. Four arrow buttons move the diagram, beside the magnifiers; on a narrow area the arrows and the zoom take a row each. Both magnifiers are disabled at the limits.
- Diagram editor: three more shapes (double circle, trapezoid, manual operation), a line with an arrow at both ends, six block colors, duplicating a block, reversing a connection, and undo and redo for every change. With the diagram focused, Ctrl/⌘+Z undoes, Ctrl+Y or Ctrl+Shift+Z redoes, Ctrl+D duplicates the selected block, Delete removes the selection and Escape clears it. A connection is selected by clicking its line on the diagram.
- Diagram editor: on wide containers every control of the bar has the same size and so has every shape; on narrow ones the toolbar, the scenario player and the editor stack into one column with the same edges, height and borders.
- Diagrams follow the active layout also when its cards are not one solid color: the page color is used for the blocks instead of the built-in theme.
- CLI: `gitpagedocs help`, `--help` and `-h` list every command and option and generate nothing. Before, they generated the documentation files.
- CLI: an unknown command, an unknown option, an option without its value and a `--search` value other than `true` or `false` stop with a one-line message. Before, they were ignored and the documentation was generated with the defaults.
- CLI: a folder given as a full path (at the "Layouts folder" prompt, in `--layouts-dir` or in `--output`) is taken as the folder it names inside the project; the project folder itself and a folder outside it are refused with a message, and the prompt asks again. Before, the full path was joined to the project folder and the command failed with `ENOENT`. `--home --output` accepts a full path.
- CLI: `deploy`, `pages` and `--push` without an owner and a repository take them from the origin of the clone when nobody can be asked, or stop before generating anything.
- CLI: the entry points are kept with LF line endings, so a Windows checkout cannot break their first line.
- Update packages and documentation to 0.0.43 while preserving earlier documentation versions.

## 0.0.42 - 2026-12-07 - Drag and create in the diagram editor, scenario steps always in sight and one diagram background

- Mermaid container: the editor of a flowchart has two modes. **Form** is the list of fields; **Drag and create** edits the diagram itself: a shape dragged onto the diagram adds a block, one block dragged onto another connects them, and dragged onto an empty area it gets a new connected block. A click selects a block or a group and shows its fields, a double click goes to its text and Delete removes it.
- Mermaid container: a scenario shows every step whole. The viewport centers on everything the step marks when it fits, otherwise on the blocks the step arrives at, so a long connection no longer pulls them out of sight; a step that marks nothing leaves the viewport where it is. The text and the arrowhead of a walked connection are lit with it.
- Diagrams have one background color, from the active layout: groups are outlined instead of filled.
- Update packages and documentation to 0.0.42 while preserving earlier documentation versions.

## 0.0.41 - 2026-12-07 - Diagram editor, zoom inside the diagram area and responsive scenario controls

- Mermaid container: with `editable: true` in a `routesMmd` route, an edit button opens an editor of the diagram. The reader changes the direction, adds, renames and removes blocks (nine shapes), connections (four line styles, with text) and groups, edits the Mermaid source of any diagram type, starts a new diagram or restores the original. The diagram is drawn again as it changes, and copy and download use the edited version, so a diagram built in the page is saved as a `.mmd` file. Nothing is written to the site.
- Mermaid container: both magnifiers, the reset button and the percentage sit inside the diagram area, in its top corner, and the percentage is shown at every width.
- Mermaid container: on narrow containers the scenario picker takes a line of its own, above the player and the speed, so its text is no longer cut.
- The example diagram routes of the documentation are editable; the Mermaid guide (English, Portuguese and Spanish) and the README describe the editor.
- Update packages and documentation to 0.0.41 while preserving earlier documentation versions.

## 0.0.40 - 2026-12-07 - Diagram follows the scenario, plain toolbar and wheel scrolling over code blocks

- Mermaid container: the viewport scrolls to the step of the scenario being shown, on every step and during playback, and returns to the start on restart; with reduced motion it moves at once.
- Mermaid container: every toolbar button is in one group on one side, with nothing drawn around the row; links in the row keep the height of the buttons on touch screens.
- Fix: the mouse wheel scrolls the page again with the pointer over a code block or a diagram in a Markdown page, and over a Mermaid viewport that cannot scroll further.
- Update packages and documentation to 0.0.40 while preserving earlier documentation versions.

## 0.0.39 - 2026-12-07 - Scrollable diagrams, one row of controls and diagrams in Markdown

- Mermaid container: the diagram is drawn at its own size inside a viewport that is always as wide as the container and scrolls in both directions, with scrollbars in the colors of the active theme. It no longer leaves the container or shrinks it. Zoom keeps the point under the pointer in place; drag, the arrow keys and touch scroll it.
- Mermaid container: zoom, source, copy, downloads, the content-only link and fullscreen are side by side on one row; the scenario picker, outcome, player and speed are on one row too. On narrow screens the buttons shrink, the zoom figure and field names give their place to the controls, and a row scrolls sideways before it would wrap.
- Source viewer: the content-only link sits beside the GitHub link instead of over it.
- Cards that keep their actions in the corner give them a row of their own on narrow screens, so they never cover the title.
- Markdown: a fenced block marked `mmd` is drawn as a diagram like `mermaid`; diagrams in Markdown use the colors of the active layout, are drawn again when it changes and never exceed the page width.
- Documentation: the Mermaid guide (English, Portuguese and Spanish) and the README show a diagram written in Markdown.
- Update packages and documentation to 0.0.39 while preserving earlier documentation versions.

## 0.0.38 - 2026-12-06 - Mermaid container, content-only links, language files and project settings

- Mermaid container: `routesMmd` and `menusHeaderMmd` show a diagram with zoom, pan, source view, copy and `.mmd` / SVG download, in the colors of the active theme. A scenario file (`.json`, `.js`, `.mjs` or `.ts`, read as data and never executed) adds play, pause, step, restart and speed, with success and failure paths. `hierarchyPage` and `hierarchyMenu` accept `mmd`. The generated documentation includes four examples in English, Portuguese and Spanish.
- Content-only links: every container (Markdown, source viewer, HTML, video, audio, PDF and Mermaid) has a link beside its fullscreen button that opens only that content in a new tab, at the page address plus `only=<type>`. Access rules still apply and fullscreen is unchanged.
- Languages: `site.languages` registers each language under any name with `enabled` and the `path` of its file (any folder; `.json`, `.js`, `.mjs` or `.ts`). Translated texts moved out of `config.json` into those files, including the pagination labels; each file names every registered language. Plain `true`/`false` entries keep working.
- `versionControl.updateDateFormat` (and the same key on one version) sets how `updateDate` is shown in each language.
- CLI: `.gitpagedocsconfig` in the project holds the folder names and the AI options (never an API key) and is created on the first generation. `gitpagedocs config` edits everything step by step; `config show`, `path`, `keys`, `get`, `set`, `languages` and `language` do one thing each. `gitpagedocs info [topic] [--json]` describes every feature and how the project is set up. `config clear` and the AI commands use the project they are run for.
- Custom folders: the Pages workflow copies the docs and layouts folders named in the settings onto the ones the site build reads. Paths written inside a configuration keep the standard `gitpagedocs/` root.
- Update packages and documentation to 0.0.38 while preserving earlier documentation versions.

## 0.0.37 - 2026-12-06 - camelCase configuration keys

- **Breaking:** every configuration key is camelCase and the names of earlier releases are no longer read. Generate the documentation again with this version, or rename the keys, before publishing.
- Root configuration: `VersionControl` is `versionControl`; a version entry keeps one `path` (the duplicate `PathConfig` is gone) and uses `projectLink`, `previewProject`, `updateDate`, `sourceViewer` and `sourceViewerPath`.
- Site: `ThemeDefault` is `defaultTheme`, `ThemeModeDefault` is `defaultThemeMode`, `SiteHeaderName` is `headerName`, `SiteIconPath` is `iconPath`, `RouteGuide` is `routeGuide`, and the focus mode switch `FocusMode` moved into `focusMode.enabled`. The remaining PascalCase keys only change their first letter, the misspelled `layoutsConfigPath*Oficial*` keys are `layoutsConfigPath*Official*`, and `site.icons` entries are camelCase (`navMenuOpen`). Flat `Icon*` keys are no longer read from a configuration file.
- Version configuration: `routes-md` is `routesMd` (likewise `routesHtml`, `routesVideo`, `routesAudio`, `routesPdf`, `routesSourceViewer`), `menus-header-md` is `menusHeaderMd` (likewise for the other types), `path-click` is `pathClick`, the `source-viewer` keys are `sourceViewer` and `sourceViewerPath`, and the route guide keys are `routeGuide`, `routeGuideBrand`, `routeGuideSpecificBrand`, `routeGuideTags`, `routeGuideBrandPosition` and `routeGuideBrandContainerTop`. The content type value `source-viewer` and its URLs are unchanged.
- Language bundles: the six `Pdf*` labels start with a lower-case letter (`pdfDownload`). The default access key id of the generated example is `docsKey`.
- Layout catalog: `base.derived` in `gitpagelayouts/config.json` is a nested object instead of dotted paths used as keys. Generated templates are unchanged.
- A site whose root or active version configuration still uses an earlier format shows a dedicated error page in English, Portuguese and Spanish: it states that the documentation could not be rendered, names the file and each outdated key with its current name, and recommends updating the documentation. The remote loader no longer leaves a failed load unhandled.
- Update packages and documentation to 0.0.37 while preserving earlier documentation versions.

## 0.0.36 - 2026-12-06 - Project retrieval and guided publishing

- Add retrieval over the project (pure TypeScript, in memory): text files are split into passages and ranked against a question by term relevance (BM25). No index is written to disk and no embedding service is called.
- MCP: `retrieve_context` returns the passages most relevant to a query with file paths and line ranges, and `ask_project` answers a question from those passages and lists its sources. Protected paths are never read.
- CLI: `gitpagedocs chat --project` answers from the text files of the current directory and prints the sources of each answer.
- CLI: the `gitpagedocs ai` workflow ends by asking whether to publish; it suggests the repository of the git remote, writes the Pages workflow, commits and pushes. A failed push keeps the generated files and prints the command to retry.
- CLI: sources larger than the context size are reduced to the passages most relevant to the documentation; `GITPAGEDOCS_AI_CONTEXT_CHARS` changes the size.
- Update packages and documentation to 0.0.36 while preserving earlier documentation versions.

## 0.0.35 - 2026-12-06 - Hardened MCP tool inputs

- MCP file tools refuse protected paths: reads and searches skip `.git/`, `.env` files (templates such as `.env.example` stay readable), `.npmrc`, `.netrc`, `.pypirc`, SSH private keys and key/certificate stores, so their content is never returned or sent to a provider; writes refuse the same paths and `.github/workflows/`.
- MCP tool inputs are validated before any work: provider IDs must come from the catalog, model names are limited to 200 safe characters, and paths, queries, prompts and written content have size limits.
- A provider call from the MCP server ends with an error after 300 seconds without an answer; `GITPAGEDOCS_AI_TIMEOUT_MS` changes the limit.
- Reading a directory with `read_file` reports a validation error instead of a raw filesystem error.
- Update packages and documentation to 0.0.35 while preserving earlier documentation versions.

## 0.0.34 - 2026-12-06 - Session-only AI keys

- The CLI no longer writes an API key to disk. `gitpagedocs ai` and `gitpagedocs chat` read it from the provider's environment variable or from a masked prompt, keep it sealed in memory (AES-256-GCM under a random one-time key) for that run and destroy it when the command ends.
- `.gitpagedocsconfig` stores settings only. A plaintext `apiKey`, the `apiKeyEncrypted` flag and the `.gitpagedocsvault` file written by earlier versions are erased automatically on the next `ai` or `chat` run, keeping the other settings; `GITPAGEDOCS_VAULT_PASSWORD` is no longer read.
- The site keeps its password-encrypted key vault in the tab's `sessionStorage`, erased when the tab or the browser closes; a vault persisted in `localStorage` by earlier versions is deleted on load.
- Google Gemini receives the key in the `x-goog-api-key` request header instead of the URL.
- A key echoed by a provider is removed from CLI error messages and from MCP error results.
- The MCP server reads provider keys from the catalog's environment variables, validates `.gitpagedocs-mcp.json` and reports the package version to clients.
- `gitpagedocs chat --provider` accepts every catalog provider id, and `CLAUDE_API_KEY` is accepted next to `ANTHROPIC_API_KEY` everywhere.
- Update packages and documentation to 0.0.34 while preserving earlier documentation versions.

## 0.0.33 - 2026-11-29 - Unified layout configuration

- Consolidate the official layout catalog, shared defaults, theme definitions and fallback IDs in `gitpagelayouts/config.json`.
- Remove the separate `v2/`, `layoutsConfig.json` and `layoutsFallbackConfig.json` sources while preserving the 174 templates, per-theme documentation and catalog README.
- Generate local CLI catalogs at `gitpagelayouts/config.json` and prefer the new filename when loading layouts; retain support for existing catalogs using the previous filename.
- Update layout authoring guides and release examples to the unified configuration while retaining earlier documentation versions.

## 0.0.32 - 2026-11-28 - Wider voice picker on desktop

- Give the browser voice picker more width on desktop while retaining its centered, dimmed dialog and responsive small-screen layout.
- Validate bundled media before generating versioned pages so missing files fail promptly.
- Show AI CLI status and generation messages in English.
- Update packages and documentation to 0.0.32 while preserving earlier documentation versions.

## 0.0.31 - 2026-11-28 - Mermaid diagrams and responsive reading controls

- Render Mermaid fenced code blocks in documentation pages, focus mode and source-viewer Markdown previews.
- Load the diagram renderer only in the browser and adapt diagrams to the active light or dark mode.
- Enforce strict diagram security with disabled click actions and callbacks, protected configuration, and limits of 50,000 source characters per block and 500 flowchart edges.
- Keep invalid or oversized diagrams readable as source code; preserve the original Markdown when copying or downloading.
- Center and stack reading controls on narrow screens, and choose browser voices in a centered dialog with a dimmed backdrop.
- Center mobile document navigation and reduce gaps around breadcrumbs, content and the footer while keeping controls clear of the text.
- Update compatible runtime dependencies and security patches; the frontend runtime requires Node.js 20.9 or later.
- Add accessible flowchart and sequence examples in English, Portuguese and Spanish. Update packages and documentation to 0.0.31 while retaining earlier versions.

## 0.0.30 - 2026-11-24 - Unicode source files and repository tree navigation

- Decode UTF-16LE and UTF-16BE source files marked with a BOM through the native text decoder, preserving UTF-8 as the default.
- Preserve accented characters and non-Latin text in the Source code viewer without modifying repository files.
- Show complete names in the repository tree with horizontal and vertical scrolling; expand or collapse folders without replacing the open file or changing the current URL.
- Align React state and setter names, simplify optional PDF types and fullscreen checks, and synchronize UI tests with Testing Library while preserving public interfaces and assertions.
- Update packages and documentation to 0.0.30 while retaining earlier versions.

## 0.0.29 - 2026-11-23 - compact Markdown document controls

- Place Previous, Next and Back to top inside the Markdown container, preserving left, center and right alignment.
- Match the compact document-action buttons and reserve a small gap in the content flow so controls never cover Markdown text or other content.
- Use LuScanEye for the focus-mode control while preserving configured icon overrides.
- Update packages and documentation to 0.0.29 while retaining earlier versions.

## 0.0.28 - 2026-11-19 - lighter guide scrollbars and wider spacing

- Increase the gap between document-guide entries and the scrollbar to 1.5rem (24 CSS pixels at the default root font size).
- Use 4px guide scrollbars in Chromium/WebKit, with native thin scrollbars as the fallback, a transparent track and a translucent, theme-colored thumb.
- Update packages and documentation to 0.0.28 while retaining earlier versions.

## 0.0.27 - 2026-11-19 - guide and source viewer scrolling

- Add breathing room around the route guide scrollbar so navigation entries stay clear of the scroll track.
- Limit the Source code content area to the available viewport height and scroll long file lists and previews inside the container.
- Update packages and documentation to 0.0.27 while retaining earlier versions.

## 0.0.26 - 2026-11-09 - more space below the desktop header

- Add a small gap between the header and sticky side guides on screens wider than 1024 CSS pixels, preserving the available viewport height and the bottom margin.
- Keep short guides sized to their entries and preserve centered guides and layouts up to 1024 pixels. Update packages and documentation to 0.0.26 while retaining earlier versions.

## 0.0.25 - 2026-11-09 - desktop guides use available height

- Let side guides on screens wider than 1024 CSS pixels grow within the available viewport space, keeping short lists sized to their entries and scrolling only when the entries do not fit. This side layout takes precedence over the configured desktop scroll cap.
- Preserve centered guides above the content, layouts up to 1024 pixels and the existing configuration defaults. Update packages and documentation to 0.0.25 while retaining earlier versions.

## 0.0.24 - 2026-11-09 - repository browsing, restored color modes and lighter backgrounds

- Keep the light/dark control available when the configured theme family has a compatible pair, including sites with `HideThemeSelector: true`. Continue blocking changes to the configured family.
- Preserve valid mode preferences across navigation and reload, using `ThemeModeDefault` as the initial fallback. Label the control with its destination mode on documentation and standalone pages.
- Apply configured icons, images, title and description colors for the active mode, including fullscreen. Keep URL-driven fullscreen callbacks stable to prevent repeated openings. Add a little more space around accessibility, breadcrumbs and document headings.
- Limit automatic backgrounds to 8 particles on desktop and 4 below 768 CSS pixels, with a minimum of one per nonempty layer. Initialize hidden particle animations only when first shown, retaining existing animation phase on resize and preserving explicit full-density settings.
- Restyle the source viewer around GitHub repository browsing: directory tables, path navigation, expandable folders and a responsive file panel, preserving Markdown preview and theme-aware syntax highlighting.
- Fit the desktop document guide to its entries and mark the active section with a subtle theme-colored bar as the reader scrolls. Preserve the guide layout at widths up to 1024px.
- Update the workspace packages and documentation to 0.0.24 while retaining earlier documentation versions.

## 0.0.23 - 2026-11-08 - fixed theme preferences and lighter backgrounds

- Increase breadcrumb spacing to 1.5rem above and below, equivalent to 24px at the default root font size.
- Make `HideThemeSelector: true` enforce the configured `ThemeDefault` and `ThemeModeDefault`, disable theme/mode changes and ignore URL, saved-storage and cross-tab theme overrides. Preserve existing selection behavior when the option is false or omitted, including supported theme-pair and missing-default fallbacks.
- Reduce automatic background density to one of every two particles per layer on desktop and one of every four below 768 CSS pixels, retaining the first. Preserve full density and explicit custom layer settings. Group pointer, scroll and resize parallax events into at most one pending animation-frame update while retaining pause, reduced-motion and hidden-tab behavior.
- Update workspace packages and current documentation to 0.0.23 while retaining documentation versions from 0.0.22 through 0.0.9.

## 0.0.22 - 2026-11-08 - mobile reading controls and immediate icons

- Keep Markdown action controls above the document without overlapping its first heading on narrow screens.
- Show immediate icon fallbacks across loading, repository search, documentation, introduction, audio and navigation controls while configured icons load. Preserve configured images and explicit text preferences.
- Update the workspace packages and current documentation to 0.0.22 while retaining documentation versions from 0.0.21 through 0.0.9.

## 0.0.21 - 2026-11-08 - configurable document guides and clearer reading controls

- Select automatic Markdown guide entries with `RouteGuideTags`. Official pages index h1, h2 and h3; other sanitized element types can be selected per route. Preserve legacy heading levels when omitted, explicit markers, ID filters and original Markdown sources. Generate unique destinations and reveal collapsed details before scrolling.
- Center the active document in unlocked desktop and mobile menus after navigation and viewport changes. Preserve manual scrolling between navigations and the locked menu behavior.
- Render the configured header icons immediately across loading, search, documentation, source and introduction pages. Honor explicit text controls after configuration loads.
- Give narration speed and volume controls distinct theme colors, larger touch targets and visible keyboard focus, with native controls in forced colors. Increase breadcrumb spacing to 1rem above and below.
- Reduce active background particles automatically on desktop and narrow screens while preserving animation phase when resizing. Allow full density and preserve explicit custom layer counts.
- Add detailed document-guide and foldable-layout references in English, Portuguese and Spanish. Update the CLI, tools and MCP packages to 0.0.21 and retain documentation versions through 0.0.9.

## 0.0.20 - 2026-11-08 - readable Markdown and lighter guide effects

- Highlight fenced Markdown code blocks, including JSON, with the existing Shiki integration. Follow the active theme and keep token colors readable in documentation, focus mode, fullscreen and source-viewer previews. Preserve plain-text fallback for unsupported or unspecified languages and the original Markdown for copy/download.
- Keep the Markdown reading surface consistent with its surrounding card across all 124 themes, removing the contrasting inner panel while preserving readable text, links and inline code.
- Separate the introduction-guide chapter digits on narrow and wide screens. Show the canonical header icons while remote settings load or fail, and honor explicit settings after loading.
- Cache section positions between layout changes and reuse corrected syntax colors within each Markdown document to reduce repeated work while scrolling and highlighting code.
- Animate theme particles through the native Web Animations API instead of updating their styles in JavaScript every frame. Preserve phase, speed, pause/resume, reduced-motion preferences and hidden-tab suspension.
- Update the CLI, shared tools and MCP packages to 0.0.20. Register all twelve documentation versions from 0.0.20 through 0.0.9 and refresh the English, Portuguese and Spanish references.

## 0.0.19 - 2026-11-08 - consistent themes and responsive documentation navigation

- Extend theme and language icon buttons across mobile-menu rows and center their icons on narrow screens, including folded displays. Preserve compact desktop-header controls.
- Preserve the selected theme and light/dark mode when opening documentation through repository search if the destination supports that theme. Otherwise use the destination's configured default theme and mode.
- Keep the current destination visible inside an unlocked desktop menu while navigating forward or backward, opening the menu or unlocking it. Preserve the menu position while locked and keep document scrolling independent.
- Preserve GitHub-flavored Markdown tables, task lists, strikethrough and autolinks through HTML sanitization. Remove scripts, unsafe links and executable attributes; improve themed Markdown surfaces and narrow-screen tables/code blocks.
- Derive Markdown text, link, muted-text and inline-code colors with at least 4.5:1 contrast against solid card backgrounds across the 124 shipped themes, including documentation and source-viewer previews.
- Update the CLI, shared tools and MCP packages to 0.0.19. Register all eleven documentation versions from 0.0.19 through 0.0.9 and refresh the English, Portuguese and Spanish references.

## 0.0.18 - 2026-10-30 - immediate guide navigation and optional effects

- Advance or return one introduction-guide chapter per wheel/trackpad gesture, keyboard step or vertical swipe. Change chapters immediately, preserve readable scenes and make chapter-rail selections and back to top immediate.
- Add one header play/pause control for guide effects and the theme background without resetting the selected chapter. Respect reduced-motion preferences and hydrate the control consistently with the server-rendered page.
- Render the hero immediately, remove animated blur and per-character stagger, reduce parallax offsets and shorten section reveals. Preserve existing theme palettes and the stacked layout for short landscape viewports.
- Preserve the selected video, audio or HTML file and its player/iframe instance when expanding and closing. Use native fullscreen when available, with inline expansion when unavailable or denied, and synchronize Escape/browser exits with the URL.
- Update the CLI, shared tools and MCP packages to 0.0.18. Register all ten documentation versions from 0.0.18 through 0.0.9 and refresh the English, Portuguese and Spanish references.

## 0.0.17 - 2026-10-29 - named links for documentation versions

- Allow each documentation version to configure multiple named branch, release and commit links. Preserve Unicode names and configured order while keeping legacy single-URL strings compatible.
- Present version links in a responsive, theme-aware dialog with grouped categories, internal scrolling, native new-tab links and keyboard controls. Hide empty groups and reject unsupported link schemes.
- Update the CLI, shared tools and MCP packages to 0.0.17. Register all nine documentation versions from 0.0.17 through 0.0.9 and document configuration, compatibility and examples in English, Portuguese and Spanish.

## 0.0.16 - 2026-10-27 - readable introduction-guide transitions

- Keep introduction-guide text readable when scrolling stops between chapters, without overlapping adjacent chapter content.
- Preserve native page scrolling, parallax effects, reduced-motion preferences and the stacked layout for short landscape viewports.
- Update the CLI, shared tools and MCP packages to 0.0.16. Register all eight documentation versions from 0.0.16 through 0.0.9, preserve older folders and refresh the English, Portuguese and Spanish guides.

## 0.0.15 - 2026-10-22 - filesystem containment security fix

- Check both lexical and canonical filesystem paths before reading, listing or writing project files. Reject existing symlinks and junctions that resolve outside the project root, and skip unsafe linked files during search.
- Validate the nearest existing parent before creating directories and reject symbolic links at write destinations, including internal and dangling links. Preserve supported internal directory aliases, project-root aliases and ordinary filenames beginning with two dots.
- Make `update_documentation` create a new document only when the existing file is missing. Propagate containment and access errors before calling a provider or writing output.
- Add filesystem and MCP regression coverage for linked paths, directory creation, aliases and error handling. Document the boundary against concurrent path replacement and the separate configuration and provider-selection paths.
- Update the CLI, shared tools and MCP packages to 0.0.15. Register documentation versions 0.0.15 through 0.0.9, preserve older folders and synchronize the English, Portuguese and Spanish guides.
- Keep configuration recipe IDs, documentation versions and paths consistent with each retained documentation folder while preserving package installation commands and the version history.

## 0.0.14 - 2026-10-18 - paginated containers and Markdown markers

- Paginate Markdown, HTML, video, audio and PDF files inside individual containers with ordered route references and localized titles/descriptions. Configure shared defaults through `site.containerPagination` and override them per route; the default is four icon controls and a page counter below the content, aligned right.
- Keep each container's selection independent. Switch Markdown files in focus mode without closing it, reset to the first section, update source actions and find available files through Ctrl+K. Preserve route access checks and exclusive media playback.
- Keep Ctrl+K input and keyboard selection responsive while the documentation page renders, so pressing Enter immediately after typing opens the filtered result.
- Add `markdownMarkers` for text phrases or Markdown elements, with localized labels, repeated-match selection, theme colors and enablement controls. Every valid marker highlights its target and adds a scrolling index link; `RouteGuideSpeciFicbrand` remains the separate heading filter, including all headings when empty.
- Preserve Unicode text, unique targets across repeated Markdown blocks, focus-mode highlights and the original source used by copy/download. Report invalid marker settings without adding broken index links.
- Preserve the selected theme and control colors across language/version changes, loading states and refreshed catalogs. Apply the correct light/dark color scheme before hydration.
- Group Previous, Next and Back to top in that order with matching alignment and 12px gaps. Configure `site.documentNavigation.position` as `left`, `center` or `right`, defaulting to `center`; keep the existing conditional back-to-top visibility. Set breadcrumb spacing to 12px above and below.
- Overlap introduction-guide chapter transitions to prevent empty stages between chapters while preserving native scrolling.
- Stage supported native audio/video files alongside PDFs during development and builds. Resolve local assets under deployment subpaths and remote media through repository raw-file URLs.
- Include a five-type pagination example with localized HTML, local WAV tracks and a PDF reference. Add complete pagination and Markdown-marker guides in English, Portuguese and Spanish, with 35 Markdown pages per language.
- Update the CLI, shared tools and MCP packages to 0.0.14. Register documentation versions 0.0.14 through 0.0.9, preserve older folders and synchronize generated configuration and package references.

## 0.0.13 - 2026-10-18 - reading controls and retained documentation versions

- Narrate only the visible section in focus mode. Stop the previous speech when changing sections or documents and when entering or leaving focus mode, while preserving voice, speed and volume preferences. Disabling section navigation keeps the whole document visible and available for narration.
- Show a back-to-top arrow on long documentation pages and the introduction guide. Configure visibility with `site.backToTop.enabled` and the minimum page height with `site.backToTop.minPageHeightViewports`, which defaults to three viewport heights.
- Apply the active theme to the native voice selector and its options while preserving browser keyboard behavior.
- Register every documentation version from 0.0.9 through 0.0.13 in descending order, with localized configuration and reading guides. Preserve older folders and the existing PDF guide.
- Correct the project overview to describe the current catalog of 124 themes and synchronize the generated documentation in English, Portuguese and Spanish.

## 0.0.12 - 2026-10-18 - animated themes and configurable playback controls

- Expand the theme catalog from 64 to 124 entries with 20 standalone animated presets and 20 additional parallax families, each with dark and light variants. Preserve the existing themes and native light/dark pairing.
- Configure layered stars, streaks, Matrix characters, orbs, grids and waves through JSON, including colors, density, timing, opacity and pointer/scroll depth. Compile the same presets into the official catalog and standalone CLI data.
- Move background pause/resume into the navigation menu beside its lock and into search-page headers. Keep a manual pause across menu and theme changes, respect reduced motion and hidden tabs, and support configurable icon or localized-text controls.
- Add a configurable version-selector icon with a text override, accessible selector labels and a tooltip showing the selected version.
- Remove the circular background and shadow from the chat title icon while retaining its configured size and theme color. Load the configured translation icon consistently.
- Reduce breadcrumb spacing to 4px above and below the trail while preserving responsive alignment and navigable ancestors.
- Add a development-only local-catalog preview and matching syntax-highlighting themes for all new layouts.
- Write newly generated CLI documentation to the current package version while preserving explicit version selection in the documentation writer.
- Refresh English package guides, configuration references and the changelog; keep Portuguese and Spanish documentation synchronized. Clarify MCP credentials, context limits and shared configuration exports.
- Ship documentation versions 0.0.12, 0.0.11 and 0.0.10 together while retaining older folders and the existing English PDF guide.

## 0.0.11 - 2026-10-17 - composable pages and themed controls

- Open parent menu sections as Markdown documents while keeping their expand/collapse controls separate. Add eight overview pages and navigable breadcrumb ancestors; breadcrumb navigation does not open the sidebar automatically.
- Compose one page from ordered, repeatable Markdown, HTML, video, audio and PDF blocks. Include a twelve-block example and a complete configuration guide in English, Portuguese and Spanish.
- Read authorized Markdown blocks together in focus mode, with ordered source copying/downloading and distinct heading anchors.
- Configure the placement and before/after position of route titles and descriptions independently. Markdown labels stay outside the document.
- Show the DOOM player's native controls without duplicate introductory content or a custom loading button.
- Apply consistent theme colors and responsive alignment to selectors, with updated descriptive icons, including translation and pencil controls.
- Apply configured video audio settings when the player is ready, correcting YouTube's stored mute state once while preserving later user changes.
- Make the Ctrl+K results list 24 pixels shorter and close selection dialogs with Escape without closing their surrounding panel.
- Correct Portuguese and Spanish accents in interface labels and documentation, including localized version badges.
- Ship updated documentation versions 0.0.11 and 0.0.10 together. Preserve older version folders and the existing English PDF guide.

## 0.0.10 - 2026-10-17 - reading controls and HTML examples

- Use React Icons by default for language, theme, focus mode and Ctrl+K controls, with independent text overrides.
- Customize PDF download and new-tab actions as text or icons through `site.icons.PdfDownload` and `site.icons.PdfOpenInNewTab`.
- Use configurable left/right arrow icons for document-footer navigation, with independent translated-text overrides.
- Add first/previous/next/last controls for both documents and sections in focus mode.
- Keep narration controls synchronized with native pause/resume events and retain keyboard focus while playback changes state.
- Improve narration controls and focus navigation on narrow screens while keeping the reader's header and navigation visible.
- Preserve UTF-8 site names, Markdown headings and table-of-contents labels, including JSON and Markdown files with a BOM.
- Open validated PDF bytes in the browser's native viewer through an `application/pdf` Blob URL. Reuse loaded bytes, load on demand when preview is disabled and report file, network and pop-up errors.
- Make navigation scrollbars follow the active theme.
- Update the English project guide and documentation in English, Portuguese and Spanish while retaining versions 0.0.8 and 0.0.9.
- Organize the generated menu into real nested sections and add complete configuration recipes, migration, troubleshooting and contributing/testing guides in all three languages.
- Include a localized HTML DOOM example loaded on demand, matching HTML routes and menus, a complete HTML-container guide and an English README configuration example.
- Publish the CLI, shared tools and MCP packages as 0.0.10.

## 0.0.9 - 2026-10-17 - configurable reading, navigation and PDF docs

- Configure language, theme, focus mode and quick-navigation controls as text or React Icons, with custom icons, sizes and light/dark colors. Existing configurations retain their text controls and keyboard shortcuts.
- Organize documentation with recursive menus, expandable categories and an optional flat presentation. Configure breadcrumbs at the site, version or Markdown-route level.
- Copy or download the complete Markdown document from focus mode. Move between sections and accessible documents while keeping the reading dialog open, or disable individual controls. Disabling section navigation displays the full document.
- Read Markdown aloud with native browser voices, speed and volume controls, and pause, resume and stop actions. Narration shares media playback coordination with audio and video and cancels when the document changes.
- Add PDF routes and menus with native previews, downloads and new-tab actions configured per site or document. Ship an English project guide with the CLI and publish PDF references in English, Portuguese and Spanish.
- Expand English, Portuguese and Spanish documentation with dedicated configuration, CLI, MCP, navigation, focus, accessibility, deployment, architecture, themes and troubleshooting pages. The MCP reference covers all 20 tools and 7 resources.
- Update the CLI, shared tools and MCP packages to 0.0.9 while retaining the existing 0.0.8 documentation files.

## 0.0.8 - 2026-09-29 - one sound at a time, GitHub test video, docs in sync with the code

### Media playback

- One sound at a time (`site.mediaExclusivePlayback`, default `true` in `gitpagedocs/config.json`):
  playing a route video pauses the header radio and the audio tracks, and playing either of those
  pauses the video. YouTube is followed through the official IFrame Player API, Vimeo through its
  player `postMessage` protocol, native files (`mp4`, `webm`, …) through the media element, and any
  other embed through focus moving into the player.
- `"muted": true` in a route's `video` object plays only the picture and keeps that video out of the
  rule, so it can run while the radio or an audio track explains it.

### Docs

- The Introduction to Git page shows GitHub's "A brief introduction to Git for beginners" in a video
  container above its markdown; video route 11 is open to every visitor, so the Video menu section
  is always visible.
- README, frontend README, CONTRIBUTING and the generated pages reflect the current code: 64 layout
  themes, Node 20+ / pnpm 10, `pages actions` / `pages deploy` / `--pages-actions`, a "Video routes"
  and a "Media playback" section, and the full command table in every language.

### Quality

- Content containers share one frame, media card and header text helpers; the route builders share
  their defaults (generated config unchanged). Static analysis: 0 issues, 0.0% duplication.
- The introduction guide E2E spec runs on a second, repository-search dev server instead of being
  skipped (58 E2E checks, none skipped).

## 0.0.7 - 2026-09-28 - back-to-top arrow beside the guide, site name "Git Page Docs"

### Introduction guide

- A "back to top" arrow sits beside the guide, never in a row of its own. On wide screens it lives in
  the right margin, travels with the reader and stops level with the last section's content; on
  narrower screens it floats at the bottom-right corner while the guide is on screen. It is the same
  40px badge as the section icons, named "Back to top" (en/pt/es, `backToTop`) for screen readers
  and as its tooltip, scrolls smoothly to the hero (instantly with reduced motion) and moves keyboard
  focus there.
- Section spacing, icon size and action height are single tokens on the guide page
  (`--guide-section-space`, `--guide-icon-size`, `--guide-action-size`).

### Site name

- The default site name is now "Git Page Docs" (was "Git Pages Docs") in the generator defaults, the
  site baseline and the header fallback.

## 0.0.6 - 2026-09-28 - introduction guide scroll story, hero motion, contrast and hydration fixes

### Introduction guide scroll story

- `/introduction-guide` opens with a scroll-driven tour: the page pins a stage while you scroll and plays
  one chapter per section, with a large outlined numeral, a balanced headline, the lead, the first
  paragraph and up to four highlights (list items, table keys or commands) moving at different depths.
- A progress bar, a `01 / 10` counter and a chapter rail show where you are; the rail jumps to any
  chapter and a skip link goes straight to the full guide below.
- Every chapter stays in the document for readers and search. With reduced motion the tour still
  crossfades but nothing moves. New `storyLabel`, `storySkip`, `storyScrollHint` and `storyChaptersLabel` strings in
  en/pt/es.

### Introduction guide hero motion

- The hero now enters with a staggered focus-in: each row sharpens from a soft blur one after another
  and the title's letters rise into place. While the hero scrolls away, every row drifts at its own
  depth (eyebrow least, actions most) and the block fades. The title stays one heading for screen
  readers.
- The tour's numeral zooms from near to far between chapters, the highlights cascade at increasing
  depths, and on desktop the numeral has its own row above the headline so it never covers text.
  Chapter titles size to their column, so long words such as "Configuração" never break mid-word.

### Introduction guide layout

- The hero fills the first screen (content centred), so the tour always starts below the fold instead
  of leaving a half-empty stage with a lone counter under the hero.
- The tour pins just below the sticky header, centres each chapter and scales its type with the
  viewport height as well as the width, so a pinned chapter fills the screen. On phones the number
  stacks above the title (it no longer sits behind the text), the repeated "01 / 10" label is gone,
  and the paragraph is trimmed to a few lines instead of hidden.
- Short screens (landscape phones, split windows) get the tour as a plain stacked list, so nothing is
  clipped. Checked at 320x640 up to 1920x1080 with no horizontal scroll.

### Fixed

- Opening a page with `?theme=` after the theme catalogue was cached logged a React hydration error: the
  theme preload script paints the cached palette on `<html>` before hydration, so its inline style
  differs from the server HTML by design. The root `<html>` now sets `suppressHydrationWarning`, which
  covers only that element's own attributes. An E2E test reloads with a cached theme and asserts no
  hydration error.
- The hero's two calls to action did not match: the primary button did not inherit the page font and
  used the page background as its text colour. Both now share one style (font, 46px height, padding,
  focus ring) with spring hover and press feedback.
- With the system "reduce motion" setting on, the hero logged a hydration error: its buttons dropped
  the hover and tap gestures for those visitors, and the tap gesture adds `tabindex`, so the browser
  markup differed from the static HTML. The hero, reveal and tour now render the same markup for
  everyone. Reduced motion keeps the fades and crossfades (the hero focuses in, the tour stays pinned
  and crossfades chapters) and drops only movement: parallax travel, lifts and zooms.
- The tour's "skip the tour" link showed on top of the hero buttons; it is now hidden until it gets
  keyboard focus.
- `--primary-foreground` now picks whichever of white or near-black has the higher WCAG contrast on
  the theme's primary. The old fixed luminance cutoff put white text on mid-tone primaries such as
  emerald (3.8:1); they now get near-black (5.5:1).

## 0.0.5 - 2026-09-27 - markdown copy/download on the published site

### Fixed

- The copy and download buttons beside the fullscreen button did not appear on the published site: the
  remote docs loader (used on GitHub Pages and by the prebuilt viewer shipped in `@gitpagedocs/cli`)
  rendered the markdown to HTML and dropped the original text the buttons need. It now reads each file
  once and keeps the original text (`sourceByLanguage`) next to the HTML, like the local loader.

## 0.0.4 - 2026-09-27 - AI chat guide, markdown actions, compact config, layouts v2, guide motion

### Compact gitpagedocs config (no repeated values)

- `gitpagedocs/config.json` stores the header icons as `site.icons` (`defaults` + one entry per icon
  with its `tag` and differences) instead of 279 flat `Icon*` keys: 16 KB -> 5.4 KB.
- Version configs store the settings every route shares once in `routeDefaults`: 26.5 KB -> 18.5 KB
  for the shipped version.
- New browser-safe `@gitpagedocs/tools/config-format` (`compactSiteIcons` / `expandSiteIcons`,
  `factorRouteDefaults` / `applyRouteDefaults`): the generator compacts on write, the viewer expands in
  `withConfigDefaults` and in both version-config readers, and the site baseline stays flat. Flat
  0.0.x configs keep working; a flat key or a value on a route wins over the compact form. Round-trip
  tests guard that expanding a compacted config gives back exactly the original.

### Introduction guide motion

- `/introduction-guide` gains scroll motion built with Motion for React (`motion` 13, `LazyMotion` +
  `domAnimation` + `m.*` components to keep the bundle small): a parallax backdrop of three glows
  tinted with the active theme's primary/secondary colours (so every layout, light or dark, matches),
  hero content that drifts up and fades as it scrolls away, and sections that fade in the first time
  they enter the viewport. All tuning lives in `model/motion-config.ts`.
- Reduced motion is honoured end to end (`MotionConfig reducedMotion="user"`, zero parallax travel,
  instant reveals) while keeping the same markup as the static render, so hydration never leaves
  content hidden. New E2E spec `e2e/introduction-guide.spec.ts` covers three themes, desktop and
  mobile, horizontal overflow and reduced motion (it skips where the route is disabled, i.e. without
  `GITPAGEDOCS_REPOSITORY_SEARCH=true`).

### Removed: pre-0.0.1 compatibility

0.0.1 is the first official release; data and configs from 0.0.1 on keep working, and the shims for
the earlier 1.1.x formats are gone:

- The `gitpagedocs/langs.json` language manifest (1.1.68): languages come only from `site.languages`.
  `loadLanguageBundles` loads exactly the languages it is given; `LANGS_MANIFEST_FILENAME`,
  `DEFAULT_LANGS_MANIFEST_PATH`, `parseLanguageManifest` and `LanguageManifest` are no longer exported
  by `@gitpagedocs/tools/i18n`, and `languageArtifactPaths()` has no `legacyManifest`.
- The `<outputDir>/layouts/` layouts folder: the viewer reads only `gitpagelayouts/` (or a configured
  path), the old official URL is gone, and the CLI's interactive layouts migration was removed.
- The plaintext browser key `gitpagedocs_ai_key` and its migration into the vault (`aiStorage` keeps only
  the provider choice; `migratePlaintextKey` left `@gitpagedocs/tools/security`). `useAiChat` takes an
  options object with a required `resolveCredentials`.
- The repo-root `.gitpagedocsconfig` migration: the CLI reads the config only from the per-user config
  directory (`AiConfigFileRepository` has no `cwd` / `onMigrate` options any more). The 0.0.1 plaintext
  `apiKey` is still sealed into the vault on first read.
- Generator clean-ups for `docs/<lang>/` root folders and `source-viewer` HTML snapshots.

### Quality

- Static analysis fixes: warning badge contrast (new `--warning` / `--warning-foreground` theme tokens), a
  backtracking regex in the markdown file-name slug (now `\p{M}` plus split/join), the deprecated
  `document.execCommand` copy fallback (Clipboard API only) and the copy status announced through
  `<output>`. The chat guide sections are data-driven (`INFO_SECTIONS`) instead of a five-argument
  helper with flag parameters.
- `AGENTS.md` describes this repository's contributor workflow: TDD, the validation commands,
  static analysis per changed file and how generated artifacts are refreshed.

### Frontend viewer

- **"How to use and risks" guide in the AI chat.** A new exclamation-mark button in the drawer header
  opens a tab (available even before a password exists) that explains in pt, en and es how the
  assistant works (local password, encrypted vault, per-request decryption, locking), how to use it,
  everything that can happen in the flow (wrong or forgotten password, inactivity lock with the
  configured seconds, retries, invalid key, retired model, Ollama/CORS, offline, cleared browser data)
  and the risks the user takes (key visible in DevTools during use, Gemini key in the URL, weak
  passwords, shared computers, extensions, data sent to the provider, billing, wrong answers). Copy lives
  in the new `langmenu` keys `aiChatInfo*` (items one per line).
- **Copy and download on markdown pages.** Two buttons beside the fullscreen button copy the page's
  original `.md` text to the clipboard (with a "Copied!" confirmation) or download it as a `.md` file,
  in the language being read. The loader now keeps the original file text next to the rendered HTML
  (`sourceByLanguage`), reading each file once. New icons `FiCopy`, `FiDownload`, `FiCheck` and
  `langmenu` keys `mdCopyLabel`, `mdCopiedLabel`, `mdCopyErrorLabel`, `mdDownloadLabel` in
  `gitpagedocs/langs/{pt,en,es}.json`.

### Layouts

- **De-duplicated layout source (`gitpagelayouts/v2/`).** Each of the 64 layouts used to repeat the
  same typography, component sizes, dark/light defaults and palette-derived control colours in its
  template (3,392 values, 132 KB). The source of truth is now `v2/base.json` (shared values, per-mode
  defaults and palette rules such as `"1px solid {cardBorder}"` / `"{primary|0.7}"`) plus one small
  `v2/layouts/<id>.json` per layout with only identity, colours and overrides (30 KB; only the two
  `duet` layouts need overrides). `pnpm run layouts:sync` expands them into the unchanged
  `templates/<id>.json` format, so viewers and remote consumers are not affected; a test fails if the
  committed templates drift from `v2/`. The expansion also fixes the 29 light layouts whose button
  hover glow was still the generic violet: it now follows each palette's primary colour.

- **Select and button controls follow each layout's palette.** The 62 layout templates that carried
  the generic slate values (`#0F172A` / `#FFFFFF` background, `#334155` / `#E2E8F0` border, cyan and
  violet hover/focus colours) now derive `components.select` and `components.button` from their own
  `cardBackground`, `cardBorder` and `primary`, so the dropdown panel (language, theme and AI provider
  pickers) matches the theme instead of showing a navy box on a green or amber layout. `duet-dark` and
  `duet-light`, which define their own controls, are untouched. `gitpagedocs --layoutconfig` generates
  the same palette-derived controls, and the viewer's built-in fallbacks now point at
  `var(--card-background)` / `var(--card-border)` instead of fixed colours.

## 0.0.3 - 2026-09-27 - themed provider picker and palette-derived contrast

### Frontend viewer

- **Provider picker standardized.** The AI chat drawer's provider/model control is now the shared
  theme-aware `DropdownSelector` (the same control as the language and theme selectors) instead of a
  native `<select>`, whose open list ignored dark themes. Every option reads `Provider · Model`
  (`OpenAI · GPT-4o mini`, `Anthropic Claude · Sonnet 4.6`, `Google Gemini · 2.5 Flash`,
  `Ollama · Llama 3`); model names come from the catalog and provider names from the `langmenu`
  keys `aiChatProviderOpenAI` / `Claude` / `Gemini` / `Ollama`, which now hold plain provider names
  (a legacy `"OpenAI (GPT-4o-mini)"` value keeps only the name).
- **Readable primary buttons on every theme.** New palette-derived tokens `--primary-foreground`
  (near-black on light primaries such as `carbon-dark` and `duet-dark`, white on deep tones) and
  `--color-scheme` (layout `mode`, else background luminance) are emitted by the theme CSS-variable
  builder and mirrored onto `<html>`; the drawer buttons, the inactivity-lock dialog and the shell's
  external-link button use `--primary-foreground`, and native controls follow `color-scheme`.
- The "Configure AI" title gradient now uses the theme's primary/secondary colours.

### Shared core (`@gitpagedocs/tools`)

- `PROVIDER_CATALOG` models of OpenAI, Anthropic, Gemini and Ollama carry a human-readable
  `label` (`ModelDescriptor.label`); ids are unchanged.

## 0.0.2 - 2026-09-27 - encrypted CLI vault, chat auto-lock, provider hardening

### CLI (`@gitpagedocs/cli`)

- **API key never stored in plaintext.** `gitpagedocs ai` seals the key into the encrypted vault file
  `.gitpagedocsvault` (AES-256-GCM, key derived with PBKDF2-HMAC-SHA-256, 210k iterations) next to
  `.gitpagedocsconfig`, which now only records `"apiKeyEncrypted": true`. The vault password is created
  on first use and asked on every run of `gitpagedocs ai` and `gitpagedocs chat` that uses the stored
  key; `GITPAGEDOCS_VAULT_PASSWORD` supplies it for non-interactive runs. A legacy plaintext `apiKey`
  is migrated into the vault and removed from the file. `gitpagedocs config clear` deletes the vault too.
- Default models refreshed: `claude-sonnet-4-6` and `gemini-2.5-flash` (`gemini-2.5-pro` and
  `gemini-2.0-flash` stay selectable).
- `gitpagedocs docs` managed regions now list `chat [question]`, `config clear` and `docs`, and the
  security note documents both vaults.

### Frontend viewer

- **Inactivity auto-lock for the AI chat drawer.** New `site.AiChatAutoLockSeconds` in
  `gitpagedocs/config.json` (default `30`; `0` disables; invalid values fall back to `30`). Ten seconds
  before the limit a centered, focus-trapped, theme-aware and responsive modal shows a countdown in the
  selected language (pt *Salvar*/*Cancelar*, en *OK*/*Cancel*, es *Guardar*/*Cancelar*). Confirming, or
  letting the countdown finish, drops the session password: the keys stay encrypted in the vault and the
  password gate comes back. Activity in the drawer resets the timer; nothing locks while a reply streams.
- Provider/model select generated from the shared `PROVIDER_CATALOG` (aligned custom chevron,
  standardized 44px controls, theme tokens). A stored model id retired by its provider self-heals to the
  provider default (Ollama models are left untouched).
- Provider calls retry transient failures (HTTP 408/425/429/500/502/503/504) up to 3 attempts with
  exponential backoff; status-less errors are no longer reported as HTTP 500.
- Chat error messages lose the `[...]` brackets and end with *Try again!* / *Tente novamente!* /
  *¡Inténtalo de nuevo!* (`langmenu.aiChatRetryHint`).
- New `langmenu` keys `aiChatRetryHint`, `aiChatAutoLockTitle`, `aiChatAutoLockDesc`,
  `aiChatAutoLockConfirmBtn`, `aiChatAutoLockCancelBtn`; provider labels now read
  "Anthropic Claude (Sonnet 4.6)" and "Google Gemini (2.5 Flash)".

### Documentation

- Every Markdown file re-checked against the code: `.gitpagedocsconfig` + vault contract, auto-lock,
  the root scripts table, the CLI architecture tree, AUDIT validation commands and the version paths.
- Example URLs: the HTML-fullscreen sample was removed (this repository configures no `routes-html`)
  and the heading-anchor sample now points to an existing heading (`#prerequisites`).

## 0.0.1 - 2026-09-27 - first official stable release

### Versioning reset

The 1.1.x line (npm `1.1.44` to `1.1.71`, GitHub releases `v1.1.56` to `v1.1.67`) was the pre-stable
iteration of the project. `0.0.1` is the first official stable baseline and every later release counts
from it.

- **npm**: `@gitpagedocs/cli`, `@gitpagedocs/mcp` and `@gitpagedocs/tools` are published as `0.0.1` and
  the `latest` dist-tag points to it. The 1.1.x versions are marked deprecated with a pointer to the
  stable line; they stay installable for existing lockfiles because the npm registry only allows
  removing versions younger than 72 hours (or with fewer than 300 weekly downloads).
- **GitHub**: the 1.1.x releases and tags were removed. Their commits stay in the `main` history; the
  release `v0.0.1` is the only one.
- **Docs**: the published documentation lives under `gitpagedocs/docs/versions/0.0.1/`.

### What ships in 0.0.1

**CLI (`@gitpagedocs/cli`, binary `gitpagedocs`)**

- Generates the `gitpagedocs/` folder: `config.json` (site + VersionControl), `langs/<lang>.json` UI
  bundles, versioned docs (`docs/versions/<version>/`), `icon.svg`.
- Flags: `--build`, `--serve`, `--layoutconfig`, `--full`, `--push`, `--home`, `--search`, `--path`,
  plus `--owner/--repo` scaffolds for any repository.
- Commands: `docs` (AI documentation generator, 14 providers), `chat` (streaming terminal AI chat),
  `pages` (GitHub Pages workflow scaffold), `config` (prints the effective site config, languages and
  disabled languages), diagnostics (`update` check against the registry).
- AI credentials in `.gitpagedocsconfig` (OS config directory), encrypted; environment variables per
  provider as an alternative.
- Layouts migration and `layouts:sync` against the canonical `gitpagelayouts` catalog.

**Frontend viewer (Next.js static export for GitHub Pages)**

- Docs shell with Markdown, HTML, video, audio and source-viewer content types, version selector,
  language selector, theme selector with light/dark mode toggle (precedence: URL `theme`/`modetheme` >
  localStorage > repository `ThemeDefault` > default).
- Quick navigation (Ctrl+K), focus mode, linear previous/next navigation, route guide breadcrumb with
  table of contents, browse-all paging per content type.
- Fullscreen for any content, shareable through URL parameters (`mdfull`, `htmlfull`, `videofull`,
  `audiofull`).
- Authorized routes (password or key protected pages) and a documentation-wide password gate.
- AI chat drawer with an encrypted local key vault and the same 14 providers as the CLI.
- Background audio player with playlist popover, loop and restart controls, sequential playback and an
  exclusive playback arbiter (header radio and route audio never play together); captions track on
  native video and audio.
- Repository search home (open any public repository's docs), standalone source viewer (GitHub tree
  browser with VS Code grade highlighting via Shiki, markdown preview, deep links, and a back button
  beside the GitHub link that returns to the site keeping the current theme), introduction guide page.
- Theme-aware scrollbars, overlay desktop sidebar, fallback icons vendored for a small first load.

**MCP server (`@gitpagedocs/mcp`)**

- 20 tools and 7 resources exposing the documentation generator, configuration and AI surface to MCP
  clients; structured errors when no API key is configured.

**Shared core (`@gitpagedocs/tools`)**

- i18n: language bundles, `site.languages` toggles (`{ "en": true, "pt": true, "es": true }`), legacy
  `langs.json` fallback, baseline backfill for older configs.
- AI: provider catalog, registry and factory, SSE/NDJSON streaming, legacy provider adapter.
- Security: encrypted vault, web storage cache, browser security primitives.

**Languages**

- Portuguese, English and Spanish UI bundles; any language can be added through
  `gitpagedocs/langs/<lang>.json` and `site.languages`.

**Quality and automation**

- Static analysis: 0 issues, 0 security hotspots, 96.7% line coverage.
- 1,672 unit tests in 155 files (Vitest, jsdom for hooks and components), 14 Playwright E2E scenarios,
  smoke suites for the CLI, commands, flags, core, AI, security, MCP and docs, plus a baseline snapshot
  that keeps the generated artifacts byte-stable.
- Push to `main` deploys GitHub Pages and publishes the npm packages when the version changes; a manual
  workflow deprecates npm versions.
