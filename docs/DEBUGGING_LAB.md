# ZEDX Debugging Lab

## Purpose

The Debugging Lab is a focused, offline repair exercise. A learner reads the goal, inspects a short program, edits the code directly, and checks the repair. It complements the one-answer topic practice and scored quizzes by asking the learner to change source code rather than select an option.

## Challenge structure

Each challenge contains:

- A stable ID, title, and skill focus.
- A plain-language goal describing the intended behavior.
- A short source listing and the one-based line number containing the authored fault.
- A verified replacement for that line.
- A hint and explanation.
- The expected behavior after the repair.
- At least one common incorrect repair with a specific explanation.

The current offline bank contains 42 challenges: two per difficulty level (Beginner, Intermediate, and Advanced) in HTML, CSS, Java, Python, JavaScript, Rust, and SQL.

## Interaction

The learner can edit the code lines, reset the attempt, reveal a hint, and check the repair. A successful repair displays the accepted correction, explanation, and expected behavior. An unsuccessful repair displays targeted feedback for known mistakes or a general diagnostic hint.

The current checker validates the edited listing against the challenge's authored correction and keeps unrelated lines unchanged. It does **not** execute arbitrary learner-supplied code, run a compiler, or claim to verify runtime output. This keeps the feature deterministic and offline while avoiding unsafe or misleading code execution. A future language-specific execution system would need separate, sandboxed runtimes and independent test cases.

## Storage

Solved challenge IDs are stored under `debugging_lab_progress_v2`, separate from lesson completion, practice, bookmarks, quiz passes, and missed-question review. The versioned key intentionally does not import records from the earlier multiple-choice prototype.

## Code locations

- `src/data/debuggingLab.js` — challenge bank and pure repair-checking helpers.
- `src/data/debuggingProgress.js` — isolated local progress storage.
- `src/screens/DebuggingLabScreen.js` — setup, editable code, hint, feedback, and result screens.
- `scripts/check-debugging-lab.cjs` — challenge coverage, repair behavior, feedback, and persistence checks.
