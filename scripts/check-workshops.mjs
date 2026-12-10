import assert from "node:assert/strict";

import {
  countSqlStatements,
  validateSqlStatement,
} from "../src/data/sqlValidation.js";

const cases = [
  ["single SELECT", "SELECT * FROM students;", 1],
  ["semicolon inside a string", "SELECT 'one;two' AS value;", 1],
  ["escaped quote and semicolon", "SELECT 'it''s; fine' AS value;", 1],
  ["line comments", "-- heading\nSELECT 1; -- trailing note\n", 1],
  ["block comments", "/* note; still a comment */ SELECT 1;", 1],
  ["multiple statements", "SELECT 1; SELECT 2;", 2],
  ["empty statement before query", "; SELECT 1;", 1],
];

for (const [label, sql, expected] of cases) {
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
  () => validateSqlStatement("BEGIN TRANSACTION;"),
  /managed by the workspace/i,
);
assert.throws(
  () => validateSqlStatement(""),
  /Write a SQL statement/i,
);
assert.throws(
  () => validateSqlStatement("-- only a comment\\n/* no SQL */"),
  /Write a SQL statement/i,
);

console.log("Workshop SQL validation passed: statement counting, comments, quoting, and safety guards.");
