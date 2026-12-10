import css from "./css";
import html from "./html";
import java from "./java";
import javascript from "./javascript";
import rust from "./rust";
import python from "./python";
import sql from "./sql";
import { FRAMEWORKS, FRAMEWORK_MAP } from "./frameworks";

// Colours live in the theme (`colors.lang[key]`) so each theme can use its own
// print-safe swatch set.
export const LANGUAGES = [
  { key: "html", label: "HTML", data: html },
  { key: "css", label: "CSS", data: css },
  { key: "java", label: "Java", data: java },
  { key: "python", label: "Python", data: python },
  { key: "javascript", label: "JavaScript", data: javascript },
  { key: "rust", label: "Rust", data: rust },
  { key: "sql", label: "SQL", data: sql },
];

export const getLanguage = (key) => LANGUAGES.find((l) => l.key === key);

// Framework courses live under their parent language, but use independent
// course keys so lessons, quizzes, bookmarks, and progress stay separate.
export const getCourse = (key) =>
  getLanguage(key) || FRAMEWORK_MAP[key] || null;

export const getAllCourseTopics = () => {
  const all = getAllTopics();

  for (const framework of FRAMEWORKS) {
    for (const level of framework.data.levels || []) {
      for (const topic of level.topics || []) {
        all.push({
          languageKey: framework.key,
          languageLabel: framework.label,
          parentLanguageKey: "javascript",
          parentLanguageLabel: "JavaScript",
          level: level.level,
          levelLabel: level.label,
          topic,
        });
      }
    }
  }

  return all;
};

export const findCourseTopic = (courseKey, topicId) =>
  getAllCourseTopics().find(
    (item) => item.languageKey === courseKey && item.topic.id === topicId,
  ) || null;

// Every topic across every language, flattened into one list
export const getAllTopics = () => {
  const all = [];

  for (const lang of LANGUAGES) {
    for (const level of lang.data.levels || []) {
      for (const topic of level.topics || []) {
        all.push({
          languageKey: lang.key,
          languageLabel: lang.label,
          level: level.level,
          levelLabel: level.label,
          topic,
        });
      }
    }
  }

  return all;
};

export const findTopic = (languageKey, topicId) =>
  getAllTopics().find(
    (item) => item.languageKey === languageKey && item.topic.id === topicId,
  ) || null;
