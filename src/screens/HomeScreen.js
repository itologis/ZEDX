import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import ContinueStrip from "../components/ContinueStrip";
import PressableScale from "../components/PressableScale";
import FadeIn from "../components/FadeIn";
import IndexRow from "../components/IndexRow";
import Screen from "../components/Screen";
import SectionHead from "../components/SectionHead";
import ThemeToggle from "../components/ThemeToggle";
import TopBar from "../components/TopBar";
import { LANGUAGES, getCourse } from "../data/languages";
import { getLastTopic, getProgress } from "../data/progress";
import { MAX_STAGGERED, STAGGER } from "../motion";
import { FONTS, TYPO, useTheme } from "../theme";

const levelsLabel = (data) => {
  const count = data.levels.length;
  return `${count} level${count === 1 ? "" : "s"}`;
};

const topicsLabel = (data) =>
  data.levels.reduce((sum, level) => sum + (level.topics?.length || 0), 0);

// Completed topics across every level.
const calcPercent = (data, progress) => {
  let total = 0;
  let done = 0;

  for (const level of data.levels) {
    const completed = progress[level.level] || [];
    const topics = level.topics || [];

    total += topics.length;
    done += topics.filter((topic) => completed.includes(topic.id)).length;
  }

  return total === 0 ? 0 : Math.round((done / total) * 100);
};

// Next unread topic in the last opened language, plus how much of that
// language has been read (for the continue strip's meta line).
const findResume = async () => {
  const last = await getLastTopic();
  if (!last) return null;

  const lang = getCourse(last.languageKey);
  if (!lang) return null;

  const progress = await getProgress(lang.key);
  const flat = [];
  let read = 0;
  let total = 0;

  for (const level of lang.data.levels) {
    const completed = progress[level.level] || [];

    for (const topic of level.topics || []) {
      flat.push({ level, topic });
      total += 1;
      if (completed.includes(topic.id)) read += 1;
    }
  }

  if (flat.length === 0) return null;

  const foundIndex = flat.findIndex((item) => item.topic.id === last.topicId);
  const start = Math.max(0, foundIndex);

  for (let n = 0; n < flat.length; n++) {
    const item = flat[(start + n) % flat.length];
    const completed = progress[item.level.level] || [];

    if (!completed.includes(item.topic.id)) {
      return { lang, ...item, read, total };
    }
  }

  return null;
};

export default function HomeScreen({ onSelectLanguage, onOpenTopic, onOpenVisualizer }) {
  const { colors } = useTheme();
  const [percents, setPercents] = useState({});
  const [resume, setResume] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoadError(false);
      try {
        const result = {};

        for (const lang of LANGUAGES) {
          result[lang.key] = calcPercent(lang.data, await getProgress(lang.key));
        }

        const nextTopic = await findResume();

        if (mounted) {
          setPercents(result);
          setResume(nextTopic);
        }
      } catch (error) {
        console.error("Error loading home progress:", error);
        if (mounted) setLoadError(true);
      }
    };

    load();

    return () => {
      mounted = false;
    };
  }, [reloadKey]);

  const totalTopics = LANGUAGES.reduce(
    (sum, lang) => sum + topicsLabel(lang.data),
    0,
  );

  return (
    <Screen>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <TopBar left="ZEDX" right={<ThemeToggle />} strong />

        <View style={styles.masthead}>
          <Text style={[TYPO.label, { color: colors.accent }]}>
            A quiet reference
          </Text>
          <Text style={[TYPO.display, styles.title, { color: colors.ink }]}>
            ZEDX
          </Text>
          <Text style={[TYPO.subtitle, styles.subtitle, { color: colors.muted }]}>
            Syntax Library
          </Text>
          <Text style={[TYPO.lede, styles.lede, { color: colors.body }]}>
            The library you would need
          </Text>
        </View>

        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Open the Rust ownership visualizer"
          onPress={onOpenVisualizer}
          style={[
            styles.visualizerStrip,
            {
              borderTopColor: colors.rule,
              borderBottomColor: colors.rule,
              borderLeftColor: colors.accent,
            },
          ]}
        >
          <View style={styles.visualizerCopy}>
            <Text style={[TYPO.label, { color: colors.accent }]}>
              VISUAL LAB / PROTOTYPE
            </Text>
            <Text style={[TYPO.item, styles.visualizerTitle, { color: colors.ink }]}>
              Rust ownership explorer
            </Text>
            <Text style={[TYPO.small, styles.visualizerDescription, { color: colors.muted }]}>
              See what changes when a function takes or borrows your text.
            </Text>
          </View>
          <Text style={[styles.visualizerArrow, { color: colors.accent }]}>→</Text>
        </PressableScale>

        <SectionHead
          left="Index"
          right={`${String(LANGUAGES.length).padStart(2, "0")} languages`}
        />

        {resume ? (
          <ContinueStrip
            title={resume.topic.title}
            meta={`${resume.lang.label} · ${resume.level.label} · ${resume.read} of ${resume.total} read`}
            onPress={() => onOpenTopic(resume.lang.key, resume.topic.id)}
          />
        ) : null}

        {loadError ? (
          <View style={[styles.notice, { borderColor: colors.rule }]}>
            <Text style={[TYPO.small, styles.noticeText, { color: colors.body }]}>
              Your progress could not be loaded. Percentages may be inaccurate.
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => setReloadKey((key) => key + 1)}
              style={styles.noticeAction}
            >
              <Text style={[TYPO.label, { color: colors.accent }]}>
                Try again
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {LANGUAGES.map((lang, index) => {
          const percent = percents[lang.key] ?? 0;

          const entrances = ["up", "left", "scale", "right", "down"];

          return (
            <FadeIn
              key={lang.key}
              from={entrances[index % entrances.length]}
              delay={Math.min(index, MAX_STAGGERED) * STAGGER}
              duration={190}
            >
              <IndexRow
                number={String(index + 1).padStart(2, "0")}
                swatch={colors.lang[lang.key]}
                name={lang.label}
                meta={`${levelsLabel(lang.data)} · ${topicsLabel(lang.data)} topics`}
                percent={percent}
                onPress={() => onSelectLanguage(lang.key)}
              />
            </FadeIn>
          );
        })}

        <View style={styles.foot}>
          <Text style={[TYPO.tiny, { color: colors.muted }]}>ZEDX</Text>
          <Text style={[TYPO.tiny, { color: colors.muted }]}>
            {totalTopics} topics · 0 accounts
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: 24,
    paddingTop: 0,
    // The nav is a sibling below the scroll area; keep the last row clear of it.
    paddingBottom: 48,
  },
  masthead: { paddingTop: 26, paddingBottom: 26 },
  visualizerStrip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingLeft: 14,
    paddingRight: 8,
    marginBottom: 28,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderLeftWidth: 2,
  },
  visualizerCopy: { flex: 1 },
  visualizerTitle: { marginTop: 8 },
  visualizerDescription: { marginTop: 4 },
  visualizerArrow: {
    fontFamily: FONTS.mono,
    fontSize: 22,
    paddingHorizontal: 8,
  },
  title: { marginTop: 12 },
  subtitle: { marginTop: 10 },
  lede: { marginTop: 14, maxWidth: 330 },
  notice: {
    marginTop: 16,
    paddingTop: 14,
    paddingBottom: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  noticeText: { lineHeight: 20 },
  noticeAction: {
    marginTop: 10,
    minHeight: 44,
    justifyContent: "center",
    alignSelf: "flex-start",
  },
  foot: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 26,
  },
});
