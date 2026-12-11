import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import Button from "../components/Button";
import FadeIn from "../components/FadeIn";
import FieldLabel from "../components/FieldLabel";
import PressableScale from "../components/PressableScale";
import Screen from "../components/Screen";
import TopBar from "../components/TopBar";
import {
  DEBUGGING_LAB_LEVELS,
  getDebuggingChallengeCount,
  getDebuggingChallenges,
  getRepairFeedback,
  isRepairAccepted,
} from "../data/debuggingLab";
import { LANGUAGES } from "../data/languages";
import {
  getDebuggingLabProgress,
  saveDebuggingLabSolved,
} from "../data/debuggingProgress";
import { DURATION, STAGGER } from "../motion";
import { FONTS, TYPO, useTheme } from "../theme";

const initialLines = (challenge) => challenge?.code?.slice() || [];
const FIRST_CHALLENGE = getDebuggingChallenges("python", "L1")[0];

function Selectable({ active, label, detail, onPress, swatch }) {
  const { colors } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[
        styles.choice,
        {
          borderColor: active ? colors.accent : colors.rule,
          backgroundColor: active ? colors.plate : "transparent",
        },
      ]}
    >
      {swatch ? <View style={[styles.swatch, { backgroundColor: swatch }]} /> : null}
      <View style={styles.choiceCopy}>
        <Text style={[TYPO.small, { color: active ? colors.ink : colors.body }]}>{label}</Text>
        {detail ? <Text style={[TYPO.tiny, { color: colors.muted }]}>{detail}</Text> : null}
      </View>
    </PressableScale>
  );
}

function CodeEditor({ challenge, lines, onChange, colors }) {
  return (
    <View style={[styles.editor, { backgroundColor: colors.plate, borderColor: colors.rule }]}>
      <View style={[styles.editorHeader, { borderBottomColor: colors.rule }]}>
        <Text style={[TYPO.label, { color: colors.muted }]}>SOURCE CODE</Text>
        <Text style={[TYPO.tiny, { color: colors.accent }]}>EDITABLE</Text>
      </View>
      {challenge.code.map((_, index) => {
        const lineNumber = index + 1;
        const isTarget = lineNumber === challenge.bugLine;
        return (
          <View
            key={`${challenge.id}-line-${lineNumber}`}
            style={[
              styles.codeRow,
              isTarget && {
                backgroundColor: colors.paper,
                borderLeftColor: colors.accent,
              },
            ]}
          >
            <Text style={[TYPO.tiny, styles.lineNumber, { color: isTarget ? colors.accent : colors.muted }]}>
              {String(lineNumber).padStart(2, "0")}
            </Text>
            <TextInput
              accessibilityLabel={`Code line ${lineNumber}${isTarget ? ", faulty line to repair" : ""}`}
              accessibilityHint={isTarget ? "Edit this line to repair the program." : "This line should remain unchanged."}
              value={lines[index] ?? ""}
              onChangeText={(value) => onChange(index, value)}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              multiline
              scrollEnabled={false}
              textAlignVertical="center"
              selectionColor={colors.accent}
              style={[
                TYPO.code,
                styles.codeInput,
                { color: isTarget ? colors.ink : colors.code },
              ]}
            />
            {isTarget ? <Text style={[TYPO.tiny, { color: colors.accent }]}>EDIT</Text> : null}
          </View>
        );
      })}
    </View>
  );
}

export default function DebuggingLabScreen({ onBack }) {
  const { colors } = useTheme();
  const [view, setView] = useState("setup");
  const [languageKey, setLanguageKey] = useState("python");
  const [level, setLevel] = useState("L1");
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [solvedByLanguage, setSolvedByLanguage] = useState({});
  const [editedLines, setEditedLines] = useState(() => initialLines(FIRST_CHALLENGE));
  const [hintVisible, setHintVisible] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [saving, setSaving] = useState(false);

  const language = LANGUAGES.find((item) => item.key === languageKey);
  const challenges = useMemo(
    () => getDebuggingChallenges(languageKey, level),
    [languageKey, level],
  );
  const challenge = challenges[challengeIndex] || challenges[0] || null;
  const solvedIds = solvedByLanguage[languageKey] || [];
  const solvedInLevel = challenges.filter((item) => solvedIds.includes(item.id)).length;
  const solvedTotal = solvedIds.length;
  const totalForLanguage = getDebuggingChallengeCount(languageKey);
  const allSolved = challenges.length > 0 && solvedInLevel === challenges.length;

  useEffect(() => {
    let active = true;
    Promise.all(
      LANGUAGES.map(async (item) => [item.key, await getDebuggingLabProgress(item.key)]),
    )
      .then((entries) => {
        if (active) setSolvedByLanguage(Object.fromEntries(entries));
      })
      .catch((error) => console.error("Could not load Debugging Lab progress:", error));
    return () => { active = false; };
  }, []);

  const chooseLanguage = (nextLanguage) => {
    if (nextLanguage === languageKey) return;
    const firstChallenge = getDebuggingChallenges(nextLanguage, "L1")[0];
    setLanguageKey(nextLanguage);
    setLevel("L1");
    setChallengeIndex(0);
    setEditedLines(initialLines(firstChallenge));
    setHintVisible(false);
    setFeedback(null);
  };

  const chooseLevel = (nextLevel) => {
    if (nextLevel === level) return;
    const firstChallenge = getDebuggingChallenges(languageKey, nextLevel)[0];
    setLevel(nextLevel);
    setChallengeIndex(0);
    setEditedLines(initialLines(firstChallenge));
    setHintVisible(false);
    setFeedback(null);
  };

  const startChallenges = () => {
    const firstUnsolved = challenges.findIndex((item) => !solvedIds.includes(item.id));
    const nextIndex = firstUnsolved >= 0 ? firstUnsolved : 0;
    setChallengeIndex(nextIndex);
    setEditedLines(initialLines(challenges[nextIndex]));
    setHintVisible(false);
    setFeedback(null);
    setView("challenge");
  };

  const updateLine = (index, value) => {
    setEditedLines((current) => current.map((line, lineIndex) => lineIndex === index ? value : line));
    if (feedback?.type === "error") setFeedback(null);
  };

  const checkRepair = async () => {
    if (!challenge || saving || feedback?.type === "success") return;
    if (!isRepairAccepted(challenge, editedLines)) {
      setFeedback({ type: "error", message: getRepairFeedback(challenge, editedLines) });
      return;
    }

    setSaving(true);
    const saved = await saveDebuggingLabSolved(languageKey, challenge.id);
    if (saved) {
      setSolvedByLanguage((current) => {
        const existing = current[languageKey] || [];
        return existing.includes(challenge.id)
          ? current
          : { ...current, [languageKey]: [...existing, challenge.id] };
      });
    }
    // Show the result only after storage answers, so a pending save never
    // renders as the "could not be saved" warning.
    setFeedback({ type: "success", saved });
    setSaving(false);
  };

  const resetAttempt = () => {
    setEditedLines(initialLines(challenge));
    setHintVisible(false);
    setFeedback(null);
  };

  const nextChallenge = () => {
    if (challengeIndex >= challenges.length - 1) {
      setView("setup");
      return;
    }
    const nextIndex = challengeIndex + 1;
    setChallengeIndex(nextIndex);
    setEditedLines(initialLines(challenges[nextIndex]));
    setHintVisible(false);
    setFeedback(null);
  };

  if (!language || !challenge) {
    return (
      <Screen>
        <TopBar left="← Home" onLeft={onBack} leftLabel="Back to home" right="DEBUGGING LAB" strong />
        <View style={styles.empty}>
          <Text style={[TYPO.section, { color: colors.ink }]}>No challenges available</Text>
          <Text style={[TYPO.body, { color: colors.body }]}>This selection does not have any debugging challenges yet.</Text>
          <Button onPress={onBack} style={styles.fullButton}>Return home</Button>
        </View>
      </Screen>
    );
  }

  if (view === "setup") {
    return (
      <Screen>
        <TopBar left="← Learn" onLeft={onBack} leftLabel="Return to Learn" right="DEBUGGING LAB" strong />
        <ScrollView style={styles.scroll} contentContainerStyle={styles.setupContent} showsVerticalScrollIndicator={false}>
          <FadeIn from="up" duration={DURATION.base}>
            <View style={styles.masthead}>
              <Text style={[TYPO.label, { color: colors.accent }]}>PRACTICE / DEBUGGING</Text>
              <Text style={[TYPO.title, styles.title, { color: colors.ink }]}>Find the fault.</Text>
              <Text style={[TYPO.lede, styles.lede, { color: colors.body }]}>
                Read the goal, inspect the broken program, and repair the code yourself.
              </Text>
            </View>
          </FadeIn>

          <FieldLabel>01 · Choose a language</FieldLabel>
          <View style={styles.languageGrid}>
            {LANGUAGES.map((item) => {
              const done = (solvedByLanguage[item.key] || []).length;
              const count = getDebuggingChallengeCount(item.key);
              return (
                <Selectable
                  key={item.key}
                  active={item.key === languageKey}
                  label={item.label}
                  detail={`${done}/${count} repaired`}
                  swatch={colors.lang[item.key]}
                  onPress={() => chooseLanguage(item.key)}
                />
              );
            })}
          </View>

          <FieldLabel>02 · Choose a difficulty</FieldLabel>
          <View style={styles.levelRow}>
            {DEBUGGING_LAB_LEVELS.map((item) => (
              <Selectable
                key={item.id}
                active={item.id === level}
                label={item.label}
                detail={item.id}
                onPress={() => chooseLevel(item.id)}
              />
            ))}
          </View>

          <View style={[styles.setupSummary, { borderTopColor: colors.rule }]}>
            <View style={styles.summaryCopy}>
              <Text style={[TYPO.label, { color: colors.ink }]}>{language.label} · {DEBUGGING_LAB_LEVELS.find((item) => item.id === level)?.label}</Text>
              <Text style={[TYPO.tiny, { color: colors.muted, marginTop: 5 }]}>{solvedInLevel} of {challenges.length} challenges repaired</Text>
            </View>
            <Text style={[TYPO.label, { color: colors.accent }]}>{solvedTotal}/{totalForLanguage}</Text>
          </View>
          <Button onPress={startChallenges} style={styles.startButton}>
            {allSolved ? "Replay challenges" : "Start debugging"}
          </Button>
          <Text style={[TYPO.tiny, styles.setupFoot, { color: colors.muted }]}>
            Your lab progress is saved on this device, separately from lesson and quiz progress.
          </Text>
        </ScrollView>
      </Screen>
    );
  }

  if (feedback?.type === "success") {
    return (
      <Screen>
        <TopBar left="← Lab" onLeft={() => setView("setup")} leftLabel="Back to challenge selection" right="REPAIR ACCEPTED" strong />
        <ScrollView style={styles.scroll} contentContainerStyle={styles.resultContent} showsVerticalScrollIndicator={false}>
          <FadeIn from="up" duration={DURATION.base}>
            <Text style={[TYPO.label, { color: colors.accent }]}>✓ CHECKS PASSED</Text>
            <Text style={[TYPO.title, styles.resultTitle, { color: colors.ink }]}>Good catch.</Text>
            <Text style={[TYPO.body, styles.resultBody, { color: colors.body }]}>{challenge.explanation}</Text>

            <FieldLabel>Accepted repair</FieldLabel>
            <View style={[styles.solution, { backgroundColor: colors.plate, borderColor: colors.rule }]}>
              <Text style={[TYPO.tiny, { color: colors.muted }]}>LINE {String(challenge.bugLine).padStart(2, "0")}</Text>
              <Text style={[TYPO.code, styles.solutionCode, { color: colors.ink }]}>{challenge.solution.trim()}</Text>
            </View>

            <View style={[styles.expected, { borderLeftColor: colors.accent }]}>
              <Text style={[TYPO.label, { color: colors.accent }]}>EXPECTED BEHAVIOR</Text>
              <Text style={[TYPO.small, styles.expectedText, { color: colors.body }]}>{challenge.expected}</Text>
            </View>
            {!feedback.saved ? (
              <Text style={[TYPO.small, { color: colors.accent, marginTop: 14 }]}>Repair accepted, but progress could not be saved on this device.</Text>
            ) : null}
          </FadeIn>
          <Button variant="secondary" onPress={resetAttempt} style={styles.resultButton}>Try it again</Button>
          <Button onPress={nextChallenge} style={styles.resultButton}>
            {challengeIndex === challenges.length - 1 ? "Back to selection" : "Next challenge"}
          </Button>
        </ScrollView>
      </Screen>
    );
  }

  return (
    <Screen>
      <TopBar left="← Lab" onLeft={() => setView("setup")} leftLabel="Back to language and level selection" right={`${language.label} · ${level}`} strong />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.challengeContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <FadeIn from="up" duration={DURATION.base}>
          <View style={styles.challengeHead}>
            <View style={styles.challengeHeading}>
              <Text style={[TYPO.label, { color: colors.muted }]}>CHALLENGE {challengeIndex + 1} OF {challenges.length}</Text>
              <Text style={[TYPO.title, styles.challengeTitle, { color: colors.ink }]}>{challenge.title}</Text>
            </View>
            <Text style={[TYPO.meta, { color: colors.accent }]}>{solvedInLevel}/{challenges.length}</Text>
          </View>
          <View style={[styles.goalBlock, { borderLeftColor: colors.accent, backgroundColor: colors.plate }]}>
            <Text style={[TYPO.label, { color: colors.accent }]}>THE GOAL</Text>
            <Text style={[TYPO.body, styles.goalText, { color: colors.ink }]}>{challenge.goal}</Text>
          </View>
        </FadeIn>

        <FieldLabel>Repair the highlighted line</FieldLabel>
        <Text style={[TYPO.small, styles.instruction, { color: colors.muted }]}>
          Edit the code directly. Keep the other lines unchanged, then check your repair.
        </Text>
        <FadeIn from="up" delay={STAGGER} duration={DURATION.base}>
          <CodeEditor challenge={challenge} lines={editedLines} onChange={updateLine} colors={colors} />
        </FadeIn>

        {feedback?.type === "error" ? (
          <FadeIn from="up" duration={DURATION.fast}>
            <View style={[styles.feedbackBlock, { borderLeftColor: colors.accent, backgroundColor: colors.plate }]}>
              <Text style={[TYPO.label, { color: colors.accent }]}>NOT QUITE</Text>
              <Text style={[TYPO.small, styles.feedbackText, { color: colors.body }]}>{feedback.message}</Text>
            </View>
          </FadeIn>
        ) : null}

        {hintVisible ? (
          <FadeIn from="up" duration={DURATION.fast}>
            <View style={[styles.feedbackBlock, { borderLeftColor: colors.ruleStrong, backgroundColor: colors.plate }]}>
              <Text style={[TYPO.label, { color: colors.muted }]}>HINT</Text>
              <Text style={[TYPO.small, styles.feedbackText, { color: colors.body }]}>{challenge.hint}</Text>
            </View>
          </FadeIn>
        ) : (
          <PressableScale onPress={() => setHintVisible(true)} style={styles.hintAction} accessibilityRole="button">
            <Text style={[TYPO.label, { color: colors.accent }]}>Need a hint?</Text>
          </PressableScale>
        )}

        <View style={styles.actions}>
          <Button variant="secondary" onPress={resetAttempt} style={styles.actionButton}>Reset code</Button>
          <Button onPress={checkRepair} disabled={saving} style={styles.actionButton}>{saving ? "Checking…" : "Check repair"}</Button>
        </View>
        <Text style={[TYPO.tiny, styles.disclaimer, { color: colors.muted }]}>
          This offline lab checks your edited repair against the challenge&apos;s verified correction. It does not execute arbitrary code or replace a compiler.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  setupContent: { paddingHorizontal: 24, paddingBottom: 40 },
  challengeContent: { paddingHorizontal: 24, paddingTop: 22, paddingBottom: 44 },
  resultContent: { paddingHorizontal: 24, paddingTop: 28, paddingBottom: 44 },
  masthead: { paddingTop: 24, paddingBottom: 20 },
  title: { marginTop: 12 },
  lede: { marginTop: 12, maxWidth: 390 },
  languageGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12, marginBottom: 24 },
  choice: { minHeight: 54, minWidth: "30%", flexGrow: 1, flexBasis: "30%", borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 10, paddingVertical: 8, flexDirection: "row", alignItems: "center", gap: 8 },
  choiceCopy: { flex: 1, gap: 3 },
  swatch: { width: 7, height: 24 },
  levelRow: { flexDirection: "row", gap: 8, marginTop: 12 },
  setupSummary: { marginTop: 26, paddingTop: 15, borderTopWidth: StyleSheet.hairlineWidth, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  summaryCopy: { flex: 1 },
  startButton: { marginTop: 18 },
  setupFoot: { marginTop: 12, lineHeight: 18 },
  challengeHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
  challengeHeading: { flex: 1 },
  challengeTitle: { marginTop: 10 },
  goalBlock: { marginTop: 20, padding: 14, borderLeftWidth: 2 },
  goalText: { marginTop: 8, lineHeight: 23 },
  instruction: { marginTop: 10, lineHeight: 20 },
  editor: { marginTop: 14, borderWidth: StyleSheet.hairlineWidth },
  editorHeader: { paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, flexDirection: "row", justifyContent: "space-between" },
  codeRow: { flexDirection: "row", alignItems: "center", minHeight: 44, paddingHorizontal: 8, borderLeftWidth: 2, borderLeftColor: "transparent" },
  lineNumber: { width: 28, textAlign: "right", marginRight: 10 },
  codeInput: { flex: 1, minHeight: 40, paddingVertical: 8, fontFamily: FONTS.mono, fontSize: 12, lineHeight: 19 },
  hintAction: { minHeight: 48, justifyContent: "center", alignSelf: "flex-start", paddingHorizontal: 4 },
  feedbackBlock: { marginTop: 14, padding: 14, borderLeftWidth: 2 },
  feedbackText: { marginTop: 7, lineHeight: 21 },
  actions: { flexDirection: "row", gap: 10, marginTop: 20 },
  actionButton: { flex: 1, minWidth: 0 },
  disclaimer: { marginTop: 12, lineHeight: 18 },
  resultTitle: { marginTop: 12 },
  resultBody: { marginTop: 12, lineHeight: 23 },
  solution: { marginTop: 12, padding: 14, borderWidth: StyleSheet.hairlineWidth },
  solutionCode: { marginTop: 8 },
  expected: { marginTop: 20, paddingLeft: 12, borderLeftWidth: 2 },
  expectedText: { marginTop: 7, lineHeight: 21 },
  resultButton: { marginTop: 14 },
  empty: { padding: 24, flex: 1, justifyContent: "center", gap: 14 },
  fullButton: { marginTop: 6 },
});
