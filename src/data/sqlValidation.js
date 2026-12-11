export function countSqlStatements(source) {
  let quote = null;
  let lineComment = false;
  let blockComment = false;
  let hasContent = false;
  let count = 0;

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];

    if (lineComment) {
      if (char === "\n") lineComment = false;
      continue;
    }

    if (blockComment) {
      if (char === "*" && next === "/") {
        blockComment = false;
        index += 1;
      }
      continue;
    }

    if (quote) {
      const closing = quote === "[" ? "]" : quote;
      if (char === closing) {
        if (next === closing && quote !== "[") index += 1;
        else quote = null;
      }
      continue;
    }

    if (char === "-" && next === "-") {
      lineComment = true;
      index += 1;
      continue;
    }

    if (char === "/" && next === "*") {
      blockComment = true;
      index += 1;
      continue;
    }

    if (char === "'" || char === '"' || char === "\`" || char === "[") {
      quote = char;
      hasContent = true;
      continue;
    }

    if (char === ";") {
      if (hasContent) count += 1;
      hasContent = false;
      continue;
    }

    if (!/\s/.test(char)) hasContent = true;
  }

  return count + (hasContent ? 1 : 0);
}

function removeSqlComments(source) {
  let result = "";
  let quote = null;
  let lineComment = false;
  let blockComment = false;

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];

    if (lineComment) {
      if (char === "\n") {
        lineComment = false;
        result += "\n";
      }
      continue;
    }

    if (blockComment) {
      if (char === "*" && next === "/") {
        blockComment = false;
        result += "  ";
        index += 1;
      } else {
        result += char === "\n" ? "\n" : " ";
      }
      continue;
    }

    if (quote) {
      result += char;
      const closing = quote === "[" ? "]" : quote;
      if (char === closing) {
        if (next === closing && quote !== "[") {
          result += next;
          index += 1;
        } else {
          quote = null;
        }
      }
      continue;
    }

    if (char === "-" && next === "-") {
      lineComment = true;
      result += "  ";
      index += 1;
      continue;
    }

    if (char === "/" && next === "*") {
      blockComment = true;
      result += "  ";
      index += 1;
      continue;
    }

    if (char === "'" || char === '"' || char === "\`" || char === "[") {
      quote = char;
    }
    result += char;
  }

  return result;
}

export function validateSqlStatement(source) {
  const sql = String(source ?? "").trim();

  if (!sql) throw new Error("Write a SQL statement before running it.");
  if (sql.length > 20000) {
    throw new Error("This query is too long. Keep it under 20,000 characters.");
  }
  const statementCount = countSqlStatements(sql);
  if (statementCount === 0) {
    throw new Error("Write a SQL statement before running it.");
  }
  if (statementCount > 1) {
    throw new Error("Run one SQL statement at a time. You can keep the final semicolon.");
  }

  const normalized = removeSqlComments(sql).trim();

  if (/^(ATTACH|DETACH)\b/i.test(normalized)) {
    throw new Error("Attaching external database files is disabled in this local learning workspace.");
  }

  if (/^(BEGIN|COMMIT|END|ROLLBACK|SAVEPOINT|RELEASE)\b/i.test(normalized)) {
    throw new Error("Transaction-control commands are managed by the workspace. Run one data statement at a time.");
  }

  if (/^VACUUM\s+INTO\b/i.test(normalized) || /\bload_extension\s*\(/i.test(normalized)) {
    throw new Error("Loading extensions or writing database files outside this workspace is disabled.");
  }

  if (/^PRAGMA\s+(writable_schema|journal_mode|locking_mode|temp_store_directory|foreign_keys|defer_foreign_keys|ignore_check_constraints)\b/i.test(normalized)) {
    throw new Error("This PRAGMA changes database-level settings and is managed by the learning workspace.");
  }

  return sql;
}
