import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

import Button from "./Button";
import PressableScale from "./PressableScale";
import SectionHead from "./SectionHead";
import {
  COLUMN_TYPES,
  countDatabaseRelationships,
  createDefaultDatabaseDesign,
  DATABASE_DESIGN_STORAGE_KEY,
  generateCreateTableSql,
  normalizeDatabaseDesign,
} from "../data/databaseDesigner";
import { FONTS, TYPO, useTheme } from "../theme";

function Field({ label, value, onChangeText, placeholder, style }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.field, style]}>
      {label ? <Text style={[TYPO.tiny, styles.fieldLabel, { color: colors.muted }]}>{label}</Text> : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        autoCorrect={false}
        selectionColor={colors.accent}
        style={[
          styles.input,
          {
            color: colors.ink,
            backgroundColor: colors.paper,
            borderColor: colors.ruleStrong,
          },
        ]}
      />
    </View>
  );
}

function Toggle({ label, active, onPress }) {
  const { colors } = useTheme();
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.toggle,
        {
          borderColor: active ? colors.accent : colors.ruleStrong,
          backgroundColor: active ? colors.plate : "transparent",
        },
      ]}
    >
      <Text style={[TYPO.tiny, { color: active ? colors.accent : colors.muted }]}>{label}</Text>
    </PressableScale>
  );
}

export default function DatabaseDesignerPanel({ onApply, applying = false, applyLabel = "Create My Database" }) {
  const { colors } = useTheme();
  const [design, setDesign] = useState(createDefaultDatabaseDesign);
  const [loading, setLoading] = useState(true);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(DATABASE_DESIGN_STORAGE_KEY)
      .then((stored) => {
        if (!active || !stored) return;
        try {
          setDesign(normalizeDatabaseDesign(JSON.parse(stored)));
        } catch {
          setSaveError("The saved design could not be read. The starter schema is available.");
        }
      })
      .catch((error) => {
        console.warn("Could not load database design:", error);
        if (active) setSaveError("The saved design could not be loaded. Changes may not persist.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    AsyncStorage.setItem(DATABASE_DESIGN_STORAGE_KEY, JSON.stringify(design))
      .then(() => setSaveError(""))
      .catch((error) => {
        console.warn("Could not save database design:", error);
        setSaveError("Your latest changes could not be saved on this device.");
      });
  }, [design, loading]);

  const generated = useMemo(() => {
    try {
      return { sql: generateCreateTableSql(design), error: "" };
    } catch (error) {
      return { sql: "", error: error.message || "The schema needs attention." };
    }
  }, [design]);

  const updateTable = (tableId, patch) => {
    setDesign((current) => ({
      ...current,
      tables: current.tables.map((table) =>
        table.id === tableId ? { ...table, ...patch } : table,
      ),
    }));
  };

  const updateColumn = (tableId, columnId, patch) => {
    setDesign((current) => ({
      ...current,
      tables: current.tables.map((table) => {
        if (table.id !== tableId) return table;
        return {
          ...table,
          columns: table.columns.map((column) => {
            if (column.id !== columnId) {
              return patch.primaryKey ? { ...column, primaryKey: false } : column;
            }
            return { ...column, ...patch };
          }),
        };
      }),
    }));
  };

  const addTable = () => {
    const index = design.tables.length + 1;
    const id = "table-" + Date.now();
    setDesign((current) => ({
      ...current,
      tables: [
        ...current.tables,
        {
          id,
          name: "table_" + index,
          columns: [
            {
              id: id + "-id",
              name: "id",
              type: "INTEGER",
              primaryKey: true,
            },
          ],
        },
      ],
    }));
  };

  const addColumn = (table) => {
    const index = table.columns.length + 1;
    const id = table.id + "-column-" + Date.now();
    updateTable(table.id, {
      columns: [
        ...table.columns,
        { id, name: "column_" + index, type: "TEXT" },
      ],
    });
  };

  const removeTable = (tableId) => {
    setDesign((current) => {
      const removed = current.tables.find((table) => table.id === tableId);
      const removedName = removed?.name;
      return {
        ...current,
        tables: current.tables
          .filter((table) => table.id !== tableId)
          .map((table) => ({
            ...table,
            columns: table.columns.map((column) => ({
              ...column,
              references: column.references.startsWith(removedName + ".")
                ? ""
                : column.references,
            })),
          })),
      };
    });
  };

  const removeColumn = (tableId, columnId) => {
    setDesign((current) => {
      const targetTable = current.tables.find((table) => table.id === tableId);
      const targetColumn = targetTable?.columns.find((column) => column.id === columnId);
      const removedReference = targetTable && targetColumn
        ? targetTable.name + "." + targetColumn.name
        : "";

      return {
        ...current,
        tables: current.tables.map((table) => ({
          ...table,
          columns: table.id === tableId
            ? table.columns.filter((column) => column.id !== columnId)
            : table.columns.map((column) => ({
                ...column,
                references: column.references === removedReference ? "" : column.references,
              })),
        })),
      };
    });
  };

  const relationships = countDatabaseRelationships(design);

  return (
    <View style={styles.panel}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.intro}>
          <Text style={[TYPO.label, { color: colors.accent }]}>LOCAL SCHEMA DESIGN</Text>
          <Text style={[TYPO.section, styles.title, { color: colors.ink }]}>Database design</Text>
          <Text style={[TYPO.body, styles.lede, { color: colors.body }]}>
            Plan tables, define columns, and connect related records. Your schema draft stays on this device.
          </Text>
          <Text style={[TYPO.tiny, styles.offlineNote, { color: colors.muted }]}>
            OFFLINE · SQLITE OUTPUT · NO SERVER
          </Text>
        </View>

        <View style={styles.databaseName}>
          <Field
            label="DATABASE NAME"
            value={design.name}
            onChangeText={(name) => setDesign((current) => ({ ...current, name }))}
            placeholder="My database"
          />
          <View style={styles.summary}>
            <Text style={[TYPO.meta, { color: colors.muted }]}>{String(design.tables.length).padStart(2, "0")} TABLES</Text>
            <Text style={[TYPO.meta, { color: colors.muted }]}>{String(design.tables.reduce((total, table) => total + table.columns.length, 0)).padStart(2, "0")} COLUMNS</Text>
            <Text style={[TYPO.meta, { color: colors.muted }]}>{String(relationships).padStart(2, "0")} RELATIONS</Text>
          </View>
        </View>

        <View style={styles.tablesSection}>
          <SectionHead left="Tables" right="EDIT YOUR SCHEMA" />
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator color={colors.accent} />
              <Text style={[TYPO.small, { color: colors.muted }]}>Opening your saved design…</Text>
            </View>
          ) : design.tables.map((table, tableIndex) => (
            <View key={table.id} style={[styles.tableCard, { borderColor: colors.ruleStrong }]}>
              <View style={styles.tableHeader}>
                <Text style={[TYPO.label, { color: colors.accent }]}>TABLE {String(tableIndex + 1).padStart(2, "0")}</Text>
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel={"Remove " + table.name + " table"}
                  onPress={() => removeTable(table.id)}
                  style={styles.removeAction}
                >
                  <Text style={[TYPO.tiny, { color: colors.muted }]}>REMOVE</Text>
                </PressableScale>
              </View>
              <Field
                value={table.name}
                onChangeText={(name) => updateTable(table.id, { name })}
                placeholder="table_name"
                style={styles.tableName}
              />

              {table.columns.map((column, columnIndex) => (
                <View key={column.id} style={[styles.columnBlock, { borderTopColor: colors.rule }]}>
                  <View style={styles.columnTop}>
                    <Text style={[TYPO.meta, { color: colors.muted }]}>COL {String(columnIndex + 1).padStart(2, "0")}</Text>
                    <Field
                      value={column.name}
                      onChangeText={(name) => updateColumn(table.id, column.id, { name })}
                      placeholder="column_name"
                      style={styles.columnName}
                    />
                    <PressableScale
                      accessibilityRole="button"
                      accessibilityLabel={"Remove " + column.name + " column"}
                      onPress={() => removeColumn(table.id, column.id)}
                      style={styles.removeColumn}
                    >
                      <Text style={[TYPO.tiny, { color: colors.muted }]}>×</Text>
                    </PressableScale>
                  </View>

                  <View style={styles.typeRow}>
                    {COLUMN_TYPES.map((type) => (
                      <PressableScale
                        key={type}
                        accessibilityRole="button"
                        accessibilityState={{ selected: column.type === type }}
                        accessibilityLabel={"Set " + column.name + " type to " + type}
                        onPress={() => updateColumn(table.id, column.id, { type })}
                        style={[
                          styles.typeChoice,
                          {
                            borderColor: column.type === type ? colors.accent : colors.ruleStrong,
                            backgroundColor: column.type === type ? colors.plate : "transparent",
                          },
                        ]}
                      >
                        <Text style={[TYPO.tiny, { color: column.type === type ? colors.accent : colors.muted }]}>{type}</Text>
                      </PressableScale>
                    ))}
                  </View>

                  <View style={styles.toggleRow}>
                    <Toggle
                      label="PRIMARY KEY"
                      active={Boolean(column.primaryKey)}
                      onPress={() => updateColumn(table.id, column.id, { primaryKey: !column.primaryKey })}
                    />
                    <Toggle
                      label="NOT NULL"
                      active={Boolean(column.notNull)}
                      onPress={() => updateColumn(table.id, column.id, { notNull: !column.notNull })}
                    />
                    <Toggle
                      label="UNIQUE"
                      active={Boolean(column.unique)}
                      onPress={() => updateColumn(table.id, column.id, { unique: !column.unique })}
                    />
                  </View>

                  <Field
                    label="FOREIGN KEY · OPTIONAL"
                    value={column.references || ""}
                    onChangeText={(references) => updateColumn(table.id, column.id, { references })}
                    placeholder="table.column"
                    style={styles.referenceField}
                  />
                </View>
              ))}

              <PressableScale
                accessibilityRole="button"
                onPress={() => addColumn(table)}
                style={styles.addColumn}
              >
                <Text style={[TYPO.label, { color: colors.accent }]}>+ ADD COLUMN</Text>
              </PressableScale>
            </View>
          ))}

          <Button onPress={addTable} variant="secondary" style={styles.addTable}>
            Add table
          </Button>
        </View>

        <View style={styles.sqlSection}>
          <SectionHead left="SQL preview" right="SQLITE DDL" />
          {generated.error ? (
            <View style={[styles.errorPanel, { borderColor: colors.accent, backgroundColor: colors.plate }]}>
              <Text style={[TYPO.label, { color: colors.accent }]}>SCHEMA NEEDS ATTENTION</Text>
              <Text style={[TYPO.small, styles.errorText, { color: colors.ink }]}>{generated.error}</Text>
            </View>
          ) : (
            <View style={[styles.sqlPanel, { borderColor: colors.ruleStrong, backgroundColor: colors.plate }]}>
              <Text selectable style={[TYPO.code, { color: colors.code }]}>{generated.sql}</Text>
            </View>
          )}
          <Text style={[TYPO.small, styles.sqlHint, { color: colors.muted }]}>
            Apply this design to create or safely extend My Database. Existing tables and columns cannot be removed or redefined while they contain data.
          </Text>
          <Button
            onPress={() => onApply?.(design)}
            disabled={loading || applying || Boolean(generated.error) || !onApply}
            style={styles.applyButton}
          >
            {applying ? "Applying schema…" : applyLabel}
          </Button>
          {saveError ? (
            <Text style={[TYPO.small, styles.saveError, { color: colors.accent }]}>{saveError}</Text>
          ) : (
            <Text style={[TYPO.tiny, styles.savedNote, { color: colors.muted }]}>
              {loading ? "LOADING" : "SAVED ON THIS DEVICE"}
            </Text>
          )}
          <PressableScale
            accessibilityRole="button"
            onPress={() => setDesign(createDefaultDatabaseDesign())}
            style={styles.resetExample}
          >
            <Text style={[TYPO.label, { color: colors.muted }]}>RESTORE COURSE EXAMPLE</Text>
          </PressableScale>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingBottom: 56 },
  intro: { paddingHorizontal: 24, paddingTop: 22, paddingBottom: 22 },
  title: { marginTop: 10 },
  lede: { marginTop: 10, lineHeight: 23 },
  offlineNote: { marginTop: 13 },
  databaseName: { marginHorizontal: 24, marginTop: 4 },
  field: { flex: 1, minWidth: 0 },
  fieldLabel: { marginBottom: 6 },
  input: {
    minHeight: 42,
    paddingHorizontal: 10,
    borderWidth: StyleSheet.hairlineWidth,
    fontFamily: FONTS.mono,
    fontSize: 12,
  },
  summary: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "transparent",
  },
  tablesSection: { marginHorizontal: 24, marginTop: 20 },
  loadingRow: { minHeight: 72, flexDirection: "row", alignItems: "center", gap: 10 },
  tableCard: { borderWidth: StyleSheet.hairlineWidth, marginTop: 14, paddingHorizontal: 12, paddingTop: 12 },
  tableHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  removeAction: { minHeight: 32, justifyContent: "center", paddingHorizontal: 4 },
  tableName: { marginTop: 8 },
  columnBlock: { borderTopWidth: StyleSheet.hairlineWidth, marginTop: 12, paddingTop: 12, gap: 10 },
  columnTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  columnName: { flex: 1 },
  removeColumn: { width: 34, minHeight: 42, alignItems: "center", justifyContent: "center" },
  typeRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  typeChoice: { minHeight: 32, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 9, justifyContent: "center" },
  toggleRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  toggle: { minHeight: 32, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 8, justifyContent: "center" },
  referenceField: { marginBottom: 2 },
  addColumn: { minHeight: 48, justifyContent: "center", alignSelf: "flex-start" },
  addTable: { marginTop: 18 },
  sqlSection: { marginHorizontal: 24, marginTop: 32 },
  sqlPanel: { borderWidth: StyleSheet.hairlineWidth, padding: 12, marginTop: 10 },
  errorPanel: { borderLeftWidth: 2, padding: 12, marginTop: 10, gap: 6 },
  errorText: { lineHeight: 20 },
  sqlHint: { marginTop: 10, lineHeight: 20 },
  applyButton: { marginTop: 16 },
  saveError: { marginTop: 12 },
  savedNote: { marginTop: 12 },
  resetExample: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start", marginTop: 8 },
});
