import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import Button from "../components/Button";
import PressableScale from "../components/PressableScale";
import Screen from "../components/Screen";
import TopBar from "../components/TopBar";
import { TYPO, useTheme } from "../theme";
import { RUST_VISUALIZER_SCENARIOS } from "../data/rustVisualizer";

function StateTag({ children, tone = "normal" }) {
  const { colors } = useTheme();
  const color = tone === "accent" ? colors.accent : colors.muted;

  return (
    <Text style={[TYPO.tiny, styles.stateTag, { color, borderColor: color }]}>
      {children}
    </Text>
  );
}

export default function VisualLabScreen({ onBack }) {
  const { colors } = useTheme();
  const [scenarioKey, setScenarioKey] = useState("borrow");
  const [stepIndex, setStepIndex] = useState(0);
  const [showGotcha, setShowGotcha] = useState(false);

  const scenario =
    RUST_VISUALIZER_SCENARIOS.find((item) => item.key === scenarioKey) ||
    RUST_VISUALIZER_SCENARIOS[0];
  const step = scenario.steps[stepIndex];
  const isFirstStep = stepIndex === 0;
  const isLastStep = stepIndex === scenario.steps.length - 1;

  const selectScenario = (key) => {
    setScenarioKey(key);
    setStepIndex(0);
    setShowGotcha(false);
  };

  const goToStep = (nextIndex) => {
    setStepIndex(Math.max(0, Math.min(nextIndex, scenario.steps.length - 1)));
  };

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
            CODE VISUALIZER / RUST
          </Text>
          <Text style={[TYPO.title, styles.title, { color: colors.ink }]}>
            See ownership happen.
          </Text>
          <Text style={[TYPO.body, styles.lede, { color: colors.body }]}>
            Move through a Rust example one statement at a time. Watch bindings,
            ownership, and output change as the code progresses.
          </Text>
          <Text style={[TYPO.tiny, styles.mode, { color: colors.muted }]}>
            GUIDED TRACE · NO LIVE COMPILER
          </Text>
        </View>

        <View style={styles.scenarioHead}>
          <Text style={[TYPO.label, { color: colors.muted }]}>
            CHOOSE A CONCEPT
          </Text>
          <Text style={[TYPO.meta, { color: colors.muted }]}>
            {String(RUST_VISUALIZER_SCENARIOS.length).padStart(2, "0")} EXAMPLES
          </Text>
        </View>

        <View style={styles.scenarioTabs}>
          {RUST_VISUALIZER_SCENARIOS.map((item) => {
            const active = item.key === scenarioKey;

            return (
              <PressableScale
                key={item.key}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                accessibilityLabel={item.label}
                onPress={() => selectScenario(item.key)}
                style={[
                  styles.scenarioTab,
                  {
                    backgroundColor: active ? colors.plate : "transparent",
                    borderColor: active ? colors.ruleStrong : colors.rule,
                  },
                ]}
              >
                <Text
                  style={[
                    TYPO.label,
                    { color: active ? colors.ink : colors.muted },
                  ]}
                >
                  {item.label}
                </Text>
              </PressableScale>
            );
          })}
        </View>

        <Text style={[TYPO.lede, styles.scenarioDescription, { color: colors.body }]}>
          {scenario.description}
        </Text>

        <View style={[styles.codePanel, { borderColor: colors.ruleStrong }]}>
          <View style={styles.panelHead}>
            <Text style={[TYPO.label, { color: colors.muted }]}>RUST SAMPLE</Text>
            <Text style={[TYPO.meta, { color: colors.muted }]}>MAIN.RS</Text>
          </View>
          {scenario.code.map((line, index) => {
            const active = index + 1 === step.line;

            return (
              <View
                key={index}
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
                <Text style={[TYPO.code, styles.codeText, { color: active ? colors.ink : colors.code }]}>
                  {line || " "}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={styles.stepSection}>
          <View style={styles.stepMeta}>
            <Text style={[TYPO.label, { color: colors.accent }]}>{step.label}</Text>
            <Text style={[TYPO.meta, { color: colors.muted }]}>
              STEP {stepIndex + 1} / {scenario.steps.length}
            </Text>
          </View>
          <Text style={[TYPO.h2, styles.stepTitle, { color: colors.ink }]}>
            {step.title}
          </Text>
          <Text style={[TYPO.body, styles.stepDetail, { color: colors.body }]}>
            {step.detail}
          </Text>
          <View style={[styles.progressTrack, { backgroundColor: colors.rule }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.accent,
                  width: ((stepIndex + 1) / scenario.steps.length) * 100 + "%",
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={[TYPO.label, { color: colors.muted }]}>BINDINGS</Text>
            <Text style={[TYPO.meta, { color: colors.muted }]}>CURRENT STATE</Text>
          </View>
          {step.variables.map((variable) => (
            <View
              key={variable.name}
              style={[styles.variableRow, { borderBottomColor: colors.rule }]}
            >
              <View style={styles.variableMain}>
                <Text style={[TYPO.code, { color: colors.ink }]}>
                  {variable.name}
                </Text>
                <Text style={[TYPO.small, styles.variableNote, { color: colors.muted }]}>
                  {variable.note}
                </Text>
              </View>
              <View style={styles.variableValue}>
                <Text style={[TYPO.code, styles.variableValueText, { color: colors.body }]}>
                  {variable.value}
                </Text>
                <StateTag
                  tone={
                    variable.tag.includes("OWNER") || variable.tag === "MUT OWNER"
                      ? "accent"
                      : "normal"
                  }
                >
                  {variable.tag}
                </StateTag>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHead}>
            <Text style={[TYPO.label, { color: colors.muted }]}>MEMORY MODEL</Text>
            <Text style={[TYPO.meta, { color: colors.muted }]}>CONCEPTUAL</Text>
          </View>
          <View style={styles.memoryColumns}>
            <View style={[styles.memoryPanel, { borderColor: colors.rule }]}>
              <Text style={[TYPO.label, { color: colors.muted }]}>STACK</Text>
              {step.stack.map((item) => (
                <View key={item.name} style={styles.memoryItem}>
                  <Text style={[TYPO.code, { color: colors.ink }]}>{item.name}</Text>
                  <Text style={[TYPO.small, { color: colors.body }]}>{item.value}</Text>
                  <Text style={[TYPO.tiny, { color: item.tag === "MOVED" ? colors.muted : colors.accent }]}>
                    {item.tag}
                  </Text>
                </View>
              ))}
            </View>
            <View style={[styles.memoryPanel, { borderColor: colors.rule }]}>
              <Text style={[TYPO.label, { color: colors.muted }]}>HEAP</Text>
              {step.heap ? (
                <>
                  <View style={[styles.heapValue, { borderColor: colors.ruleStrong }]}>
                    <Text style={[TYPO.code, { color: colors.ink }]}>{step.heap.value}</Text>
                  </View>
                  <Text style={[TYPO.tiny, styles.heapOwner, { color: colors.accent }]}>
                    OWNER: {step.heap.owner}
                  </Text>
                  <Text style={[TYPO.small, styles.memoryNote, { color: colors.muted }]}>
                    {step.heap.note}
                  </Text>
                </>
              ) : (
                <Text style={[TYPO.small, styles.noHeap, { color: colors.muted }]}>
                  No heap allocation in this example. The i32 value is stored directly with its binding.
                </Text>
              )}
            </View>
          </View>
          <Text style={[TYPO.tiny, styles.memoryFootnote, { color: colors.muted }]}>
            Simplified teaching model. It does not display real memory addresses or exact compiler layout.
          </Text>
        </View>

        <View style={[styles.outputPanel, { borderColor: colors.ruleStrong }]}>
          <View style={styles.panelHead}>
            <Text style={[TYPO.label, { color: colors.muted }]}>STANDARD OUTPUT</Text>
            <Text style={[TYPO.meta, { color: colors.muted }]}>STDOUT</Text>
          </View>
          {step.output.length > 0 ? (
            step.output.map((line, index) => (
              <Text key={index} style={[TYPO.code, styles.outputLine, { color: colors.ink }]}>
                {line}
              </Text>
            ))
          ) : (
            <Text style={[TYPO.small, { color: colors.muted }]}>
              Nothing printed yet.
            </Text>
          )}
        </View>

        <View style={styles.takeaway}>
          <Text style={[TYPO.label, { color: colors.accent }]}>KEY IDEA</Text>
          <Text style={[TYPO.body, styles.takeawayText, { color: colors.body }]}>
            {scenario.takeaway}
          </Text>
        </View>

        {scenario.gotcha ? (
          <View style={[styles.gotcha, { borderColor: colors.rule }]}>
            <PressableScale
              accessibilityRole="button"
              accessibilityState={{ expanded: showGotcha }}
              onPress={() => setShowGotcha((value) => !value)}
              style={styles.gotchaTrigger}
            >
              <Text style={[TYPO.label, { color: colors.ink }]}>
                {showGotcha ? "HIDE" : "WHAT RUST PREVENTS"}
              </Text>
              <Text style={[TYPO.label, { color: colors.accent }]}>
                {showGotcha ? "−" : "+"}
              </Text>
            </PressableScale>
            {showGotcha ? (
              <View style={styles.gotchaBody}>
                <Text style={[TYPO.small, { color: colors.muted }]}>
                  {scenario.gotcha.title}
                </Text>
                <View style={[styles.gotchaCode, { backgroundColor: colors.plate }]}>
                  <Text style={[TYPO.code, { color: colors.ink }]}>
                    {scenario.gotcha.code}
                  </Text>
                </View>
                <Text style={[TYPO.body, styles.gotchaDetail, { color: colors.body }]}>
                  {scenario.gotcha.detail}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        <View style={styles.controls}>
          <Button
            variant="secondary"
            disabled={isFirstStep}
            onPress={() => goToStep(stepIndex - 1)}
            style={styles.controlButton}
          >
            Previous
          </Button>
          <Button
            onPress={() => goToStep(isLastStep ? 0 : stepIndex + 1)}
            style={styles.controlButton}
          >
            {isLastStep ? "Replay" : "Next step"}
          </Button>
        </View>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Reset this example"
          onPress={() => {
            setStepIndex(0);
            setShowGotcha(false);
          }}
          style={styles.reset}
        >
          <Text style={[TYPO.label, { color: colors.muted }]}>RESET EXAMPLE</Text>
        </PressableScale>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingBottom: 44 },
  intro: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 18 },
  title: { marginTop: 12, maxWidth: 340 },
  lede: { marginTop: 14, lineHeight: 24 },
  mode: { marginTop: 14 },
  scenarioHead: {
    marginHorizontal: 24,
    paddingBottom: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "transparent",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  scenarioTabs: {
    flexDirection: "row",
    gap: 7,
    paddingHorizontal: 24,
  },
  scenarioTab: {
    flex: 1,
    minHeight: 42,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 2,
  },
  scenarioDescription: { marginHorizontal: 24, marginTop: 12 },
  codePanel: {
    marginHorizontal: 24,
    marginTop: 24,
    paddingVertical: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  panelHead: {
    paddingHorizontal: 12,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  codeLine: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderLeftWidth: 2,
  },
  lineNumber: { width: 26, paddingTop: 4 },
  codeText: { flex: 1, flexWrap: "wrap" },
  stepSection: { marginHorizontal: 24, marginTop: 26 },
  stepMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stepTitle: { marginTop: 10 },
  stepDetail: { marginTop: 8 },
  progressTrack: { height: 2, marginTop: 16 },
  progressFill: { height: 2 },
  section: { marginHorizontal: 24, marginTop: 28 },
  sectionHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "transparent",
  },
  variableRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  variableMain: { flex: 1, minWidth: 0 },
  variableNote: { marginTop: 4 },
  variableValue: { alignItems: "flex-end", maxWidth: "48%" },
  variableValueText: { textAlign: "right" },
  stateTag: {
    marginTop: 6,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 5,
    paddingVertical: 3,
  },
  memoryColumns: { flexDirection: "row", gap: 10, marginTop: 4 },
  memoryPanel: {
    flex: 1,
    minWidth: 0,
    padding: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  memoryItem: {
    paddingTop: 12,
    marginTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "transparent",
  },
  heapValue: {
    marginTop: 12,
    minHeight: 42,
    justifyContent: "center",
    paddingHorizontal: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  heapOwner: { marginTop: 8 },
  memoryNote: { marginTop: 6, lineHeight: 18 },
  noHeap: { marginTop: 12, lineHeight: 19 },
  memoryFootnote: { marginTop: 8, lineHeight: 16 },
  outputPanel: {
    marginHorizontal: 24,
    marginTop: 28,
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  outputLine: { paddingHorizontal: 12, paddingVertical: 2 },
  takeaway: {
    marginHorizontal: 24,
    marginTop: 28,
    paddingLeft: 12,
    borderLeftWidth: 2,
    borderLeftColor: "transparent",
  },
  takeawayText: { marginTop: 7, lineHeight: 22 },
  gotcha: {
    marginHorizontal: 24,
    marginTop: 24,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  gotchaTrigger: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  gotchaBody: { paddingBottom: 14 },
  gotchaCode: { marginTop: 10, padding: 10 },
  gotchaDetail: { marginTop: 10, lineHeight: 22 },
  controls: {
    flexDirection: "row",
    gap: 10,
    marginHorizontal: 24,
    marginTop: 28,
  },
  controlButton: { flex: 1, minWidth: 0 },
  reset: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    alignSelf: "center",
    paddingHorizontal: 16,
  },
});
