const assert = require("node:assert/strict");
const Module = require("node:module");
const path = require("node:path");
const fs = require("node:fs");
const babel = require("@babel/core");

const sourceRoot = path.resolve(__dirname, "../src") + path.sep;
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
const storagePath = require.resolve("@react-native-async-storage/async-storage");
require.cache[storagePath] = {
  id: storagePath,
  filename: storagePath,
  loaded: true,
  exports: {
    getItem: async (key) => storage.get(key) ?? null,
    setItem: async (key, value) => storage.set(key, value),
    removeItem: async (key) => storage.delete(key),
  },
};

const { LANGUAGES } = require("../src/data/languages");
const {
  DEBUGGING_LAB,
  DEBUGGING_LAB_LEVELS,
  getDebuggingChallenges,
  getDebuggingChallengeCount,
  getRepairFeedback,
  isRepairAccepted,
} = require("../src/data/debuggingLab");
const {
  DEBUGGING_LAB_STORAGE_KEY,
  getDebuggingLabProgress,
  saveDebuggingLabSolved,
} = require("../src/data/debuggingProgress");

async function run() {
  const expectedLanguages = ["html", "css", "java", "python", "javascript", "rust", "sql"];
  assert.deepEqual(LANGUAGES.map((item) => item.key).sort(), expectedLanguages.slice().sort());
  assert.deepEqual(Object.keys(DEBUGGING_LAB).sort(), expectedLanguages.slice().sort());
  assert.deepEqual(DEBUGGING_LAB_LEVELS.map((item) => item.id), ["L1", "L2", "L3"]);

  const allIds = new Set();
  let total = 0;
  for (const languageKey of expectedLanguages) {
    assert.equal(getDebuggingChallengeCount(languageKey), 6);
    for (const level of DEBUGGING_LAB_LEVELS) {
      const challenges = getDebuggingChallenges(languageKey, level.id);
      assert.equal(challenges.length, 2, `${languageKey} ${level.id} should have two challenges`);

      for (const challenge of challenges) {
        const label = `${languageKey}/${challenge.id}`;
        assert.ok(challenge.id && challenge.title, `${label} needs an id and title`);
        assert.ok(!allIds.has(challenge.id), `Duplicate challenge id: ${challenge.id}`);
        allIds.add(challenge.id);
        assert.ok(challenge.goal.trim().length >= 20, `${label} needs a clear goal`);
        assert.ok(challenge.hint.trim().length >= 15, `${label} needs a useful hint`);
        assert.ok(challenge.explanation.trim().length >= 35, `${label} needs an explanation`);
        assert.ok(challenge.expected.trim().length >= 15, `${label} needs expected behavior`);
        assert.ok(Array.isArray(challenge.code) && challenge.code.length >= 2, `${label} needs code lines`);
        assert.ok(Number.isInteger(challenge.bugLine) && challenge.bugLine >= 1 && challenge.bugLine <= challenge.code.length, `${label} has an invalid faulty line`);
        assert.ok(typeof challenge.solution === "string" && challenge.solution.trim(), `${label} needs a correction`);
        assert.notEqual(challenge.solution.trim(), challenge.code[challenge.bugLine - 1].trim(), `${label} correction must change the faulty line`);
        assert.ok(challenge.commonMistakes.length >= 1, `${label} needs specific wrong-repair feedback`);

        const corrected = challenge.code.slice();
        corrected[challenge.bugLine - 1] = challenge.solution;
        assert.equal(isRepairAccepted(challenge, corrected), true, `${label} accepted repair should pass`);

        const broken = challenge.code.slice();
        broken[challenge.bugLine - 1] = "not the intended repair";
        assert.equal(isRepairAccepted(challenge, broken), false, `${label} incorrect repair should fail`);

        const commonMistake = challenge.code.slice();
        commonMistake[challenge.bugLine - 1] = challenge.commonMistakes[0].line;
        assert.equal(getRepairFeedback(challenge, commonMistake), challenge.commonMistakes[0].feedback, `${label} should explain a known wrong repair`);

        const changedOtherLine = corrected.slice();
        const otherIndex = challenge.bugLine === 1 ? 1 : 0;
        changedOtherLine[otherIndex] = changedOtherLine[otherIndex] + " // unexpected edit";
        assert.equal(isRepairAccepted(challenge, changedOtherLine), false, `${label} should reject unrelated edits`);
        assert.match(getRepairFeedback(challenge, changedOtherLine), /one intended fault/i);
        total += 1;
      }
    }
  }
  assert.equal(total, 42);
  assert.equal(allIds.size, 42);

  // Progress is versioned and isolated from existing lesson/practice records.
  storage.set("progress_python", JSON.stringify({ L1: ["existing-topic"] }));
  storage.set("debugging_lab_progress_v1", JSON.stringify({ php: ["old-php-id"] }));
  assert.deepEqual(await getDebuggingLabProgress("python"), []);
  assert.equal(await saveDebuggingLabSolved("python", "python-l1-01"), true);
  assert.equal(await saveDebuggingLabSolved("python", "python-l1-01"), true);
  assert.equal(await saveDebuggingLabSolved("rust", "rust-l1-01"), true);
  assert.deepEqual(await getDebuggingLabProgress("python"), ["python-l1-01"]);
  assert.deepEqual(await getDebuggingLabProgress("rust"), ["rust-l1-01"]);
  assert.equal(storage.get("progress_python"), JSON.stringify({ L1: ["existing-topic"] }));
  assert.equal(storage.get("debugging_lab_progress_v1"), JSON.stringify({ php: ["old-php-id"] }));
  assert.ok(storage.has(DEBUGGING_LAB_STORAGE_KEY));

  console.log(`Debugging Lab checks passed: ${LANGUAGES.length} languages, ${DEBUGGING_LAB_LEVELS.length} levels each, ${total} editable repair challenges, and isolated local progress.`);
}

run().catch((error) => {
  console.error("Debugging Lab checks failed:", error);
  process.exitCode = 1;
});
