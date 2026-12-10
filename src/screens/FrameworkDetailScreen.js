import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

import Breadcrumbs from "../components/Breadcrumbs";
import Button from "../components/Button";
import FieldLabel from "../components/FieldLabel";
import Screen from "../components/Screen";
import TopBar from "../components/TopBar";
import { getFramework } from "../data/frameworks";
import { getProgress, getQuizProgress } from "../data/progress";
import { TYPO, useTheme } from "../theme";

export default function FrameworkDetailScreen({
  frameworkKey,
  onBack,
  onJavaScript,
  onHome,
  onStartCourse,
}) {
  const { colors } = useTheme();
  const framework = getFramework(frameworkKey);
  const [progress, setProgress] = useState({});
  const [quizProgress, setQuizProgress] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    Promise.all([
      getProgress(frameworkKey),
      getQuizProgress(frameworkKey),
    ])
      .then(([courseProgress, quizzes]) => {
        if (mounted) {
          setProgress(courseProgress);
          setQuizProgress(quizzes);
        }
      })
      .catch((error) => console.error("Could not load framework course:", error))
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [frameworkKey]);

  if (!framework) {
    return (
      <Screen>
        <TopBar left={"\u2190 Frameworks"} onLeft={onBack} leftLabel="Back to frameworks" />
        <View style={styles.missing}>
          <Text style={[TYPO.body, { color: colors.body }]}>
            This framework course is not available.
          </Text>
          <Button onPress={onBack} style={styles.action}>Back to frameworks</Button>
        </View>
      </Screen>
    );
  }

  const levels = framework.data.levels || [];
  const totalTopics = levels.reduce(
    (sum, level) => sum + (level.topics?.length || 0),
    0,
  );
  const completedTopics = levels.reduce(
    (sum, level) =>
      sum +
      (level.topics || []).filter((topic) =>
        (progress[level.level] || []).includes(topic.id),
      ).length,
    0,
  );
  const passedQuizzes = levels.filter(
    (level) => quizProgress[level.level] === true,
  ).length;

  return (
    <Screen>
      <TopBar
        left={"\u2190 Frameworks"}
        onLeft={onBack}
        leftLabel="Back to framework paths"
        right={framework.kind}
      />
      <Breadcrumbs
        items={[
          { label: "Home", onPress: onHome },
          { label: "JavaScript", onPress: onJavaScript },
          { label: "Frameworks", onPress: onBack },
          { label: framework.label },
        ]}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[TYPO.label, { color: colors.muted }]}>
          JAVASCRIPT / FRAMEWORK COURSE
        </Text>
        <Text style={[TYPO.title, styles.title, { color: colors.ink }]}>
          {framework.label}
        </Text>
        <Text style={[TYPO.meta, styles.kind, { color: colors.accent }]}>
          {framework.kind}
        </Text>
        <Text style={[TYPO.subtitle, styles.tagline, { color: colors.muted }]}>
          {framework.data.intro.tagline}
        </Text>
        <Text style={[TYPO.lede, styles.description, { color: colors.body }]}>
          {framework.data.intro.description}
        </Text>

        <View style={[styles.stats, { borderTopColor: colors.ruleStrong, borderBottomColor: colors.rule }]}>
          <View style={styles.stat}>
            <Text style={[TYPO.label, { color: colors.muted }]}>TOPICS</Text>
            <Text style={[TYPO.section, { color: colors.ink }]}>
              {loading ? "\u2014" : completedTopics + "/" + totalTopics}
            </Text>
            <Text style={[TYPO.tiny, { color: colors.muted }]}>completed</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[TYPO.label, { color: colors.muted }]}>QUIZZES</Text>
            <Text style={[TYPO.section, { color: colors.ink }]}>
              {loading ? "\u2014" : passedQuizzes + "/" + levels.length}
            </Text>
            <Text style={[TYPO.tiny, { color: colors.muted }]}>passed</Text>
          </View>
        </View>

        <FieldLabel style={styles.section}>Course curriculum</FieldLabel>
        {levels.map((level, index) => {
          const done = (progress[level.level] || []).length;
          return (
            <View
              key={level.level}
              style={[styles.levelRow, { borderBottomColor: colors.rule }]}
            >
              <Text style={[TYPO.tiny, styles.number, { color: colors.muted }]}>
                {String(index + 1).padStart(2, "0")}
              </Text>
              <View style={styles.levelCopy}>
                <View style={styles.levelHeading}>
                  <Text style={[TYPO.meta, { color: colors.accent }]}>
                    {level.label}
                  </Text>
                  <Text style={[TYPO.tiny, { color: colors.muted }]}>
                    {loading ? "\u2014" : done + "/" + level.topics.length + " topics"}
                    {quizProgress[level.level] ? " · Quiz passed" : ""}
                  </Text>
                </View>
                {level.topics.map((topic) => (
                  <Text
                    key={topic.id}
                    style={[TYPO.small, styles.topic, { color: colors.body }]}
                  >
                    {topic.title}
                  </Text>
                ))}
              </View>
            </View>
          );
        })}

        <Text style={[TYPO.tiny, styles.note, { color: colors.muted }]}>
          Course progress, practice completion, saved topics, and quiz results
          are stored separately from your core JavaScript track.
        </Text>

        <Button onPress={onStartCourse} style={styles.start}>
          Open course curriculum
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
  stats: {
    flexDirection: "row",
    gap: 32,
    marginTop: 28,
    paddingVertical: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  stat: { minWidth: 82, gap: 4 },
  section: { marginTop: 32 },
  levelRow: {
    flexDirection: "row",
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  number: { width: 30, paddingTop: 4 },
  levelCopy: { flex: 1 },
  levelHeading: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    gap: 10,
  },
  topic: { marginTop: 8 },
  note: { marginTop: 24, lineHeight: 19 },
  start: { marginTop: 22 },
  missing: { flex: 1, justifyContent: "center", padding: 24 },
  action: { marginTop: 18 },
});
