import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import Button from "../components/Button";
import PressableScale from "../components/PressableScale";
import Screen from "../components/Screen";
import TopBar from "../components/TopBar";
import { TYPO, useTheme } from "../theme";
import { RUST_VISUALIZER_SCENARIOS } from "../data/rustVisualizer";

function ScenarioTab({ item, active, onPress }) {
  const { colors } = useTheme();

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={item.label + " example"}
      onPress={onPress}
      style={[
        styles.scenarioTab,
        {
          borderColor: active ? colors.ruleStrong : colors.rule,
          backgroundColor: active ? colors.plate : "transparent",
        },
      ]}
    >
      <Text style={[TYPO.label, { color: active ? colors.ink : colors.muted }]}>
        {item.label}
      </Text>
    </PressableScale>
  );
}

function Actor({ title, status, note, active }) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.actor,
        {
          borderColor: active ? colors.accent : colors.rule,
          backgroundColor: active ? colors.plate : "transparent",
        },
      ]}
    >
      <Text style={[TYPO.tiny, { color: colors.muted }]}>{title}</Text>
      <Text style={[TYPO.code, styles.actorBinding, { color: colors.ink }]}>
        name
      </Text>
      <Text
        style={[
          TYPO.small,
          styles.actorStatus,
          { color: active ? colors.accent : colors.body },
        ]}
      >
        {status}
      </Text>
      <Text style={[TYPO.tiny, styles.actorNote, { color: colors.muted }]}>
        {note}
      </Text>
    </View>
  );
}

export default function VisualLabScreen({ onBack }) {
  const { colors } = useTheme();
  const [scenarioKey, setScenarioKey] = useState("move");
  const [stepIndex, setStepIndex] = useState(0);

  const scenario =
    RUST_VISUALIZER_SCENARIOS.find((item) => item.key === scenarioKey) ||
    RUST_VISUALIZER_SCENARIOS[0];
  const step = scenario.steps[stepIndex];
  const lastStep = stepIndex === scenario.steps.length - 1;

  const selectScenario = (key) => {
    setScenarioKey(key);
    setStepIndex(0);
  };

  const goToStep = (index) => {
    setStepIndex(Math.max(0, Math.min(index, scenario.steps.length - 1)));
  };

  const mainActive =
    step.mainStatus.includes("Owns") ||
    step.mainStatus.includes("Still owns");
  const functionActive =
    step.functionStatus.includes("Owns") ||
    step.functionStatus.includes("Borrows") ||
    step.functionStatus.includes("Receives");

  return (
    <Screen>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TopBar
          left="← Learn"
          onLeft={onBack}
          leftLabel="Return to Learn"
          right="RUST / VISUAL LAB"
          strong
        />

        <View style={styles.intro}>
          <Text style={[TYPO.label, { color: colors.accent }]}>
            RUST / OWNERSHIP WALKTHROUGH
          </Text>
          <Text style={[TYPO.section, styles.title, { color: colors.ink }]}>
            Where does the text go?
          </Text>
          <Text style={[TYPO.body, styles.lede, { color: colors.body }]}>
            Follow one small program. Switch between two ways of giving a
            function access to the same String.
          </Text>
          <Text style={[TYPO.tiny, styles.mode, { color: colors.muted }]}>
            GUIDED EXAMPLE · PREPARED STEPS · NOT A LIVE COMPILER
          </Text>
        </View>

        <View style={styles.choiceSection}>
          <Text style={[TYPO.label, { color: colors.muted }]}>
            TWO WAYS TO CALL THE SAME FUNCTION
          </Text>
          <View style={styles.scenarioTabs}>
            {RUST_VISUALIZER_SCENARIOS.map((item) => (
              <ScenarioTab
                key={item.key}
                item={item}
                active={item.key === scenarioKey}
                onPress={() => selectScenario(item.key)}
              />
            ))}
          </View>
          <Text style={[TYPO.body, styles.description, { color: colors.body }]}>
            {scenario.description}
          </Text>
        </View>

        <View style={[styles.codePanel, { borderColor: colors.ruleStrong }]}>
          <View style={styles.panelHead}>
            <Text style={[TYPO.label, { color: colors.muted }]}>THE RUST CODE</Text>
            <Text style={[TYPO.meta, { color: colors.muted }]}>MAIN.RS</Text>
          </View>
          {scenario.code.map((line, index) => {
            const active = index + 1 === step.line;
            return (
              <View
                key={String(index)}
                style={[
                  styles.codeLine,
                  {
                    backgroundColor: active ? colors.plate : "transparent",
                    borderLeftColor: active ? colors.accent : "transparent",
                  },
                ]}
              >
                <Text style={[TYPO.tiny, styles.lineNumber, { color: colors.muted }]}>
                  {String(index + 1).padStart(2, "0")}
                </Text>
                <Text
                  style={[
                    TYPO.code,
                    styles.codeText,
                    { color: active ? colors.ink : colors.code },
                  ]}
                >
                  {line || " "}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.lesson}>
          <View style={styles.stepHeader}>
            <Text style={[TYPO.label, { color: colors.accent }]}>
              STEP {String(stepIndex + 1).padStart(2, "0")} / {scenario.steps.length}
            </Text>
            <Text style={[TYPO.meta, { color: colors.muted }]}>{step.phase}</Text>
          </View>
          <Text style={[TYPO.h2, styles.stepTitle, { color: colors.ink }]}>
            {step.title}
          </Text>
          <Text style={[TYPO.body, styles.explanation, { color: colors.body }]}>
            {step.explanation}
          </Text>
          <View style={[styles.progressTrack, { backgroundColor: colors.rule }]}>
            <View
              style={[
                styles.progressFill,
                {
                  width: ((stepIndex + 1) / scenario.steps.length) * 100 + "%",
                  backgroundColor: colors.accent,
                },
              ]}
            />
          </View>
          <View style={styles.stepDots}>
            {scenario.steps.map((item, index) => (
              <PressableScale
                key={item.title}
                accessibilityRole="button"
                accessibilityLabel={"Go to step " + (index + 1)}
                accessibilityState={{ selected: index === stepIndex }}
                hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
                onPress={() => goToStep(index)}
                style={[
                  styles.stepDot,
                  {
                    backgroundColor:
                      index <= stepIndex ? colors.accent : colors.ruleStrong,
                  },
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.visualSection}>
          <View style={styles.sectionHeading}>
            <Text style={[TYPO.label, { color: colors.muted }]}>
              WHO OWNS THE TEXT?
            </Text>
            <Text style={[TYPO.meta, { color: colors.muted }]}>
              OWNERSHIP MAP
            </Text>
          </View>
          <View style={styles.actors}>
            <Actor
              title="MAIN PROGRAM"
              status={step.mainStatus}
              note={step.mainNote}
              active={mainActive}
            />
            <Actor
              title="GREET FUNCTION"
              status={step.functionStatus}
              note={step.functionNote}
              active={functionActive}
            />
          </View>
          <View
            style={[
              styles.valuePanel,
              {
                borderColor: step.valuePresent ? colors.ruleStrong : colors.rule,
                backgroundColor: step.valuePresent ? colors.plate : "transparent",
              },
            ]}
          >
            <Text style={[TYPO.tiny, { color: colors.muted }]}>THE STRING VALUE</Text>
            <Text
              style={[
                TYPO.h2,
                styles.valueText,
                { color: step.valuePresent ? colors.ink : colors.muted },
              ]}
            >
              {step.valuePresent ? '"Ryuu"' : "No longer exists"}
            </Text>
            <Text style={[TYPO.small, { color: colors.muted }]}>
              {step.valueOwner}
            </Text>
          </View>
          <Text style={[TYPO.small, styles.relationship, { color: colors.body }]}>
            {step.relationship}
          </Text>
          <Text style={[TYPO.tiny, styles.mapNote, { color: colors.muted }]}>
            A teaching diagram of ownership, not a literal memory layout.
          </Text>
        </View>

        <View style={[styles.outputPanel, { borderColor: colors.ruleStrong }]}>
          <View style={styles.panelHead}>
            <Text style={[TYPO.label, { color: colors.muted }]}>
              WHAT THE PROGRAM PRINTS
            </Text>
            <Text style={[TYPO.meta, { color: colors.muted }]}>OUTPUT</Text>
          </View>
          {step.output.length > 0 ? (
            step.output.map((line, index) => (
              <Text
                key={String(index)}
                style={[TYPO.code, styles.outputLine, { color: colors.ink }]}
              >
                {line}
              </Text>
            ))
          ) : (
            <Text style={[TYPO.small, { color: colors.muted }]}>
              Nothing has been printed yet.
            </Text>
          )}
        </View>

        {step.error ? (
          <View
            style={[
              styles.errorPanel,
              { borderColor: colors.accent, backgroundColor: colors.plate },
            ]}
          >
            <Text style={[TYPO.label, { color: colors.accent }]}>
              TRY THIS LINE
            </Text>
            <Text style={[TYPO.code, styles.errorCode, { color: colors.ink }]}>
              {step.error.code}
            </Text>
            <Text style={[TYPO.body, styles.errorMessage, { color: colors.body }]}>
              {step.error.message}
            </Text>
            <Text style={[TYPO.small, styles.errorFoot, { color: colors.muted }]}>
              The shown example keeps this line commented out so the example
              itself remains valid Rust.
            </Text>
          </View>
        ) : null}

        {lastStep && scenario.key === "borrow" ? (
          <View style={[styles.successNote, { borderColor: colors.ruleStrong }]}>
            <Text style={[TYPO.label, { color: colors.accent }]}>
              BOTH PRINT STATEMENTS WORK
            </Text>
            <Text style={[TYPO.body, styles.successText, { color: colors.body }]}>
              greet borrowed the text and returned. main still owns the String,
              so it can print it again.
            </Text>
          </View>
        ) : null}

        <View style={styles.takeaway}>
          <Text style={[TYPO.label, { color: colors.accent }]}>THE POINT</Text>
          <Text style={[TYPO.body, styles.takeawayText, { color: colors.body }]}>
            {scenario.takeaway}
          </Text>
        </View>

        <View style={styles.controls}>
          <Button
            variant="secondary"
            disabled={stepIndex === 0}
            onPress={() => goToStep(stepIndex - 1)}
            style={styles.controlButton}
          >
            Previous
          </Button>
          <Button
            onPress={() => goToStep(lastStep ? 0 : stepIndex + 1)}
            style={styles.controlButton}
          >
            {lastStep ? "Start again" : "Next step"}
          </Button>
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Restart this walkthrough"
          onPress={() => goToStep(0)}
          style={styles.reset}
        >
          <Text style={[TYPO.label, { color: colors.muted }]}>RESTART WALKTHROUGH</Text>
        </PressableScale>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingBottom: 46 },
  intro: { paddingHorizontal: 24, paddingTop: 22, paddingBottom: 18 },
  title: { marginTop: 12, maxWidth: 360 },
  lede: { marginTop: 12, maxWidth: 460 },
  mode: { marginTop: 14 },
  choiceSection: { marginHorizontal: 24, marginTop: 8 },
  scenarioTabs: { flexDirection: "row", gap: 10, marginTop: 10 },
  scenarioTab: {
    flex: 1,
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
  },
  description: { marginTop: 12, lineHeight: 22 },
  codePanel: {
    marginHorizontal: 24,
    marginTop: 24,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  panelHead: {
    paddingHorizontal: 12,
    paddingBottom: 11,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  codeLine: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderLeftWidth: 2,
  },
  lineNumber: { width: 27, paddingTop: 5 },
  codeText: { flex: 1, flexWrap: "wrap" },
  lesson: { marginHorizontal: 24, marginTop: 26 },
  stepHeader: { flexDirection: "row", justifyContent: "space-between" },
  stepTitle: { marginTop: 10 },
  explanation: { marginTop: 8, lineHeight: 25 },
  progressTrack: { height: 3, marginTop: 18 },
  progressFill: { height: 3 },
  stepDots: { flexDirection: "row", gap: 8, marginTop: 12 },
  stepDot: { width: 9, height: 9, borderRadius: 5 },
  visualSection: { marginHorizontal: 24, marginTop: 30 },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "transparent",
  },
  actors: { flexDirection: "row", gap: 10, marginTop: 4 },
  actor: {
    flex: 1,
    minWidth: 0,
    padding: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
  actorBinding: { marginTop: 12 },
  actorStatus: { marginTop: 8, lineHeight: 19 },
  actorNote: { marginTop: 5, lineHeight: 16 },
  valuePanel: {
    alignItems: "center",
    marginTop: 14,
    paddingVertical: 16,
    borderWidth: StyleSheet.hairlineWidth,
  },
  valueText: { marginTop: 7, marginBottom: 4 },
  relationship: { marginTop: 12, lineHeight: 22 },
  mapNote: { marginTop: 8 },
  outputPanel: {
    marginHorizontal: 24,
    marginTop: 28,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  outputLine: { paddingHorizontal: 12, paddingVertical: 2 },
  errorPanel: {
    marginHorizontal: 24,
    marginTop: 24,
    padding: 14,
    borderLeftWidth: 2,
  },
  errorCode: { marginTop: 10 },
  errorMessage: { marginTop: 9 },
  errorFoot: { marginTop: 7, lineHeight: 17 },
  successNote: {
    marginHorizontal: 24,
    marginTop: 24,
    paddingTop: 13,
    paddingBottom: 13,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  successText: { marginTop: 8, lineHeight: 22 },
  takeaway: {
    marginHorizontal: 24,
    marginTop: 26,
    paddingLeft: 12,
    borderLeftWidth: 2,
    borderLeftColor: "transparent",
  },
  takeawayText: { marginTop: 8, lineHeight: 23 },
  controls: { flexDirection: "row", gap: 10, marginHorizontal: 24, marginTop: 28 },
  controlButton: { flex: 1, minWidth: 0 },
  reset: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
    alignSelf: "center",
    paddingHorizontal: 16,
  },
});
