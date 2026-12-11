export const DATABASE_DESIGN_STORAGE_KEY = "zedx_database_designer_v1";

export const COLUMN_TYPES = ["INTEGER", "TEXT", "REAL", "BLOB"];

export const DEFAULT_DATABASE_DESIGN = {
  name: "Campus",
  tables: [
    {
      id: "table-students",
      name: "students",
      columns: [
        { id: "students-id", name: "id", type: "INTEGER", primaryKey: true },
        { id: "students-name", name: "name", type: "TEXT", notNull: true },
        { id: "students-email", name: "email", type: "TEXT", unique: true },
      ],
    },
    {
      id: "table-courses",
      name: "courses",
      columns: [
        { id: "courses-id", name: "id", type: "INTEGER", primaryKey: true },
        { id: "courses-title", name: "title", type: "TEXT", notNull: true },
        { id: "courses-level", name: "level", type: "TEXT", notNull: true },
      ],
    },
    {
      id: "table-enrollments",
      name: "enrollments",
      columns: [
        { id: "enrollments-id", name: "id", type: "INTEGER", primaryKey: true },
        {
          id: "enrollments-student",
          name: "student_id",
          type: "INTEGER",
          notNull: true,
          references: "students.id",
        },
        {
          id: "enrollments-course",
          name: "course_id",
          type: "INTEGER",
          notNull: true,
          references: "courses.id",
        },
        { id: "enrollments-grade", name: "grade", type: "REAL" },
      ],
    },
  ],
};

const makeId = (prefix) => prefix + "-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);

export function createDefaultDatabaseDesign() {
  return JSON.parse(JSON.stringify(DEFAULT_DATABASE_DESIGN));
}

export function normalizeDatabaseDesign(value) {
  if (!value || typeof value !== "object" || !Array.isArray(value.tables)) {
    return createDefaultDatabaseDesign();
  }

  return {
    name: typeof value.name === "string" ? value.name : "Untitled database",
    tables: value.tables.map((table, tableIndex) => ({
      id: typeof table.id === "string" ? table.id : makeId("table"),
      name: typeof table.name === "string" ? table.name : "table_" + (tableIndex + 1),
      columns: Array.isArray(table.columns)
        ? table.columns.map((column, columnIndex) => ({
            id: typeof column.id === "string" ? column.id : makeId("column"),
            name: typeof column.name === "string" ? column.name : "column_" + (columnIndex + 1),
            type: COLUMN_TYPES.includes(column.type) ? column.type : "TEXT",
            primaryKey: Boolean(column.primaryKey),
            notNull: Boolean(column.notNull),
            unique: Boolean(column.unique),
            references: typeof column.references === "string" ? column.references : "",
          }))
        : [],
    })),
  };
}

const isIdentifier = (value) => /^[A-Za-z_][A-Za-z0-9_]*$/.test(value);
const quoteIdentifier = (value) => '"' + value.replaceAll('"', '""') + '"';

export function generateCreateTableSql(design) {
  const normalized = normalizeDatabaseDesign(design);
  const tables = normalized.tables;

  if (tables.length === 0) {
    throw new Error("Add at least one table before generating SQL.");
  }

  const tableNames = new Set();

  for (const table of tables) {
    if (!isIdentifier(table.name)) {
      throw new Error('"' + table.name + '" is not a valid table name. Use letters, numbers, and underscores; start with a letter or underscore.');
    }

    const normalizedName = table.name.toLowerCase();
    if (tableNames.has(normalizedName)) {
      throw new Error('The table name "' + table.name + '" is used more than once.');
    }
    tableNames.add(normalizedName);

    if (table.columns.length === 0) {
      throw new Error('The "' + table.name + '" table needs at least one column.');
    }

    const columnNames = new Set();
    let primaryKeyCount = 0;

    for (const column of table.columns) {
      if (!isIdentifier(column.name)) {
        throw new Error('"' + column.name + '" is not a valid column name in "' + table.name + '".');
      }

      const normalizedColumnName = column.name.toLowerCase();
      if (columnNames.has(normalizedColumnName)) {
        throw new Error('The column "' + column.name + '" appears more than once in "' + table.name + '".');
      }
      columnNames.add(normalizedColumnName);

      if (!COLUMN_TYPES.includes(column.type)) {
        throw new Error('Choose a supported data type for "' + column.name + '".');
      }

      if (column.primaryKey) primaryKeyCount += 1;
    }

    if (primaryKeyCount > 1) {
      throw new Error('"' + table.name + '" has more than one primary key. This designer supports one primary-key column per table.');
    }
  }

  const statements = tables.map((table) => {
    const definitions = table.columns.map((column) => {
      let definition = "  " + quoteIdentifier(column.name) + " " + column.type;

      if (column.primaryKey) definition += " PRIMARY KEY";
      else if (column.notNull) definition += " NOT NULL";

      if (column.unique && !column.primaryKey) definition += " UNIQUE";

      if (column.references.trim()) {
        const parts = column.references.trim().split(".");
        if (parts.length !== 2 || !parts.every(isIdentifier)) {
          throw new Error('The reference for "' + table.name + "." + column.name + '" must use table.column format.');
        }

        const targetTable = tables.find((item) => item.name.toLowerCase() === parts[0].toLowerCase());
        const targetColumn = targetTable?.columns.find(
          (item) => item.name.toLowerCase() === parts[1].toLowerCase(),
        );

        if (!targetTable || !targetColumn) {
          throw new Error('The reference "' + column.references + '" does not match an existing table and column.');
        }

        if (!targetColumn.primaryKey && !targetColumn.unique) {
          throw new Error('The referenced column "' + column.references + '" should be a primary key or unique.');
        }

        definition += " REFERENCES " + quoteIdentifier(targetTable.name) + "(" + quoteIdentifier(targetColumn.name) + ")";
      }

      return definition;
    });

    return "CREATE TABLE IF NOT EXISTS " + quoteIdentifier(table.name) + " (\n" +
      definitions.join(",\n") +
      "\n);";
  });

  return "PRAGMA foreign_keys = ON;\n\n" + statements.join("\n\n");
}

export function countDatabaseRelationships(design) {
  return normalizeDatabaseDesign(design).tables.reduce(
    (total, table) => total + table.columns.filter((column) => column.references.trim()).length,
    0,
  );
}


export function planDatabaseSchemaChanges(previousSource, nextSource, rowCounts = {}) {
  const previous = normalizeDatabaseDesign(previousSource);
  const next = normalizeDatabaseDesign(nextSource);

  // Validate every new identifier, type, and relationship before planning DDL.
  generateCreateTableSql(next);

  const nextTables = new Map(next.tables.map((table) => [table.name, table]));
  const addedTables = next.tables.filter(
    (table) => !previous.tables.some((item) => item.name === table.name),
  );
  const addedColumns = [];

  for (const oldTable of previous.tables) {
    const nextTable = nextTables.get(oldTable.name);

    if (!nextTable) {
      throw new Error(
        'Removing or renaming the "' + oldTable.name + '" table is blocked because it may contain saved data. Keep the table or create a separate database.',
      );
    }

    for (const oldColumn of oldTable.columns) {
      const nextColumn = nextTable.columns.find(
        (column) => column.name === oldColumn.name,
      );

      if (!nextColumn) {
        throw new Error(
          'Removing or renaming "' + oldTable.name + "." + oldColumn.name + '" is blocked to protect saved records.',
        );
      }

      const fields = ["type", "primaryKey", "notNull", "unique", "references"];
      const changedField = fields.find(
        (field) => (oldColumn[field] || false) !== (nextColumn[field] || false),
      );

      if (changedField) {
        throw new Error(
          'Changing "' + oldTable.name + "." + oldColumn.name + '" (' + changedField + ') requires a table migration. Existing data was not changed.',
        );
      }
    }

    const oldColumnNames = new Set(oldTable.columns.map((column) => column.name));
    const added = nextTable.columns.filter(
      (column) => !oldColumnNames.has(column.name),
    );

    for (const column of added) {
      if (column.primaryKey || column.unique) {
        throw new Error(
          'The new "' + column.name + '" column cannot be added with PRIMARY KEY or UNIQUE through a safe additive migration.',
        );
      }

      if (column.notNull && Number(rowCounts[oldTable.name] || 0) > 0) {
        throw new Error(
          'The new "' + column.name + '" column is NOT NULL, but "' + oldTable.name + '" already contains rows. Make it nullable first to preserve existing records.',
        );
      }

      addedColumns.push({ table: nextTable, column });
    }
  }

  return { addedTables, addedColumns };
}
