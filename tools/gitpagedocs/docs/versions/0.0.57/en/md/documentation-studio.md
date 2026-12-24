# Documentation studio

A viewer that searches repositories, as the public one does, has a studio at `/create-docs`. It opens with the official documentation, drawn as the site draws it, and every change is drawn at once. What is written is kept in the browser between visits. **Export** gives the whole project, to be put in the root of a repository.

| In the bar at the end of the window | What it does |
| --- | --- |
| **Edit by click** | The way the studio opens: each thing is changed where it is drawn. Pressed again, the page is used as its reader uses it. |
| **Content** | Opens what the page shows in an editor with a form, the JSON of that part alone and a sheet for the file of each language. From then on, a press on the page opens that editor. |
| **Undo**, **Redo** | One step at a time, for every change. |
| **Add** | A container of any type, a page made of containers, a language or a version. |
| **Header**, **Footer**, **Navigation**, **Menu**, **Appearance**, **Settings** | Everything the site can be told: what it draws, with a switch and an icon for each control, the tree of the menu, the texts and the options. |
| **Themes** | Makes, brings in, edits and chooses the themes of the site, and names the folders of the project. |
| **Import**, **Export** | Brings in files, a folder or a ZIP; gives a ZIP, a RAR, a 7z or a folder. |
| **Reset**, **Clear all** | Goes back to how everything was on the first visit, or removes everything to start from nothing. Undo brings the documentation back. |

On a small screen the bar keeps the buttons used the most and lists the others at the center of the page. The **Search** view finds any page, menu, setting or file.

## Change things on the page

- **A text** is written over where it is read. Its bar changes the kind of text, bold, italic, code, links and the alignment, adds a paragraph, a picture, a table or a button after it, moves it and removes it. Enter starts another paragraph and Shift+Enter breaks the line. The rest of the file stays as it was written.
- **A program, a drawing or a piece of HTML** is written as its source, right there, and drawn again as it is written. A line across the page is pressed to be moved or removed.
- **A part of the page**, such as the title, the guide, the buttons of a container, Previous and Next or the footer, opens its options beside it: its place, its alignment, its icons, its texts and whether it is shown, for this page or for every page.
- **A container** gets buttons of its own and shows or hides each of its parts. The bar above it edits its content and its options, copies it, moves it, gives it another page and removes it.
- **A card** of links or downloads and **a row of the menu** have their own controls: the pencil edits and the bin removes.

## Make a theme

**New theme** starts from a copy of the theme on the page, alone or as a light and dark pair. The site shows it from that moment and draws each change to its colors, texts, components and motion. A press adds a movement to the background or an entrance to the containers, and **Frame by frame** writes one of your own. See Themes and layouts for every option.

## What the studio refuses

A change that would break the layout or take a text out of the margins is neither drawn nor saved, and its field says the limits it accepts. Everything else is free, and what a documentation already said when it was brought in stays as it is.

## Keys

| Keys | What they do |
| --- | --- |
| Ctrl+Z / Ctrl+Y | Undo / redo |
| Ctrl+S | Save the part that is open |
| Ctrl+O / Ctrl+E | Import / export |
| / | Search |
| F2 / Shift+F2 | Write the next text of the page / the one before |
| Tab / Shift+Tab | In a table, the next cell / the one before; after the last one, a new row |
| Esc | Finish what is being written |

> Version: 0.0.57
