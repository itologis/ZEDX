# ZEDX Workshops

## Web Workshop

The Web Workshop is a real three-file HTML, CSS, and JavaScript workspace. CodeMirror 6 provides syntax-aware editing. The Run Preview action assembles the files into a browser document and renders that document in an iframe sandbox.

The preview is intentionally isolated:
- Scripts run inside the sandboxed frame, not in the ZEDX app.
- Network requests and external resources are blocked by the frame's Content Security Policy.
- Pop-ups, forms, and navigation out of the preview are not enabled.
- The editor project is saved locally on the current device/browser.

This first version is a single saved starter project, not a full project/file manager. It does not load npm packages or remote libraries.

## SQL Studio

SQL Studio uses the SQLite engine through `expo-sqlite`. It creates a persistent local database with `students`, `courses`, and `enrollments` sample tables.

It supports real SQLite statements such as SELECT, filtering, joins, grouping, CREATE TABLE, INSERT, UPDATE, DELETE, and PRAGMA inspection. Run one statement at a time; query results are streamed and capped at the first 100 displayed rows. The SQL Studio database is separate from ZEDX lesson progress. Reset Sample Database deletes only the SQL Studio database and recreates its starter schema and sample rows.

Some file-level and database-connection commands are disabled so queries remain within the Studio's local database.

## Web setup and deployment

Expo SQLite's web implementation uses WebAssembly and requires cross-origin isolation headers. ZEDX configures Metro to serve the development app with:

- `Cross-Origin-Embedder-Policy: credentialless`
- `Cross-Origin-Opener-Policy: same-origin`

The exported `public/_headers` file requests the same headers from static hosts that support this convention. When using a different host, configure both headers on the web server or CDN. Without them, the browser may not expose `SharedArrayBuffer`, and the web SQLite engine may fail to initialize.

Run the development app with:

```bash
npm run web
```

Create a web export with:

```bash
npx expo export --platform web
```

The exported site remains local-first: the editor project is stored in browser storage, and the SQL database is stored by SQLite in the browser. No ZEDX account or application server is used.
