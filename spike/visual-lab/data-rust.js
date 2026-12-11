// Rust track: ownership is the star.
window.RUST_LANG = (() => {
  const { codeString, hand, valueField, nameField } = window.VL;

  const ownerField = nameField("owner", "Owner name", "The binding that owns the String.", "name");
  const fnField = nameField("fn", "Function name", "The function that receives the String.", "greet");
  const readerField = nameField("reader", "Reader name", "The binding that holds the reference.", "reader");

  const patterns = [
    {
      key: "move",
      tab: "Hand it over",
      term: "move",
      fields: [valueField, ownerField, fnField],
      build({ value, owner, fn }) {
        const token = codeString(value);
        const hello = `Hello, ${value}!`;
        const code = [
          `fn ${fn}(name: String) {`,
          '    println!("Hello, {name}!");',
          "}",
          "",
          "fn main() {",
          `    let ${owner} = String::from(${codeString(value)});`,
          `    ${fn}(${owner});`,
          "",
          `    // println!("Still here: {${owner}}");`,
          "}",
        ];

        const steps = [
          {
            line: 6,
            frame: "main()",
            phase: "Created",
            hands: [
              hand("MAIN", owner, "own", "owns the String", token),
              hand("GREET", "name", "none", "not called yet"),
            ],
            arrow: "none",
            output: [],
            caption: `main creates the String. ${owner} owns the text.`,
            why: "String::from allocates the text on the heap. The binding is the single owner, so it is responsible for freeing it.",
          },
          {
            line: 7,
            frame: "main() → greet()",
            phase: "Ownership moves",
            hands: [
              hand("MAIN", owner, "none", "moved"),
              hand("GREET", "name", "own", "owns the String", token),
            ],
            arrow: "move",
            output: [],
            caption: "The text moves into greet. main's hands are empty.",
            why: `${fn} takes a String by value. Passing the binding transfers ownership to the parameter; nothing is copied.`,
          },
          {
            line: 2,
            frame: "main() → greet()",
            phase: "Function reads it",
            hands: [
              hand("MAIN", owner, "none", "moved"),
              hand("GREET", "name", "own", "owns the String", token),
            ],
            arrow: "none",
            output: [hello],
            caption: "greet reads the text it now owns.",
            why: "The function can use its parameter because it owns the String now. main still cannot touch it.",
          },
          {
            line: 3,
            frame: "main() → greet()",
            phase: "Function ends",
            hands: [
              hand("MAIN", owner, "none", "moved"),
              hand("GREET", "name", "none", "cleaned up"),
            ],
            arrow: "none",
            output: [hello],
            caption: "greet ends. Its String is cleaned up.",
            why: "When the owner goes out of scope, Rust drops the String. Ownership does not automatically return to the caller.",
          },
          {
            line: 9,
            frame: "main()",
            phase: "Compiler rejects it",
            hands: [
              hand("MAIN", owner, "none", "moved"),
              hand("GREET", "name", "none", "already ended"),
            ],
            arrow: "none",
            output: [hello],
            caption: "This line would fail: the binding no longer owns anything.",
            why: "The compiler tracks ownership. After the move, main's binding is moved-from, so it cannot be read.",
            error: {
              label: "Compiler rejects this line",
              code: `println!("Still here: {${owner}}");`,
              message: `borrow of moved value: \`${owner}\`. The text was already moved into ${fn}.`,
            },
          },
        ];

        return {
          code,
          steps,
          takeaway:
            "Passing a String by value hands ownership to the function. The caller cannot use that String afterward.",
        };
      },
    },
    {
      key: "borrow",
      tab: "Lend it",
      term: "borrow",
      fields: [valueField, ownerField, fnField],
      build({ value, owner, fn }) {
        const token = codeString(value);
        const hello = `Hello, ${value}!`;
        const code = [
          `fn ${fn}(name: &String) {`,
          '    println!("Hello, {name}!");',
          "}",
          "",
          "fn main() {",
          `    let ${owner} = String::from(${codeString(value)});`,
          `    ${fn}(&${owner});`,
          "",
          `    println!("Still here: {${owner}}");`,
          "}",
        ];

        const steps = [
          {
            line: 6,
            frame: "main()",
            phase: "Created",
            hands: [
              hand("MAIN", owner, "own", "owns the String", token),
              hand("GREET", "name", "none", "not called yet"),
            ],
            arrow: "none",
            output: [],
            caption: `main creates the String. ${owner} owns the text.`,
            why: "String::from allocates the text on the heap. The binding is the single owner.",
          },
          {
            line: 7,
            frame: "main() → greet()",
            phase: "A reference is lent",
            hands: [
              hand("MAIN", owner, "own", "still owns", token),
              hand("GREET", "name", "borrow", "can read only", token, "loan", "cool"),
            ],
            arrow: "borrow",
            output: [],
            caption: "main lends greet a reference. The text stays home.",
            why: `&${owner} creates a reference. ${fn} can read through it, but the String still belongs to main.`,
          },
          {
            line: 2,
            frame: "main() → greet()",
            phase: "Function reads it",
            hands: [
              hand("MAIN", owner, "own", "still owns", token),
              hand("GREET", "name", "borrow", "can read only", token, "loan", "cool"),
            ],
            arrow: "borrow",
            output: [hello],
            caption: "greet reads the text through the loan.",
            why: "A reference gives temporary read access. It does not create a second owner.",
          },
          {
            line: 3,
            frame: "main() → greet()",
            phase: "Loan ends",
            hands: [
              hand("MAIN", owner, "own", "still owns", token),
              hand("GREET", "name", "none", "loan ended"),
            ],
            arrow: "none",
            output: [hello],
            caption: "greet returns. The loan ends; main still owns the text.",
            why: "The reference goes out of scope when greet returns. The original String is untouched.",
          },
          {
            line: 9,
            frame: "main()",
            phase: "Still works",
            hands: [
              hand("MAIN", owner, "own", "still owns", token),
              hand("GREET", "name", "none", "already ended"),
            ],
            arrow: "none",
            output: [hello, `Still here: ${value}!`],
            caption: "main can use its String again.",
            why: "Borrowing does not move ownership, so the owner can keep using the value after the loan.",
          },
        ];

        return {
          code,
          steps,
          takeaway:
            "Borrowing lends access without moving ownership. The owner can use the value again after the loan.",
        };
      },
    },
    {
      key: "clone",
      tab: "Photocopy it",
      term: "clone",
      fields: [valueField, ownerField, fnField],
      build({ value, owner, fn }) {
        const token = codeString(value);
        const hello = `Hello, ${value}!`;
        const code = [
          `fn ${fn}(name: String) {`,
          '    println!("Hello, {name}!");',
          "}",
          "",
          "fn main() {",
          `    let ${owner} = String::from(${codeString(value)});`,
          `    ${fn}(${owner}.clone());`,
          "",
          `    println!("Still here: {${owner}}");`,
          "}",
        ];

        const steps = [
          {
            line: 6,
            frame: "main()",
            phase: "Created",
            hands: [
              hand("MAIN", owner, "own", "owns the String", token),
              hand("GREET", "name", "none", "not called yet"),
            ],
            arrow: "none",
            output: [],
            caption: `main creates the String. ${owner} owns the text.`,
            why: "String::from allocates the text on the heap. There is one owner and one value.",
          },
          {
            line: 7,
            frame: "main() → greet()",
            phase: "A copy is made",
            hands: [
              hand("MAIN", owner, "own", "keeps original", token),
              hand("GREET", "name", "own", "owns the copy", token, "copy", "cool"),
            ],
            arrow: "clone",
            output: [],
            caption: "clone makes a second String. main keeps the original.",
            why: "clone allocates a new String with the same contents. Now there are two owners and two separate values.",
          },
          {
            line: 2,
            frame: "main() → greet()",
            phase: "Function reads its copy",
            hands: [
              hand("MAIN", owner, "own", "keeps original", token),
              hand("GREET", "name", "own", "owns the copy", token, "copy", "cool"),
            ],
            arrow: "none",
            output: [hello],
            caption: "greet reads its own copy.",
            why: "The function owns the cloned String, so it can read it without touching main's original.",
          },
          {
            line: 3,
            frame: "main() → greet()",
            phase: "The copy ends",
            hands: [
              hand("MAIN", owner, "own", "keeps original", token),
              hand("GREET", "name", "none", "copy cleaned up"),
            ],
            arrow: "none",
            output: [hello],
            caption: "greet ends. Its copy is cleaned up.",
            why: "The clone was owned by greet, so it is dropped when greet returns. main's original is unaffected.",
          },
          {
            line: 9,
            frame: "main()",
            phase: "Original still works",
            hands: [
              hand("MAIN", owner, "own", "keeps original", token),
              hand("GREET", "name", "none", "already ended"),
            ],
            arrow: "none",
            output: [hello, `Still here: ${value}!`],
            caption: "main still has its original String.",
            why: "A clone is a real copy. Each owner cleans up its own value.",
          },
        ];

        return {
          code,
          steps,
          takeaway:
            "Clone makes a real copy. Use it when both sides need to own the text; it costs an allocation.",
        };
      },
    },
    {
      key: "conflict",
      tab: "Break it",
      term: "conflict",
      fields: [valueField, ownerField, readerField],
      build({ value, owner, reader }) {
        const token = codeString(value);
        const code = [
          "fn main() {",
          `    let ${owner} = String::from(${codeString(value)});`,
          `    let ${reader} = &${owner};`,
          `    let moved = ${owner};  // rejected`,
          `    println!("{${reader}}");`,
          "}",
        ];

        const steps = [
          {
            line: 2,
            frame: "main()",
            phase: "Created",
            hands: [
              hand("MAIN", owner, "own", "owns the String", token),
              hand("READER", reader, "none", "no loan yet"),
            ],
            arrow: "none",
            output: [],
            caption: `main creates the String. ${owner} owns it.`,
            why: "String::from allocates the text on the heap. The binding owns it.",
          },
          {
            line: 3,
            frame: "main()",
            phase: "A reference is lent",
            hands: [
              hand("MAIN", owner, "own", "still owns", token),
              hand("READER", reader, "borrow", "holds a loan", token, "loan", "cool"),
            ],
            arrow: "borrow",
            output: [],
            caption: "main lends reader a reference. The String is on loan.",
            why: `${reader} holds an immutable reference. While it is alive, the String cannot be moved or mutated.`,
          },
          {
            line: 4,
            frame: "main()",
            phase: "Compiler rejects it",
            hands: [
              hand("MAIN", owner, "own", "cannot move", token, "on loan", "warn"),
              hand("READER", reader, "borrow", "still on loan", token, "loan", "cool"),
            ],
            arrow: "blocked",
            output: [],
            caption: "Rust stops the move: the book is still on loan.",
            why: "An active borrow keeps the owner from moving the value. End the loan first, then move.",
            error: {
              label: "Compiler rejects this line",
              code: `let moved = ${owner};`,
              message: `cannot move out of \`${owner}\` because it is borrowed. The loan is still alive.`,
            },
          },
        ];

        return {
          code,
          steps,
          takeaway:
            "A borrow prevents the owner from moving the value until the loan ends. End the loan, then move.",
        };
      },
    },
  ];

  return {
    key: "rust",
    chip: "Rust",
    file: "main.rs",
    kicker: "Rust / Ownership",
    title: "Who holds the string?",
    lede: "A String is a book. One owner at a time. A function can take it, lend it, or copy it.",
    reserved: [
      "fn", "let", "mut", "main", "String", "println", "self", "Self", "true",
      "false", "if", "else", "return", "match", "for", "while", "loop", "struct",
      "enum", "impl", "trait", "use", "mod", "pub", "crate", "super", "const",
      "static", "ref", "move", "where", "type", "as", "in", "break", "continue",
    ],
    patterns,
  };
})();
