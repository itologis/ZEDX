import assert from "node:assert/strict";

import {
  countSqlStatements,
  validateSqlStatement,
} from "../src/data/sqlValidation.js";
import {
  countDatabaseRelationships,
  createDefaultDatabaseDesign,
  generateCreateTableSql,
  planDatabaseSchemaChanges,
} from "../src/data/databaseDesigner.js";
import {
  createDefaultFileSystem,
  resolveTerminalPath,
  runTerminalCommand,
  TERMINAL_HOME,
} from "../src/data/terminalPlayground.js";

const sqlCases = [
  ["single SELECT", "SELECT * FROM students;", 1],
  ["semicolon inside a string", "SELECT 'one;two' AS value;", 1],
  ["escaped quote and semicolon", "SELECT 'it''s; fine' AS value;", 1],
  ["line comments", "-- heading\nSELECT 1; -- trailing note\n", 1],
  ["block comments", "/* note; still a comment */ SELECT 1;", 1],
  ["multiple statements", "SELECT 1; SELECT 2;", 2],
  ["empty statement before query", "; SELECT 1;", 1],
];

for (const [label, sql, expected] of sqlCases) {
  assert.equal(countSqlStatements(sql), expected, label);
}

assert.equal(
  validateSqlStatement("SELECT name FROM students;"),
  "SELECT name FROM students;",
);

assert.throws(
  () => validateSqlStatement("SELECT 1; DELETE FROM students;"),
  /one SQL statement/i,
);
assert.throws(
  () => validateSqlStatement("ATTACH DATABASE '/tmp/outside.db' AS outside;"),
  /external database files/i,
);
assert.throws(
  () => validateSqlStatement("-- comment\nPRAGMA journal_mode = WAL;"),
  /database-level settings/i,
);
assert.throws(
  () => validateSqlStatement("PRAGMA foreign_keys = OFF;"),
  /managed by the learning workspace/i,
);
assert.throws(
  () => validateSqlStatement("BEGIN TRANSACTION;"),
  /managed by the workspace/i,
);
assert.throws(
  () => validateSqlStatement(""),
  /Write a SQL statement/i,
);
assert.throws(
  () => validateSqlStatement("-- only a comment\n/* no SQL */"),
  /Write a SQL statement/i,
);

const defaultDesign = createDefaultDatabaseDesign();
const schemaSql = generateCreateTableSql(defaultDesign);
assert.match(schemaSql, /CREATE TABLE IF NOT EXISTS "students"/);
assert.match(schemaSql, /REFERENCES "students"\("id"\)/);
assert.match(schemaSql, /REFERENCES "courses"\("id"\)/);
assert.equal(countDatabaseRelationships(defaultDesign), 2);

const invalidDesign = createDefaultDatabaseDesign();
invalidDesign.tables[0].name = "students; DROP TABLE courses";
assert.throws(() => generateCreateTableSql(invalidDesign), /valid table name/i);

const duplicateColumnDesign = createDefaultDatabaseDesign();
duplicateColumnDesign.tables[0].columns.push({
  id: "duplicate",
  name: "name",
  type: "TEXT",
});
assert.throws(() => generateCreateTableSql(duplicateColumnDesign), /appears more than once/i);

const additiveDesign = createDefaultDatabaseDesign();
additiveDesign.tables[0].columns.push({
  id: "students-nickname",
  name: "nickname",
  type: "TEXT",
});
additiveDesign.tables.push({
  id: "table-logs",
  name: "activity_logs",
  columns: [
    { id: "logs-id", name: "id", type: "INTEGER", primaryKey: true },
    { id: "logs-message", name: "message", type: "TEXT", notNull: true },
  ],
});
const additivePlan = planDatabaseSchemaChanges(defaultDesign, additiveDesign, {
  students: 5,
  courses: 4,
  enrollments: 8,
});
assert.equal(additivePlan.addedTables.length, 1);
assert.equal(additivePlan.addedColumns.length, 1);
assert.equal(additivePlan.addedColumns[0].column.name, "nickname");

const removedColumnDesign = createDefaultDatabaseDesign();
removedColumnDesign.tables[0].columns =
  removedColumnDesign.tables[0].columns.filter((column) => column.name !== "email");
assert.throws(
  () => planDatabaseSchemaChanges(defaultDesign, removedColumnDesign),
  /blocked to protect saved records/i,
);

const changedTypeDesign = createDefaultDatabaseDesign();
changedTypeDesign.tables[0].columns[1].type = "BLOB";
assert.throws(
  () => planDatabaseSchemaChanges(defaultDesign, changedTypeDesign),
  /requires a table migration/i,
);

const requiredAdditionDesign = createDefaultDatabaseDesign();
requiredAdditionDesign.tables[0].columns.push({
  id: "students-status",
  name: "status",
  type: "TEXT",
  notNull: true,
});
assert.throws(
  () => planDatabaseSchemaChanges(defaultDesign, requiredAdditionDesign, { students: 5 }),
  /already contains rows/i,
);

const uniqueAdditionDesign = createDefaultDatabaseDesign();
uniqueAdditionDesign.tables[0].columns.push({
  id: "students-code",
  name: "student_code",
  type: "TEXT",
  unique: true,
});
assert.throws(
  () => planDatabaseSchemaChanges(defaultDesign, uniqueAdditionDesign, { students: 5 }),
  /PRIMARY KEY or UNIQUE/i,
);

let fileSystem = createDefaultFileSystem();
assert.equal(resolveTerminalPath("../projects", TERMINAL_HOME), "/home/projects");
assert.equal(
  runTerminalCommand("pwd", TERMINAL_HOME, fileSystem).output,
  TERMINAL_HOME,
);

const fastfetchResult = runTerminalCommand("fastfetch", TERMINAL_HOME, fileSystem);
assert.match(fastfetchResult.output, /OS: ZEDX Learning Sandbox 1\.0/);
assert.match(fastfetchResult.output, /Shell: zedx-shell \(simulated\)/);
assert.match(fastfetchResult.output, /Device access: disabled/);

const terminalHelp = runTerminalCommand("help", TERMINAL_HOME, fileSystem).output;
assert.match(terminalHelp, /fastfetch/);
assert.doesNotMatch(terminalHelp, /\bryuu\b/i);

const ryuuResult = runTerminalCommand("ryuu", TERMINAL_HOME, fileSystem);
assert.equal(ryuuResult.output, "");
assert.equal(ryuuResult.animationFrames.length, 5);
assert.match(ryuuResult.animationFrames.at(-1), /RYUU HAS AWAKENED/);
assert.match(runTerminalCommand("ls", TERMINAL_HOME, fileSystem).output, /README\.md/);
assert.match(runTerminalCommand("tree", TERMINAL_HOME, fileSystem).output, /projects\//);

let result = runTerminalCommand("mkdir sandbox", TERMINAL_HOME, fileSystem);
fileSystem = result.fileSystem;
assert.equal(result.output, "");
assert.equal(fileSystem[TERMINAL_HOME + "/sandbox"].type, "dir");

result = runTerminalCommand('echo "hello world" > notes/welcome.txt', TERMINAL_HOME, fileSystem);
fileSystem = result.fileSystem;
assert.equal(fileSystem[TERMINAL_HOME + "/notes/welcome.txt"].content, "hello world\n");

result = runTerminalCommand("echo test > missing/file.txt", TERMINAL_HOME, fileSystem);
assert.match(result.output, /parent directory does not exist/i);

result = runTerminalCommand("cd notes", TERMINAL_HOME, fileSystem);
const protectedDirectory = runTerminalCommand("rmdir .", result.cwd, fileSystem);
assert.match(protectedDirectory.output, /current working directory/i);
assert.equal(protectedDirectory.fileSystem[TERMINAL_HOME + "/notes"].type, "dir");

result = runTerminalCommand("cat notes/welcome.txt", TERMINAL_HOME, fileSystem);
assert.equal(result.output, "hello world\n");

result = runTerminalCommand("cd projects", TERMINAL_HOME, fileSystem);
assert.equal(result.cwd, TERMINAL_HOME + "/projects");

result = runTerminalCommand("cd ..", result.cwd, fileSystem);
assert.equal(result.cwd, TERMINAL_HOME);

result = runTerminalCommand("touch ../../outside.txt", TERMINAL_HOME, fileSystem);
assert.match(result.output, /Permission denied/);
assert.equal(result.fileSystem["/outside.txt"], undefined);

result = runTerminalCommand("rm notes/welcome.txt", TERMINAL_HOME, fileSystem);
fileSystem = result.fileSystem;
assert.equal(fileSystem[TERMINAL_HOME + "/notes/welcome.txt"], undefined);

result = runTerminalCommand("rmdir notes", TERMINAL_HOME, fileSystem);
fileSystem = result.fileSystem;
assert.equal(fileSystem[TERMINAL_HOME + "/notes"], undefined);

console.log("Workshop checks passed: SQL validation, safe schema changes, schema generation, and isolated terminal commands.");
