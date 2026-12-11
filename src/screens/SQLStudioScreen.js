import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import Button from "../components/Button";
import PressableScale from "../components/PressableScale";
import Screen from "../components/Screen";
import TopBar from "../components/TopBar";
import {
  getSqlStudioTables,
  openSqlStudioDatabase,
  resetSqlStudioDatabase,
  runSqlStudioQuery,
} from "../data/sqlStudio";
import { FONTS, TYPO, useTheme } from "../theme";

const EXAMPLES = [
  {
    label: "All students",
    description: "Read every student row.",
    sql: "SELECT id, name, age, program\nFROM students\nORDER BY name;",
  },
  {
    label: "Filter",
    description: "Use WHERE to keep matching rows.",
    sql: "SELECT name, age, program\nFROM students\nWHERE age >= 20\nORDER BY age DESC;",
  },
  {
    label: "Join",
    description: "Combine students, courses, and enrollments.",
    sql: "SELECT s.name, c.title, e.grade\nFROM enrollments AS e\nJOIN students AS s ON s.id = e.student_id\nJOIN courses AS c ON c.id = e.course_id\nORDER BY s.name, c.title;",
  },
  {
    label: "Aggregate",
    description: "Group rows and calculate an average.",
    sql: "SELECT c.title, COUNT(*) AS enrolled,\n       ROUND(AVG(e.grade), 1) AS average_grade\nFROM enrollments AS e\nJOIN courses AS c ON c.id = e.course_id\nGROUP BY c.id\nORDER BY average_grade DESC;",
  },
  {
    label: "Insert",
    description: "Add a student to your local database.",
    sql: "INSERT INTO students (name, age, program)\nVALUES ('Kai Rivera', 20, 'ICT');",
  },
  {
    label: "Update",
    description: "Change a saved row.",
    sql: "UPDATE students\nSET age = 21\nWHERE name = 'Kai Rivera';",
  },
  {
    label: "Delete",
    description: "Remove the example row you inserted.",
    sql: "DELETE FROM students\nWHERE name = 'Kai Rivera';",
  },
];

function formatCell(value) {
  if (value === null || value === undefined) return "NULL";
  if (value instanceof Uint8Array) return "BLOB · " + value.byteLength + " bytes";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

function SectionHeading({ title, detail }) {
  const { colors } = useTheme();
  return (
    <View style={styles.sectionHeading}>
      <Text style={[TYPO.label, { color: colors.muted }]}>{title}</Text>
      {detail ? (
        <Text style={[TYPO.meta, { color: colors.muted }]}>{detail}</Text>
      ) : null}
    </View>
  );
}

export default function SQLStudioScreen({ onBack }) {
  const { colors } = useTheme();
  const [query, setQuery] = useState(EXAMPLES[2].sql);
  const [tables, setTables] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  const refreshTables = useCallback(async () => {
    const nextTables = await getSqlStudioTables();
    setTables(nextTables);
  }, []);

  useEffect(() => {
    let active = true;

    openSqlStudioDatabase()
      .then(() => getSqlStudioTables())
      .then((nextTables) => {
        if (active) setTables(nextTables);
      })
      .catch((initError) => {
        if (active) setError(initError?.message || "The local database could not be opened.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const runQuery = useCallback(async () => {
    if (running) return;

    setRunning(true);
    setError("");
    setResult(null);

    try {
      const nextResult = await runSqlStudioQuery(query);
      setResult(nextResult);
      setTables(nextResult.tables);
    } catch (queryError) {
      setError(queryError?.message || "SQLite could not run this statement.");
      try {
        await refreshTables();
      } catch (refreshError) {
        console.warn("Could not refresh SQL table list:", refreshError);
      }
    } finally {
      setRunning(false);
    }
  }, [query, refreshTables, running]);

  const confirmReset = useCallback(async () => {
    setRunning(true);
    setError("");
    setResult(null);

    try {
      const nextTables = await resetSqlStudioDatabase();
      setTables(nextTables);
      setQuery(EXAMPLES[2].sql);
      setResetConfirm(false);
    } catch (resetError) {
      setError(resetError?.message || "The sample database could not be reset.");
    } finally {
      setRunning(false);
    }
  }, []);

  const selectTable = (tableName) => {
    const safeName = tableName.replaceAll('"', '""');
    setQuery("SELECT *\nFROM \"" + safeName + "\"\nLIMIT 50;");
    setError("");
    setResult(null);
  };

  return (
    <Screen>
      <TopBar
        left="← Workshop"
        onLeft={onBack}
        leftLabel="Return to Workshop"
        right="SQL / STUDIO"
        strong
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.intro}>
          <Text style={[TYPO.label, { color: colors.accent }]}>
            REAL SQLITE DATABASE
          </Text>
          <Text style={[TYPO.section, styles.title, { color: colors.ink }]}>
            SQL Studio
          </Text>
          <Text style={[TYPO.body, styles.lede, { color: colors.body }]}>
            Write SQL against a database stored on this device. Your changes
            persist when you leave the Studio or restart ZEDX.
          </Text>
          <Text style={[TYPO.tiny, styles.offlineNote, { color: colors.muted }]}>
            LOCAL DATABASE · NO ACCOUNT · NO SERVER
          </Text>
        </View>

        <View style={styles.databaseSection}>
          <SectionHeading title="SAMPLE DATABASE" detail={tables.length + " TABLES"} />
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={colors.accent} />
              <Text style={[TYPO.small, { color: colors.muted }]}>
                Opening local SQLite database…
              </Text>
            </View>
          ) : (
            <>
              <Text style={[TYPO.small, styles.databaseDescription, { color: colors.body }]}>
                A small course-enrollment database. Select a table to inspect it,
                or use the examples below to practice SELECT, JOIN, INSERT, UPDATE,
                and DELETE.
              </Text>
              <View style={styles.tableList}>
                {tables.map((tableName) => (
                  <PressableScale
                    key={tableName}
                    accessibilityRole="button"
                    accessibilityLabel={"View " + tableName + " table"}
                    onPress={() => selectTable(tableName)}
                    style={[styles.tableChip, { borderColor: colors.ruleStrong }]}
                  >
                    <Text style={[TYPO.code, { color: colors.ink }]}>{tableName}</Text>
                  </PressableScale>
                ))}
              </View>
            </>
          )}
        </View>

        <View style={styles.editorSection}>
          <SectionHeading title="QUERY EDITOR" detail="ONE STATEMENT PER RUN" />
          <TextInput
            accessibilityLabel="SQL query editor"
            value={query}
            onChangeText={(value) => {
              setQuery(value);
              setResult(null);
              if (error) setError("");
            }}
            multiline
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            textAlignVertical="top"
            editable={!loading && !running}
            selectionColor={colors.accent}
            placeholder="SELECT * FROM students;"
            placeholderTextColor={colors.muted}
            style={[
              styles.queryInput,
              {
                color: colors.code,
                backgroundColor: colors.plate,
                borderColor: colors.ruleStrong,
              },
            ]}
          />
          <View style={styles.editorActions}>
            <Button onPress={runQuery} disabled={loading || running || !query.trim()} style={styles.runButton}>
              {running ? "Running…" : "Run query"}
            </Button>
            <PressableScale
              accessibilityRole="button"
              disabled={loading || running}
              onPress={() => {
                setQuery(EXAMPLES[2].sql);
                setError("");
                setResult(null);
              }}
              style={styles.resetQuery}
            >
              <Text style={[TYPO.label, { color: colors.muted }]}>CLEAR / STARTER</Text>
            </PressableScale>
          </View>
        </View>

        <View style={styles.examplesSection}>
          <SectionHeading title="QUERY EXAMPLES" detail="TAP TO LOAD" />
          <View style={styles.examples}>
            {EXAMPLES.map((example) => (
              <PressableScale
                key={example.label}
                accessibilityRole="button"
                accessibilityLabel={"Load " + example.label + " query"}
                onPress={() => {
                  setQuery(example.sql);
                  setError("");
                  setResult(null);
                }}
                style={[
                  styles.exampleRow,
                  { borderBottomColor: colors.rule },
                ]}
              >
                <View style={styles.exampleCopy}>
                  <Text style={[TYPO.item, styles.exampleTitle, { color: colors.ink }]}>
                    {example.label}
                  </Text>
                  <Text style={[TYPO.small, { color: colors.muted }]}>
                    {example.description}
                  </Text>
                </View>
                <Text style={[TYPO.label, { color: colors.accent }]}>LOAD →</Text>
              </PressableScale>
            ))}
          </View>
        </View>

        <View style={styles.resultSection}>
          <SectionHeading title="RESULT" detail="SQLITE OUTPUT" />
          {error ? (
            <View style={[styles.errorPanel, { borderColor: colors.accent, backgroundColor: colors.plate }]}>
              <Text style={[TYPO.label, { color: colors.accent }]}>QUERY ERROR</Text>
              <Text style={[TYPO.body, styles.errorText, { color: colors.ink }]}>
                {error}
              </Text>
            </View>
          ) : result ? (
            <>
              <Text style={[TYPO.small, styles.resultMeta, { color: colors.muted }]}>
                {result.columns.length
                  ? result.truncated
                    ? "100+ ROWS RETURNED"
                    : result.returnedRows + " ROW" + (result.returnedRows === 1 ? "" : "S") + " RETURNED"
                  : result.changes + " ROW" + (result.changes === 1 ? "" : "S") + " CHANGED"}
                {" · "}
                {result.elapsedMs} MS
                {result.truncated ? " · FIRST 100 SHOWN" : ""}
              </Text>
              {result.columns.length ? (
                result.rows.length ? (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={[styles.resultTable, { borderColor: colors.ruleStrong }]}>
                      <View style={[styles.resultRow, styles.resultHeader, { borderBottomColor: colors.ruleStrong, backgroundColor: colors.plate }]}>
                        {result.columns.map((column) => (
                          <Text
                            key={column}
                            style={[TYPO.label, styles.resultCell, styles.resultHeaderCell, { color: colors.accent }]}
                          >
                            {column}
                          </Text>
                        ))}
                      </View>
                      {result.rows.map((row, rowIndex) => (
                        <View
                          key={"row-" + rowIndex}
                          style={[
                            styles.resultRow,
                            { borderBottomColor: colors.rule },
                          ]}
                        >
                          {result.columns.map((column) => (
                            <Text
                              key={rowIndex + "-" + column}
                              style={[TYPO.code, styles.resultCell, { color: colors.body }]}
                              numberOfLines={3}
                            >
                              {formatCell(row[column])}
                            </Text>
                          ))}
                        </View>
                      ))}
                    </View>
                  </ScrollView>
                ) : (
                  <Text style={[TYPO.small, styles.noRows, { color: colors.muted }]}>
                    Query ran successfully, but no rows matched.
                  </Text>
                )
              ) : (
                <View style={[styles.successPanel, { borderColor: colors.ruleStrong }]}>
                  <Text style={[TYPO.item, { color: colors.ink }]}>Statement executed.</Text>
                  <Text style={[TYPO.small, { color: colors.muted }]}>
                    {result.changes > 0
                      ? result.changes + " row(s) changed. Last inserted row ID: " + result.lastInsertRowId + "."
                      : "SQLite completed the statement. No rows were returned."}
                  </Text>
                </View>
              )}
            </>
          ) : (
            <Text style={[TYPO.small, styles.noRows, { color: colors.muted }]}>
              Run a query to see real SQLite results here.
            </Text>
          )}
        </View>

        <View style={styles.dangerZone}>
          {resetConfirm ? (
            <View style={[styles.confirmPanel, { borderColor: colors.accent }]}>
              <Text style={[TYPO.body, { color: colors.ink }]}>
                This deletes your SQL Studio database and recreates the starter tables. Your other ZEDX progress is not affected.
              </Text>
              <View style={styles.confirmActions}>
                <Button variant="secondary" disabled={running} onPress={() => setResetConfirm(false)} style={styles.confirmButton}>
                  Cancel
                </Button>
                <Button disabled={running} onPress={confirmReset} style={styles.confirmButton}>
                  {running ? "Resetting…" : "Confirm reset"}
                </Button>
              </View>
            </View>
          ) : (
            <PressableScale
              accessibilityRole="button"
              disabled={loading || running}
              onPress={() => setResetConfirm(true)}
              style={styles.resetDatabase}
            >
              <Text style={[TYPO.label, { color: colors.muted }]}>RESET SAMPLE DATABASE</Text>
            </PressableScale>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingBottom: 48 },
  intro: { paddingHorizontal: 24, paddingTop: 22, paddingBottom: 22 },
  title: { marginTop: 10 },
  lede: { marginTop: 10, lineHeight: 24 },
  offlineNote: { marginTop: 13 },
  databaseSection: { marginHorizontal: 24, marginTop: 4 },
  sectionHeading: {
    minHeight: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "transparent",
    paddingBottom: 8,
  },
  databaseDescription: { marginTop: 12, lineHeight: 21 },
  loadingRow: { minHeight: 54, flexDirection: "row", alignItems: "center", gap: 10 },
  tableList: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 12 },
  tableChip: { borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 10, paddingVertical: 8 },
  editorSection: { marginHorizontal: 24, marginTop: 30 },
  queryInput: {
    minHeight: 180,
    marginTop: 12,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    fontFamily: FONTS.mono,
    fontSize: 13,
    lineHeight: 22,
    textAlignVertical: "top",
  },
  editorActions: { flexDirection: "row", alignItems: "center", gap: 16, marginTop: 12 },
  runButton: { minWidth: 136 },
  resetQuery: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  examplesSection: { marginHorizontal: 24, marginTop: 30 },
  examples: { marginTop: 4 },
  exampleRow: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 10,
  },
  exampleCopy: { flex: 1 },
  exampleTitle: { fontSize: 15, lineHeight: 20, marginBottom: 2 },
  resultSection: { marginHorizontal: 24, marginTop: 30 },
  resultMeta: { marginTop: 12, marginBottom: 10 },
  resultTable: { borderWidth: StyleSheet.hairlineWidth, marginTop: 3 },
  resultRow: {
    flexDirection: "row",
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  resultHeader: { borderBottomWidth: StyleSheet.hairlineWidth },
  resultCell: { width: 150, paddingHorizontal: 10, paddingVertical: 10 },
  resultHeaderCell: { paddingVertical: 12 },
  noRows: { marginTop: 12, lineHeight: 21 },
  errorPanel: { marginTop: 12, padding: 14, borderLeftWidth: 2 },
  errorText: { marginTop: 8, lineHeight: 22 },
  successPanel: { marginTop: 12, padding: 14, borderWidth: StyleSheet.hairlineWidth, gap: 7 },
  dangerZone: { marginHorizontal: 24, marginTop: 28 },
  resetDatabase: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start" },
  confirmPanel: { borderWidth: StyleSheet.hairlineWidth, padding: 14, gap: 14 },
  confirmActions: { flexDirection: "row", gap: 10 },
  confirmButton: { flex: 1 },
});
