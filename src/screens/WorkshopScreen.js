import { ScrollView, StyleSheet, Text, View } from "react-native";

import PressableScale from "../components/PressableScale";
import Screen from "../components/Screen";
import SectionHead from "../components/SectionHead";
import TopBar from "../components/TopBar";
import { FONTS, TYPO, useTheme } from "../theme";

function WorkshopRow({ number, category, title, description, onPress }) {
  const { colors } = useTheme();

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={"Open " + title}
      onPress={onPress}
      style={[styles.row, { borderBottomColor: colors.rule }]}
    >
      <View style={styles.rowCopy}>
        <Text style={[TYPO.label, { color: colors.accent }]}>
          {number} / {category}
        </Text>
        <Text style={[TYPO.item, styles.rowTitle, { color: colors.ink }]}>
          {title}
        </Text>
        <Text style={[TYPO.small, { color: colors.muted }]}>
          {description}
        </Text>
      </View>
      <Text style={[styles.arrow, { color: colors.accent }]}>→</Text>
    </PressableScale>
  );
}

export default function WorkshopScreen({
  onOpenWebWorkshop,
  onOpenSQLStudio,
  onOpenDatabaseDesigner,
  onOpenTerminalPlayground,
  onOpenDebuggingLab,
}) {
  const { colors } = useTheme();

  return (
    <Screen>
      <TopBar left="ZEDX" right="WORKSPACE" strong />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.masthead}>
          <Text style={[TYPO.label, { color: colors.accent }]}>
            BUILD / PRACTICE / EXPERIMENT
          </Text>
          <Text style={[TYPO.title, styles.title, { color: colors.ink }]}>
            Workshop
          </Text>
          <Text style={[TYPO.lede, styles.lede, { color: colors.body }]}>
            Put what you learn into practice. Build projects, design data, and
            explore your tools in one workspace.
          </Text>
        </View>

        <SectionHead left="Build" right="04 environments" />
        <WorkshopRow
          number="01"
          category="WEB BUILDER"
          title="Create a web page"
          description="Edit HTML, CSS and JavaScript, then run your page preview."
          onPress={onOpenWebWorkshop}
        />
        <WorkshopRow
          number="02"
          category="SQL STUDIO"
          title="Work with a database"
          description="Write SQL queries against a local SQLite database."
          onPress={onOpenSQLStudio}
        />
        <WorkshopRow
          number="03"
          category="DATABASE DESIGNER"
          title="Plan a database"
          description="Create tables, define columns and relationships, and generate SQLite schema SQL."
          onPress={onOpenDatabaseDesigner}
        />
        <WorkshopRow
          number="04"
          category="TERMINAL PLAYGROUND"
          title="Practice the command line"
          description="Explore folders and files with Linux commands in a virtual sandbox."
          onPress={onOpenTerminalPlayground}
        />

        <SectionHead
          left="Practice"
          right="01 lab"
          style={styles.practiceHeading}
        />
        <WorkshopRow
          number="05"
          category="DEBUGGING LAB"
          title="Find the fault. Fix the code."
          description="Diagnose broken programs and repair the code yourself."
          onPress={onOpenDebuggingLab}
        />

        <View style={styles.foot}>
          <Text style={[TYPO.tiny, { color: colors.muted }]}>
            ZEDX WORKSHOP
          </Text>
          <Text style={[TYPO.tiny, { color: colors.muted }]}>
            LEARN BY DOING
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
    paddingBottom: 48,
  },
  masthead: {
    paddingTop: 28,
    paddingBottom: 30,
  },
  title: {
    marginTop: 14,
  },
  lede: {
    marginTop: 14,
    maxWidth: 340,
  },
  row: {
    minHeight: 104,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    paddingVertical: 18,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rowCopy: {
    flex: 1,
    gap: 5,
  },
  rowTitle: {
    marginTop: 3,
  },
  arrow: {
    fontFamily: FONTS.mono,
    fontSize: 22,
    paddingHorizontal: 4,
  },
  practiceHeading: {
    marginTop: 36,
  },
  foot: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
  },
});
