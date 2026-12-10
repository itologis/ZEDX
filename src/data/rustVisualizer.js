export const RUST_VISUALIZER_SCENARIOS = [
  {
    key: "borrow",
    label: "Borrow",
    heading: "Read without taking ownership",
    description:
      "A shared reference lets another binding read a String while the original binding keeps ownership.",
    code: [
      "fn main() {",
      '    let name = String::from("ZEDX");',
      "    let borrowed = &name;",
      '    println!("{borrowed}");',
      '    println!("{name}");',
      "}",
    ],
    steps: [
      {
        line: 2,
        label: "OWNER CREATED",
        title: "name owns the String",
        detail:
          "String::from creates an owned String. The name binding owns it, so Rust knows who is responsible for the allocation.",
        variables: [
          {
            name: "name",
            value: 'String("ZEDX")',
            tag: "OWNER",
            note: "Owns the String value.",
          },
        ],
        stack: [{ name: "name", value: "String handle", tag: "OWNER" }],
        heap: {
          value: '"ZEDX"',
          owner: "name",
          note: "The String bytes live in this allocation.",
        },
        output: [],
      },
      {
        line: 3,
        label: "SHARED BORROW",
        title: "borrowed refers to name",
        detail:
          "The & operator creates an immutable reference. borrowed can read the String, but it does not become its owner and does not make a second String allocation.",
        variables: [
          {
            name: "name",
            value: 'String("ZEDX")',
            tag: "OWNER",
            note: "Ownership stays here.",
          },
          {
            name: "borrowed",
            value: "&name",
            tag: "BORROW",
            note: "A read-only reference to the same value.",
          },
        ],
        stack: [
          { name: "name", value: "String handle", tag: "OWNER" },
          { name: "borrowed", value: "&name", tag: "BORROW" },
        ],
        heap: {
          value: '"ZEDX"',
          owner: "name",
          note: "Both bindings refer to this one String allocation.",
        },
        output: [],
      },
      {
        line: 4,
        label: "REFERENCE USED",
        title: "The borrowed value is read",
        detail:
          "println! reads through borrowed and prints ZEDX. This is the reference's last use, so its active borrow can end after this statement.",
        variables: [
          {
            name: "name",
            value: 'String("ZEDX")',
            tag: "OWNER",
            note: "Still owns the String.",
          },
          {
            name: "borrowed",
            value: "&name",
            tag: "LAST USE",
            note: "Read here; its active borrow ends after this statement.",
          },
        ],
        stack: [
          { name: "name", value: "String handle", tag: "OWNER" },
          { name: "borrowed", value: "&name", tag: "LAST USE" },
        ],
        heap: {
          value: '"ZEDX"',
          owner: "name",
          note: "The borrowed read does not move or copy the String.",
        },
        output: ["ZEDX"],
      },
      {
        line: 5,
        label: "OWNER STILL VALID",
        title: "name can be used again",
        detail:
          "The last use of borrowed has passed, so that borrow is no longer active. name still owns the String and can be read normally.",
        variables: [
          {
            name: "name",
            value: 'String("ZEDX")',
            tag: "OWNER",
            note: "Still valid and still owns the value.",
          },
          {
            name: "borrowed",
            value: "&name",
            tag: "INACTIVE",
            note: "Its last use has passed; no active borrow remains.",
          },
        ],
        stack: [
          { name: "name", value: "String handle", tag: "OWNER" },
          { name: "borrowed", value: "&name", tag: "INACTIVE" },
        ],
        heap: {
          value: '"ZEDX"',
          owner: "name",
          note: "The original owner remains responsible for this allocation.",
        },
        output: ["ZEDX", "ZEDX"],
      },
    ],
    takeaway:
      "Borrowing gives temporary access to a value without transferring ownership.",
  },
  {
    key: "move",
    label: "Move",
    heading: "Transfer ownership",
    description:
      "Assigning an owned String to another binding moves ownership. The old binding can no longer use that value.",
    code: [
      "fn main() {",
      '    let first = String::from("ZEDX");',
      "    let second = first;",
      '    println!("{second}");',
      "}",
    ],
    steps: [
      {
        line: 2,
        label: "OWNER CREATED",
        title: "first owns the String",
        detail:
          "first receives the owned String. It is the only binding that currently owns this value.",
        variables: [
          {
            name: "first",
            value: 'String("ZEDX")',
            tag: "OWNER",
            note: "Owns the String allocation.",
          },
        ],
        stack: [{ name: "first", value: "String handle", tag: "OWNER" }],
        heap: {
          value: '"ZEDX"',
          owner: "first",
          note: "The String bytes live in this allocation.",
        },
        output: [],
      },
      {
        line: 3,
        label: "OWNERSHIP MOVED",
        title: "second becomes the owner",
        detail:
          "The assignment moves the String to second. Rust does not clone the String data here. first is now a moved-from binding and cannot be used as the owner.",
        variables: [
          {
            name: "first",
            value: "moved",
            tag: "MOVED",
            note: "Cannot be used to access this String anymore.",
          },
          {
            name: "second",
            value: 'String("ZEDX")',
            tag: "OWNER",
            note: "Now owns the same String allocation.",
          },
        ],
        stack: [
          { name: "first", value: "moved", tag: "MOVED" },
          { name: "second", value: "String handle", tag: "OWNER" },
        ],
        heap: {
          value: '"ZEDX"',
          owner: "second",
          note: "Ownership changed; the allocation was not deep-copied.",
        },
        output: [],
      },
      {
        line: 4,
        label: "NEW OWNER USED",
        title: "second can read the String",
        detail:
          "println! uses second, the current owner. The program prints ZEDX successfully.",
        variables: [
          {
            name: "first",
            value: "moved",
            tag: "MOVED",
            note: "The old binding remains unusable for this value.",
          },
          {
            name: "second",
            value: 'String("ZEDX")',
            tag: "OWNER",
            note: "The current owner is used here.",
          },
        ],
        stack: [
          { name: "first", value: "moved", tag: "MOVED" },
          { name: "second", value: "String handle", tag: "OWNER" },
        ],
        heap: {
          value: '"ZEDX"',
          owner: "second",
          note: "The same allocation is now owned by second.",
        },
        output: ["ZEDX"],
      },
    ],
    takeaway:
      "A move transfers ownership. If you still need to use the original binding, borrow it instead or clone the value deliberately.",
    gotcha: {
      code: 'println!("{first}");',
      title: "What if first is used again?",
      detail:
        "This would fail to compile because first was moved when second was assigned. Rust catches the invalid use before the program runs.",
    },
  },
  {
    key: "mutate",
    label: "Mut. borrow",
    heading: "Change a value through a borrow",
    description:
      "A mutable reference gives one borrower permission to change a value while the exclusive borrow is active.",
    code: [
      "fn main() {",
      "    let mut score = 10;",
      "    let score_ref = &mut score;",
      "    *score_ref += 5;",
      '    println!("{score}");',
      "}",
    ],
    steps: [
      {
        line: 2,
        label: "MUTABLE OWNER",
        title: "score starts at 10",
        detail:
          "The mut keyword allows score to be changed. The i32 value is stored directly in this simplified stack view.",
        variables: [
          {
            name: "score",
            value: "10",
            tag: "MUT OWNER",
            note: "Mutable i32 binding.",
          },
        ],
        stack: [{ name: "score", value: "10 (i32)", tag: "OWNER" }],
        heap: null,
        output: [],
      },
      {
        line: 3,
        label: "EXCLUSIVE BORROW",
        title: "score_ref borrows score mutably",
        detail:
          "The &mut operator creates an exclusive mutable reference. While this borrow is active, the code cannot also access score directly.",
        variables: [
          {
            name: "score",
            value: "10",
            tag: "OWNER",
            note: "Temporarily accessed through score_ref.",
          },
          {
            name: "score_ref",
            value: "&mut score",
            tag: "MUT BORROW",
            note: "The active exclusive reference.",
          },
        ],
        stack: [
          { name: "score", value: "10 (i32)", tag: "OWNER" },
          { name: "score_ref", value: "&mut score", tag: "MUT BORROW" },
        ],
        heap: null,
        output: [],
      },
      {
        line: 4,
        label: "VALUE CHANGED",
        title: "The referenced score becomes 15",
        detail:
          "Dereferencing score_ref with * accesses the value it points to. The addition changes score from 10 to 15 through the mutable reference.",
        variables: [
          {
            name: "score",
            value: "15",
            tag: "OWNER",
            note: "Its value changed through the reference.",
          },
          {
            name: "score_ref",
            value: "&mut score",
            tag: "MUT BORROW",
            note: "Used to perform the update.",
          },
        ],
        stack: [
          { name: "score", value: "15 (i32)", tag: "OWNER" },
          { name: "score_ref", value: "&mut score", tag: "MUT BORROW" },
        ],
        heap: null,
        output: [],
      },
      {
        line: 5,
        label: "BORROW ENDED",
        title: "score can be read again",
        detail:
          "score_ref is no longer used, so its active mutable borrow has ended. The next statement can read score and prints 15.",
        variables: [
          {
            name: "score",
            value: "15",
            tag: "OWNER",
            note: "Available for normal access again.",
          },
          {
            name: "score_ref",
            value: "&mut score",
            tag: "INACTIVE",
            note: "Its last use has passed.",
          },
        ],
        stack: [
          { name: "score", value: "15 (i32)", tag: "OWNER" },
          { name: "score_ref", value: "&mut score", tag: "INACTIVE" },
        ],
        heap: null,
        output: ["15"],
      },
    ],
    takeaway:
      "Rust allows a mutable borrow while preventing competing access to the same value during that borrow.",
  },
];
