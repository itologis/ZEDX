import { ScrollView, StyleSheet, Text, View } from "react-native";

import Breadcrumbs from "../components/Breadcrumbs";
import Button from "../components/Button";
import FieldLabel from "../components/FieldLabel";
import Screen from "../components/Screen";
import TopBar from "../components/TopBar";
import { TYPO, useTheme } from "../theme";

const FRAMEWORK_DETAILS = {
  react: {
    name: "React",
    kind: "UI library",
    tagline: "Build user interfaces from reusable pieces.",
    description:
      "React lessons would focus on thinking in components, describing interfaces with JSX, passing data with props, and updating the screen with state. The course would build from small interface elements toward a complete interactive application.",
    levels: [
      {
        name: "Beginner",
        title: "Components & the UI",
        topics: "Components · JSX · Props · Events · State",
      },
      {
        name: "Intermediate",
        title: "Reusable application patterns",
        topics: "Hooks · Forms · Shared state · Composition",
      },
      {
        name: "Advanced",
        title: "Building larger applications",
        topics: "Data flow · Performance · Testing · Architecture",
      },
    ],
  },
  vue: {
    name: "Vue",
    kind: "Progressive framework",
    tagline: "Create interfaces with approachable reactive tools.",
    description:
      "Vue lessons would introduce single-file components, template syntax, reactive state, and the Composition API. Projects would grow from small interactive views into a structured application.",
    levels: [
      {
        name: "Beginner",
        title: "Templates & components",
        topics: "Templates · Directives · Components · Props",
      },
      {
        name: "Intermediate",
        title: "Reactivity & composition",
        topics: "Reactivity · Composition API · Forms · Routing",
      },
      {
        name: "Advanced",
        title: "Application architecture",
        topics: "Composables · Performance · Testing · Architecture",
      },
    ],
  },
  svelte: {
    name: "Svelte",
    kind: "UI framework",
    tagline: "Build reactive interfaces with concise components.",
    description:
      "Svelte lessons would teach component structure, template syntax, reactive state, and how to organize a multi-page application. Exercises would emphasize writing clear components and understanding how updates flow through the interface.",
    levels: [
      {
        name: "Beginner",
        title: "Components & markup",
        topics: "Components · Markup · Events · Props",
      },
      {
        name: "Intermediate",
        title: "State & application flow",
        topics: "Runes · Bindings · Stores · Composition",
      },
      {
        name: "Advanced",
        title: "Production-ready patterns",
        topics: "Routing · Data loading · Testing · Architecture",
      },
    ],
  },
};

export default function FrameworkDetailScreen({
  frameworkKey,
  onBack,
  onHome,
}) {
  const { colors } = useTheme();
  const framework = FRAMEWORK_DETAILS[frameworkKey] || FRAMEWORK_DETAILS.react;

  return (
    <Screen>
      <TopBar
        left="← Frameworks"
        onLeft={onBack}
        leftLabel="Back to framework paths"
        right="Course preview"
      />
      <Breadcrumbs
        items={[
          { label: "Home", onPress: onHome },
          { label: "JavaScript", onPress: onBack },
          { label: "Frameworks", onPress: onBack },
          { label: framework.name },
        ]}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[TYPO.label, { color: colors.muted }]}>
          JAVASCRIPT / FRAMEWORK PATH
        </Text>
        <Text style={[TYPO.title, styles.title, { color: colors.ink }]}>
          {framework.name}
        </Text>
        <Text style={[TYPO.meta, styles.kind, { color: colors.accent }]}>
          {framework.kind}
        </Text>
        <Text style={[TYPO.subtitle, styles.tagline, { color: colors.muted }]}>
          {framework.tagline}
        </Text>
        <Text style={[TYPO.lede, styles.description, { color: colors.body }]}>
          {framework.description}
        </Text>

        <FieldLabel style={styles.section}>Proposed course map</FieldLabel>
        {framework.levels.map((level, index) => (
          <View
            key={level.name}
            style={[
              styles.levelRow,
              { borderBottomColor: colors.rule },
            ]}
          >
            <Text style={[TYPO.tiny, styles.number, { color: colors.muted }]}>
              {String(index + 1).padStart(2, "0")}
            </Text>
            <View style={styles.levelCopy}>
              <Text style={[TYPO.meta, { color: colors.accent }]}>
                {level.name}
              </Text>
              <Text style={[TYPO.item, styles.levelTitle, { color: colors.ink }]}>
                {level.title}
              </Text>
              <Text style={[TYPO.small, styles.topics, { color: colors.body }]}>
                {level.topics}
              </Text>
            </View>
          </View>
        ))}

        <View
          style={[
            styles.notice,
            { borderTopColor: colors.ruleStrong, borderBottomColor: colors.rule },
          ]}
        >
          <Text style={[TYPO.label, { color: colors.accent }]}>
            Preview only
          </Text>
          <Text style={[TYPO.small, styles.noticeText, { color: colors.body }]}>
            This is a sample course structure for reviewing the layout. Lessons,
            exercises, quizzes, and progress tracking have not been implemented.
          </Text>
        </View>

        <Button onPress={onBack} variant="secondary" style={styles.backButton}>
          Back to framework paths
        </Button>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 48 },
  title: { marginTop: 14 },
  kind: { marginTop: 12 },
  tagline: { marginTop: 14 },
  description: { marginTop: 16, maxWidth: 450 },
  section: { marginTop: 34 },
  levelRow: {
    flexDirection: "row",
    paddingVertical: 17,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  number: { width: 30, paddingTop: 4 },
  levelCopy: { flex: 1 },
  levelTitle: { marginTop: 7 },
  topics: { marginTop: 7 },
  notice: {
    marginTop: 30,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  noticeText: { marginTop: 10, lineHeight: 21 },
  backButton: { marginTop: 24 },
});
