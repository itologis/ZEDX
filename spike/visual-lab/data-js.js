// JavaScript track: references, shallow copies, and const bindings.
window.JS_LANG = (() => {
  const { codeString, codeList, jsRepr, hand, valueField, nameField } = window.VL;

  const aField = nameField("aName", "First name", "The name that starts with the array.", "a");
  const bField = nameField("bName", "Second name", "The name that aliases or copies it.", "b");
  const fnField = nameField("fn", "Function name", "The function that receives the array.", "greet");

  const patterns = [
    {
      key: "alias",
      tab: "Share it",
      term: "alias",
      fields: [valueField, aField, bField],
      build({ value, aName, bName }) {
        const token = codeList([value]);
        const changed = codeList([value, "!"]);
        const code = [
          `const ${aName} = ${token};`,
          `const ${bName} = ${aName};`,
          `${bName}.push(${codeString("!")});`,
          `console.log(${aName});`,
        ];

        const steps = [
          {
            line: 1,
            frame: "module",
            phase: "Created",
            hands: [
              hand("A", aName, "ref", "points at the array", token),
              hand("B", bName, "none", "no name yet"),
            ],
            arrow: "none",
            output: [],
            caption: `${aName} points at a new array.`,
            why: "The array literal creates one array object. const binds the name to it.",
          },
          {
            line: 2,
            frame: "module",
            phase: "Aliased",
            hands: [
              hand("A", aName, "ref", "points at the array", token, "same array", "cool"),
              hand("B", bName, "ref", "same array", token, "same array", "cool"),
            ],
            arrow: "same",
            output: [],
            caption: `${bName} = ${aName} does not copy. Both names point at the same array.`,
            why: "Assignment copies the reference, not the array. There is still one array.",
          },
          {
            line: 3,
            frame: "module",
            phase: "Mutated through B",
            hands: [
              hand("A", aName, "ref", "sees the change", changed, "same array", "cool"),
              hand("B", bName, "ref", "changed the array", changed, "same array", "cool"),
            ],
            arrow: "same",
            output: [],
            caption: `${bName}.push changes the one shared array.`,
            why: "push mutates the array in place. Both names see the change because there is only one array.",
          },
          {
            line: 4,
            frame: "module",
            phase: "A sees it",
            hands: [
              hand("A", aName, "ref", "sees the change", changed, "same array", "cool"),
              hand("B", bName, "ref", "changed the array", changed, "same array", "cool"),
            ],
            arrow: "same",
            output: [jsRepr([value, "!"])],
            caption: `${aName} sees the change too. There was only one array.`,
            why: "Reading through either name reaches the same object.",
          },
        ];

        return {
          code,
          steps,
          takeaway:
            "Assignment copies the reference. Mutating the array through one name changes what both names see.",
        };
      },
    },
    {
      key: "spread",
      tab: "Photocopy it",
      term: "copy",
      fields: [valueField, aField, bField],
      build({ value, aName, bName }) {
        const token = codeList([value]);
        const changed = codeList([value, "!"]);
        const code = [
          `const ${aName} = ${token};`,
          `const ${bName} = [...${aName}];`,
          `${bName}.push(${codeString("!")});`,
          `console.log(${aName});`,
          `console.log(${bName});`,
        ];

        const steps = [
          {
            line: 1,
            frame: "module",
            phase: "Created",
            hands: [
              hand("A", aName, "ref", "points at the array", token),
              hand("B", bName, "none", "no name yet"),
            ],
            arrow: "none",
            output: [],
            caption: `${aName} points at a new array.`,
            why: "The array literal creates one array object. const binds the name to it.",
          },
          {
            line: 2,
            frame: "module",
            phase: "Shallow copy",
            hands: [
              hand("A", aName, "ref", "keeps the original", token),
              hand("B", bName, "copy", "owns a new array", token, "copy", "cool"),
            ],
            arrow: "copy",
            output: [],
            caption: `[...${aName}] makes a new array. ${bName} points at the copy.`,
            why: "The spread creates a new top-level array. Nested objects would still be shared; this is a shallow copy.",
          },
          {
            line: 3,
            frame: "module",
            phase: "Only B changes",
            hands: [
              hand("A", aName, "ref", "keeps the original", token),
              hand("B", bName, "copy", "changed the copy", changed, "copy", "cool"),
            ],
            arrow: "copy",
            output: [],
            caption: `${bName}.push changes only ${bName}'s array.`,
            why: "Mutating the copy does not touch the original. They are separate top-level arrays.",
          },
          {
            line: 4,
            frame: "module",
            phase: "A is unchanged",
            hands: [
              hand("A", aName, "ref", "keeps the original", token),
              hand("B", bName, "copy", "changed the copy", changed, "copy", "cool"),
            ],
            arrow: "copy",
            output: [jsRepr([value])],
            caption: `${aName} is unchanged.`,
            why: "The copy took the change; the original did not.",
          },
          {
            line: 5,
            frame: "module",
            phase: "B has the change",
            hands: [
              hand("A", aName, "ref", "keeps the original", token),
              hand("B", bName, "copy", "changed the copy", changed, "copy", "cool"),
            ],
            arrow: "copy",
            output: [jsRepr([value]), jsRepr([value, "!"])],
            caption: `${bName} has the extra item.`,
            why: "A shallow copy has independent top-level items. Nested objects are a different story.",
          },
        ];

        return {
          code,
          steps,
          takeaway:
            "The spread makes a shallow copy. Top-level changes stay separate; nested objects can still be shared.",
        };
      },
    },
    {
      key: "mutate",
      tab: "Mutate it",
      term: "mutate",
      fields: [valueField, aField, fnField],
      build({ value, aName, fn }) {
        const token = codeList([value]);
        const changed = codeList([value, "!"]);
        const code = [
          `function ${fn}(name) {`,
          `  name.push(${codeString("!")});`,
          "}",
          "",
          `const ${aName} = ${token};`,
          `${fn}(${aName});`,
          `console.log(${aName});`,
        ];

        const steps = [
          {
            line: 5,
            frame: "module",
            phase: "Created",
            hands: [
              hand("MAIN", aName, "ref", "points at the array", token),
              hand("GREET", "name", "none", "not called yet"),
            ],
            arrow: "none",
            output: [],
            caption: `${aName} points at a new array.`,
            why: "The array literal creates one array object. const binds the name to it.",
          },
          {
            line: 6,
            frame: "module → greet()",
            phase: "Same array passed",
            hands: [
              hand("MAIN", aName, "ref", "still points at it", token, "same array", "cool"),
              hand("GREET", "name", "ref", "same array", token, "same array", "cool"),
            ],
            arrow: "pass",
            output: [],
            caption: `${fn}(${aName}) passes the same array, not a copy.`,
            why: "JS passes objects by reference. The parameter name points at the same array as the caller's name.",
          },
          {
            line: 2,
            frame: "module → greet()",
            phase: "Mutated inside",
            hands: [
              hand("MAIN", aName, "ref", "will see it", changed, "same array", "cool"),
              hand("GREET", "name", "ref", "changed the array", changed, "same array", "cool"),
            ],
            arrow: "same",
            output: [],
            caption: "name.push changes the shared array.",
            why: "push mutates the array in place. Both names see it because there is one array.",
          },
          {
            line: 7,
            frame: "module",
            phase: "A sees it",
            hands: [
              hand("MAIN", aName, "ref", "sees the change", changed, "same array", "cool"),
              hand("GREET", "name", "none", "function ended"),
            ],
            arrow: "none",
            output: [jsRepr([value, "!"])],
            caption: `${aName} sees the change after ${fn} returns.`,
            why: "The function did not return a new array; it changed the one it was given.",
          },
        ];

        return {
          code,
          steps,
          takeaway:
            "Passing an array passes the reference. A function that mutates it changes the caller's array too.",
        };
      },
    },
    {
      key: "const",
      tab: "Const lock",
      term: "const",
      fields: [valueField, aField, bField],
      build({ value, aName, bName }) {
        const token = codeList([value]);
        const changed = codeList([value, "!"]);
        const fresh = codeList(["Miku"]);
        const code = [
          `const ${aName} = ${token};`,
          `const ${bName} = ${aName};`,
          `${bName}.push(${codeString("!")});`,
          `console.log(${bName});`,
          `${aName} = ${fresh};  // rejected`,
        ];

        const steps = [
          {
            line: 1,
            frame: "module",
            phase: "Created",
            hands: [
              hand("A", aName, "ref", "points at the array", token),
              hand("B", bName, "none", "no name yet"),
            ],
            arrow: "none",
            output: [],
            caption: `${aName} points at a new array. const locks the name.`,
            why: "const prevents reassigning this binding. The array itself is still mutable.",
          },
          {
            line: 2,
            frame: "module",
            phase: "Aliased",
            hands: [
              hand("A", aName, "ref", "points at the array", token, "const", "cool"),
              hand("B", bName, "ref", "same array", token, "same array", "cool"),
            ],
            arrow: "same",
            output: [],
            caption: `${bName} = ${aName} points at the same array.`,
            why: "Assignment copies the reference. Both names point at one array.",
          },
          {
            line: 3,
            frame: "module",
            phase: "Mutation allowed",
            hands: [
              hand("A", aName, "ref", "sees the change", changed, "const", "cool"),
              hand("B", bName, "ref", "changed the array", changed, "same array", "cool"),
            ],
            arrow: "same",
            output: [],
            caption: `${bName}.push is allowed. const does not freeze the array.`,
            why: "const locks the binding, not the contents. Mutating the array is still legal.",
          },
          {
            line: 4,
            frame: "module",
            phase: "Printed",
            hands: [
              hand("A", aName, "ref", "sees the change", changed, "const", "cool"),
              hand("B", bName, "ref", "changed the array", changed, "same array", "cool"),
            ],
            arrow: "same",
            output: [jsRepr([value, "!"])],
            caption: `${bName} prints the shared array.`,
            why: "The push changed the array; the print sees it.",
          },
          {
            line: 5,
            frame: "module",
            phase: "Runtime rejects it",
            hands: [
              hand("A", aName, "ref", "cannot be rebound", token, "const lock", "warn"),
              hand("B", bName, "ref", "still points at it", changed, "same array", "cool"),
            ],
            arrow: "blocked",
            output: [jsRepr([value, "!"])],
            caption: `${aName} = ${fresh} is rejected: const locks the name.`,
            why: "const prevents reassigning the binding. It does not make the array immutable; push still works.",
            error: {
              label: "JavaScript rejects this line",
              code: `${aName} = ${fresh};`,
              message: "TypeError: Assignment to constant variable. The binding is locked, not the array.",
            },
          },
        ];

        return {
          code,
          steps,
          takeaway:
            "const locks the binding, not the array. You can mutate the contents, but you cannot point the name at a new array.",
        };
      },
    },
  ];

  return {
    key: "javascript",
    chip: "JS",
    file: "main.js",
    kicker: "JavaScript / References",
    title: "Who sees the change?",
    lede: "An array is a shared notebook. Names point at it. Some operations mutate it; some make a new one.",
    reserved: [
      "const", "let", "var", "function", "return", "true", "false", "null",
      "undefined", "console", "if", "else", "for", "while", "class", "new",
      "this", "typeof", "import", "export", "await", "async", "push", "log",
      "of", "in", "switch", "case", "break", "continue", "try", "catch",
      "finally", "throw", "delete", "instanceof", "yield",
    ],
    patterns,
  };
})();
