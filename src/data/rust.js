export default {
  intro: {
    title: "Rust",
    tagline: "Build reliable software with control and confidence.",
    description:
      "Rust is a systems programming language focused on performance and memory safety. Its ownership and borrowing rules help prevent many memory errors at compile time, while Cargo manages projects, dependencies, builds, and tests. Examples in this track use the Rust 2024 edition.",
    useCases: [
      "Command-line tools and developer utilities",
      "Systems programming and performance-critical software",
      "Backend services and WebAssembly",
      "Embedded software and reliable infrastructure",
    ],
  },
  levels: [
    {
      level: "L1",
      label: "Beginner",
      topics: [
        {
          id: "r1",
          title: "Hello World & Cargo",
          syntax: 'fn main() {\\n    println!("Hello, world!");\\n}\\n\\n// Create, build, and run a project\\n// cargo new hello_rust\\n// cd hello_rust\\n// cargo run',
          description: "A Rust binary starts in main. Cargo creates projects, compiles code, and runs the resulting program.",
        },
        {
          id: "r2",
          title: "Variables & Mutability",
          syntax: "let score = 42;\\nlet mut attempts = 0;\\nattempts += 1;\\nconst MAX_TRIES: u8 = 3;",
          description: "Bindings are immutable by default. Use mut when a value must change, and const for compile-time constants.",
        },
        {
          id: "r3",
          title: "Primitive Data Types",
          syntax: 'let age: u8 = 18;\\nlet price: f64 = 19.95;\\nlet active: bool = true;\\nlet grade: char = \\'A\\';\\nlet name: &str = "Ada";',
          description: "Rust has signed and unsigned integers, floating-point numbers, booleans, and Unicode characters. The compiler can often infer a type from its value and use.",
        },
        {
          id: "r4",
          title: "Operators & Expressions",
          syntax: "let total = 12 + 3 * 2;\\nlet is_ready = total >= 15 && total < 20;\\nlet remainder = 10 % 3;",
          description: "Operators perform arithmetic, comparison, logical, and assignment operations. Rust conditions must be bool values, and it does not silently convert between numeric types.",
        },
        {
          id: "r5",
          title: "Functions & Return Values",
          syntax: "fn add(a: i32, b: i32) -> i32 {\\n    a + b\\n}\\n\\nfn main() {\\n    let total = add(4, 6);\\n    println!(\\"{total}\\");\\n}",
          description: "Functions use fn, typed parameters, and an optional return type. The final expression is returned when it has no semicolon.",
        },
        {
          id: "r6",
          title: "Conditionals & Loops",
          syntax: 'let score = 82;\\nlet result = if score >= 75 { "Pass" } else { "Retry" };\\n\\nfor number in 1..=3 {\\n    println!("{number}");\\n}',
          description: "if is an expression that can produce a value. for, while, and loop repeat work, with break and continue controlling the loop.",
        },
        {
          id: "r7",
          title: "Ownership & Move Semantics",
          syntax: 'let first = String::from("hello");\\nlet second = first; // ownership moves\\nprintln!("{second}");',
          description: "Each value has one owner. Assigning a non-Copy value to another binding usually moves ownership, preventing accidental use of the old binding.",
        },
        {
          id: "r8",
          title: "References & Borrowing",
          syntax: 'fn count_letters(text: &String) -> usize {\\n    text.len()\\n}\\n\\nlet word = String::from("rust");\\nlet count = count_letters(&word);',
          description: "References let code use a value without taking ownership. Rust checks that references stay valid and enforces rules for shared and mutable borrows.",
        },
        {
          id: "r9",
          title: "Strings & Vectors",
          syntax: 'let mut names = vec![String::from("Ada")];\\nnames.push(String::from("Lin"));\\nlet first = &names[0];\\nprintln!("{first}: {}", names.len());',
          description: "String stores owned UTF-8 text, while Vec stores a growable sequence of values. Both own their contents and follow Rust's borrowing rules.",
        },
      ],
    },
    {
      level: "L2",
      label: "Intermediate",
      topics: [
        {
          id: "r10",
          title: "Structs & Methods",
          syntax: 'struct User {\\n    name: String,\\n    active: bool,\\n}\\n\\nimpl User {\\n    fn is_active(&self) -> bool { self.active }\\n}',
          description: "Structs group related fields into one custom type. An impl block adds methods, and self describes the instance receiving the method call.",
        },
        {
          id: "r11",
          title: "Enums & Pattern Matching",
          syntax: 'enum Status { Ready, Waiting, Failed(String) }\\n\\nlet status = Status::Failed(String::from("offline"));\\nmatch status {\\n    Status::Ready => println!("Ready"),\\n    Status::Waiting => println!("Waiting"),\\n    Status::Failed(reason) => println!("{reason}"),\\n}',
          description: "Enums define a value that can be one of several variants. match checks every possible case and can bind data carried by a variant.",
        },
        {
          id: "r12",
          title: "Collections & Hash Maps",
          syntax: 'use std::collections::HashMap;\\n\\nlet mut scores = HashMap::new();\\nscores.insert(String::from("Blue"), 10);\\nlet score = scores.get("Blue");',
          description: "HashMap stores values under keys for efficient lookup. get returns an Option reference, so code must handle a key that is not present.",
        },
        {
          id: "r13",
          title: "Option & Result",
          syntax: 'fn divide(a: f64, b: f64) -> Result<f64, String> {\\n    if b == 0.0 {\\n        Err(String::from("division by zero"))\\n    } else {\\n        Ok(a / b)\\n    }\\n}',
          description: "Option represents a value that may be absent. Result represents success or failure, making recoverable errors explicit in a function's return type.",
        },
        {
          id: "r14",
          title: "Modules & Visibility",
          syntax: 'mod account {\\n    pub struct User { pub name: String }\\n}\\n\\nuse account::User;\\nlet user = User { name: String::from("Ada") };',
          description: "Modules organize related items and control which names are public. use brings a path into scope, while pub exposes an item beyond its private boundary.",
        },
        {
          id: "r15",
          title: "Traits & Shared Behavior",
          syntax: 'trait Describe {\\n    fn describe(&self) -> String;\\n}\\n\\nstruct Book { title: String }\\nimpl Describe for Book {\\n    fn describe(&self) -> String { self.title.clone() }\\n}',
          description: "A trait defines behavior that different types can implement. Trait bounds let functions work with any type that provides the required behavior.",
        },
        {
          id: "r16",
          title: "Generics & Type Parameters",
          syntax: 'fn first<T>(items: &[T]) -> Option<&T> {\\n    items.first()\\n}\\n\\nlet values = [10, 20, 30];\\nlet item = first(&values);',
          description: "Generics let functions and types work with multiple concrete types while preserving compile-time type checking. Constraints describe the operations a generic type supports.",
        },
      ],
    },
    {
      level: "L3",
      label: "Advanced",
      topics: [
        {
          id: "r17",
          title: "Lifetimes & Borrowed Data",
          syntax: "fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {\\n    if a.len() >= b.len() { a } else { b }\\n}",
          description: "Lifetime annotations describe how borrowed references relate to one another. They help the compiler verify that returned references cannot outlive the data they point to.",
        },
        {
          id: "r18",
          title: "Closures & Iterators",
          syntax: 'let values = vec![1, 2, 3, 4];\\nlet doubled: Vec<i32> = values.iter()\\n    .map(|number| number * 2)\\n    .filter(|number| number > &4)\\n    .collect();',
          description: "Closures are values that can capture their environment. Iterators process sequences lazily through methods such as map, filter, and collect.",
        },
        {
          id: "r19",
          title: "Smart Pointers",
          syntax: 'let boxed = Box::new(5);\\nlet shared = std::rc::Rc::new(String::from("shared"));\\nlet another = std::rc::Rc::clone(&shared);',
          description: "Smart pointers add ownership behavior around values. Box provides heap allocation, Rc enables shared ownership in one thread, and Arc supports shared ownership across threads.",
        },
        {
          id: "r20",
          title: "Concurrency & Shared State",
          syntax: 'use std::sync::{Arc, Mutex};\\nuse std::thread;\\n\\nlet total = Arc::new(Mutex::new(0));\\nlet worker_total = Arc::clone(&total);\\nlet worker = thread::spawn(move || {\\n    *worker_total.lock().unwrap() += 1;\\n});\\nworker.join().unwrap();',
          description: "Rust's thread and synchronization APIs help coordinate concurrent work. Arc shares ownership between threads, while Mutex protects data that only one thread may access at a time.",
        },
        {
          id: "r21",
          title: "Async & Futures",
          syntax: 'async fn load_message() -> String {\\n    String::from("ready")\\n}\\n\\n// Inside an async context:\\nlet message = load_message().await;',
          description: "An async function returns a Future rather than running all its work immediately. An async runtime polls futures and lets tasks make progress when they are waiting.",
        },
        {
          id: "r22",
          title: "File I/O & Error Propagation",
          syntax: 'use std::fs;\\n\\nfn read_notes() -> Result<String, std::io::Error> {\\n    let text = fs::read_to_string("notes.txt")?;\\n    Ok(text)\\n}',
          description: "The standard library provides file-reading and file-writing APIs. The ? operator returns an error to the caller when an operation fails.",
        },
        {
          id: "r23",
          title: "Testing, Cargo & Crates",
          syntax: '#[test]\\nfn adds_values() {\\n    assert_eq!(2 + 3, 5);\\n}\\n\\n// Run the project's tests\\n// cargo test',
          description: "Rust's built-in test support works with Cargo. Crates package reusable code, and Cargo manages dependencies and repeatable project commands.",
        },
      ],
    },
  ],
};
