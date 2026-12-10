// Lessons for the Rust track. Examples target the Rust 2024 edition.
const lesson = (title, body, code, caption, wrongCode, wrongWhy) => ({
  title,
  body,
  example: { code, caption },
  wrong: { code: wrongCode, why: wrongWhy },
});

export default {
  r1: [
    lesson(
      "The main function",
      [
        "A Rust executable begins running at [[fn main()]]. The [[fn]] keyword declares a function, and [[main]] is the conventional entry point that the operating system starts through the Rust runtime.",
        "Rust statements usually end with semicolons. The [[println!]] macro writes formatted text followed by a newline. The exclamation mark matters: println! is a macro invocation, not an ordinary function call.",
      ],
      "fn main() {\n    println!(\"Hello, world!\");\n}",
      "A minimal Rust binary with its entry point.",
      "fn Main() {\n    println!(\"Hello, world!\");\n}",
      "Rust names are case-sensitive and the binary entry point must be named main in lowercase. Main is just a different function name.",
    ),
    lesson(
      "Create and run a Cargo project",
      [
        "Cargo is Rust's project and build tool. [[cargo new hello_rust]] creates a project with a source folder and a [[Cargo.toml]] manifest. The manifest records project metadata and, later, dependencies.",
        "Run [[cargo run]] to compile and execute the program. Use [[cargo check]] for a fast type-check without producing the final executable, and [[cargo build --release]] for an optimized build.",
      ],
      "# Create a project\ncargo new hello_rust\ncd hello_rust\n\n# Check, then run it\ncargo check\ncargo run",
      "Cargo creates the project and manages its build.",
      "rustc hello_rust",
      "rustc invokes the compiler directly on source files. It does not create Cargo's project structure or manage the manifest and dependencies.",
    ),
    lesson(
      "Edit the generated source file",
      [
        "Cargo creates [[src/main.rs]] as the source file for a new binary. This is where you write the program's functions and statements. The file can be edited like any other text source file, and Cargo reads it when it builds the project.",
        "Keep source code separate from project configuration. [[Cargo.toml]] describes the package and its dependencies, while [[main.rs]] contains the program logic. A small project usually begins with one file and can grow into modules as it becomes larger.",
      ],
      "src/main.rs\nfn main() {\n    let language = \"Rust\";\n    println!(\"Learning {language} with ZEDX\");\n}\n\nCargo.toml\n[package]\nname = \"hello_rust\"",
      "The source file contains code; the manifest describes the package.",
      "Cargo.toml\nfn main() { println!(\"Hello\"); }",
      "Cargo.toml is a configuration manifest, not a Rust source file. Put the function in src/main.rs and keep package settings in the manifest.",
    ),
  ],
  r2: [
    lesson(
      "Create immutable and mutable bindings",
      [
        "Rust uses [[let]] to create a variable binding. Bindings are immutable by default, which means the name cannot be assigned a different value after its first assignment. This default makes changes easier to track.",
        "Add [[mut]] when a binding must be reassigned. Choose mut only when the value really changes; do not add it automatically to every variable.",
      ],
      "let score = 42;\nlet mut attempts = 0;\nattempts += 1;\n\nprintln!(\"{score}, {attempts}\");",
      "Only the attempts binding needs mut.",
      "let score = 42;\nscore = 50;",
      "score is immutable, so assigning to it again is a compile-time error. Declare it with let mut score if reassignment is required.",
    ),
    lesson(
      "Shadowing and constants",
      [
        "Shadowing uses [[let]] again with an existing name. The new binding replaces the old name in the current scope, and it may even have a different type. This is different from mut, which changes the value stored in one mutable binding.",
        "A [[const]] is a compile-time constant, must include a type, and uses an uppercase name by convention. Constants are not mutable and are not tied to one function call.",
      ],
      "let value = \"42\";\nlet value: u32 = value.parse().expect(\"number\");\nconst MAX_RETRIES: u8 = 3;",
      "Shadowing converts text into a number under the same name.",
      "const MAX_RETRIES = 3;",
      "A Rust constant needs an explicit type. Write const MAX_RETRIES: u8 = 3; or choose another suitable integer type.",
    ),
    lesson(
      "Scope and initialisation",
      [
        "A binding is available only in the scope where it is declared and the nested scopes inside it. A pair of braces creates a new block scope, so a binding declared inside the block is not available after the block ends.",
        "Rust requires a local variable to be initialised before it is read. It is possible to declare a binding first and assign it later, but every path to a read must assign a value before that read occurs.",
      ],
      "let result;\n{\n    let calculated = 6 * 7;\n    result = calculated;\n}\nprintln!(\"{result}\");",
      "The inner name ends with the block; result is initialised for later use.",
      "{\n    let temporary = 42;\n}\nprintln!(\"{temporary}\");",
      "temporary exists only inside the block. Move the declaration to an outer scope or return the value from the block if it is needed later.",
    ),
  ],
  r3: [
    lesson(
      "Numbers, booleans, and characters",
      [
        "Rust has signed integers such as [[i32]], unsigned integers such as [[u8]], and floating-point types such as [[f32]] and [[f64]]. The type controls the range and the operations that are valid for a value.",
        "The [[bool]] type stores true or false. The [[char]] type stores one Unicode scalar value and uses single quotes, while string text uses double quotes.",
      ],
      "let age: u8 = 18;\nlet balance: f64 = 125.50;\nlet active: bool = true;\nlet initial: char = 'R';",
      "Four common types with explicit annotations.",
      "let age: u8 = -18;",
      "u8 is unsigned and cannot represent a negative number. Use a signed integer type such as i32 when negative values are valid.",
    ),
    lesson(
      "Type inference and conversion",
      [
        "The compiler often infers a type from the value and how the variable is used. You can add an annotation when more than one type is possible or when an API requires a particular type.",
        "Rust does not silently convert one numeric type into another. Use an explicit conversion such as [[as]] for suitable primitive casts, or a parsing method when converting text that may be invalid.",
      ],
      "let count = 5;          // inferred as i32\nlet ratio = 2.5;        // inferred as f64\nlet whole = ratio as i32;\nlet parsed: u32 = \"12\".parse().unwrap();",
      "The compiler infers types, while conversions are explicit.",
      "let total: i32 = 10.5;",
      "A floating-point value cannot be assigned directly to an integer. Convert it deliberately, for example with 10.5_f64 as i32, understanding that the fractional part is discarded.",
    ),
    lesson(
      "Tuples and fixed-size arrays",
      [
        "A tuple groups a fixed number of values that may have different types. Access tuple fields with a dot and a numeric position, such as [[person.0]]. A tuple's shape and field types are known at compile time.",
        "An array stores a fixed number of values of the same type. Its length is part of its type, and it cannot grow or shrink like a Vec. Use arrays for fixed-size groups and vectors for collections that need to change size.",
      ],
      "let person = (\"Ada\", 36, true);\nlet name = person.0;\nlet scores: [i32; 3] = [80, 90, 95];\nprintln!(\"{name}: {}\", scores[1]);",
      "Tuples can mix types; arrays keep one element type and a fixed length.",
      "let scores: [i32; 3] = [80, 90];",
      "The array type requires exactly three i32 values, but only two were provided. Supply the missing value or change the declared array length.",
    ),
  ],
  r4: [
    lesson(
      "Arithmetic and comparison",
      [
        "Arithmetic operators include [[+]], [[-]], [[*]], [[/]], and [[%]]. The remainder operator is useful for divisibility checks, such as testing whether a number is even.",
        "Comparison operators such as [[==]], [[!=]], [[<]], and [[>=]] produce a bool. Use [[=]] for assignment and [[==]] when checking whether two values are equal.",
      ],
      "let subtotal = 12 * 3;\nlet remainder = subtotal % 5;\nlet is_large = subtotal >= 30;\nprintln!(\"{remainder}, {is_large}\");",
      "Arithmetic creates values; comparisons create booleans.",
      "let is_equal = score = 10;",
      "A single equals sign assigns a value. Use score == 10 to compare the existing value with 10.",
    ),
    lesson(
      "Logical operators and precedence",
      [
        "Rust uses [[&&]] for AND, [[||]] for OR, and [[!]] for NOT. Both sides of a logical expression must be bool values. The operators short-circuit, so the right side is evaluated only when it can affect the result.",
        "Parentheses make the intended grouping visible when an expression mixes operators. Rust also distinguishes bitwise operators such as & and | from the short-circuit logical operators.",
      ],
      "let age = 20;\nlet has_ticket = true;\nlet can_enter = age >= 18 && has_ticket;\nlet needs_review = !can_enter || age < 21;",
      "A readable rule built from boolean expressions.",
      "let can_enter = age >= 18 and has_ticket;",
      "Rust does not use the word and as a logical operator. Use && for logical AND and || for logical OR.",
    ),
    lesson(
      "Compound assignment and operator results",
      [
        "Compound assignment operators such as [[+=]], [[-=]], and [[*=]] update a mutable binding using its current value. They are shorthand for a calculation followed by assignment and still require the binding to be mutable.",
        "Rust distinguishes expressions, which produce values, from statements, which perform an action and do not produce a value. Assignment is a statement, so it should not be used where a boolean or number result is expected.",
      ],
      "let mut total = 10;\ntotal += 5;\ntotal *= 2;\nlet is_even = total % 2 == 0;",
      "The compound assignments update total; the comparison produces a bool.",
      "let total = 10;\ntotal += 5;",
      "total is immutable. Declare it with let mut total when the program needs to update it.",
    ),
  ],
  r5: [
    lesson(
      "Declare and call a function",
      [
        "A Rust function begins with [[fn]], followed by its name and a parameter list. Each parameter has a name and a type, so the compiler knows what values the function accepts.",
        "Call a function by writing its name with parentheses and supplying arguments in the declared order. A function can be called from main or from another function in the same module.",
      ],
      "fn greet(name: &str) {\n    println!(\"Hello, {name}!\");\n}\n\nfn main() {\n    greet(\"Ada\");\n}",
      "The function accepts a borrowed string slice.",
      "fn greet(name) {\n    println!(\"Hello, {name}!\");\n}",
      "Rust requires parameter types in function declarations. Add a type such as &str so the compiler can check every call.",
    ),
    lesson(
      "Return values and expression blocks",
      [
        "Write an arrow and a type after the parameter list to declare a return type. Use [[return value;]] for an early return, or place the value as the final expression in the function body.",
        "A semicolon turns an expression into a statement with no returned value. Leaving off the semicolon on the final expression is a common Rust pattern when a function should produce a result.",
      ],
      "fn add(a: i32, b: i32) -> i32 {\n    a + b\n}\n\nlet total = add(4, 6);",
      "The final expression is returned as the function result.",
      "fn add(a: i32, b: i32) -> i32 {\n    a + b;\n}",
      "The semicolon discards the expression's value, so this function does not return an i32. Remove the semicolon or write return a + b;.",
    ),
    lesson(
      "Return multiple values with a tuple",
      [
        "A function returns one value, but that value can be a tuple containing several related pieces of data. This is useful when a calculation naturally produces more than one result and a separate named struct would be unnecessary.",
        "The return type describes the tuple shape, including the type of each position. The caller can destructure the returned tuple into separate bindings or keep it as one value.",
      ],
      "fn dimensions(width: u32, height: u32) -> (u32, u32) {\n    (width, height)\n}\n\nlet (w, h) = dimensions(640, 480);",
      "The function returns a tuple that the caller destructures.",
      "fn dimensions(width: u32, height: u32) -> (u32, u32) {\n    width, height\n}",
      "Two comma-separated expressions do not form a tuple by themselves. Wrap them in parentheses: (width, height).",
    ),
  ],
  r6: [
    lesson(
      "if expressions",
      [
        "An [[if]] condition must evaluate to bool. Rust executes the first matching branch and can use [[else if]] for more conditions, followed by an optional else branch.",
        "Unlike a statement-only conditional in some languages, an if expression can produce a value. Every branch used as a value must produce the same type.",
      ],
      "let score = 82;\nlet result = if score >= 75 {\n    \"Pass\"\n} else {\n    \"Retry\"\n};",
      "The if expression produces a string value.",
      "let result = if score >= 75 {\n    \"Pass\"\n} else {\n    0\n};",
      "The branches produce different types, &str and an integer. Make the branch results use a consistent type.",
    ),
    lesson(
      "for, while, and loop",
      [
        "Use [[for]] to visit each item in an iterator, including a numeric range. A range written 1..4 includes 1, 2, and 3; 1..=4 also includes 4.",
        "A [[while]] loop repeats while its condition is true. [[loop]] repeats indefinitely until code exits with break. Use continue to skip the rest of the current pass.",
      ],
      "for number in 1..=3 {\n    println!(\"{number}\");\n}\n\nlet mut count = 0;\nwhile count < 2 {\n    count += 1;\n}",
      "A range loop and a condition-controlled loop.",
      "for number in 1..3 {\n    println!(\"{number}\");\n}",
      "The exclusive range 1..3 stops before 3. Use 1..=3 when the final value should be included.",
    ),
    lesson(
      "Control loop exits with break and continue",
      [
        "Use [[break]] to stop the current loop early and [[continue]] to skip the remaining statements in the current pass. These keywords make loops useful when the stopping condition depends on something found inside the loop body.",
        "A loop expression can return a value from break. This lets a loop search for a result and produce that result directly, rather than storing it in a separate mutable variable first.",
      ],
      "let first_even = loop {\n    let value = next_value();\n    if value % 2 == 0 {\n        break value;\n    }\n};",
      "break value exits the loop and becomes the value of the loop expression.",
      "for value in 1..5 {\n    if value == 3 { continue; }\n    break value;\n}",
      "A for loop does not produce a value through break in this way. Use a loop expression when you need to return a value from the loop, or keep the break without a value.",
    ),
  ],
  r7: [
    lesson(
      "Understand ownership",
      [
        "Every Rust value has an owner, usually the variable binding that holds it. When the owner goes out of scope, Rust drops the value and releases its resources. This rule helps manage memory without a tracing garbage collector.",
        "A value can have only one owner at a time. When a String is assigned to another binding, ownership moves to the new binding and the old name can no longer be used.",
      ],
      "let first = String::from(\"hello\");\nlet second = first;\nprintln!(\"{second}\");",
      "The second binding becomes the String's owner.",
      "let first = String::from(\"hello\");\nlet second = first;\nprintln!(\"{first}\");",
      "The assignment moved ownership from first to second. Use second, or borrow first before the move if both places only need to read the value.",
    ),
    lesson(
      "Move versus Copy",
      [
        "Simple values such as integers and bools implement [[Copy]], so assigning them copies the value and both bindings remain usable. Types that own heap data, such as String, usually move instead.",
        "A move is not a deep clone. It transfers ownership without automatically duplicating the owned data. When a separate owned copy is truly needed, call [[clone()]] and account for the extra work.",
      ],
      "let count_a = 5;\nlet count_b = count_a;\nprintln!(\"{count_a} {count_b}\");\n\nlet name_a = String::from(\"Ada\");\nlet name_b = name_a.clone();",
      "Copy duplicates a small value; clone explicitly duplicates owned data.",
      "let name_a = String::from(\"Ada\");\nlet name_b = name_a;\nprintln!(\"{name_a}\");",
      "String does not implement Copy, so name_a is moved. Use name_a.clone() when a second owned String is needed.",
    ),
    lesson(
      "Ownership across function calls",
      [
        "Passing an owned String to a function transfers ownership to that function. When the function finishes, the value is dropped unless the function returns ownership to the caller.",
        "This behavior is predictable, but it can make a function awkward when the caller only needs to inspect a value. Borrowing with a reference is often the better choice for read-only input.",
      ],
      "fn take_name(name: String) {\n    println!(\"{name}\");\n}\n\nlet user = String::from(\"Mina\");\ntake_name(user);",
      "The function receives ownership of user.",
      "fn take_name(name: String) {\n    println!(\"{name}\");\n}\nlet user = String::from(\"Mina\");\ntake_name(user);\nprintln!(\"{user}\");",
      "take_name consumes the String, so user is no longer available after the call. Change the parameter to &String if the function only needs to read it.",
    ),
  ],
  r8: [
    lesson(
      "Borrow with shared references",
      [
        "A reference lets code access a value without taking ownership. Write [[&value]] to create a shared reference, and accept a reference in a function when it only needs to inspect the argument.",
        "Shared references are read-only. Many shared references may exist at the same time, but they must not outlive the value they point to. The compiler checks these relationships.",
      ],
      "fn length(text: &String) -> usize {\n    text.len()\n}\n\nlet word = String::from(\"rust\");\nlet count = length(&word);\nprintln!(\"{word}: {count}\");",
      "The function borrows the String and leaves ownership with main.",
      "fn length(text: String) -> usize { text.len() }\nlet word = String::from(\"rust\");\nlet count = length(word);\nprintln!(\"{word}: {count}\");",
      "The function takes String by value, so word moves into the call. Use &String when the function only needs to read it.",
    ),
    lesson(
      "Mutable references",
      [
        "A mutable reference is written [[&mut value]] and lets the borrower change the referenced value. The original binding must also be declared with mut before it can be borrowed mutably.",
        "Rust allows either one active mutable reference or any number of shared references to the same value, but not both at once. This rule prevents conflicting reads and writes.",
      ],
      "fn add_suffix(text: &mut String) {\n    text.push_str(\"!\");\n}\n\nlet mut message = String::from(\"Hello\");\nadd_suffix(&mut message);",
      "The function changes the borrowed String without taking it.",
      "let message = String::from(\"Hello\");\nlet text = &mut message;",
      "The binding itself is immutable. Declare let mut message before creating a mutable reference.",
    ),
    lesson(
      "Borrowing rules and reference scope",
      [
        "A mutable borrow must be exclusive while it is active. If a shared reference will be used later, Rust will not allow a conflicting mutable borrow in the meantime.",
        "A borrow usually ends after its last use, not necessarily at the end of the surrounding braces. This lets the compiler accept short, non-overlapping borrowing scopes while rejecting references that could conflict.",
      ],
      "let mut score = 10;\nlet shared = &score;\nprintln!(\"{shared}\");\nlet changed = &mut score;\n*changed += 1;",
      "The shared reference is no longer used before the mutable borrow begins.",
      "let mut score = 10;\nlet shared = &score;\nlet changed = &mut score;\nprintln!(\"{shared} {changed}\");",
      "The shared and mutable borrows overlap because shared is used after the mutable borrow begins. Finish using shared first, then create changed.",
    ),
  ],
  r9: [
    lesson(
      "String and string slices",
      [
        "Rust's [[String]] is an owned, growable UTF-8 string. A [[&str]] is a borrowed string slice, which can refer to part or all of a string without owning the text.",
        "Use String when you need to build or own text, and &str when a function only needs to read text. Convert a string literal to an owned String with [[String::from()]] or [[to_string()]].",
      ],
      "let greeting: &str = \"hello\";\nlet mut message = String::from(greeting);\nmessage.push_str(\" Rust\");\nprintln!(\"{message}\");",
      "An owned String can grow while the slice is read-only.",
      "let greeting: &str = \"hello\";\ngreeting.push_str(\" Rust\");",
      "A string slice is borrowed and cannot be changed this way. Create a mutable String when the text needs to grow.",
    ),
    lesson(
      "Create and update vectors",
      [
        "A [[Vec<T>]] stores a growable sequence of values of type T. The [[vec!]] macro creates a vector with initial items, and push appends another item to the end.",
        "Access a vector by index when the position is known, or use get when the index may be missing. get returns an Option instead of panicking for an out-of-range index.",
      ],
      "let mut scores = vec![80, 92];\nscores.push(88);\nlet first = scores[0];\nlet maybe_fourth = scores.get(3);",
      "The vector grows and get safely handles a missing index.",
      "let scores = vec![80, 92];\nscores.push(88);",
      "push needs mutable access to the vector. Declare it with let mut scores before adding an item.",
    ),
    lesson(
      "Build a small collection-based program",
      [
        "Strings and vectors are commonly used together: a vector can own several String values, while a loop borrows each item for reading. This pattern is useful for lists, names, labels, and other small collections.",
        "The capstone combines the beginner ideas into a tiny reading list. Keep the data in one vector, use a function to display it, and add an item without moving the collection out of its owner.",
      ],
      "fn show_books(books: &[String]) {\n    for book in books {\n        println!(\"- {book}\");\n    }\n}\n\nlet mut books = vec![String::from(\"The Hobbit\")];\nbooks.push(String::from(\"The Little Prince\"));\nshow_books(&books);",
      "A slice lets the function read the vector without taking ownership.",
      "fn show_books(books: Vec<String>) {\n    for book in books { println!(\"{book}\"); }\n}\nlet mut books = vec![String::from(\"Dune\")];\nshow_books(books);\nbooks.push(String::from(\"Solaris\"));",
      "The vector is moved into show_books, so the caller cannot use it afterward. Accept a slice such as &[String] when the function only needs to read the items.",
    ),
  ],
  r10: [
    lesson(
      "Define and create a struct",
      [
        "A struct groups named fields that describe one value. Each field has a type, and the struct definition acts as a blueprint for creating instances with the same shape.",
        "When creating an instance, provide a value for every required field. If the struct owns a String, the instance owns that String too and follows the usual ownership rules.",
      ],
      "struct User {\n    name: String,\n    active: bool,\n}\n\nlet user = User {\n    name: String::from(\"Ada\"),\n    active: true,\n};",
      "A User instance groups a name and an active flag.",
      "struct User { name: String, active: bool }\nlet user = User { name: String::from(\"Ada\") };",
      "The instance is missing the active field. Every field without a default must be supplied when constructing the value.",
    ),
    lesson(
      "Add methods with impl",
      [
        "An [[impl]] block defines functions associated with a type. A method takes self, &self, or &mut self as its first parameter to say whether it consumes, reads, or mutates the instance.",
        "Call a method with dot syntax. A method that only inspects fields usually takes [[&self]], so calling it does not move the struct out of its owner.",
      ],
      "struct Counter { value: i32 }\n\nimpl Counter {\n    fn current(&self) -> i32 { self.value }\n}\n\nlet counter = Counter { value: 4 };\nprintln!(\"{}\", counter.current());",
      "current borrows the instance immutably.",
      "impl Counter {\n    fn current(self) -> i32 { self.value }\n}\nlet counter = Counter { value: 4 };\nprintln!(\"{}\", counter.current());\nprintln!(\"{}\", counter.current());",
      "The method takes ownership of self, so the first call consumes counter. Use &self for a read-only method that should be called repeatedly.",
    ),
    lesson(
      "Update fields and use struct update syntax",
      [
        "Struct fields can be changed through a mutable instance with dot syntax. A mutable instance can update a bool, number, or owned field while still following the ownership rules for each field.",
        "Struct update syntax with [[..existing]] fills omitted fields from another instance. Fields that do not implement Copy may move, so the original instance might no longer be fully usable afterward.",
      ],
      "struct User { name: String, active: bool }\\nlet mut user = User { name: String::from(\\"Ada\\"), active: true };\\nuser.active = false;",
      "A mutable instance allows the active field to change.",
      "let user = User { name: String::from(\\"Ada\\"), active: true };\\nuser.active = false;",
      "The instance is immutable. Declare it with let mut user when a field needs to change.",
    ),
  ],
  r11: [
    lesson(
      "Define enum variants",
      [
        "An enum defines a type that can hold one of several named variants. A variant may carry no data, one value, or several values, which makes the possible states explicit.",
        "Use an enum when a value belongs to a closed set of alternatives, such as a status, direction, or message kind. This is more descriptive than scattering unrelated strings through a program.",
      ],
      "enum Status {\n    Ready,\n    Waiting,\n    Failed(String),\n}\n\nlet current = Status::Failed(String::from(\"offline\"));",
      "The Failed variant carries a reason.",
      "enum Status { Ready, Waiting }\nlet current = Status::Failed(String::from(\"offline\"));",
      "Failed is not one of the declared variants. Add that variant to Status, including its String payload.",
    ),
    lesson(
      "Handle every variant with match",
      [
        "The [[match]] expression compares a value against patterns and runs the first matching arm. Rust checks that the arms cover every possible case, so forgetting a variant is caught at compile time.",
        "A pattern can bind data from a variant. Use [[_]] when a value is intentionally ignored, or a wildcard arm when several remaining cases share the same behavior.",
      ],
      "match current {\n    Status::Ready => println!(\"Ready\"),\n    Status::Waiting => println!(\"Waiting\"),\n    Status::Failed(reason) => println!(\"{reason}\"),\n}",
      "Each declared status has a matching arm.",
      "match current {\n    Status::Ready => println!(\"Ready\"),\n    Status::Waiting => println!(\"Waiting\"),\n}",
      "The match is not exhaustive because Status::Failed is unhandled. Add an arm for that variant or a suitable wildcard arm.",
    ),
    lesson(
      "Use if let for one pattern",
      [
        "match is useful when every enum variant needs its own behavior. When code cares about only one case, [[if let]] can be shorter and keep the successful pattern close to the action.",
        "An if let pattern can bind the data inside a variant. Add else when the other cases need a fallback; otherwise, unmatched values are simply ignored.",
      ],
      "if let Status::Failed(reason) = status {\\n    println!(\\"{reason}\\");\\n}",
      "The reason is bound only when the value is Failed.",
      "if let Status::Failed(reason) = status {\\n    println!(\\"{reason}\\");\\n} else {\\n    println!(\\"{reason}\\");\\n}",
      "reason is introduced by the if let pattern and is not available in the else branch. Use a match when both branches need separate bound values.",
    ),
  ],
  r12: [
    lesson(
      "Store values in a HashMap",
      [
        "A [[HashMap<K, V>]] stores values under unique keys. Insert associates a key with a value, while get looks up a key and returns an Option containing a reference when the key exists.",
        "HashMap iteration order is not guaranteed. Do not rely on entries appearing in the same order every time; use a sorted collection when predictable ordering is required.",
      ],
      "use std::collections::HashMap;\n\nlet mut scores = HashMap::new();\nscores.insert(String::from(\"Blue\"), 10);\nlet score = scores.get(\"Blue\");",
      "A key lookup produces an Option reference.",
      "let scores = HashMap::new();\nscores.insert(String::from(\"Blue\"), 10);",
      "insert needs mutable access because it changes the map. Declare the binding with let mut scores.",
    ),
    lesson(
      "Update and inspect collection entries",
      [
        "Calling insert with an existing key replaces its previous value. Use entry when you want to insert a default only when a key is missing, or update a value already stored under that key.",
        "A HashMap owns its keys and values. Inserting a String key by value moves it into the map, so borrow the key for later lookup or clone it when another owned copy is required.",
      ],
      "let mut visits = HashMap::new();\nvisits.entry(\"home\").or_insert(0);\n*visits.entry(\"home\").or_insert(0) += 1;\nprintln!(\"{:?}\", visits.get(\"home\"));",
      "entry avoids a separate contains-then-insert lookup.",
      "let mut visits = HashMap::new();\nvisits.insert(String::from(\"home\"), 1);\nprintln!(\"{}\", visits[&String::from(\"missing\")]);",
      "Indexing a missing key panics. Use get when absence is possible and handle the returned Option.",
    ),
    lesson(
      "Iterate over a HashMap",
      [
        "A HashMap can be traversed with a for loop. Iterating by shared reference gives access to each key and value without moving the collection out of its owner.",
        "The map does not promise an iteration order. When output needs a predictable order, collect and sort the entries before displaying the results.",
      ],
      "for (name, score) in &scores {\\n    println!(\\"{name}: {score}\\");\\n}",
      "The loop borrows the map and reads each key-value pair.",
      "for (name, score) in scores {\\n    println!(\\"{name}: {score}\\");\\n}\\nprintln!(\\"{}\\", scores.len());",
      "Iterating by value consumes the map. Use &scores when it must remain available after the loop.",
    ),
  ],
  r13: [
    lesson(
      "Represent optional values with Option",
      [
        "The [[Option<T>]] enum represents a value that may be present or absent. Its variants are Some(value) and None, so a caller must consider both possibilities instead of assuming a value always exists.",
        "Use match, if let, or methods such as unwrap_or to handle an Option. Avoid unwrap when absence is a normal possibility because unwrap panics on None.",
      ],
      "let nickname: Option<&str> = Some(\"Mina\");\nlet display_name = nickname.unwrap_or(\"Guest\");\nprintln!(\"{display_name}\");",
      "unwrap_or supplies a fallback when the option is None.",
      "let nickname: Option<&str> = None;\nlet display_name = nickname.unwrap();",
      "unwrap panics when the value is None. Use unwrap_or, match, or another intentional handling path when a value may be absent.",
    ),
    lesson(
      "Return errors with Result",
      [
        "The [[Result<T, E>]] enum represents either Ok(value) or Err(error). It is used when an operation can fail for a reason that the caller may need to handle.",
        "The question mark operator [[?]] returns an Err early from the current function, converting the error when the function's return type supports that conversion. It keeps success-path code easier to read.",
      ],
      "fn parse_count(text: &str) -> Result<u32, std::num::ParseIntError> {\n    let count = text.parse::<u32>()?;\n    Ok(count)\n}",
      "The function returns a parse error instead of hiding it.",
      "fn parse_count(text: &str) -> u32 {\n    let count = text.parse::<u32>()?;\n    count\n}",
      "The ? operator needs a function return type that can carry the error. Return Result<u32, ParseIntError> or handle the error locally.",
    ),
    lesson(
      "Transform or inspect Result values",
      [
        "Result provides methods for common success and error handling. [[map]] transforms the successful value, while [[map_err]] transforms the error. These methods keep the Result shape intact instead of immediately extracting a value.",
        "Use [[unwrap_or]] when a fallback is appropriate, and use match when success and failure need different actions. Do not discard an error simply to silence a warning.",
      ],
      "let parsed = \\"42\\".parse::<u32>();\\nlet doubled = parsed.map(|value| value * 2);\\nprintln!(\\"{doubled:?}\\");",
      "map transforms the successful value and preserves any parse error.",
      "let parsed = \\"not a number\\".parse::<u32>();\\nlet value = parsed.unwrap();",
      "Parsing can fail, so unwrap may panic. Handle the Result or provide a deliberate fallback instead.",
    ),
  ],
  r14: [
    lesson(
      "Organize code into modules",
      [
        "A module groups related functions, types, and other items. The [[mod]] keyword declares a module, and a module can be placed inline or in another source file such as account.rs.",
        "Paths use [[::]] to navigate between modules. A name is private by default outside its current module, which makes the public API deliberate instead of exposing every implementation detail.",
      ],
      "mod account {\n    fn normalize(name: &str) -> String {\n        name.trim().to_lowercase()\n    }\n}\n\nfn main() {}",
      "The helper stays private inside account.",
      "mod account { fn normalize(name: &str) -> String { name.to_string() } }\nfn main() { account::normalize(\"Ada\"); }",
      "normalize is private to the account module, so main cannot call it. Mark the function pub when it is intentionally part of the module's public interface.",
    ),
    lesson(
      "Use pub and imports",
      [
        "Add [[pub]] to make an item accessible outside its current private boundary. A public struct can still have private fields, so callers may be allowed to name the type without being allowed to construct or edit every detail.",
        "The [[use]] keyword brings a path into scope and can shorten repeated references. Re-export with pub use only when you want a name to become part of the module's public API.",
      ],
      "mod account {\n    pub struct User { pub name: String }\n}\n\nuse account::User;\nlet user = User { name: String::from(\"Ada\") };",
      "The type and its field are public to the surrounding module.",
      "mod account { pub struct User { name: String } }\nuse account::User;\nlet user = User { name: String::from(\"Ada\") };",
      "The field name is private, so outside code cannot construct User with a struct literal. Provide a public constructor or make the field public if that is intended.",
    ),
    lesson(
      "Split a module across files",
      [
        "A module can be declared in its own file instead of being written inline. For example, [[mod account;]] in main.rs loads account.rs or account/mod.rs from the source folder.",
        "The module's visibility rules still apply when it moves to another file. Use pub only for items intended to be accessible outside the module, and keep internal helpers private.",
      ],
      "src/main.rs\\nmod account;\\n\\nfn main() { account::open(); }\\n\\nsrc/account.rs\\npub fn open() { println!(\\"Account opened\\"); }",
      "The module declaration loads a separate source file.",
      "src/main.rs\\nmod account;\\n\\nsrc/account.rs\\nfn open() {}",
      "open is private inside account, so main cannot call it. Mark the function pub when it is part of the module's public interface.",
    ),
  ],
  r15: [
    lesson(
      "Define and implement a trait",
      [
        "A trait describes behavior that a type promises to provide. It can declare required methods and may also include default method bodies that implementors can reuse.",
        "Write [[impl TraitName for TypeName]] to implement the behavior for a type. Different types can implement the same trait in their own way.",
      ],
      "trait Describe {\n    fn describe(&self) -> String;\n}\n\nstruct Book { title: String }\nimpl Describe for Book {\n    fn describe(&self) -> String { self.title.clone() }\n}",
      "Book supplies the method required by Describe.",
      "trait Describe { fn describe(&self) -> String; }\nstruct Book { title: String }\nimpl Describe for Book { fn title(&self) -> String { self.title.clone() } }",
      "The implementation defines title, but the trait requires describe. Implement the exact method signature declared by the trait.",
    ),
    lesson(
      "Use trait bounds",
      [
        "A trait bound restricts a generic type to values that implement a required trait. The bound tells the compiler which methods are available inside the function.",
        "Use [[T: TraitName]] in a generic parameter or a where clause when the signature has several constraints. Rust can then check the function body for every supported type.",
      ],
      "fn show<T: std::fmt::Display>(value: T) {\n    println!(\"{value}\");\n}\n\nshow(42);\nshow(\"hello\");",
      "Both values implement Display, so the same function accepts them.",
      "fn show<T>(value: T) {\n    println!(\"{value}\");\n}",
      "The generic T has no Display bound, so the compiler cannot assume it supports formatting. Add T: std::fmt::Display.",
    ),
    lesson(
      "Derive common traits",
      [
        "Rust's [[derive]] attribute can automatically implement common traits when a type's fields support them. Debug enables diagnostic formatting, while Clone provides an explicit way to duplicate a value.",
        "Deriving a trait is not a replacement for understanding its behavior. Choose only traits that make sense for the type, and implement one manually when its default behavior is not appropriate.",
      ],
      "#[derive(Debug, Clone)]\\nstruct Book { title: String }\\nlet original = Book { title: String::from(\\"Dune\\") };\\nlet copy = original.clone();\\nprintln!(\\"{copy:?}\\");",
      "The derived traits support cloning and debug formatting.",
      "struct Book { title: String }\\nlet book = Book { title: String::from(\\"Dune\\") };\\nprintln!(\\"{book:?}\\");",
      "Book does not implement Debug automatically. Add #[derive(Debug)] or write a manual Debug implementation before using debug formatting.",
    ),
  ],
  r16: [
    lesson(
      "Write generic functions",
      [
        "A generic function uses a type parameter such as [[T]] so one implementation can work with different types. The compiler checks each concrete use and generates code appropriate to the types involved.",
        "Generic parameters do not make Rust dynamically typed. The type is still known at compile time, and the function must be valid for every type allowed by its constraints.",
      ],
      "fn first<T>(items: &[T]) -> Option<&T> {\n    items.first()\n}\n\nlet numbers = [10, 20, 30];\nlet value = first(&numbers);",
      "The function works with a slice of any element type.",
      "fn first<T>(items: &[T]) -> T {\n    items[0]\n}",
      "The function tries to return an owned T from a borrowed slice. Return a reference such as Option<&T>, or require and create an owned clone.",
    ),
    lesson(
      "Generic structs and constraints",
      [
        "Structs can also declare type parameters. A [[Point<T>]] can store values of one type without creating a separate struct for every numeric type.",
        "Add trait bounds when an operation needs a capability, such as comparing two values or displaying them. Keep the bound as narrow as possible so the type remains reusable.",
      ],
      "struct Pair<T> { first: T, second: T }\n\nimpl<T> Pair<T> {\n    fn new(first: T, second: T) -> Self {\n        Self { first, second }\n    }\n}\nlet pair = Pair::new(1, 2);",
      "One generic struct can store a pair of integers, strings, or other types.",
      "struct Pair<T> { first: T, second: u32 }\nlet pair: Pair<String> = Pair { first: String::from(\"a\"), second: String::from(\"b\") };",
      "The second field is declared as u32, but the struct literal supplies a String. Keep the field values consistent with the declared types.",
    ),
    lesson(
      "Write where clauses for readable constraints",
      [
        "A generic function can require more than one trait. Inline bounds are useful for short signatures, but several bounds can make a line difficult to scan. A [[where]] clause moves the requirements below the function signature.",
        "Trait bounds are compile-time promises about the operations a type supports. They do not add methods to a type or convert a value; they let the compiler verify the generic implementation.",
      ],
      "fn show<T>(value: T)\\nwhere\\n    T: std::fmt::Debug,\\n{\\n    println!(\\"{value:?}\\");\\n}",
      "The where clause requires T to support debug formatting.",
      "fn show<T>(value: T) { println!(\\"{value:?}\\"); }",
      "The function uses Debug formatting without requiring T: Debug. Add the trait bound so the compiler knows that every allowed T supports it.",
    ),
  ],
  r17: [
    lesson(
      "Why lifetimes exist",
      [
        "A reference must not outlive the value it points to. Rust checks this relationship at compile time so a program cannot keep using a reference after its data has been dropped.",
        "Many lifetimes are inferred automatically. An explicit lifetime annotation does not make data live longer; it describes a relationship between references so the compiler can verify that the relationship is valid.",
      ],
      "fn first_word(text: &str) -> &str {\n    text.split_whitespace().next().unwrap_or(\"\")\n}",
      "The returned slice is borrowed from text.",
      "fn dangling() -> &String {\n    let text = String::from(\"temporary\");\n    &text\n}",
      "text is dropped when the function returns, so the reference would point to data that no longer exists. Return an owned String or borrow from an input with a valid lifetime.",
    ),
    lesson(
      "Annotate related input and output references",
      [
        "Write a lifetime parameter such as [[<'a>]] when a function returns a reference and the compiler needs to know which input borrow it is related to. The annotation connects the lifetimes; it does not set a timer or extend the data's lifetime.",
        "When a returned reference could come from more than one input, the signature must describe the relationship precisely. Callers still need to keep the referenced data alive for as long as the returned reference is used.",
      ],
      "fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {\n    if a.len() >= b.len() { a } else { b }\n}",
      "The output borrow is valid for the shared lifetime of the inputs.",
      "fn longer<'a>(a: &str, b: &str) -> &'a str {\n    if a.len() >= b.len() { a } else { b }\n}",
      "The output lifetime 'a is not connected to either input. Annotate both inputs with &'a str so the returned reference is tied to their valid scope.",
    ),
    lesson(
      "Use lifetimes in structs that hold references",
      [
        "A struct that stores a reference must describe how long that reference is allowed to remain valid. A lifetime parameter such as [[<'a>]] connects the stored borrow to the lifetime of the data supplied by the caller.",
        "The annotation does not make data live longer. It restricts how long the struct value can be used so the compiler can ensure the borrowed text remains valid whenever the struct is accessed.",
      ],
      "struct Excerpt<'a> { text: &'a str }\\nlet novel = String::from(\\"A long story\\");\\nlet part = Excerpt { text: &novel };",
      "The Excerpt cannot outlive the String it borrows from.",
      "struct Excerpt { text: &str }",
      "A struct field that stores a reference needs a lifetime parameter in its type. Add <'a> and write text: &'a str.",
    ),
  ],
  r18: [
    lesson(
      "Create closures",
      [
        "A closure is an anonymous function that can be stored in a variable or passed to another function. It uses vertical bars for parameters and can capture values from the surrounding scope.",
        "The compiler infers most closure parameter and return types from use. A closure may borrow captured values, mutably borrow them, or take ownership depending on how it is used.",
      ],
      "let multiplier = 3;\nlet triple = |number| number * multiplier;\nprintln!(\"{}\", triple(4));",
      "The closure reads multiplier from its environment.",
      "let triple = |number| number * multiplier;\nlet multiplier = 3;",
      "The closure is created before multiplier exists. Declare the captured value before creating the closure.",
    ),
    lesson(
      "Process values with iterators",
      [
        "An iterator produces a sequence of values one at a time. Methods such as [[map]], [[filter]], and [[take]] describe transformations, and the work is usually lazy until a consuming method requests the results.",
        "Use [[collect]] to build a new collection from an iterator. Add a type annotation when Rust cannot infer which collection or element type you want.",
      ],
      "let values = vec![1, 2, 3, 4];\nlet doubled: Vec<i32> = values.iter()\n    .map(|value| value * 2)\n    .filter(|value| *value > 4)\n    .collect();",
      "The iterator transforms, filters, then collects the results.",
      "let values = vec![1, 2, 3];\nlet doubled = values.iter().map(|value| value * 2);\nprintln!(\"{:?}\", doubled);",
      "map returns an iterator adapter, not a ready-made vector. Use collect when you need to materialize the results into a collection.",
    ),
    lesson(
      "Choose how an iterator borrows or consumes a collection",
      [
        "Calling [[iter()]] creates an iterator that borrows each item, so the original collection remains available. Calling [[into_iter()]] consumes the collection and yields its items by value when the collection's IntoIterator implementation does so.",
        "Choose the form based on ownership needs. Borrow when code only needs to inspect values; consume when the collection is no longer needed and ownership of its elements should move into the loop or pipeline.",
      ],
      "let names = vec![String::from(\\"Ada\\")];\\nfor name in names.iter() { println!(\\"{name}\\"); }\\nprintln!(\\"{} names\\", names.len());",
      "iter borrows the values, so names remains available afterward.",
      "let names = vec![String::from(\\"Ada\\")];\\nfor name in names.into_iter() { println!(\\"{name}\\"); }\\nprintln!(\\"{} names\\", names.len());",
      "into_iter consumes the vector, so names cannot be used after the loop. Use iter when the collection must remain available.",
    ),
  ],
  r19: [
    lesson(
      "Heap allocation with Box",
      [
        "Most values are stored directly where they are owned. [[Box<T>]] owns a value stored on the heap and provides a pointer-like way to access it, while still following Rust's ownership rules.",
        "A Box is useful for large values, values whose size is not known at compile time, and recursive data structures. When the Box owner is dropped, its heap allocation is released.",
      ],
      "let boxed_number = Box::new(5);\nprintln!(\"{boxed_number}\");\n\nlet owned_number: i32 = *boxed_number;",
      "Dereferencing the Box reads the value it owns.",
      "let boxed_number = Box::new(5);\nlet text: String = boxed_number;",
      "The Box contains an integer, not a String. The type of the value must match the variable receiving it.",
    ),
    lesson(
      "Shared ownership with Rc and Arc",
      [
        "Use [[Rc<T>]] when several parts of one thread need to own the same value. Cloning an Rc creates another owner of the same allocation; it does not clone the inner value.",
        "[[Arc<T>]] provides atomic reference counting for shared ownership across threads. Shared ownership alone does not make an inner value safe to mutate; use suitable synchronization such as Mutex when mutation is required.",
      ],
      "use std::rc::Rc;\n\nlet first = Rc::new(String::from(\"shared\"));\nlet second = Rc::clone(&first);\nprintln!(\"{} {}\", first, second);",
      "Both handles point to one shared String allocation.",
      "use std::rc::Rc;\nlet first = Rc::new(String::from(\"shared\"));\nstd::thread::spawn(move || println!(\"{first}\"));",
      "Rc is not thread-safe and cannot be sent between threads. Use Arc for shared ownership that crosses thread boundaries.",
    ),
    lesson(
      "Use interior mutability with RefCell",
      [
        "Interior mutability allows a value to be changed through a shared outer reference when the type performs its own access checks. [[RefCell<T>]] checks borrowing rules at runtime instead of compile time.",
        "RefCell is useful in a single-threaded design that needs controlled mutation through shared references. If conflicting borrows occur, the program panics at runtime, so ordinary references remain preferable when they work.",
      ],
      "use std::cell::RefCell;\\nlet value = RefCell::new(5);\\n*value.borrow_mut() += 1;\\nprintln!(\\"{}\\", value.borrow());",
      "RefCell checks the borrow when borrow or borrow_mut is called.",
      "let value = std::cell::RefCell::new(5);\\nlet first = value.borrow_mut();\\nlet second = value.borrow_mut();",
      "RefCell does not allow two active mutable borrows. The second borrow_mut call panics while the first guard is still alive.",
    ),
  ],
  r20: [
    lesson(
      "Spawn and join threads",
      [
        "A thread lets a program run work concurrently. [[thread::spawn]] starts a new thread and returns a JoinHandle, which can be used to wait for that work to finish.",
        "The closure passed to a spawned thread may outlive the current stack frame. Use the move keyword when the thread should take ownership of values from its environment.",
      ],
      "use std::thread;\n\nlet message = String::from(\"worker ready\");\nlet worker = thread::spawn(move || {\n    println!(\"{message}\");\n});\nworker.join().unwrap();",
      "The thread owns message and the main thread waits for completion.",
      "let worker = std::thread::spawn(|| {\n    println!(\"{message}\");\n});",
      "A spawned thread may outlive the borrowed local value. Move an owned value into the closure, or use scoped threads when borrowing is appropriate.",
    ),
    lesson(
      "Protect shared mutable state",
      [
        "A [[Mutex<T>]] provides mutual exclusion: only one thread can hold its lock at a time. Locking returns a guard, and the guard releases the lock when it goes out of scope.",
        "Wrap a shared Mutex in [[Arc]] when multiple threads need to own access to it. This is a standard pattern for counters and other shared state, though a design that avoids shared mutation may be simpler.",
      ],
      "use std::sync::{Arc, Mutex};\nlet total = Arc::new(Mutex::new(0));\nlet worker_total = Arc::clone(&total);\nlet handle = std::thread::spawn(move || {\n    *worker_total.lock().unwrap() += 1;\n});\nhandle.join().unwrap();",
      "Arc shares the lock; Mutex protects the inner integer.",
      "let total = std::sync::Mutex::new(0);\nstd::thread::spawn(|| { *total.lock().unwrap() += 1; });",
      "The spawned closure tries to borrow a local value that may not live long enough and is not shared with the thread. Use Arc<Mutex<T>> and move a cloned Arc into the closure.",
    ),
    lesson(
      "Send messages between threads",
      [
        "Shared mutable state is not the only way to coordinate threads. A channel sends owned values from one thread to another, allowing the receiver to process messages without directly sharing the sender's data.",
        "The standard library's [[mpsc]] channel supports multiple producers and one consumer. Sending transfers ownership of a message, and receiving can block until a value arrives or all senders are dropped.",
      ],
      "use std::sync::mpsc;\\nuse std::thread;\\nlet (sender, receiver) = mpsc::channel();\\nthread::spawn(move || sender.send(String::from(\\"ready\\")).unwrap());\\nlet message = receiver.recv().unwrap();",
      "The worker sends an owned String to the receiving thread.",
      "let (sender, receiver) = std::sync::mpsc::channel();\\nsender.send(String::from(\\"ready\\"));\\nlet message = receiver;",
      "receiver is the receiving end, not the received message. Call recv() to obtain a Result containing the next sent value.",
    ),
  ],
  r21: [
    lesson(
      "Understand async functions and futures",
      [
        "An [[async fn]] returns a Future, a value that represents work that may complete later. Calling the function creates that future; it does not by itself run the asynchronous work to completion.",
        "An async runtime polls futures and schedules tasks when they can make progress. Rust's standard library defines the Future trait, while runtimes provide the executor and common asynchronous I/O facilities.",
      ],
      "async fn load_message() -> String {\n    String::from(\"ready\")\n}\n\n// Inside an async context:\nlet message = load_message().await;",
      "await waits for a future from within an async context.",
      "async fn load_message() -> String { String::from(\"ready\") }\nfn main() { let message = load_message(); }",
      "main stores the Future but never awaits or runs it. Use an async runtime's entry point or executor when the program needs to complete asynchronous work.",
    ),
    lesson(
      "Await work without blocking a thread",
      [
        "The [[.await]] operator suspends the current async task until its future can make progress. The runtime may run other ready tasks while this task is waiting, rather than keeping a thread blocked for the entire wait.",
        "Async code is useful for many concurrent I/O operations, but it is not automatically faster for CPU-heavy calculations. Choose an async runtime and its APIs based on the application, and keep blocking work away from executor threads.",
      ],
      "async fn load_pair() -> (String, String) {\n    let first = load_message().await;\n    let second = load_message().await;\n    (first, second)\n}",
      "Each await point yields control when the future is not ready.",
      "async fn load_pair() -> (String, String) {\n    let first = load_message();\n    let second = load_message();\n    (first, second)\n}",
      "The variables hold Future values, not the String results. Await each future when the completed values are needed.",
    ),
    lesson(
      "Run async code with a runtime",
      [
        "Rust's standard library defines futures but does not provide a general-purpose async executor. An application normally chooses a runtime crate to schedule tasks and provide asynchronous timers, networking, and I/O.",
        "The entry point and task APIs depend on the runtime. This example uses Tokio, so the dependency and feature flags must be added to Cargo.toml before it can compile.",
      ],
      'Cargo.toml\\n[dependencies]\\ntokio = { version = "1", features = ["macros", "rt-multi-thread"] }\\n\\n// src/main.rs\\n#[tokio::main]\\nasync fn main() {\\n    println!("runtime ready");\\n}',
      "Tokio supplies the executor used by the async main function.",
      "async fn main() { println!(\\"runtime ready\\"); }",
      "An ordinary Rust binary does not automatically execute an async main function. Use a runtime-provided entry point or explicitly run the future with an executor.",
    ),
  ],
  r22: [
    lesson(
      "Read and write files",
      [
        "The standard library's [[std::fs]] module provides straightforward file operations. [[read_to_string]] reads a UTF-8 text file into an owned String, while [[write]] writes bytes to a path.",
        "File operations can fail because a file is missing, permissions are denied, or the device reports an error. They return Result, so callers should decide how to handle success and failure.",
      ],
      "use std::fs;\n\nfn read_notes() -> Result<String, std::io::Error> {\n    let text = fs::read_to_string(\"notes.txt\")?;\n    Ok(text)\n}",
      "The function propagates I/O errors to its caller.",
      "let text = std::fs::read_to_string(\"notes.txt\").unwrap();",
      "unwrap panics when the file cannot be read. It may be acceptable in a tiny example, but application code should usually handle or return the error.",
    ),
    lesson(
      "Propagate and handle I/O errors",
      [
        "Use the question mark operator to return an error from the current function when its return type supports that error. This avoids repeating match logic for every operation that can fail.",
        "At an application boundary, handle the error with match or a suitable message rather than silently discarding it. Keep the original error information available for debugging.",
      ],
      "fn save_notes(text: &str) -> Result<(), std::io::Error> {\n    std::fs::write(\"notes.txt\", text)?;\n    Ok(())\n}\n\nmatch save_notes(\"Study Rust\") {\n    Ok(()) => println!(\"Saved\"),\n    Err(error) => eprintln!(\"Could not save: {error}\"),\n}",
      "The function propagates errors; the caller decides what to display.",
      "fn save_notes(text: &str) -> Result<(), std::io::Error> {\n    std::fs::write(\"notes.txt\", text);\n    Ok(())\n}",
      "The write result is ignored, so the function reports success even when writing failed. Use ? or explicitly inspect the Result.",
    ),
    lesson(
      "Read large files line by line",
      [
        "Reading a whole file into one String is convenient for small text files, but it may use substantial memory for a very large file. [[BufRead]] provides buffered reading so a program can process input incrementally.",
        "Use [[BufReader]] with a File and iterate over its lines. Each line is returned as a Result because reading from a device or file can fail partway through the operation.",
      ],
      "use std::fs::File;\\nuse std::io::{self, BufRead, BufReader};\\nfn read_lines() -> io::Result<()> {\\n    let file = File::open(\\"notes.txt\\")?;\\n    for line in BufReader::new(file).lines() { println!(\\"{}\\", line?); }\\n    Ok(())\\n}",
      "Buffered reading handles one line at a time and propagates I/O errors.",
      "let file = std::fs::File::open(\\"notes.txt\\");\\nlet reader = std::io::BufReader::new(file);",
      "File::open returns a Result, not a File directly. Handle the result or use ? inside a function with a compatible Result return type.",
    ),
  ],
  r23: [
    lesson(
      "Write unit tests",
      [
        "A unit test is a small check that verifies one behavior. Mark a test function with [[#[test]]], then use assertions such as [[assert!]] and [[assert_eq!]] to state what should be true.",
        "Run [[cargo test]] to compile and execute the test suite. A failing assertion makes the test fail and reports where the expected behavior differed from the actual result.",
      ],
      "#[test]\nfn adds_values() {\n    assert_eq!(2 + 3, 5);\n}",
      "The test passes when the expression equals the expected value.",
      "#[test]\nfn adds_values() {\n    assert_eq!(2 + 3, 6);\n}",
      "The assertion's expected value is wrong, so the test fails. Update the expectation only when it matches the intended behavior.",
    ),
    lesson(
      "Use Cargo dependencies and commands",
      [
        "Cargo reads project configuration from [[Cargo.toml]]. Add external crates under dependencies, and Cargo resolves compatible versions into a lockfile so builds can be repeated consistently.",
        "Useful project commands include [[cargo check]], [[cargo test]], [[cargo fmt]], and [[cargo clippy]]. They check types, run tests, format source, and report common code-quality issues respectively.",
      ],
      '[dependencies]\nserde = { version = "1", features = ["derive"] }\n\n# Common commands\n# cargo check\n# cargo test\n# cargo fmt\n# cargo clippy',
      "A manifest dependency plus common Cargo checks.",
      '[dependencies]\nserde = "latest"',
      "latest is not a semantic version requirement that Cargo can resolve as a version number. Use a version requirement such as 1 and review the resolved lockfile.",
    ),
    lesson(
      "Separate unit and integration tests",
      [
        "Unit tests are commonly placed in a [[#[cfg(test)]]] module near the code they exercise. They can access private items in the parent module, which makes them useful for checking internal behavior.",
        "Integration tests live in the project's tests directory and use the public interface like an external caller. Run both kinds with cargo test, and keep tests focused on observable behavior rather than implementation details.",
      ],
      "pub fn add(a: i32, b: i32) -> i32 { a + b }\\n\\n#[cfg(test)]\\nmod tests {\\n    use super::*;\\n    #[test]\\n    fn adds_values() { assert_eq!(add(2, 3), 5); }\\n}",
      "A unit test module can use super to access the parent module's items.",
      "#[test]\\nfn adds_values() { assert_eq!(add(2, 3), 6); }",
      "The expected result is incorrect for 2 + 3. A test should encode the intended behavior rather than adjusting the expected value to silence a failure.",
    ),
  ],
};
