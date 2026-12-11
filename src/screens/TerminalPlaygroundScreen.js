import { useCallback, useEffect, useRef, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import Button from "../components/Button";
import PressableScale from "../components/PressableScale";
import Screen from "../components/Screen";
import TopBar from "../components/TopBar";
import {
  createDefaultFileSystem,
  normalizeFileSystem,
  runTerminalCommand,
  TERMINAL_HOME,
  TERMINAL_STORAGE_KEY,
} from "../data/terminalPlayground";
import { FONTS, TYPO, useTheme } from "../theme";

const SUGGESTIONS = ["pwd", "ls", "tree", "fastfetch"];

function TerminalAnimation({ frames, color }) {
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    if (!frames || frames.length < 2) return undefined;

    let currentFrame = 0;
    const timer = setInterval(() => {
      currentFrame += 1;
      if (currentFrame >= frames.length) {
        clearInterval(timer);
        return;
      }
      setFrameIndex(currentFrame);
    }, 360);

    return () => clearInterval(timer);
  }, [frames]);

  return (
    <Text selectable style={[TYPO.code, styles.outputText, { color }]}>
      {frames?.[frameIndex] || ""}
    </Text>
  );
}

export default function TerminalPlaygroundScreen({ onBack }) {
  const { colors } = useTheme();
  const [fileSystem, setFileSystem] = useState(createDefaultFileSystem);
  const [cwd, setCwd] = useState(TERMINAL_HOME);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [entries, setEntries] = useState([
    {
      id: "welcome",
      command: "",
      cwd: TERMINAL_HOME,
      output: "ZEDX Terminal Playground\nA simulated Linux shell. Type help to see what you can do.",
    },
  ]);
  const [loading, setLoading] = useState(true);
  const [resetConfirm, setResetConfirm] = useState(false);
  const outputRef = useRef(null);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(TERMINAL_STORAGE_KEY)
      .then((stored) => {
        if (!active || !stored) return;
        try {
          const parsed = JSON.parse(stored);
          const restoredFileSystem = normalizeFileSystem(parsed.fileSystem);
          const restoredCwd = parsed.cwd;
          setFileSystem(restoredFileSystem);
          setCwd(
            typeof restoredCwd === "string" &&
              (restoredCwd === TERMINAL_HOME || restoredCwd.startsWith(TERMINAL_HOME + "/")) &&
              restoredFileSystem[restoredCwd]?.type === "dir"
              ? restoredCwd
              : TERMINAL_HOME,
          );
        } catch (error) {
          console.warn("Could not read terminal workspace:", error);
        }
      })
      .catch((error) => console.warn("Could not load terminal workspace:", error))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    AsyncStorage.setItem(
      TERMINAL_STORAGE_KEY,
      JSON.stringify({ fileSystem, cwd, version: 1 }),
    ).catch((error) => console.warn("Could not save terminal workspace:", error));
  }, [cwd, fileSystem, loading]);

  const run = useCallback((rawCommand) => {
    const command = (rawCommand ?? input).trim();
    if (!command || loading) return;

    setInput("");
    setHistory((current) => [...current, command].slice(-50));

    if (command === "clear") {
      setEntries([]);
      return;
    }

    if (command === "reset") {
      setFileSystem(createDefaultFileSystem());
      setCwd(TERMINAL_HOME);
      setEntries((current) => [
        ...current.slice(-39),
        {
          id: String(Date.now()),
          command,
          cwd,
          output: "Starter workspace restored.",
        },
      ]);
      setResetConfirm(false);
      return;
    }

    const result = runTerminalCommand(command, cwd, fileSystem, [...history, command]);
    setCwd(result.cwd);
    setFileSystem(result.fileSystem);
    setEntries((current) => [
      ...current.slice(-39),
      {
        id: String(Date.now()) + "-" + current.length,
        command,
        cwd,
        output: result.output,
        animationFrames: result.animationFrames,
      },
    ]);
    setResetConfirm(false);
  }, [cwd, fileSystem, history, input, loading]);

  const reset = () => {
    setInput("");
    setFileSystem(createDefaultFileSystem());
    setCwd(TERMINAL_HOME);
    setHistory([]);
    setEntries([
      {
        id: String(Date.now()),
        command: "reset",
        cwd: TERMINAL_HOME,
        output: "Starter workspace restored.",
      },
    ]);
    setResetConfirm(false);
  };

  return (
    <Screen>
      <TopBar
        left="← Workshop"
        onLeft={onBack}
        leftLabel="Return to Workshop"
        right="TERMINAL PLAYGROUND"
        strong
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.intro}>
          <Text style={[TYPO.label, { color: colors.accent }]}>COMMAND LINE BASICS</Text>
          <Text style={[TYPO.section, styles.title, { color: colors.ink }]}>Terminal Playground</Text>
          <Text style={[TYPO.body, styles.lede, { color: colors.body }]}>
            Practice everyday shell commands in a small virtual filesystem. Create folders and files, move around, and inspect what you make.
          </Text>
          <Text style={[TYPO.tiny, styles.offlineNote, { color: colors.muted }]}>
            SIMULATED LINUX SHELL · NO ACCESS TO DEVICE FILES
          </Text>
        </View>

        <View style={[styles.terminal, { borderColor: colors.ruleStrong, backgroundColor: colors.plate }]}>
          <View style={[styles.terminalHeader, { borderBottomColor: colors.ruleStrong }]}>
            <View style={styles.terminalTitle}>
              <View style={[styles.statusDot, { backgroundColor: colors.accent }]} />
              <Text style={[TYPO.label, { color: colors.ink }]}>LEARNER@ZEDX</Text>
            </View>
            <Text style={[TYPO.meta, { color: colors.muted }]}>LOCAL SANDBOX</Text>
          </View>

          <ScrollView
            ref={outputRef}
            style={styles.output}
            contentContainerStyle={styles.outputContent}
            nestedScrollEnabled
            onContentSizeChange={() => outputRef.current?.scrollToEnd({ animated: true })}
          >
            {loading ? (
              <Text style={[TYPO.code, { color: colors.muted }]}>Restoring workspace…</Text>
            ) : entries.map((entry) => (
              <View key={entry.id} style={styles.outputEntry}>
                {entry.command ? (
                  <Text style={[TYPO.code, { color: colors.accent }]}>
                    {entry.cwd.replace(TERMINAL_HOME, "~") + " $ " + entry.command}
                  </Text>
                ) : null}
                {entry.animationFrames?.length ? (
                  <TerminalAnimation frames={entry.animationFrames} color={colors.code} />
                ) : entry.output ? (
                  <Text selectable style={[TYPO.code, styles.outputText, { color: colors.code }]}>
                    {entry.output}
                  </Text>
                ) : null}
              </View>
            ))}
          </ScrollView>

          <View style={[styles.commandLine, { borderTopColor: colors.ruleStrong }]}>
            <Text style={[TYPO.code, { color: colors.accent }]}>$</Text>
            <TextInput
              accessibilityLabel="Terminal command"
              value={input}
              onChangeText={setInput}
              onSubmitEditing={() => run()}
              editable={!loading}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              returnKeyType="go"
              placeholder="Type a command…"
              placeholderTextColor={colors.muted}
              selectionColor={colors.accent}
              style={[styles.commandInput, { color: colors.code }]}
            />
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Run command"
              disabled={loading || !input.trim()}
              onPress={() => run()}
              style={styles.runAction}
            >
              <Text style={[TYPO.label, { color: input.trim() ? colors.accent : colors.muted }]}>RUN</Text>
            </PressableScale>
          </View>
        </View>

        <View style={styles.suggestions}>
          <Text style={[TYPO.tiny, { color: colors.muted }]}>TRY A COMMAND</Text>
          <View style={styles.suggestionRow}>
            {SUGGESTIONS.map((suggestion) => (
              <PressableScale
                key={suggestion}
                accessibilityRole="button"
                accessibilityLabel={"Run " + suggestion}
                onPress={() => run(suggestion)}
                style={[styles.suggestion, { borderColor: colors.ruleStrong }]}
              >
                <Text style={[TYPO.code, styles.suggestionText, { color: colors.ink }]}>{suggestion}</Text>
              </PressableScale>
            ))}
          </View>
        </View>

        <View style={styles.footerActions}>
          <View style={styles.helpCopy}>
            <Text style={[TYPO.item, { color: colors.ink }]}>Need a command list?</Text>
            <Text style={[TYPO.small, { color: colors.muted }]}>Type help to see the supported commands and examples.</Text>
          </View>
          {resetConfirm ? (
            <View style={[styles.confirmPanel, { borderColor: colors.accent }]}>
              <Text style={[TYPO.small, { color: colors.ink }]}>Restore the starter files and folders? Your virtual changes will be removed.</Text>
              <View style={styles.confirmActions}>
                <Button variant="secondary" onPress={() => setResetConfirm(false)} style={styles.confirmButton}>Cancel</Button>
                <Button onPress={reset} style={styles.confirmButton}>Reset</Button>
              </View>
            </View>
          ) : (
            <PressableScale
              accessibilityRole="button"
              onPress={() => setResetConfirm(true)}
              style={styles.resetAction}
            >
              <Text style={[TYPO.label, { color: colors.muted }]}>RESET WORKSPACE</Text>
            </PressableScale>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingBottom: 54 },
  intro: { paddingHorizontal: 24, paddingTop: 22, paddingBottom: 22 },
  title: { marginTop: 10 },
  lede: { marginTop: 10, lineHeight: 23 },
  offlineNote: { marginTop: 13 },
  terminal: { marginHorizontal: 18, borderWidth: StyleSheet.hairlineWidth },
  terminalHeader: {
    minHeight: 44,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  terminalTitle: { flexDirection: "row", alignItems: "center", gap: 8 },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  output: { height: 300 },
  outputContent: { padding: 12, paddingBottom: 20 },
  outputEntry: { marginBottom: 10 },
  outputText: { marginTop: 3, lineHeight: 20 },
  commandLine: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  commandInput: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    fontFamily: FONTS.mono,
    fontSize: 13,
  },
  runAction: { minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center" },
  suggestions: { marginHorizontal: 24, marginTop: 22 },
  suggestionRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  suggestion: { minHeight: 38, justifyContent: "center", borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 9 },
  suggestionText: { fontSize: 11 },
  footerActions: { marginHorizontal: 24, marginTop: 28, gap: 14 },
  helpCopy: { gap: 4 },
  resetAction: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start" },
  confirmPanel: { borderWidth: StyleSheet.hairlineWidth, padding: 12, gap: 12 },
  confirmActions: { flexDirection: "row", gap: 10 },
  confirmButton: { flex: 1 },
});
