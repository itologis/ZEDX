// Python track: names point at objects. Mutation is shared; rebinding is not.
window.PYTHON_LANG = (() => {
  const { codeString, codeList, pyRepr, hand, valueField, nameField } = window.VL;

  const aField = nameField("aName", "First name", "The name that starts with the list.", "a");
  const bField = nameField("bName", "Second name", "The name that aliases or copies it.", "b");
  const fnField = nameField("fn", "Function name", "The function that receives the list.", "greet");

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
          `${aName} = ${token}`,
          `${bName} = ${aName}`,
          `${bName}.append(${codeString("!")})`,
          `print(${aName})`,
        ];

        const steps = [
          {
            line: 1,
            frame: "module",
            phase: "Created",
            hands: [
              hand("A", aName, "ref", "points at the list", token),
              hand("B", bName, "none", "no name yet"),
            ],
            arrow: "none",
            output: [],
            caption: `${aName} points at a new list.`,
            why: "The list literal creates one list object. Assignment binds the name to it.",
          },
          {
            line: 2,
            frame: "module",
            phase: "Aliased",
            hands: [
              hand("A", aName, "ref", "points at the list", token, "same list", "cool"),
              hand("B", bName, "ref", "same list", token, "same list", "cool"),
            ],
            arrow: "same",
            output: [],
            caption: `${bName} = ${aName} does not copy. Both names point at the same list.`,
            why: "Assignment binds a new name to the same object. No new list is created.",
          },
          {
            line: 3,
            frame: "module",
            phase: "Mutated through B",
            hands: [
              hand("A", aName, "ref", "sees the change", changed, "same list", "cool"),
              hand("B", bName, "ref", "changed the list", changed, "same list", "cool"),
            ],
            arrow: "same",
            output: [],
            caption: `${bName}.append changes the one shared list.`,
            why: "append mutates the list in place. Both names see the change because there is only one list.",
          },
          {
            line: 4,
            frame: "module",
            phase: "A sees it",
            hands: [
              hand("A", aName, "ref", "sees the change", changed, "same list", "cool"),
              hand("B", bName, "ref", "changed the list", changed, "same list", "cool"),
            ],
            arrow: "same",
            output: [pyRepr([value, "!"])],
            caption: `${aName} sees the change too. There was only one list.`,
            why: "Reading through either name reaches the same object.",
          },
        ];

        return {
          code,
          steps,
          takeaway:
            "Assignment binds a new name to the same object. Mutating through either name changes what both see.",
        };
      },
    },
    {
      key: "copy",
      tab: "Photocopy it",
      term: "copy",
      fields: [valueField, aField, bField],
      build({ value, aName, bName }) {
        const token = codeList([value]);
        const changed = codeList([value, "!"]);
        const code = [
          `${aName} = ${token}`,
          `${bName} = ${aName}.copy()`,
          `${bName}.append(${codeString("!")})`,
          `print(${aName})`,
          `print(${bName})`,
        ];

        const steps = [
          {
            line: 1,
            frame: "module",
            phase: "Created",
            hands: [
              hand("A", aName, "ref", "points at the list", token),
              hand("B", bName, "none", "no name yet"),
            ],
            arrow: "none",
            output: [],
            caption: `${aName} points at a new list.`,
            why: "The list literal creates one list object. Assignment binds the name to it.",
          },
          {
            line: 2,
            frame: "module",
            phase: "Copied",
            hands: [
              hand("A", aName, "ref", "keeps the original", token),
              hand("B", bName, "copy", "owns a new list", token, "copy", "cool"),
            ],
            arrow: "copy",
            output: [],
            caption: `.copy() makes a new list. ${bName} points at the copy.`,
            why: "copy creates a second list with the same items. The names now point at different objects.",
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
            caption: `${bName}.append changes only ${bName}'s list.`,
            why: "Mutating the copy does not touch the original. They are separate lists.",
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
            output: [pyRepr([value])],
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
            output: [pyRepr([value]), pyRepr([value, "!"])],
            caption: `${bName} has the extra item.`,
            why: "A real copy means independent contents at the top level.",
          },
        ];

        return {
          code,
          steps,
          takeaway:
            "A copy creates a second list. Mutating one does not change the other.",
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
          `def ${fn}(name):`,
          `    name.append(${codeString("!")})`,
          "",
          `${aName} = ${token}`,
          `${fn}(${aName})`,
          `print(${aName})`,
        ];

        const steps = [
          {
            line: 4,
            frame: "module",
            phase: "Created",
            hands: [
              hand("MAIN", aName, "ref", "points at the list", token),
              hand("GREET", "name", "none", "not called yet"),
            ],
            arrow: "none",
            output: [],
            caption: `${aName} points at a new list.`,
            why: "The list literal creates one list object. Assignment binds the name to it.",
          },
          {
            line: 5,
            frame: "module → greet()",
            phase: "Same list passed",
            hands: [
              hand("MAIN", aName, "ref", "still points at it", token, "same list", "cool"),
              hand("GREET", "name", "ref", "same list", token, "same list", "cool"),
            ],
            arrow: "pass",
            output: [],
            caption: `${fn}(${aName}) passes the same list, not a copy.`,
            why: "Python passes the object reference. The parameter name points at the same list as the caller's name.",
          },
          {
            line: 2,
            frame: "module → greet()",
            phase: "Mutated inside",
            hands: [
              hand("MAIN", aName, "ref", "will see it", changed, "same list", "cool"),
              hand("GREET", "name", "ref", "changed the list", changed, "same list", "cool"),
            ],
            arrow: "same",
            output: [],
            caption: "name.append changes the shared list.",
            why: "The function mutates the object in place. Both names see it because there is one list.",
          },
          {
            line: 6,
            frame: "module",
            phase: "A sees it",
            hands: [
              hand("MAIN", aName, "ref", "sees the change", changed, "same list", "cool"),
              hand("GREET", "name", "none", "function ended"),
            ],
            arrow: "none",
            output: [pyRepr([value, "!"])],
            caption: `${aName} sees the change after ${fn} returns.`,
            why: "The function did not return a new list; it changed the one it was given.",
          },
        ];

        return {
          code,
          steps,
          takeaway:
            "Passing a list passes the reference. A function that mutates it changes the caller's list too.",
        };
      },
    },
    {
      key: "rebind",
      tab: "Rebind it",
      term: "rebind",
      fields: [valueField, aField, bField],
      build({ value, aName, bName }) {
        const token = codeList([value]);
        const fresh = codeList(["Miku"]);
        const code = [
          `${aName} = ${token}`,
          `${bName} = ${aName}`,
          `${bName} = ${fresh}`,
          `print(${aName})`,
          `print(${bName})`,
        ];

        const steps = [
          {
            line: 1,
            frame: "module",
            phase: "Created",
            hands: [
              hand("A", aName, "ref", "points at the original", token),
              hand("B", bName, "none", "no name yet"),
            ],
            arrow: "none",
            output: [],
            caption: `${aName} points at a new list.`,
            why: "The list literal creates one list object. Assignment binds the name to it.",
          },
          {
            line: 2,
            frame: "module",
            phase: "Aliased",
            hands: [
              hand("A", aName, "ref", "points at the original", token, "same list", "cool"),
              hand("B", bName, "ref", "same list", token, "same list", "cool"),
            ],
            arrow: "same",
            output: [],
            caption: `${bName} = ${aName} points ${bName} at the same list.`,
            why: "Assignment binds a new name to the same object. No new list is created.",
          },
          {
            line: 3,
            frame: "module",
            phase: "B is rebound",
            hands: [
              hand("A", aName, "ref", "keeps the original", token),
              hand("B", bName, "ref", "points at a new list", fresh, "new list", "cool"),
            ],
            arrow: "rebind",
            output: [],
            caption: `${bName} = ${fresh} points ${bName} at a new list. ${aName} keeps the old one.`,
            why: "Rebinding changes only the name on the left. It does not mutate the old object.",
          },
          {
            line: 4,
            frame: "module",
            phase: "A keeps the old list",
            hands: [
              hand("A", aName, "ref", "keeps the original", token),
              hand("B", bName, "ref", "points at a new list", fresh, "new list", "cool"),
            ],
            arrow: "rebind",
            output: [pyRepr([value])],
            caption: `${aName} still has the old list.`,
            why: "The old list was never changed. The name just stopped pointing at it on the B side.",
          },
          {
            line: 5,
            frame: "module",
            phase: "B has the new list",
            hands: [
              hand("A", aName, "ref", "keeps the original", token),
              hand("B", bName, "ref", "points at a new list", fresh, "new list", "cool"),
            ],
            arrow: "rebind",
            output: [pyRepr([value]), pyRepr(["Miku"])],
            caption: `${bName} prints the new list.`,
            why: "Rebinding and mutating are different: one changes a name, the other changes an object.",
          },
        ];

        return {
          code,
          steps,
          takeaway:
            "Rebinding points one name at a new object. The other name keeps the old one. Mutating is different.",
        };
      },
    },
  ];

  return {
    key: "python",
    chip: "Python",
    file: "main.py",
    kicker: "Python / References",
    title: "Who sees the change?",
    lede: "A list is a shared notebook. Names point at it. Some operations mutate it; some make a new one.",
    reserved: [
      "def", "for", "if", "else", "elif", "return", "None", "True", "False",
      "print", "list", "dict", "str", "int", "class", "import", "from", "as",
      "with", "while", "try", "except", "pass", "lambda", "and", "or", "not",
      "in", "is", "global", "nonlocal", "yield", "raise", "finally", "assert",
    ],
    patterns,
  };
})();
