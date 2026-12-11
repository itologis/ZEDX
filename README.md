# ZEDX

An offline-first app for learning programming and experimenting with practical developer tools.

ZEDX teaches **seven programming languages**: HTML, CSS, Java, Python, JavaScript, Rust, and SQL. It also includes three optional JavaScript framework tracks: React, Vue, and Svelte. Learners can study lessons, complete practice exercises, take quizzes, and track progress locally.

Built with Expo SDK 58, React Native, and JavaScript. Runs on Android, iOS, and web.

## What's inside

- **Language courses** — seven core language tracks, each with three levels (L1–L3), plus optional React, Vue, and Svelte tracks under JavaScript.
- **Lessons** — 552 lesson chapters across the ten courses. Core language topics have three chapters; framework topics have two. Beginner lessons also include guided goals, worked walkthroughs, comprehension checks, and capstones where provided.
- **Practice** — 193 fill-in-the-blank exercises, one for each topic across the core and framework courses.
- **Quizzes** — level quizzes for all ten tracks, with a two-thirds passing threshold and a review flow for missed questions.
- **Initial assessment** — a separate placement assessment for each language. It recommends a starting level without locking the other levels.
- **Debugging Lab** — 42 offline code-repair challenges across seven languages and three levels.
- **Web Builder** — edit HTML, CSS, and JavaScript with syntax highlighting, run a live page preview, and inspect console output. Projects are saved on the device.
- **SQL Studio** — one database workspace with **Design**, **Query**, and **Structure** modes. Design tables and relationships, create a real local SQLite database, execute SQL, and inspect the resulting schema.
- **Terminal Playground** — practice common Linux commands in a simulated shell with a virtual filesystem. It does not access the device's real files.
- **Saved topics and search** — quickly return to lessons.
- **Local progress** — lesson completion, practice, debugging repairs, quiz passes, bookmarks, and missed questions are saved on the device.

The current content checks cover **166 core language topics**, **27 framework topics**, **193 practice exercises**, **552 lesson chapters**, **177 guided Beginner lesson steps**, and **42 Debugging Lab challenges**.

## Navigation and learner flow

The bottom navigation has five destinations: **Learn**, **Search**, **Quizzes**, **Saved**, and **Workshop**. Learn opens the course library and Home screen.

```mermaid
flowchart TD
    A([Open ZEDX]) --> B[Learn / Home]
    B --> C[Choose a language]
    C --> D[Language introduction]
    D --> E{Assessment already completed or skipped?}
    E -- No --> F[Take or skip initial assessment]
    E -- Yes --> G[Browse levels]
    F --> G
    G --> H[Choose a level]
    H --> I[Choose a topic]
    I --> J[Read lesson chapters]
    J --> K[Complete topic practice]
    K --> L[Confirm Mark as read]
    L --> M[Progress saved locally]
    M --> G

    G --> N[Open level quiz]
    N --> O{Reach two-thirds score?}
    O -- Yes --> P[Quiz pass saved]
    O -- Not yet --> N
    P --> G

    B --> Q[Search tab]
    B --> R[Saved tab]
    Q --> I
    R --> I
    B --> S[Quizzes tab]
    S --> N

    B --> T[Workshop tab]
    T --> U[Web Builder]
    T --> V[SQL Studio]
    T --> W[Terminal Playground]
    T --> X[Debugging Lab]
```

Assessment is tracked separately for each language. Completing or skipping it returns the learner to that language's levels. Search and Saved open individual topics directly. Quizzes provides a separate index of level quizzes and missed-question review.

## Workshop flow

Workshop groups the interactive tools in one place. SQL Studio keeps database design and database use together, rather than making the learner move between separate tools.

```mermaid
flowchart TD
    A[Workshop] --> B[Web Builder]
    A --> C[SQL Studio]
    A --> D[Terminal Playground]
    A --> E[Debugging Lab]

    C --> F{Choose database}
    F --> G[Sample Database]
    F --> H[My Database]
    G --> I[Query]
    G --> J[Structure]
    H --> K{Database exists?}
    K -- No --> L[Design schema]
    K -- Yes --> M[Design / Query / Structure]
    L --> N[Validate and apply schema]
    N --> H
    N --> I
    M --> I
    M --> J
    I --> O[Run one SQL statement]
    O --> P[View result or execution error]
    P --> I
    J --> Q[Inspect tables, columns, and relationships]
    Q --> I
```

### SQL Studio

SQL Studio contains three modes:

- **Design** — define tables, column types, primary keys, nullability, uniqueness, and foreign-key relationships. Applying the design creates or safely extends **My Database**.
- **Query** — run one SQL statement at a time against the selected database and inspect the returned rows or execution result.
- **Structure** — inspect tables, column definitions, keys, and relationships.

The **Sample Database** is a seeded course-enrollment database for learning. **My Database** is a separate SQLite database created from the learner's design. Resetting the sample database does not reset My Database.

Schema updates are deliberately conservative. Adding tables and supported additive columns is allowed. Removing or redefining existing columns or constraints is blocked rather than silently risking saved records. More advanced table migrations can be added separately.

### Terminal Playground

The Terminal Playground is a teaching simulation, not a real device terminal. It implements a limited command set over a locally stored virtual filesystem, including a Fastfetch-style environment summary through `fastfetch`. Commands cannot read or modify files outside the sandbox.

## How to run

```bash
npm install
npm start          # Expo dev server
npm run android    # or: npm run ios / npm run web
```

## Project layout

- `App.js` — app shell, screen state machine, navigation, and font loading.
- `src/screens/` — course, assessment, quiz, search, saved, and workshop screens.
- `src/components/` — shared UI pieces, including the SQL Studio database designer panel.
- `src/dom/WebWorkshopDOM.jsx` — CodeMirror editor and isolated HTML preview for Web Builder.
- `src/dom/WebWorkshopDOM.css` — styles for the Web Builder's editor and workshop interface. This is app UI styling, separate from the CSS code learners write in the editor.
- `src/theme.js` — light and dark palettes, IBM Plex type scale, spacing, and language colors.
- `src/data/<language>.js` — topic data for the seven core languages.
- `src/data/lessons/` — chapter content keyed by topic ID.
- `src/data/lessonGuides*.js` — guided Beginner teaching notes and capstone briefs.
- `src/data/practice.js` — fill-in-the-blank exercises.
- `src/data/quiz.js` — quiz question pools and level quizzes.
- `src/data/progress.js` and `src/data/curriculum.js` — saved learning progress and curriculum migrations.
- `src/data/debuggingLab.js` and `src/data/debuggingProgress.js` — repair challenges and their separate local progress.
- `src/data/webWorkshop.js` — Web Builder starter files and storage key.
- `src/data/databaseDesigner.js` — database schema model, SQL generation, and safe schema-change planning.
- `src/data/sqlStudio.js` — Sample Database and My Database SQLite access, query execution, and schema inspection.
- `src/data/sqlValidation.js` — SQL statement and safety validation.
- `src/data/terminalPlayground.js` — supported terminal commands and virtual filesystem.
- `scripts/` — automated checks for content, answer feedback, debugging, migrations, and Workshop behavior.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Start the Expo development server |
| `npm run android` / `npm run ios` / `npm run web` | Start on a specific platform |
| `npm run lint` | Run ESLint via Expo |
| `npm run check:content` | Check curriculum coverage and learning content |
| `npm run check:answers` | Check correct/wrong feedback, retry resets, and assessment answer visibility |
| `npm run check:debugging` | Check Debugging Lab challenge coverage and isolated progress |
| `npm run check:migration` | Test curriculum progress migration and quiz/assessment versioning |
| `npm run check:workshops` | Check SQL validation, schema generation and change safety, and the isolated terminal simulator |

## Design

Plain and readable: IBM Plex Sans and Mono, a paper-and-ink palette with dark as the default, one vermilion accent, and rules instead of decorative cards. No gradients, shadows, or blur. Motion is restrained and typographic.

## Offline storage

- Learner progress, settings, bookmarks, missed questions, Web Builder files, and the database-design draft use local storage.
- SQL Studio stores its Sample Database in `zedx-sql-studio.db` and My Database in `zedx-user-database.db`.
- The Terminal Playground stores its virtual filesystem locally.
- No account or app backend is required for the learning or Workshop flows.

Expo's web export generates compiled assets under `dist/` (including bundled CSS and JavaScript). The `dist/` directory is generated output and is ignored by Git; it is not the source code for the Web Builder styles.

## License

ZEDX is distributed under the [MIT License](LICENSE). Third-party libraries, fonts, and assets remain subject to their own licenses.
