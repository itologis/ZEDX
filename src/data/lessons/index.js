import css from "./css";
import html from "./html";
import java from "./java";
import javascript from "./javascript";
import rust from "./rust";
import python from "./python";
import sql from "./sql";
import { LESSON_GUIDES as INTRO_LESSON_GUIDES } from "../lessonGuides";
import { FOUNDATION_LESSON_GUIDES } from "../lessonGuidesFoundations";
import { BEGINNER_REMAINDER_GUIDES } from "../lessonGuidesBeginnerRemainder";
import { PROMOTED_BEGINNER_GUIDES } from "../lessonGuidesPromoted";
import { RUST_LESSON_GUIDES } from "../lessonGuidesRust";
import { RUST_LESSON_GUIDES } from "../lessonGuidesRust";

// One file per language, keyed by topic id. A language listed here must cover
// every one of its topics — the content check enforces it.
export const LESSONS = { css, html, java, javascript, python, rust, sql };

export const LESSON_GUIDES = Object.fromEntries(
  Object.keys(INTRO_LESSON_GUIDES).map((languageKey) => [
    languageKey,
    {
      ...INTRO_LESSON_GUIDES[languageKey],
      ...FOUNDATION_LESSON_GUIDES[languageKey],
      ...BEGINNER_REMAINDER_GUIDES[languageKey],
      ...PROMOTED_BEGINNER_GUIDES[languageKey],
      ...(languageKey === "rust" ? RUST_LESSON_GUIDES : {}),
      ...(languageKey === "rust" ? RUST_LESSON_GUIDES : {}),
    },
  ]),
);

export const getLessons = (languageKey, topicId) => {
  const lessons = LESSONS[languageKey]?.[topicId];
  if (!lessons) return null;

  const guides = LESSON_GUIDES[languageKey]?.[topicId] || [];
  return lessons.map((lesson, index) => ({
    ...lesson,
    ...(guides[index] || {}),
  }));
};

export default LESSONS;
