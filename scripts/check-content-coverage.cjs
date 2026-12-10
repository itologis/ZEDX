const assert = require("node:assert/strict");
const fs = require("node:fs");
const Module = require("node:module");
const path = require("node:path");
const babel = require("@babel/core");

const scriptDirectory = path.dirname(require.resolve("./check-content-coverage.cjs"));
const sourceRoot = `${path.resolve(scriptDirectory, "../src")}${path.sep}`;
const previousJsLoader = Module._extensions[".js"];

Module._extensions[".js"] = (loadedModule, filename) => {
  if (!filename.startsWith(sourceRoot)) {
    previousJsLoader(loadedModule, filename);
    return;
  }

  const source = fs.readFileSync(filename, "utf8");
  const compiled = babel.transformSync(source, {
    plugins: ["@babel/plugin-transform-modules-commonjs"],
    filename,
  });
  loadedModule._compile(compiled.code, filename);
};

const storage = new Map();
const asyncStoragePath = require.resolve("@react-native-async-storage/async-storage");
require.cache[asyncStoragePath] = {
  id: asyncStoragePath,
  filename: asyncStoragePath,
  loaded: true,
  exports: {
    getItem: async (key) => storage.get(key) ?? null,
    setItem: async (key, value) => storage.set(key, value),
    removeItem: async (key) => storage.delete(key),
  },
};

const { LANGUAGES, getAllCourseTopics, findCourseTopic } = require("../src/data/languages");
const { FRAMEWORKS } = require("../src/data/frameworks");
const { LESSONS, LESSON_GUIDES, getLessons } = require("../src/data/lessons");
const { PRACTICE } = require("../src/data/practice");
const { getAllQuestions, getPassingScore, QUIZZES } = require("../src/data/quiz");
const { BEGINNER_TOPIC_MOVES } = require("../src/data/curriculum");
const { parseInlineCode } = require("../src/utils/inlineCode");
const {
  getMissedQuestions,
  getPracticeDone,
  getProgress,
  getQuizProgress,
  recordQuizAnswer,
  savePracticeDone,
  saveProgress,
  saveQuizPassed,
} = require("../src/data/progress");


for (const [questionCount, expected] of [
  [1, 1],
  [2, 2],
  [3, 2],
  [4, 3],
  [5, 4],
  [8, 6],
  [10, 7],
]) {
  assert.equal(
    getPassingScore(questionCount),
    expected,
    `A quiz with ${questionCount} questions must use the two-thirds passing rule`,
  );
}

async function checkContentCoverage() {
  const languageKeys = new Set(LANGUAGES.map(({ key }) => key));
  const courses = [...LANGUAGES, ...FRAMEWORKS];
  const courseKeys = new Set(courses.map(({ key }) => key));

  assert.equal(languageKeys.size, LANGUAGES.length, "Language keys must be unique");
  assert.equal(courseKeys.size, courses.length, "Course keys must be unique");
  assert.ok(!languageKeys.has("react") && !languageKeys.has("vue") && !languageKeys.has("svelte"), "Framework tracks must remain nested under JavaScript, not appear as languages");
  assert.equal(
    getAllCourseTopics().length,
    courses.reduce((count, course) => count + course.data.levels.reduce((sum, level) => sum + level.topics.length, 0), 0),
    "The combined course-topic index must include every language and framework topic",
  );
  for (const framework of FRAMEWORKS) {
    for (const level of framework.data.levels) {
      for (const topic of level.topics) {
        assert.equal(findCourseTopic(framework.key, topic.id)?.topic.id, topic.id, "Saved-topic lookup must resolve " + framework.key + "/" + topic.id);
      }
    }
  }

  for (const language of LANGUAGES) {
    const levelKeys = new Set();

    for (const level of language.data.levels ?? []) {
      assert.ok(!levelKeys.has(level.level), `${language.key} has duplicate ${level.level}`);
      levelKeys.add(level.level);

      assert.ok(
        QUIZZES[language.key]?.[level.level],
        `Missing ${language.key} ${level.level} quiz`,
      );

      const quiz = QUIZZES[language.key][level.level];

      if (level.level === "L1" || level.level === "L2") {
        const levelTopicIds = new Set((level.topics ?? []).map((topic) => topic.id));
        const taggedTopicIds = new Set(
          quiz.questions.map((question) => question.topicId).filter(Boolean),
        );

        for (const topicId of levelTopicIds) {
          assert.ok(
            taggedTopicIds.has(topicId),
            language.key + " " + level.level + " quiz is missing coverage for " + topicId,
          );
        }

        for (const question of quiz.questions) {
          if (question.topicId) {
            assert.ok(
              levelTopicIds.has(question.topicId),
              language.key + " " + level.level + " question references a topic outside that level: " + question.topicId,
            );
          }
          assert.ok(
            typeof question.explanation === "string" && question.explanation.trim(),
            language.key + " " + level.level + " question is missing answer feedback",
          );
        }

        if (level.level === "L2") {
          assert.equal(
            quiz.questions.length,
            8,
            language.key + " Intermediate quiz should contain eight balanced questions",
          );
        }
      }
      assert.ok(quiz.questions.length > 0, `${language.key} ${level.level} quiz is empty`);
      assert.ok(
        Number.isInteger(quiz.passingScore) &&
          quiz.passingScore > 0 &&
          quiz.passingScore <= quiz.questions.length,
        `${language.key} ${level.level} has an invalid passing score`,
      );

      assert.equal(
        quiz.passingScore,
        getPassingScore(quiz.questions.length),
        language.key + " " + level.level + " must use the two-thirds passing rule",
      );

      for (const question of quiz.questions) {
        assert.equal(
          question.options.length,
          4,
          language.key + " " + level.level + " questions must have four options",
        );
        assert.equal(
          new Set(question.options).size,
          4,
          language.key + " " + level.level + " question options must be unique",
        );
        assert.ok(
          Number.isInteger(question.correct) &&
            question.correct >= 0 &&
            question.correct < question.options.length,
          language.key + " " + level.level + " question has an invalid correct option",
        );
        assert.ok(
          typeof question.explanation === "string" && question.explanation.trim().length >= 40,
          language.key + " " + level.level + " question needs answer feedback",
        );
      }

      for (const topic of level.topics ?? []) {
        assert.ok(topic.id, `${language.key} ${level.level} contains a topic without an id`);
        assert.ok(
          PRACTICE[topic.id],
          `Missing practice exercise for ${language.key} topic ${topic.id}`,
        );
      }
    }

    assert.deepEqual(
      Object.keys(QUIZZES[language.key] ?? {}).sort(),
      [...levelKeys].sort(),
      `${language.key} quiz levels must match its content levels`,
    );
  }


  for (const framework of FRAMEWORKS) {
    const levelKeys = new Set();
    const topicIds = new Set();

    assert.ok(
      framework.data.levels?.length === 3,
      framework.label + " must have Beginner, Intermediate, and Advanced levels",
    );

    for (const level of framework.data.levels) {
      assert.ok(
        ["L1", "L2", "L3"].includes(level.level) && !levelKeys.has(level.level),
        framework.label + " has an invalid or duplicate level",
      );
      levelKeys.add(level.level);

      const quiz = QUIZZES[framework.key]?.[level.level];
      assert.ok(quiz?.questions?.length, framework.label + " " + level.level + " quiz is missing");

      for (const question of quiz.questions) {
        assert.equal(question.options.length, 4, framework.label + " quiz questions need four choices");
        assert.equal(new Set(question.options).size, 4, framework.label + " quiz options must be unique");
        assert.ok(
          Number.isInteger(question.correct) &&
            question.correct >= 0 &&
            question.correct < question.options.length,
          framework.label + " quiz question has an invalid answer",
        );
        assert.ok(
          question.explanation?.trim().length >= 40,
          framework.label + " quiz question needs explanatory feedback",
        );
        assert.ok(
          level.topics.some((topic) => topic.id === question.topicId),
          framework.label + " quiz question references a topic outside its level",
        );
      }

      assert.equal(
        quiz.passingScore,
        getPassingScore(quiz.questions.length),
        framework.label + " quiz must use the shared passing rule",
      );

      for (const topic of level.topics || []) {
        assert.ok(topic.id && !topicIds.has(topic.id), framework.label + " has a missing or duplicate topic ID");
        topicIds.add(topic.id);
        assert.ok(PRACTICE[topic.id], "Missing practice for " + framework.key + "/" + topic.id);

        const lessons = LESSONS[framework.key]?.[topic.id];
        assert.ok(
          Array.isArray(lessons) && lessons.length >= 2,
          framework.key + "/" + topic.id + " needs at least two lessons",
        );

        for (const lesson of lessons) {
          assert.ok(lesson.title?.trim(), framework.key + "/" + topic.id + " lesson needs a title");
          assert.ok(
            Array.isArray(lesson.body) && lesson.body.length >= 2 &&
              lesson.body.every((paragraph) => typeof paragraph === "string" && paragraph.trim().length >= 70),
            framework.key + "/" + topic.id + " lesson needs two substantial explanations",
          );
          assert.ok(lesson.example?.code?.trim(), framework.key + "/" + topic.id + " lesson needs a code example");
          assert.ok(lesson.wrong?.code?.trim() && lesson.wrong?.why?.trim(), framework.key + "/" + topic.id + " lesson needs a counterexample");
        }
      }
    }

    assert.deepEqual(
      [...levelKeys].sort(),
      ["L1", "L2", "L3"],
      framework.label + " must provide all three course levels",
    );
    assert.equal(topicIds.size, 9, framework.label + " must provide nine curriculum topics");
    assert.deepEqual(
      Object.keys(QUIZZES[framework.key] || {}).sort(),
      ["L1", "L2", "L3"],
      framework.label + " quiz levels must match its curriculum",
    );
  }

  for (const languageKey of Object.keys(QUIZZES)) {
    assert.ok(courseKeys.has(languageKey), `Quiz data exists for unknown course ${languageKey}`);
  }

  // A language listed in LESSONS opts its topics into the chapter layout, so
  // every topic in that language must have lessons. Half-authored tracks fail
  // the check instead of silently rendering the old single-page layout.
  const topicIdsByLanguage = new Map(
    courses.map((language) => [
      language.key,
      new Set(
        (language.data.levels ?? []).flatMap((level) =>
          (level.topics ?? []).map((topic) => topic.id),
        ),
      ),
    ]),
  );

  const levelByTopic = new Map(
    courses.map((language) => [
      language.key,
      new Map((language.data.levels ?? []).flatMap((level) =>
        (level.topics ?? []).map((topic) => [topic.id, level.level]),
      )),
    ]),
  );

  let lessonCount = 0;
  let wrongCount = 0;
  let guidedLessonCount = 0;

  for (const [languageKey, topics] of Object.entries(LESSONS)) {
    assert.ok(
      courseKeys.has(languageKey),
      `Lesson data exists for unknown course ${languageKey}`,
    );

    const knownTopics = topicIdsByLanguage.get(languageKey);

    for (const topicId of Object.keys(topics)) {
      assert.ok(
        knownTopics.has(topicId),
        `Lessons for ${languageKey} reference unknown topic ${topicId}`,
      );

      const lessons = topics[topicId];
      assert.ok(
        Array.isArray(lessons) && lessons.length >= 2,
        `${languageKey}/${topicId} needs at least two lessons`,
      );

      const titles = new Set();

      lessons.forEach((lesson, index) => {
        const label = `${languageKey}/${topicId} lesson ${index + 1}`;

        assert.ok(
          typeof lesson.title === "string" && lesson.title.trim(),
          `${label} is missing a title`,
        );
        assert.ok(
          !titles.has(lesson.title),
          `${label} repeats the title "${lesson.title}"`,
        );
        titles.add(lesson.title);

        const paragraphs = Array.isArray(lesson.body)
          ? lesson.body
          : [lesson.body];
        assert.ok(
          paragraphs.length > 0 &&
            paragraphs.every(
              (paragraph) => typeof paragraph === "string" && paragraph.trim(),
            ),
          `${label} needs body text`,
        );

        for (const paragraph of paragraphs) {
          const { unclosed } = parseInlineCode(paragraph);
          assert.equal(
            unclosed,
            0,
            `${label} has an unclosed [[ ]] inline-code marker`,
          );
        }

        if (lesson.example != null) {
          assert.ok(
            typeof lesson.example.code === "string" &&
              lesson.example.code.trim(),
            `${label} example needs code`,
          );
        }

        if (lesson.gotcha != null) {
          assert.ok(
            typeof lesson.gotcha === "string" && lesson.gotcha.trim(),
            `${label} gotcha must be text`,
          );
        }

        // Every lesson carries a counter-example: the broken version of the
        // snippet above plus a line of prose saying what breaks.
        assert.ok(
          lesson.wrong &&
            typeof lesson.wrong.code === "string" &&
            lesson.wrong.code.trim(),
          `${label} needs a wrong-code comparison`,
        );
        assert.ok(
          typeof lesson.wrong.why === "string" && lesson.wrong.why.trim(),
          `${label} wrong-code comparison needs an explanation`,
        );
        const guide = LESSON_GUIDES[languageKey]?.[topicId]?.[index];
        if (guide) {
          assert.ok(
            typeof guide.goal === "string" && guide.goal.trim().length >= 35,
            `${label} guided lesson needs a useful learning goal`,
          );
          assert.ok(
            Array.isArray(guide.body) && guide.body.length >= 2 &&
              guide.body.every((paragraph) => typeof paragraph === "string" && paragraph.trim().length >= 80),
            `${label} guided lesson needs two substantial plain-language explanations`,
          );
          assert.ok(
            Array.isArray(guide.walkthrough) && guide.walkthrough.length >= 2 &&
              guide.walkthrough.every((step) => step.label?.trim() && step.code?.trim() && step.detail?.trim().length >= 35),
            `${label} guided lesson needs concrete worked-example steps`,
          );
          assert.ok(
            guide.check?.question?.trim() && Array.isArray(guide.check.options) &&
              guide.check.options.length >= 3 &&
              new Set(guide.check.options).size === guide.check.options.length &&
              Number.isInteger(guide.check.correct) &&
              guide.check.correct >= 0 && guide.check.correct < guide.check.options.length &&
              guide.check.explanation?.trim().length >= 60,
            `${label} guided lesson needs a valid comprehension check and explanation`,
          );
          if (levelByTopic.get(languageKey)?.get(topicId) === "L1") guidedLessonCount += 1;
        }

        wrongCount += 1;
        lessonCount += 1;
      });
    }

    for (const topicId of knownTopics) {
      assert.ok(topics[topicId], `Missing lessons for ${languageKey} topic ${topicId}`);
    }
  }

  for (const [languageKey, topics] of Object.entries(LESSON_GUIDES)) {
    assert.ok(courseKeys.has(languageKey), `Guides exist for unknown course ${languageKey}`);
    for (const [topicId, guides] of Object.entries(topics)) {
      assert.ok(LESSONS[languageKey]?.[topicId], `Guides reference missing lesson topic ${languageKey}/${topicId}`);
      assert.ok(Array.isArray(guides), `${languageKey}/${topicId} guides must be an array`);
      assert.ok(guides.length <= LESSONS[languageKey][topicId].length, `${languageKey}/${topicId} has more guides than lessons`);
    }
  }

  const expectedGuidedTopics = LANGUAGES.flatMap((language) =>
    (language.data.levels ?? [])
      .filter((level) => level.level === "L1")
      .flatMap((level) => (level.topics ?? []).map((topic) => [language.key, topic.id])),
  );
  for (const [languageKey, topicId] of expectedGuidedTopics) {
    assert.equal(
      LESSON_GUIDES[languageKey]?.[topicId]?.length,
      LESSONS[languageKey]?.[topicId]?.length,
      `${languageKey}/${topicId} must guide every lesson in its Beginner topic`,
    );
    const mergedLessons = getLessons(languageKey, topicId);
    assert.ok(
      mergedLessons.every((lesson) => lesson.goal && lesson.walkthrough?.length && lesson.check),
      `${languageKey}/${topicId} guide metadata must reach the lesson screen`,
    );
  }
  const capstoneTopicIds = {
    html: "h8",
    css: "c18",
    java: "j10",
    python: "p18",
    javascript: "js9",
    rust: "r9",
    sql: "sql5",
  };

  for (const [languageKey, topicIds] of Object.entries(BEGINNER_TOPIC_MOVES)) {
    for (const topicId of topicIds) {
      const topicLessons = LESSONS[languageKey]?.[topicId] || [];
      const topicGuides = LESSON_GUIDES[languageKey]?.[topicId] || [];
      assert.equal(
        topicLessons.length,
        3,
        languageKey + "/" + topicId + " promoted topic must retain three lessons",
      );
      assert.equal(
        topicGuides.length,
        3,
        languageKey + "/" + topicId + " promoted topic must have three guided lessons",
      );
      const merged = getLessons(languageKey, topicId) || [];
      assert.equal(
        merged.length,
        3,
        languageKey + "/" + topicId + " must load all guided lessons",
      );
      merged.forEach((lesson, index) => {
        assert.ok(
          lesson.goal && lesson.walkthrough?.length >= 2 && lesson.check?.explanation,
          languageKey + "/" + topicId + " lesson " + (index + 1) + " must load its guided content",
        );
      });
    }

    const capstoneEntries = Object.entries(LESSON_GUIDES[languageKey] || {}).flatMap(
      ([topicId, guides]) => (guides || []).flatMap((guide, lessonIndex) =>
        guide.capstone ? [{ topicId, lessonIndex, capstone: guide.capstone }] : [],
      ),
    );
    assert.equal(
      capstoneEntries.length,
      1,
      languageKey + " must have exactly one Beginner capstone",
    );
    assert.equal(
      capstoneEntries[0].topicId,
      capstoneTopicIds[languageKey],
      languageKey + " capstone must belong to the final Beginner topic",
    );
    assert.equal(
      capstoneEntries[0].lessonIndex,
      2,
      languageKey + " capstone must appear in the final lesson chapter",
    );
    const capstone = capstoneEntries[0].capstone;
    assert.ok(
      capstone.title?.trim() &&
        capstone.prompt?.trim() &&
        capstone.deliverable?.trim() &&
        Array.isArray(capstone.criteria) &&
        capstone.criteria.length >= 3 &&
        capstone.selfCheck?.trim(),
      languageKey + " capstone needs a task, deliverable, criteria, and self-check",
    );
  }

  const expectedGuidedLessonCount = expectedGuidedTopics.reduce(
    (count, [languageKey, topicId]) =>
      count + LESSONS[languageKey][topicId].length,
    0,
  );
  assert.equal(
    guidedLessonCount,
    expectedGuidedLessonCount,
    "Every lesson in every Beginner topic must include guided teaching content",
  );

  for (const topicId of Object.keys(PRACTICE)) {
    assert.ok(
      courses.some((language) =>
        language.data.levels?.some((level) =>
          level.topics?.some((topic) => topic.id === topicId),
        ),
      ),
      `Practice exercise ${topicId} does not match a known topic`,
    );
  }

  for (const languageKey of ["rust", "sql", "react", "vue", "svelte"]) {
    const level = "L1";
    const course = courses.find(({ key }) => key === languageKey);
    const question = getAllQuestions().find(
      (item) => item._lang === languageKey && item._level === level,
    );
    const topic = course.data.levels[0].topics[0];

    await saveProgress(languageKey, level, topic.id);
    assert.ok((await getProgress(languageKey))[level].includes(topic.id));
    if (["react", "vue", "svelte"].includes(languageKey)) {
      assert.ok(!(await getProgress("javascript"))[level].includes(topic.id), "Framework completion must not leak into core JavaScript progress");
    }

    await saveQuizPassed(languageKey, level);
    assert.equal((await getQuizProgress(languageKey))[level], true);

    await savePracticeDone(languageKey, topic.id);
    assert.ok((await getPracticeDone(languageKey)).includes(topic.id));

    await recordQuizAnswer(languageKey, level, question.question, false);
    assert.ok(
      (await getMissedQuestions()).some(
        (item) => item._lang === languageKey && item.question === question.question,
      ),
    );

    await recordQuizAnswer(languageKey, level, question.question, true);
    assert.ok(
      !(await getMissedQuestions()).some(
        (item) => item._lang === languageKey && item.question === question.question,
      ),
    );
  }

  console.log(
    `Content coverage passed: ${LANGUAGES.length} languages, ${FRAMEWORKS.length} framework tracks, ${Object.keys(PRACTICE).length} practice exercises, ${lessonCount} lessons (${wrongCount} wrong-code comparisons), ${guidedLessonCount} guided Beginner lesson steps, and quiz/progress/review flows.`,
  );
}

checkContentCoverage().catch((error) => {
  console.error("Content coverage failed:", error);
  process.exitCode = 1;
});
