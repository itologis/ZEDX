import * as SQLite from "expo-sqlite";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { validateSqlStatement } from "./sqlValidation";
import {
  generateCreateTableSql,
  normalizeDatabaseDesign,
  planDatabaseSchemaChanges,
} from "./databaseDesigner";

export const SQL_STUDIO_DATABASE = "zedx-sql-studio.db";
export const USER_SQL_DATABASE = "zedx-user-database.db";
export const USER_SQL_DATABASE_MARKER = "zedx_user_sql_database_v1";
export const SQL_STUDIO_RESULT_LIMIT = 100;
const INTERNAL_META_TABLE = "__zedx_meta";

let sampleDatabasePromise = null;
let userDatabasePromise = null;

const SEED_SQL = `
  CREATE TABLE students (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    age INTEGER NOT NULL,
    program TEXT NOT NULL
  );

  CREATE TABLE courses (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    language TEXT NOT NULL,
    level TEXT NOT NULL
  );

  CREATE TABLE enrollments (
    id INTEGER PRIMARY KEY,
    student_id INTEGER NOT NULL REFERENCES students(id),
    course_id INTEGER NOT NULL REFERENCES courses(id),
    grade REAL,
    enrolled_on TEXT NOT NULL
  );

  INSERT INTO students (id, name, age, program) VALUES
    (1, 'Ari Santos', 19, 'ICT'),
    (2, 'Mika Tan', 20, 'ICT'),
    (3, 'Noah Reyes', 18, 'STEM'),
    (4, 'Lia Cruz', 21, 'ICT'),
    (5, 'Evan Lim', 20, 'STEM');

  INSERT INTO courses (id, title, language, level) VALUES
    (1, 'Web Development', 'JavaScript', 'Beginner'),
    (2, 'Database Fundamentals', 'SQL', 'Beginner'),
    (3, 'Systems Programming', 'Rust', 'Intermediate'),
    (4, 'Object-Oriented Programming', 'Java', 'Beginner');

  INSERT INTO enrollments (id, student_id, course_id, grade, enrolled_on) VALUES
    (1, 1, 1, 92.5, '2026-09-02'),
    (2, 1, 2, 89.0, '2026-09-03'),
    (3, 2, 1, 95.0, '2026-09-02'),
    (4, 2, 2, 91.5, '2026-09-03'),
    (5, 3, 2, 87.0, '2026-09-04'),
    (6, 4, 3, 94.0, '2026-09-05'),
    (7, 4, 4, 90.0, '2026-09-05'),
    (8, 5, 4, 88.5, '2026-09-06');
`;

function quoteIdentifier(value) {
  return '"' + String(value).replaceAll('"', '""') + '"';
}

async function openSampleDatabase() {
  if (!sampleDatabasePromise) {
    sampleDatabasePromise = (async () => {
      const database = await SQLite.openDatabaseAsync(SQL_STUDIO_DATABASE);
      await database.execAsync("PRAGMA foreign_keys = ON;");

      const versionRow = await database.getFirstAsync("PRAGMA user_version;");
      const version = Number(versionRow?.user_version ?? 0);

      if (version === 0) {
        await database.withTransactionAsync(async () => {
          await database.execAsync(SEED_SQL);
        });
        await database.execAsync("PRAGMA user_version = 1;");
      }

      return database;
    })().catch((error) => {
      sampleDatabasePromise = null;
      throw error;
    });
  }

  return sampleDatabasePromise;
}

async function openUserDatabase() {
  if (!userDatabasePromise) {
    userDatabasePromise = (async () => {
      const database = await SQLite.openDatabaseAsync(USER_SQL_DATABASE);
      await database.execAsync("PRAGMA foreign_keys = ON;");
      return database;
    })().catch((error) => {
      userDatabasePromise = null;
      throw error;
    });
  }

  return userDatabasePromise;
}

export function openSqlStudioDatabase(databaseKind = "sample") {
  return databaseKind === "user" ? openUserDatabase() : openSampleDatabase();
}

async function getTablesFromDatabase(database) {
  const rows = await database.getAllAsync(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name != ? ORDER BY name;",
    INTERNAL_META_TABLE,
  );
  return rows.map((row) => row.name);
}

export async function getSqlStudioTables(databaseKind = "sample") {
  const database = await openSqlStudioDatabase(databaseKind);
  return getTablesFromDatabase(database);
}

export async function getSqlStudioStructure(databaseKind = "sample") {
  const database = await openSqlStudioDatabase(databaseKind);
  const tableNames = await getTablesFromDatabase(database);

  return Promise.all(
    tableNames.map(async (tableName) => {
      const quoted = quoteIdentifier(tableName);
      const [columns, foreignKeys, indexes] = await Promise.all([
        database.getAllAsync("PRAGMA table_info(" + quoted + ");"),
        database.getAllAsync("PRAGMA foreign_key_list(" + quoted + ");"),
        database.getAllAsync("PRAGMA index_list(" + quoted + ");"),
      ]);

      return {
        name: tableName,
        columns: columns.map((column) => ({
          name: column.name,
          type: column.type || "ANY",
          notNull: Boolean(column.notnull),
          primaryKey: Boolean(column.pk),
          defaultValue: column.dflt_value,
        })),
        foreignKeys: foreignKeys.map((foreignKey) => ({
          column: foreignKey.from,
          targetTable: foreignKey.table,
          targetColumn: foreignKey.to,
        })),
        uniqueIndexes: indexes
          .filter((index) => Boolean(index.unique))
          .map((index) => index.name),
      };
    }),
  );
}

export async function getUserSqlDatabaseState() {
  const marker = await AsyncStorage.getItem(USER_SQL_DATABASE_MARKER);
  if (!marker) {
    return { exists: false, name: "", tables: [], structure: [] };
  }

  const metadata = JSON.parse(marker);
  const database = await openUserDatabase();
  const tables = await getTablesFromDatabase(database);
  const structure = await getSqlStudioStructure("user");

  return {
    exists: tables.length > 0,
    name: typeof metadata.name === "string" ? metadata.name : "My Database",
    tables,
    structure,
  };
}

async function getPhysicalUserTableNames(database) {
  return getTablesFromDatabase(database);
}

async function assertPhysicalSchemaMatches(database, previousDesign) {
  const physicalTables = await getPhysicalUserTableNames(database);
  const expectedTables = previousDesign.tables.map((table) => table.name).sort();
  const actualTables = [...physicalTables].sort();

  if (
    expectedTables.length !== actualTables.length ||
    expectedTables.some((name, index) => name !== actualTables[index])
  ) {
    throw new Error(
      "The database structure was changed outside Design mode. Your data is untouched. Inspect the current tables before applying another design.",
    );
  }

  for (const table of previousDesign.tables) {
    const quotedTable = quoteIdentifier(table.name);
    const [rows, foreignKeys, indexes] = await Promise.all([
      database.getAllAsync("PRAGMA table_info(" + quotedTable + ");"),
      database.getAllAsync("PRAGMA foreign_key_list(" + quotedTable + ");"),
      database.getAllAsync("PRAGMA index_list(" + quotedTable + ");"),
    ]);

    const actualColumnMap = new Map(rows.map((column) => [column.name, column]));
    const expectedColumns = table.columns;

    if (
      rows.length !== expectedColumns.length ||
      expectedColumns.some((column) => {
        const actual = actualColumnMap.get(column.name);
        return (
          !actual ||
          String(actual.type || "").toUpperCase() !== column.type.toUpperCase() ||
          Boolean(actual.notnull) !== Boolean(column.notNull) ||
          Boolean(actual.pk) !== Boolean(column.primaryKey) ||
          actual.dflt_value !== null
        );
      })
    ) {
      throw new Error(
        'The columns or constraints in "' + table.name + '" no longer match the saved design. No schema changes were applied.',
      );
    }

    const expectedUnique = expectedColumns
      .filter((column) => column.unique && !column.primaryKey)
      .map((column) => column.name)
      .sort();
    const actualUnique = [];

    for (const index of indexes.filter((item) => Boolean(item.unique) && item.origin !== "pk")) {
      const indexedColumns = await database.getAllAsync(
        "PRAGMA index_info(" + quoteIdentifier(index.name) + ");",
      );
      actualUnique.push(indexedColumns.map((column) => column.name).join(","));
    }

    actualUnique.sort();
    if (
      expectedUnique.length !== actualUnique.length ||
      expectedUnique.some((name, index) => name !== actualUnique[index])
    ) {
      throw new Error(
        'The unique constraints in "' + table.name + '" no longer match the saved design. No schema changes were applied.',
      );
    }

    const expectedForeignKeys = expectedColumns
      .filter((column) => column.references)
      .map((column) => {
        const [targetTable, targetColumn] = column.references.split(".");
        return column.name + "->" + targetTable + "." + targetColumn;
      })
      .sort();
    const actualForeignKeys = foreignKeys
      .map((foreignKey) => foreignKey.from + "->" + foreignKey.table + "." + foreignKey.to)
      .sort();

    if (
      expectedForeignKeys.length !== actualForeignKeys.length ||
      expectedForeignKeys.some((relation, index) => relation !== actualForeignKeys[index])
    ) {
      throw new Error(
        'The relationships in "' + table.name + '" no longer match the saved design. No schema changes were applied.',
      );
    }
  }
}

function createAddColumnStatement(table, column) {
  let statement =
    "ALTER TABLE " +
    quoteIdentifier(table.name) +
    " ADD COLUMN " +
    quoteIdentifier(column.name) +
    " " +
    column.type;

  if (column.notNull) statement += " NOT NULL";

  if (column.references) {
    const [targetTable, targetColumn] = column.references.split(".");
    statement +=
      " REFERENCES " +
      quoteIdentifier(targetTable) +
      "(" +
      quoteIdentifier(targetColumn) +
      ")";
  }

  return statement + ";";
}

export async function applyUserDatabaseDesign(sourceDesign) {
  const design = normalizeDatabaseDesign(sourceDesign);
  const generatedSql = generateCreateTableSql(design);
  const database = await openUserDatabase();
  await database.execAsync("PRAGMA foreign_keys = ON;");

  await database.execAsync(
    "CREATE TABLE IF NOT EXISTS " +
      quoteIdentifier(INTERNAL_META_TABLE) +
      " (key TEXT PRIMARY KEY, value TEXT NOT NULL);",
  );

  const existingTables = await getPhysicalUserTableNames(database);
  const storedSchema = await database.getFirstAsync(
    "SELECT value FROM " +
      quoteIdentifier(INTERNAL_META_TABLE) +
      " WHERE key = 'applied_schema';",
  );

  if (!storedSchema && existingTables.length > 0) {
    throw new Error(
      "This database already contains tables but has no saved schema history. To protect its data, ZEDX will not overwrite it.",
    );
  }

  if (storedSchema) {
    let previousDesign;
    try {
      previousDesign = normalizeDatabaseDesign(JSON.parse(storedSchema.value));
    } catch {
      throw new Error(
        "The saved schema history could not be read. No changes were made to your database.",
      );
    }

    await assertPhysicalSchemaMatches(database, previousDesign);

    const rowCounts = {};
    for (const table of previousDesign.tables) {
      const row = await database.getFirstAsync(
        "SELECT COUNT(*) AS count FROM " + quoteIdentifier(table.name) + ";",
      );
      rowCounts[table.name] = Number(row?.count ?? 0);
    }

    const plan = planDatabaseSchemaChanges(previousDesign, design, rowCounts);

    await database.withTransactionAsync(async () => {
      for (const addition of plan.addedColumns) {
        await database.execAsync(
          createAddColumnStatement(addition.table, addition.column),
        );
      }

      await database.execAsync(generatedSql);
      await database.runAsync(
        "INSERT OR REPLACE INTO " +
          quoteIdentifier(INTERNAL_META_TABLE) +
          " (key, value) VALUES ('applied_schema', ?);",
        JSON.stringify(design),
      );
    });
  } else {
    await database.withTransactionAsync(async () => {
      await database.execAsync(generatedSql);
      await database.runAsync(
        "INSERT OR REPLACE INTO " +
          quoteIdentifier(INTERNAL_META_TABLE) +
          " (key, value) VALUES ('applied_schema', ?);",
        JSON.stringify(design),
      );
    });
  }

  await AsyncStorage.setItem(
    USER_SQL_DATABASE_MARKER,
    JSON.stringify({
      name: design.name.trim() || "My Database",
      createdAt: new Date().toISOString(),
      version: 1,
    }),
  );

  return getUserSqlDatabaseState();
}

export async function runSqlStudioQuery(source, databaseKind = "sample") {
  const sql = validateSqlStatement(source);
  const database = await openSqlStudioDatabase(databaseKind);
  const statement = await database.prepareAsync(sql);
  const startedAt = Date.now();

  try {
    const columns = await statement.getColumnNamesAsync();
    const execution = await statement.executeAsync();
    const rows = [];

    if (columns.length) {
      for await (const row of execution) {
        rows.push(row);
        if (rows.length > SQL_STUDIO_RESULT_LIMIT) break;
      }
    }

    const truncated = rows.length > SQL_STUDIO_RESULT_LIMIT;
    const elapsedMs = Date.now() - startedAt;

    return {
      columns,
      rows: truncated ? rows.slice(0, SQL_STUDIO_RESULT_LIMIT) : rows,
      returnedRows: truncated ? SQL_STUDIO_RESULT_LIMIT : rows.length,
      truncated,
      changes: Number(execution.changes ?? 0),
      lastInsertRowId: Number(execution.lastInsertRowId ?? 0),
      elapsedMs,
      tables: await getSqlStudioTables(databaseKind),
    };
  } finally {
    await statement.finalizeAsync();
  }
}

export async function resetSqlStudioDatabase() {
  if (sampleDatabasePromise) {
    const database = await sampleDatabasePromise;
    await database.closeAsync();
    sampleDatabasePromise = null;
  }

  await SQLite.deleteDatabaseAsync(SQL_STUDIO_DATABASE);
  await openSampleDatabase();
  return getSqlStudioTables("sample");
}
