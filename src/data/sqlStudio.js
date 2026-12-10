import * as SQLite from "expo-sqlite";
import { validateSqlStatement } from "./sqlValidation";

export const SQL_STUDIO_DATABASE = "zedx-sql-studio.db";
export const SQL_STUDIO_RESULT_LIMIT = 100;

let databasePromise = null;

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

export async function openSqlStudioDatabase() {
  if (!databasePromise) {
    databasePromise = (async () => {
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
      databasePromise = null;
      throw error;
    });
  }

  return databasePromise;
}

export async function getSqlStudioTables() {
  const database = await openSqlStudioDatabase();
  const rows = await database.getAllAsync(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name;",
  );
  return rows.map((row) => row.name);
}

export async function runSqlStudioQuery(source) {
  const sql = validateSqlStatement(source);
  const database = await openSqlStudioDatabase();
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
      tables: await getSqlStudioTables(),
    };
  } finally {
    await statement.finalizeAsync();
  }
}

export async function resetSqlStudioDatabase() {
  if (databasePromise) {
    const database = await databasePromise;
    await database.closeAsync();
    databasePromise = null;
  }

  await SQLite.deleteDatabaseAsync(SQL_STUDIO_DATABASE);
  await openSqlStudioDatabase();
  return getSqlStudioTables();
}
