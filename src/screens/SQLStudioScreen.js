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
import DatabaseDesignerPanel from "../components/DatabaseDesignerPanel";
import PressableScale from "../components/PressableScale";
import Screen from "../components/Screen";
import TopBar from "../components/TopBar";
import {
  applyUserDatabaseDesign,
  getSqlStudioStructure,
  getSqlStudioTables,
  getUserSqlDatabaseState,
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

function Choice({ label, selected, onPress, disabled = false }) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.choice,
        {
          borderColor: selected ? colors.accent : colors.ruleStrong,
          backgroundColor: selected ? colors.plate : "transparent",
          opacity: disabled ? 0.45 : 1,
        },
      ]}
    >
      <Text style={[TYPO.label, { color: selected ? colors.accent : colors.muted }]}>
        {label}
      </Text>
    </PressableScale>
  );
}

function EmptyState({ title, description, action, onAction }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.emptyState, { borderColor: colors.ruleStrong }]}>
      <Text style={[TYPO.item, { color: colors.ink }]}>{title}</Text>
      <Text style={[TYPO.small, styles.emptyDescription, { color: colors.muted }]}>
        {description}
      </Text>
      {action ? (
        <PressableScale accessibilityRole="button" onPress={onAction} style={styles.emptyAction}>
          <Text style={[TYPO.label, { color: colors.accent }]}>{action} →</Text>
        </PressableScale>
      ) : null}
    </View>
  );
}

export default function SQLStudioScreen({ onBack }) {
  const { colors } = useTheme();
  const [activeDatabase, setActiveDatabase] = useState("sample");
  const [mode, setMode] = useState("query");
  const [userDatabaseReady, setUserDatabaseReady] = useState(false);
  const [userDatabaseName, setUserDatabaseName] = useState("My Database");
  const [query, setQuery] = useState(EXAMPLES[2].sql);
  const [tables, setTables] = useState([]);
  const [structure, setStructure] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  const refreshDatabase = useCallback(async (databaseKind) => {
    if (databaseKind === "sample") {
      await openSqlStudioDatabase("sample");
      const nextTables = await getSqlStudioTables("sample");
      setTables(nextTables);
      return nextTables;
    }

    const state = await getUserSqlDatabaseState();
    setUserDatabaseReady(state.exists);
    setUserDatabaseName(state.name || "My Database");
    setTables(state.tables);
    setStructure(state.structure);
    return state.tables;
  }, []);

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError("");
      try {
        if (activeDatabase === "sample") {
          await openSqlStudioDatabase("sample");
          const [nextTables, nextStructure] = await Promise.all([
            getSqlStudioTables("sample"),
            getSqlStudioStructure("sample"),
          ]);
          if (active) {
            setTables(nextTables);
            setStructure(nextStructure);
          }
        } else {
          const state = await getUserSqlDatabaseState();
          if (active) {
            setUserDatabaseReady(state.exists);
            setUserDatabaseName(state.name || "My Database");
            setTables(state.tables);
            setStructure(state.structure);
            if (!state.exists) setMode("design");
          }
        }
      } catch (loadError) {
        if (active) setError(loadError?.message || "The selected database could not be opened.");
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [activeDatabase]);

  const changeDatabase = async (databaseKind) => {
    if (databaseKind === activeDatabase) return;
    setActiveDatabase(databaseKind);
    setResult(null);
    setError("");
    setNotice("");
    setResetConfirm(false);
    setQuery(
      databaseKind === "sample"
        ? EXAMPLES[2].sql
        : "SELECT *\nFROM your_table\nLIMIT 50;",
    );

    if (databaseKind === "sample") {
      setMode("query");
      return;
    }

    setMode("design");
    try {
      const state = await getUserSqlDatabaseState();
      setUserDatabaseReady(state.exists);
      setUserDatabaseName(state.name || "My Database");
      if (state.exists) {
        const firstTable = state.tables[0];
        setQuery(
          firstTable
            ? "SELECT *\nFROM \"" + firstTable.replaceAll('"', '""') + "\"\nLIMIT 50;"
            : "SELECT 1;",
        );
        setMode("query");
      }
    } catch (loadError) {
      setError(loadError?.message || "My Database could not be opened.");
    }
  };

  const runQuery = useCallback(async () => {
    if (running || loading || (activeDatabase === "user" && !userDatabaseReady)) return;

    setRunning(true);
    setError("");
    setNotice("");
    setResult(null);

    try {
      const nextResult = await runSqlStudioQuery(query, activeDatabase);
      setResult(nextResult);
      setTables(nextResult.tables);
      const nextStructure = await getSqlStudioStructure(activeDatabase);
      setStructure(nextStructure);
    } catch (queryError) {
      setError(queryError?.message || "SQLite could not run this statement.");
      try {
        await refreshDatabase(activeDatabase);
      } catch (refreshError) {
        console.warn("Could not refresh SQL database:", refreshError);
      }
    } finally {
      setRunning(false);
    }
  }, [activeDatabase, loading, query, refreshDatabase, running, userDatabaseReady]);

  const handleApplyDesign = useCallback(async (design) => {
    if (running) return;

    setRunning(true);
    setError("");
    setNotice("");

    try {
      const state = await applyUserDatabaseDesign(design);
      setUserDatabaseReady(state.exists);
      setUserDatabaseName(state.name || design.name || "My Database");
      setTables(state.tables);
      setStructure(state.structure);
      setActiveDatabase("user");
      setMode("query");
      setQuery(
        state.tables[0]
          ? "SELECT *\nFROM \"" + state.tables[0].replaceAll('"', '""') + "\"\nLIMIT 50;"
          : "SELECT 1;",
      );
      setResult(null);
      setNotice(
        state.exists
          ? "My Database is ready. Your records were kept while the schema was updated."
          : "My Database was created successfully.",
      );
    } catch (applyError) {
      setError(applyError?.message || "The database design could not be applied.");
    } finally {
      setRunning(false);
    }
  }, [running]);

  const confirmReset = useCallback(async () => {
    setRunning(true);
    setError("");
    setResult(null);

    try {
      const nextTables = await resetSqlStudioDatabase();
      setTables(nextTables);
      setStructure(await getSqlStudioStructure("sample"));
      setQuery(EXAMPLES[2].sql);
      setResetConfirm(false);
      setNotice("The sample database has been restored.");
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
    setMode("query");
  };

  const selectMode = (nextMode) => {
    if (nextMode === "design") {
      setActiveDatabase("user");
      setMode("design");
      setResult(null);
      setError("");
      return;
    }

    if (activeDatabase === "user" && !userDatabaseReady) {
      setMode("design");
      return;
    }

    setMode(nextMode);
    setError("");
  };

  const queryExamples = activeDatabase === "sample"
    ? EXAMPLES
    : tables.length
      ? [{
          label: "Read a table",
          description: "Start with the first table in your database.",
          sql: "SELECT *\nFROM \"" + tables[0].replaceAll('"', '""') + "\"\nLIMIT 50;",
        }]
      : [];

  return (
    <Screen>
      <TopBar
        left="← Workshop"
        onLeft={onBack}
        leftLabel="Return to Workshop"
        right="SQL / STUDIO"
        strong
      />
      <View style={styles.header}>
        <View style={styles.intro}>
          <Text style={[TYPO.label, { color: colors.accent }]}>LOCAL DATABASE WORKSPACE</Text>
          <Text style={[TYPO.section, styles.title, { color: colors.ink }]}>SQL Studio</Text>
          <Text style={[TYPO.small, styles.lede, { color: colors.body }]}>
            Design a schema, create a real SQLite database, then query and inspect the data.
          </Text>
        </View>

        <View style={styles.databasePicker}>
          <Text style={[TYPO.tiny, { color: colors.muted }]}>DATABASE</Text>
          <View style={styles.choiceRow}>
            <Choice
              label="SAMPLE"
              selected={activeDatabase === "sample"}
              onPress={() => changeDatabase("sample")}
            />
            <Choice
              label="MY DATABASE"
              selected={activeDatabase === "user"}
              onPress={() => changeDatabase("user")}
            />
          </View>
          <Text style={[TYPO.meta, styles.databaseMeta, { color: colors.muted }]}>
            {activeDatabase === "sample"
              ? "COURSE ENROLLMENT · LEARNING DATA"
              : userDatabaseReady
                ? userDatabaseName.toUpperCase() + " · SAVED ON THIS DEVICE"
                : "YOUR OWN SCHEMA · NOT CREATED YET"}
          </Text>
        </View>

        <View style={[styles.modeBar, { borderTopColor: colors.rule, borderBottomColor: colors.rule }]}>
          {[
            { key: "design", label: "DESIGN" },
            { key: "query", label: "QUERY" },
            { key: "structure", label: "STRUCTURE" },
          ].map((item) => (
            <PressableScale
              key={item.key}
              accessibilityRole="button"
              accessibilityState={{ selected: mode === item.key }}
              onPress={() => selectMode(item.key)}
              style={[
                styles.modeItem,
                {
                  borderBottomColor: mode === item.key ? colors.accent : "transparent",
                },
              ]}
            >
              <Text style={[TYPO.label, { color: mode === item.key ? colors.ink : colors.muted }]}>
                {item.label}
              </Text>
            </PressableScale>
          ))}
        </View>
      </View>

      {error ? (
        <View style={[styles.globalMessage, { borderBottomColor: colors.rule }]}>
          <Text style={[TYPO.small, { color: colors.accent }]}>{error}</Text>
        </View>
      ) : null}
      {notice ? (
        <View style={[styles.globalMessage, { borderBottomColor: colors.rule }]}>
          <Text style={[TYPO.small, { color: colors.body }]}>{notice}</Text>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator color={colors.accent} />
          <Text style={[TYPO.small, { color: colors.muted }]}>Opening database…</Text>
        </View>
      ) : mode === "design" ? (
        <DatabaseDesignerPanel
          onApply={handleApplyDesign}
          applying={running}
          applyLabel={userDatabaseReady ? "Apply safe schema changes" : "Create My Database"}
        />
      ) : activeDatabase === "user" && !userDatabaseReady ? (
        <View style={styles.emptyWrap}>
          <EmptyState
            title="Create your database first"
            description="Start in Design to define tables and relationships. Applying the design creates a real SQLite database that you can query here."
            action="OPEN DESIGN"
            onAction={() => setMode("design")}
          />
        </View>
      ) : mode === "structure" ? (
        <ScrollView
          style={styles.bodyScroll}
          contentContainerStyle={styles.bodyContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.structureIntro}>
            <Text style={[TYPO.label, { color: colors.accent }]}>DATABASE STRUCTURE</Text>
            <Text style={[TYPO.small, styles.structureDescription, { color: colors.muted }]}>
              Inspect columns, data types, keys, and foreign-key relationships in the active database.
            </Text>
          </View>
          {structure.length ? structure.map((table) => (
            <View key={table.name} style={[styles.structureTable, { borderColor: colors.ruleStrong }]}>
              <View style={styles.structureTableHeader}>
                <Text style={[TYPO.item, { color: colors.ink }]}>{table.name}</Text>
                <PressableScale
                  accessibilityRole="button"
                  onPress={() => selectTable(table.name)}
                  style={styles.inspectAction}
                >
                  <Text style={[TYPO.tiny, { color: colors.accent }]}>QUERY →</Text>
                </PressableScale>
              </View>
              {table.columns.map((column) => (
                <View key={column.name} style={[styles.structureColumn, { borderTopColor: colors.rule }]}>
                  <View style={styles.structureColumnCopy}>
                    <Text style={[TYPO.code, { color: colors.ink }]}>{column.name}</Text>
                    <Text style={[TYPO.meta, { color: colors.muted }]}>{column.type}</Text>
                  </View>
                  <View style={styles.columnBadges}>
                    {column.primaryKey ? <Text style={[TYPO.tiny, { color: colors.accent }]}>PK</Text> : null}
                    {column.notNull ? <Text style={[TYPO.tiny, { color: colors.muted }]}>NOT NULL</Text> : null}
                  </View>
                </View>
              ))}
              {table.foreignKeys.length ? (
                <View style={styles.foreignKeys}>
                  <Text style={[TYPO.tiny, { color: colors.muted }]}>RELATIONSHIPS</Text>
                  {table.foreignKeys.map((key, index) => (
                    <Text key={table.name + "-fk-" + index} style={[TYPO.small, { color: colors.body }]}>
                      {key.column} → {key.targetTable}.{key.targetColumn}
                    </Text>
                  ))}
                </View>
              ) : null}
            </View>
          )) : (
            <EmptyState
              title="No tables yet"
              description="This database does not contain any tables."
              action={activeDatabase === "user" ? "OPEN DESIGN" : null}
              onAction={() => setMode("design")}
            />
          )}
        </ScrollView>
      ) : (
        <ScrollView
          style={styles.bodyScroll}
          contentContainerStyle={styles.bodyContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.databaseSection}>
            <SectionHeading
              title={activeDatabase === "sample" ? "SAMPLE TABLES" : "MY TABLES"}
              detail={tables.length + " TABLES"}
            />
            {tables.length ? (
              <View style={styles.tableList}>
                {tables.map((tableName) => (
                  <PressableScale
                    key={tableName}
                    accessibilityRole="button"
                    accessibilityLabel={"Query " + tableName + " table"}
                    onPress={() => selectTable(tableName)}
                    style={[styles.tableChip, { borderColor: colors.ruleStrong }]}
                  >
                    <Text style={[TYPO.code, { color: colors.ink }]}>{tableName}</Text>
                  </PressableScale>
                ))}
              </View>
            ) : (
              <Text style={[TYPO.small, styles.noTables, { color: colors.muted }]}>
                No tables are available in this database yet.
              </Text>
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
              placeholder="SELECT * FROM your_table;"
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
              <Button
                onPress={runQuery}
                disabled={loading || running || !query.trim()}
                style={styles.runButton}
              >
                {running ? "Running…" : "Run query"}
              </Button>
              <PressableScale
                accessibilityRole="button"
                disabled={loading || running}
                onPress={() => {
                  setQuery(
                    tables[0]
                      ? "SELECT *\nFROM \"" + tables[0].replaceAll('"', '""') + "\"\nLIMIT 50;"
                      : "",
                  );
                  setError("");
                  setResult(null);
                }}
                style={styles.resetQuery}
              >
                <Text style={[TYPO.label, { color: colors.muted }]}>CLEAR / STARTER</Text>
              </PressableScale>
            </View>
          </View>

          {queryExamples.length ? (
            <View style={styles.examplesSection}>
              <SectionHeading title="QUERY EXAMPLES" detail="TAP TO LOAD" />
              <View style={styles.examples}>
                {queryExamples.map((example) => (
                  <PressableScale
                    key={example.label}
                    accessibilityRole="button"
                    accessibilityLabel={"Load " + example.label + " query"}
                    onPress={() => {
                      setQuery(example.sql);
                      setError("");
                      setResult(null);
                    }}
                    style={[styles.exampleRow, { borderBottomColor: colors.rule }]}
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
          ) : null}

          <View style={styles.resultSection}>
            <SectionHeading title="RESULT" detail="SQLITE OUTPUT" />
            {result ? (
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
                            <Text key={column} style={[TYPO.label, styles.resultCell, styles.resultHeaderCell, { color: colors.accent }]}>
                              {column}
                            </Text>
                          ))}
                        </View>
                        {result.rows.map((row, rowIndex) => (
                          <View key={"row-" + rowIndex} style={[styles.resultRow, { borderBottomColor: colors.rule }]}>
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

          {activeDatabase === "sample" ? (
            <View style={styles.dangerZone}>
              {resetConfirm ? (
                <View style={[styles.confirmPanel, { borderColor: colors.accent }]}>
                  <Text style={[TYPO.body, { color: colors.ink }]}>
                    This restores the sample course database. My Database is not affected.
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
          ) : null}
        </ScrollView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexShrink: 0 },
  intro: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 16 },
  title: { marginTop: 8 },
  lede: { marginTop: 8, lineHeight: 20, maxWidth: 360 },
  databasePicker: { paddingHorizontal: 24, paddingBottom: 14, gap: 8 },
  choiceRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  choice: { minHeight: 38, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 12, justifyContent: "center" },
  databaseMeta: { marginTop: 1 },
  modeBar: { flexDirection: "row", borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth },
  modeItem: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderBottomWidth: 2 },
  globalMessage: { paddingHorizontal: 24, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth },
  loadingState: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  bodyScroll: { flex: 1 },
  bodyContent: { paddingBottom: 52 },
  emptyWrap: { flex: 1, justifyContent: "center", paddingHorizontal: 24, paddingVertical: 24 },
  emptyState: { borderWidth: StyleSheet.hairlineWidth, padding: 18, gap: 8 },
  emptyDescription: { lineHeight: 21 },
  emptyAction: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start", marginTop: 4 },
  databaseSection: { marginHorizontal: 24, marginTop: 20 },
  sectionHeading: { minHeight: 28, flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: 8 },
  tableList: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  tableChip: { borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 10, paddingVertical: 8 },
  noTables: { marginTop: 10 },
  editorSection: { marginHorizontal: 24, marginTop: 28 },
  queryInput: { minHeight: 180, marginTop: 12, padding: 14, borderWidth: StyleSheet.hairlineWidth, fontFamily: FONTS.mono, fontSize: 13, lineHeight: 22, textAlignVertical: "top" },
  editorActions: { flexDirection: "row", alignItems: "center", gap: 16, marginTop: 12 },
  runButton: { minWidth: 136 },
  resetQuery: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  examplesSection: { marginHorizontal: 24, marginTop: 28 },
  examples: { marginTop: 4 },
  exampleRow: { minHeight: 64, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 10 },
  exampleCopy: { flex: 1 },
  exampleTitle: { fontSize: 15, lineHeight: 20, marginBottom: 2 },
  resultSection: { marginHorizontal: 24, marginTop: 28 },
  resultMeta: { marginTop: 12, marginBottom: 10 },
  resultTable: { borderWidth: StyleSheet.hairlineWidth, marginTop: 3 },
  resultRow: { flexDirection: "row", borderBottomWidth: StyleSheet.hairlineWidth },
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
  structureIntro: { marginHorizontal: 24, marginTop: 22, marginBottom: 8 },
  structureDescription: { marginTop: 8, lineHeight: 20 },
  structureTable: { marginHorizontal: 24, marginTop: 14, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 12, paddingTop: 8 },
  structureTableHeader: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  inspectAction: { minHeight: 38, justifyContent: "center", paddingHorizontal: 4 },
  structureColumn: { minHeight: 46, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderTopWidth: StyleSheet.hairlineWidth },
  structureColumnCopy: { gap: 2 },
  columnBadges: { flexDirection: "row", gap: 10 },
  foreignKeys: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "transparent", paddingVertical: 12, gap: 6 },
});
