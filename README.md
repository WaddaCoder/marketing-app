# Marketing App

A reference to positioning and marketing books: books, concepts, examples, search.

## Files
- index.html, styles.css, app.js: the shell
- data/manifest.json: lists the tabs and every data file
- data/books/, data/concepts.json, data/examples.json: content
- covers/: book cover images

## Run
Upload everything to the root of the repository, keeping the folders, and turn on GitHub Pages
(Settings > Pages > Deploy from a branch > main, / root).
Opening index.html directly from disk will not load the data; it needs a web server.

## Approving examples
Approve/Reject is saved in the visitor's browser only. To make it permanent,
change "status" for that example in data/examples.json.
