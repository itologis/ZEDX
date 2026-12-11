// Shared helpers for the Visual Lab spike.
window.VL = (() => {
  const escapeCode = (value) =>
    String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"');

  const codeString = (value) => `"${escapeCode(value)}"`;

  const codeList = (items) => `[${items.map(codeString).join(", ")}]`;

  const pyOne = (value) =>
    `'${String(value).replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;

  const pyRepr = (items) => `[${items.map(pyOne).join(", ")}]`;

  const jsRepr = (items) => `[ ${items.map(pyOne).join(", ")} ]`;

  // A hand holds one value. state: own | borrow | ref | copy | none.
  const hand = (label, varName, state, note, text = "", tag = "", tagKind = "") => ({
    label,
    varName,
    state,
    note,
    text,
    tag,
    tagKind,
  });

  const ARROWS = {
    move: { glyph: "→", label: "move" },
    borrow: { glyph: "&", label: "loan" },
    clone: { glyph: "⧉", label: "copy" },
    blocked: { glyph: "✕", label: "blocked" },
    same: { glyph: "≡", label: "same object" },
    copy: { glyph: "⧉", label: "new copy" },
    rebind: { glyph: "↪", label: "rebind" },
    pass: { glyph: "→", label: "pass ref" },
    none: { glyph: "·", label: "" },
  };

  const valueField = {
    key: "value",
    label: "The value",
    kind: "text",
    max: 16,
    hint: "The text inside the String or list.",
    default: "Ryuu",
  };

  const nameField = (key, label, hint, fallback) => ({
    key,
    label,
    kind: "name",
    max: 12,
    hint,
    default: fallback,
  });

  return {
    codeString,
    codeList,
    pyRepr,
    jsRepr,
    hand,
    ARROWS,
    valueField,
    nameField,
  };
})();
