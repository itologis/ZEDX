import { ScrollView, StyleSheet, Text, View } from "react-native";

import Breadcrumbs from "../components/Breadcrumbs";
import FieldLabel from "../components/FieldLabel";
import PressableScale from "../components/PressableScale";
import Screen from "../components/Screen";
import TopBar from "../components/TopBar";
import { TYPO, useTheme } from "../theme";

const FRAMEWORKS = [
  {
    key: "react",
    name: "React",
    kind: "UI library",
    summary: "Build interfaces from small, reusable components.",
    focus: "Components · JSX · State",
  },
  {
    key: "vue",
    name: "Vue",
    kind: "Progressive framework",
    summary: "Build interfaces with approachable templates and reactive state.",
    focus: "Templates · Reactivity · Components",
  },
  {
    key: "svelte",
    name: "Svelte",
    kind: "UI framework",
    summary: "Build expressive interfaces with a compiler-first approach.",
    focus: "Components · Runes · Composition",
  },
];

export default function FrameworksScreen({
  languageLabel = "JavaScript",
  onBack,
  onHome,
  onSelectFramework,
}) {
  const { colors } = useTheme();

  return (
    <Screen>
      <TopBar
        left={`← ${languageLabel}`}
        onLeft={onBack}
        leftLabel={`Back to ${languageLabel}`}
        right="03 paths"
      />
      <Breadcrumbs
        items={[
          { label: "Home", onPress: onHome },
          { label: languageLabel, onPress: onBack },
          { label: "Frameworks" },
        ]}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[TYPO.label, { color: colors.muted }]}>
          JAVASCRIPT / ECOSYSTEM
        </Text>
        <Text style={[TYPO.title, styles.title, { color: colors.ink }]}>
          Frameworks
        </Text>
        <Text style={[TYPO.subtitle, styles.subtitle, { color: colors.muted }]}>
          & Libraries
        </Text>
        <Text style={[TYPO.lede, styles.lede, { color: colors.body }]}>
          Go beyond the language itself. Explore the tools used to build modern
          interfaces, each with its own learning path.
        </Text>

        <FieldLabel style={styles.section}>Available paths</FieldLabel>

        {FRAMEWORKS.map((framework, index) => (
          <PressableScale
            key={framework.key}
            accessibilityRole="button"
            accessibilityLabel={`Open ${framework.name} course preview`}
            accessibilityHint="Opens a sample course overview."
            onPress={() => onSelectFramework(framework.key)}
            style={[
              styles.frameworkRow,
              { borderBottomColor: colors.rule },
            ]}
          >
            <Text style={[TYPO.tiny, styles.number, { color: colors.muted }]}>
              {String(index + 1).padStart(2, "0")}
            </Text>
            <View style={styles.frameworkCopy}>
              <View style={styles.frameworkHeading}>
                <Text style={[TYPO.h2, { color: colors.ink }]}>
                  {framework.name}
                </Text>
                <Text style={[TYPO.meta, { color: colors.muted }]}>
                  {framework.kind}
                </Text>
              </View>
              <Text
                style={[
                  TYPO.small,
                  styles.summary,
                  { color: colors.body },
                ]}
              >
                {framework.summary}
              </Text>
              <Text
                style={[
                  TYPO.tiny,
                  styles.focus,
                  { color: colors.muted },
                ]}
              >
                {framework.focus}
              </Text>
            </View>
            <Text style={[styles.arrow, { color: colors.ink }]}>→</Text>
          </PressableScale>
        ))}

        <FieldLabel style={styles.section}>How the paths fit</FieldLabel>
        <View style={styles.steps}>
          <View
            style={[
              styles.step,
              { borderBottomColor: colors.rule },
            ]}
          >
            <Text style={[TYPO.tiny, { color: colors.muted }]}>01</Text>
            <View style={styles.stepCopy}>
              <Text style={[TYPO.item, { color: colors.ink }]}>
                Core JavaScript
              </Text>
              <Text style={[TYPO.small, { color: colors.body }]}>
                Learn the language and its foundations.
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.step,
              { borderBottomColor: colors.rule },
            ]}
          >
            <Text style={[TYPO.tiny, { color: colors.muted }]}>02</Text>
            <View style={styles.stepCopy}>
              <Text style={[TYPO.item, { color: colors.ink }]}>
                Framework paths
              </Text>
              <Text style={[TYPO.small, { color: colors.body }]}>
                Study one ecosystem in its own dedicated course.
              </Text>
            </View>
          </View>
          <View
            style={[
              styles.step,
              { borderBottomColor: colors.rule },
            ]}
          >
            <Text style={[TYPO.tiny, { color: colors.muted }]}>03</Text>
            <View style={styles.stepCopy}>
              <Text style={[TYPO.item, { color: colors.ink }]}>
                Build projects
              </Text>
              <Text style={[TYPO.small, { color: colors.body }]}>
                Apply the concepts in progressively larger applications.
              </Text>
            </View>
          </View>
        </View>

        <Text style={[TYPO.tiny, styles.footer, { color: colors.muted }]}>
          PROTOTYPE · COURSE CONTENT IS NOT CONNECTED YET
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 48 },
  title: { marginTop: 14 },
  subtitle: { marginTop: 2 },
  lede: { marginTop: 18, maxWidth: 440 },
  section: { marginTop: 34 },
  frameworkRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  number: { width: 30, paddingTop: 4 },
  frameworkCopy: { flex: 1, paddingRight: 12 },
  frameworkHeading: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    columnGap: 12,
    rowGap: 2,
  },
  summary: { marginTop: 7 },
  focus: { marginTop: 10 },
  arrow: { fontSize: 24, lineHeight: 28, paddingHorizontal: 4 },
  steps: { marginTop: 4 },
  step: {
    flexDirection: "row",
    paddingVertical: 13,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#00000020",
  },
  stepCopy: { flex: 1, paddingLeft: 18 },
  footer: { marginTop: 28, lineHeight: 17 },
});
