import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import Breadcrumbs from "../components/Breadcrumbs";
import FieldLabel from "../components/FieldLabel";
import PressableScale from "../components/PressableScale";
import Screen from "../components/Screen";
import TopBar from "../components/TopBar";
import { FRAMEWORKS } from "../data/frameworks";
import { getProgress } from "../data/progress";
import { TYPO, useTheme } from "../theme";

export default function FrameworksScreen({
  languageLabel = "JavaScript",
  onBack,
  onHome,
  onSelectFramework,
}) {
  const { colors } = useTheme();
  const [progress, setProgress] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    Promise.all(
      FRAMEWORKS.map(async (framework) => [
        framework.key,
        await getProgress(framework.key),
      ]),
    )
      .then((entries) => {
        if (mounted) setProgress(Object.fromEntries(entries));
      })
      .catch((error) => console.error("Could not load framework progress:", error))
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <Screen>
      <TopBar
        left={"\u2190 " + languageLabel}
        onLeft={onBack}
        leftLabel={"Back to " + languageLabel}
        right={FRAMEWORKS.length + " courses"}
      />
      <Breadcrumbs
        items={[
          { label: "Home", onPress: onHome },
          { label: languageLabel, onPress: onBack },
          { label: "Frameworks & Libraries" },
        ]}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[TYPO.label, { color: colors.muted }]}>
          JAVASCRIPT / LEARNING PATHS
        </Text>
        <Text style={[TYPO.title, styles.title, { color: colors.ink }]}>
          Frameworks
        </Text>
        <Text style={[TYPO.subtitle, styles.subtitle, { color: colors.muted }]}>
          & Libraries
        </Text>
        <Text style={[TYPO.lede, styles.lede, { color: colors.body }]}>
          Learn the ecosystems built around JavaScript. Each course has its own
          lessons, practice, quizzes, and saved progress.
        </Text>

        <FieldLabel style={styles.section}>Available courses</FieldLabel>

        {FRAMEWORKS.map((framework, index) => {
          const levels = framework.data.levels || [];
          const total = levels.reduce(
            (sum, level) => sum + (level.topics?.length || 0),
            0,
          );
          const completed = levels.reduce(
            (sum, level) =>
              sum +
              (level.topics || []).filter((topic) =>
                (progress[framework.key]?.[level.level] || []).includes(topic.id),
              ).length,
            0,
          );

          return (
            <PressableScale
              key={framework.key}
              accessibilityRole="button"
              accessibilityLabel={"Open " + framework.label + " course"}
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
                    {framework.label}
                  </Text>
                  <Text style={[TYPO.meta, { color: colors.muted }]}>
                    {framework.kind}
                  </Text>
                </View>
                <Text style={[TYPO.small, styles.summary, { color: colors.body }]}>
                  {framework.summary}
                </Text>
                <Text style={[TYPO.tiny, styles.focus, { color: colors.muted }]}>
                  {framework.focus}
                </Text>
                <Text style={[TYPO.meta, styles.progress, { color: colors.accent }]}>
                  {loading
                    ? "Loading progress..."
                    : completed + " of " + total + " topics completed"}
                </Text>
              </View>
              <Text style={[styles.arrow, { color: colors.ink }]}>{"\u2192"}</Text>
            </PressableScale>
          );
        })}

        <View style={[styles.note, { borderTopColor: colors.ruleStrong }]}>
          <Text style={[TYPO.label, { color: colors.accent }]}>
            Separate learning tracks
          </Text>
          <Text style={[TYPO.small, styles.noteText, { color: colors.body }]}>
            Framework progress is stored separately from core JavaScript, so
            completing a React, Vue, or Svelte topic will not change your
            JavaScript course progress.
          </Text>
        </View>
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
  progress: { marginTop: 9 },
  arrow: { fontSize: 24, lineHeight: 28, paddingHorizontal: 4 },
  note: {
    marginTop: 30,
    paddingTop: 17,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  noteText: { marginTop: 10, lineHeight: 21 },
});
