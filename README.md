# Marketing App

A positioning, marketing and advertising reference built from 19 books. Version and changes are listed inside the app.

## Layout
- `index.html`, `styles.css`, `app.js`, `sw.js` – the app itself
- `data/manifest.json` – version, changelog and the list of content files
- `data/modules/` – topics written in depth, one file each
- `data/books/` – one file per book
- `data/concepts.json`, `data/examples.json`, `data/thinkers.json`, `data/clashes.json`
- `covers/`, `icons/`, `fonts/` (SIL Open Font License, see `fonts/OFL.txt`)

## Adding a topic
1. Add `data/modules/<topic>.json` with the same fields as `naming.json`.
2. List it under `modules` in `data/manifest.json`, raise the version and add a changelog line.

No page or script change is needed unless the topic needs a new kind of figure.
