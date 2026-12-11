# Visual Lab — runtime-stage spike

A throwaway browser spike for the Visual Lab player. It tests the "watch the code run line by line" feel before the React Native screen is built.

**This is not the app screen and not a live compiler.** It plays authored traces that match each language's behavior. Free-form code is not parsed or executed.

## Run it

From this folder:

```bash
python3 -m http.server 8100
```

Then open <http://localhost:8100>. For a phone on the same Wi-Fi, use the host machine's LAN address on port 8100.

## What the spike shows

- **Rust / Python / JavaScript**, four prepared scenarios each.
  - Rust: move, borrow, clone, move-while-borrowed.
  - Python: alias, copy, mutate through a function, rebind.
  - JavaScript: alias, spread copy, mutate through a function, `const` binding lock.
- Code pane with the active line, call stack, hand/name map, stdout, and a plain caption with a `Why?` reveal.
- Run / Pause / Step / Restart, plus keyboard shortcuts on desktop (Space, →, R, E).
- Light and dark themes.
- **Edit** a preset's template fields (value and names); code and trace rebuild live.
- **Save as my preset** creates a custom tab, persisted in `localStorage`. Custom presets can be edited or deleted.

## Limits

- Built-in preset edits are ephemeral; save a copy to keep them.
- Saving is local to the browser (`localStorage`), not the app's AsyncStorage.
- Only the prepared pattern shapes can be traced. Typing arbitrary code would require a parser/compiler or a server runtime — that is the heavy path, deliberately out of scope.
- Evidence from the browser pass: 93/93 Playwright checks at 390×844, light and dark, 0 console/page errors. Test scripts are kept outside the repo because they use the local Playwright install.

## Why it exists

The earlier Visual Lab prototype read like an article with a diagram. This spike moves the state (the active line, the ownership token, the output) in front of the learner and keeps the controls docked. The real feature will be rebuilt as a React Native screen; this folder is the reference and test surface.
