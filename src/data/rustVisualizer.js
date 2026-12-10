export const RUST_VISUALIZER_SCENARIOS = [
  {
    key: "move",
    label: "Move",
    heading: "What happens when you give a function your String?",
    description:
      "This version gives greet ownership of the text. Follow the value as it moves from main into the function.",
    code: [
      "fn greet(name: String) {",
      '    println!("Hello, {name}!");',
      "}",
      "",
      "fn main() {",
      '    let name = String::from("Ryuu");',
      "    greet(name);",
      "    // Try this after greet(name):",
      '    // println!("Still here: {name}");',
      "}",
    ],
    steps: [
      {
        line: 6,
        title: "main creates the text",
        explanation:
          'String::from("Ryuu") creates a String. The variable name now owns that text. It is responsible for it.',
        mainStatus: "Owns the text",
        mainNote: "name is the owner.",
        functionStatus: "Not called yet",
        functionNote: "greet has not received anything.",
        valuePresent: true,
        valueOwner: "Owned by main()",
        relationship:
          "The text belongs to main. The function has not received it yet.",
        output: [],
        phase: "Created",
      },
      {
        line: 7,
        title: "The function receives ownership",
        explanation:
          "Look at greet(name). We pass name without an &. greet expects a String, so ownership moves into the function. main can no longer use that String.",
        mainStatus: "Moved from",
        mainNote: "name no longer owns a usable String.",
        functionStatus: "Owns the text",
        functionNote: "greet's name parameter is now the owner.",
        valuePresent: true,
        valueOwner: "Owned by greet()",
        relationship:
          "Ownership moves from main() to greet(). The text itself is not duplicated.",
        output: [],
        phase: "Ownership moves",
      },
      {
        line: 2,
        title: "greet can now use the text",
        explanation:
          "The function owns the String, so it is allowed to read it. This line prints the greeting. main still cannot use the moved value.",
        mainStatus: "Moved from",
        mainNote: "The original binding cannot use this String.",
        functionStatus: "Owns the text",
        functionNote: "The function reads its own parameter.",
        valuePresent: true,
        valueOwner: "Owned by greet()",
        relationship:
          "The function reads the value because ownership was transferred to it.",
        output: ["Hello, Ryuu!"],
        phase: "Function uses it",
      },
      {
        line: 3,
        title: "The function finishes",
        explanation:
          "When greet ends, its name parameter goes out of scope, so Rust cleans up the String. The name variable in main still exists, but it no longer has this String to use.",
        mainStatus: "Moved from",
        mainNote: "It does not get ownership back automatically.",
        functionStatus: "Function ended",
        functionNote: "Its local parameter has gone away.",
        valuePresent: false,
        valueOwner: "Cleaned up when greet() ended",
        relationship:
          "The String is cleaned up. Ownership is not returned to main().",
        output: ["Hello, Ryuu!"],
        phase: "Function ends",
      },
      {
        line: 9,
        title: "Trying to use name again",
        explanation:
          "Imagine uncommenting this line. Rust rejects the program because name was already moved into greet. The original variable cannot use the String anymore.",
        mainStatus: "Cannot use the moved value",
        mainNote: "This is the compiler error we wanted to understand.",
        functionStatus: "Already ended",
        functionNote: "greet no longer exists.",
        valuePresent: false,
        valueOwner: "The String was already cleaned up",
        relationship:
          "This is why passing an owned String can be inconvenient when main still needs it.",
        output: ["Hello, Ryuu!"],
        phase: "Compiler catches it",
        error: {
          code: 'println!("Still here: {name}");',
          message:
            "The compiler reports: borrow of moved value: name. The String was moved into greet earlier, so main cannot borrow it again here.",
        },
      },
    ],
    takeaway:
      "Passing a String by value gives the function ownership. The caller cannot use that same String afterward.",
  },
  {
    key: "borrow",
    label: "Borrow",
    heading: "What if the function only needs to read it?",
    description:
      "This version lends the function temporary access. main keeps ownership, so it can use the text again after greet returns.",
    code: [
      "fn greet(name: &String) {",
      '    println!("Hello, {name}!");',
      "}",
      "",
      "fn main() {",
      '    let name = String::from("Ryuu");',
      "    greet(&name);",
      "",
      '    println!("Still here: {name}");',
      "}",
    ],
    steps: [
      {
        line: 6,
        title: "main creates the same text",
        explanation:
          'String::from("Ryuu") creates a String. Just like before, name owns it. Nothing about the original value has changed.',
        mainStatus: "Owns the text",
        mainNote: "name is the owner.",
        functionStatus: "Not called yet",
        functionNote: "greet has not received anything.",
        valuePresent: true,
        valueOwner: "Owned by main()",
        relationship:
          "main owns the String. Next, it will lend the function access to it.",
        output: [],
        phase: "Created",
      },
      {
        line: 7,
        title: "main lends access to greet",
        explanation:
          "This time we pass &name. The & means we are giving greet a reference, not transferring ownership. greet can look at the text, but main remains its owner.",
        mainStatus: "Still owns the text",
        mainNote: "Ownership stays here.",
        functionStatus: "Receives a reference",
        functionNote: "It can read the String, but does not own it.",
        valuePresent: true,
        valueOwner: "Still owned by main()",
        relationship:
          "greet's reference points to the String owned by main. There is only one String.",
        output: [],
        phase: "A reference is passed",
      },
      {
        line: 2,
        title: "greet reads the borrowed text",
        explanation:
          "The function reads through its reference and prints the greeting. It has permission to look at the String, but ownership never left main.",
        mainStatus: "Still owns the text",
        mainNote: "The original String stays here.",
        functionStatus: "Borrows to read",
        functionNote: "The reference lets greet access the text.",
        valuePresent: true,
        valueOwner: "Still owned by main()",
        relationship:
          "The function reads the same String. It does not create or own another one.",
        output: ["Hello, Ryuu!"],
        phase: "Function reads it",
      },
      {
        line: 3,
        title: "greet returns the reference",
        explanation:
          "The function has finished. Its temporary reference is no longer needed, but the original String is untouched. main is still the owner.",
        mainStatus: "Still owns the text",
        mainNote: "Nothing was moved away.",
        functionStatus: "Function ended",
        functionNote: "Its temporary reference is gone.",
        valuePresent: true,
        valueOwner: "Still owned by main()",
        relationship:
          "Only the temporary reference ends. The String remains in main.",
        output: ["Hello, Ryuu!"],
        phase: "Function ends",
      },
      {
        line: 9,
        title: "main can use the text again",
        explanation:
          'This line works. greet only borrowed the String, so main still owns it and can print it after the function call.',
        mainStatus: "Still owns the text",
        mainNote: "The original variable is ready to use.",
        functionStatus: "Already ended",
        functionNote: "The borrow ended when it was no longer needed.",
        valuePresent: true,
        valueOwner: "Still owned by main()",
        relationship:
          "Borrowing let the function read the value without taking it away.",
        output: ["Hello, Ryuu!", "Still here: Ryuu!"],
        phase: "Original still works",
      },
    ],
    takeaway:
      "Borrowing gives a function access without transferring ownership. That is useful when the caller needs to keep using the value.",
  },
];
