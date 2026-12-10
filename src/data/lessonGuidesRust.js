// Guided teaching notes for the Rust Beginner track.
// Each lesson follows: goal -> explanation -> worked steps -> retrieval check.

const guide = (goal, body, walkthrough, question, options, correct, explanation, capstone = null) => ({
  goal,
  body,
  walkthrough: walkthrough.map(([label, code, detail]) => ({ label, code, detail })),
  check: { question, options, correct, explanation },
  ...(capstone ? { capstone } : {}),
});

export const RUST_LESSON_GUIDES = {
  r1: [
    guide(
      "Recognise the main function and explain how a basic Rust program prints a message.",
      [
        "A Rust executable starts at [[fn main()]]. The [[fn]] keyword declares a function, while main is the conventional entry point the runtime calls when the program begins. The braces mark the function body.",
        "[[println!]] is a macro that writes formatted text followed by a newline. The exclamation mark is part of the syntax and tells you that the code is invoking a macro rather than calling an ordinary function.",
      ],
      [
        ["Declare the entry point", "fn main() { }", "The function must be named main in lowercase for a normal Rust binary. The braces contain the statements that run when the program starts."],
        ["Print one line", "println!(\"Hello, world!\");", "The macro writes the text and then adds a newline. The semicolon ends this statement inside the function body."],
      ],
      "Which function is the conventional starting point of a Rust binary?",
      ["start()", "main()", "run()"],
      1,
      "A Rust binary begins at fn main(). Other functions can be called from main, but they do not replace the program entry point.",
    ),
    guide(
      "Use Cargo to create a project and distinguish checking, building, and running it.",
      [
        "Cargo is Rust's standard project and build tool. It creates a consistent folder layout and a Cargo.toml manifest, where project metadata and dependencies are recorded. A new Cargo binary usually places its source in src/main.rs.",
        "The commands have different jobs. [[cargo check]] checks whether the code is valid, [[cargo build]] creates a compiled program, and [[cargo run]] builds and launches it. Cargo reuses build output when it can.",
      ],
      [
        ["Create the project", "cargo new hello_rust", "Cargo creates a folder with a manifest and a source file. The generated main.rs contains a small starting program."],
        ["Run the project", "cargo run", "Cargo compiles the project when needed and then launches the resulting binary. Run this command from the folder containing Cargo.toml."],
      ],
      "Which Cargo command checks the project without producing the final executable?",
      ["cargo check", "cargo clean", "cargo publish"],
      0,
      "cargo check validates the code and types without producing the final executable, which makes it useful during development.",
    ),
    guide(
      "Edit the generated Rust source and distinguish it from the Cargo manifest.",
      [
        "Cargo creates [[src/main.rs]] for a new binary. This is where the program's functions and statements live. The manifest [[Cargo.toml]] has a different job: it records package information and dependencies that Cargo needs to build the project.",
        "Keeping those roles separate makes a project easier to understand. Put Rust code in a .rs source file and package settings in Cargo.toml. As the project grows, source files can be split into modules without turning the manifest into a code file.",
      ],
      [
        ["Find the entry source", "src/main.rs", "This is the default source file for a small Cargo binary. It contains Rust code that the compiler turns into the program."],
        ["Keep package settings in the manifest", "[package]\\nname = \\"hello_rust\\"\\nversion = \\"0.1.0\\"\\nedition = \\"2024\\"", "Cargo.toml declares package metadata and configuration. It is not the place to paste fn main or other Rust statements."],
      ],
      "Where should the fn main() function for a new Cargo binary normally be written?",
      ["Cargo.toml", "src/main.rs", "Cargo.lock"],
      1,
      "src/main.rs is the default Rust source file for a binary. Cargo.toml is the package manifest and Cargo.lock records resolved dependency versions.",
    ),
  ],
  r2: [
    guide(
      "Create a binding and explain why Rust variables are immutable unless mut is written.",
      [
        "Rust creates a variable binding with [[let]]. By default, the binding is immutable, so the name cannot be assigned a different value after it has been initialised. This default makes unexpected changes less likely.",
        "Add [[mut]] when the value genuinely needs to change. Mutability belongs to the binding, not to every value automatically, so use it only where updates are part of the program's design.",
      ],
      [
        ["Create an immutable binding", "let score = 42;", "The name score refers to the value 42. A later assignment to score is not allowed because the binding is immutable."],
        ["Declare a changing binding", "let mut attempts = 0; attempts += 1;", "The mut keyword allows attempts to be reassigned. The compound assignment adds one to the current value."],
      ],
      "Which declaration allows a variable to be reassigned?",
      ["let score = 10;", "let mut score = 10;", "const score = 10;"],
      1,
      "let mut makes the binding mutable. A plain let binding and a const cannot be reassigned.",
    ),
    guide(
      "Distinguish shadowing from reassignment and declare constants with an explicit type.",
      [
        "Shadowing creates a new binding with the same name by using [[let]] again. The new binding can have a different type, which is useful when converting data from one form to another without inventing another temporary name.",
        "A [[const]] is a compile-time constant and must include a type annotation. Constants are not mutable, and their names conventionally use uppercase letters with underscores.",
      ],
      [
        ["Shadow a text value with a number", "let amount = \"12\"; let amount: u32 = amount.parse().unwrap();", "The second let introduces a new amount binding. The text is parsed into a u32, and the first binding is no longer the active name."],
        ["Declare a constant", "const MAX_RETRIES: u8 = 3;", "A constant includes its type and a value known at compile time. It cannot be changed while the program runs."],
      ],
      "What does shadowing do in Rust?",
      ["Creates a new binding with the same name", "Makes every variable mutable", "Changes a value without a new let"],
      0,
      "Shadowing uses let to create a new binding that reuses an existing name. It is different from reassigning a mutable binding.",
    ),
    guide(
      "Explain lexical scope and ensure every local binding is initialised before it is read.",
      [
        "A binding is available in the block where it is declared and in nested blocks inside that scope. When the closing brace is reached, bindings declared only inside that block are no longer available. This prevents local names from leaking into unrelated code.",
        "Rust also checks that a local variable receives a value before it is read. A binding may be declared before its assignment, but every possible path to a later read must initialise it first. The compiler catches paths that could use an uninitialised value.",
      ],
      [
        ["Declare a binding for later initialisation", "let result;\\nresult = 42;", "The binding is declared first and receives a value before it is used. Rust can verify that the assignment happens on every path before the read."],
        ["Keep block-local names inside their scope", "{ let temporary = 42; }", "temporary is only available inside the braces. Code after the block cannot refer to that name."],
      ],
      "Can code after a block use a variable declared only inside that block?",
      ["Yes, all local variables are global", "No, the binding is out of scope", "Only when it is mutable"],
      1,
      "A binding declared inside a block is limited to that block and its nested scopes. It is no longer available after the closing brace.",
    ),
  ],
  r3: [
    guide(
      "Identify common primitive Rust types and choose a type that represents the intended value.",
      [
        "Rust offers signed and unsigned integer types, floating-point types, booleans, and characters. An [[i32]] can represent negative integers, while a [[u8]] represents values from 0 through 255.",
        "A [[bool]] stores true or false. A [[char]] stores one Unicode scalar value and uses single quotes. Text strings use double quotes and have different types from char.",
      ],
      [
        ["Choose an integer type", "let temperature: i32 = -4;", "i32 is signed, so it can represent a negative temperature as well as positive whole numbers."],
        ["Choose a boolean and character", "let ready: bool = true; let initial: char = 'R';", "The boolean stores a truth value. The character uses single quotes and contains one Unicode scalar value."],
      ],
      "Which type is suitable for a value that may be negative?",
      ["u8", "i32", "bool"],
      1,
      "i32 is a signed integer and can represent negative values. u8 is unsigned, while bool represents true or false.",
    ),
    guide(
      "Explain type inference and use explicit conversions instead of expecting Rust to coerce numeric types.",
      [
        "The compiler often infers a variable's type from its initial value and later use. An explicit annotation is still useful when the type is ambiguous or when you want the reader to see the expected range.",
        "Rust does not silently convert between unrelated numeric types. Use an explicit cast for suitable primitive conversions or parse text into a target type. Parsing can fail, so its Result should be handled thoughtfully.",
      ],
      [
        ["Let Rust infer a type", "let count = 5;", "The compiler infers an integer type from the value and its context. You can add : i32 when you need to make the choice explicit."],
        ["Convert text with parsing", "let count: u32 = \"12\".parse().unwrap();", "parse converts text into the requested type. In production code, handle the Result rather than assuming the text is always valid."],
      ],
      "What happens when Rust needs to convert an f64 to an i32?",
      ["It always converts implicitly", "The programmer must convert explicitly", "It changes the value to a String"],
      1,
      "Rust does not silently coerce a floating-point value into an integer. Use an explicit conversion and understand that a cast may discard the fractional part.",
    ),
    guide(
      "Compare tuples and fixed-size arrays and choose the collection that matches the data.",
      [
        "A tuple groups a fixed number of values that may have different types. Access its fields by position, such as [[person.0]]. The tuple's number of fields and their types are known at compile time.",
        "An array stores a fixed number of values of one element type. Its length is part of its type, and it cannot grow like a Vec. Choose a tuple for a small group of differently typed values and an array for a fixed-size sequence of similar values.",
      ],
      [
        ["Group different fields in a tuple", "let person = (\\"Ada\\", 36, true);\\nlet name = person.0;", "The tuple contains a string slice, an integer, and a boolean. The first field is accessed with .0."],
        ["Declare a fixed-size array", "let scores: [i32; 3] = [80, 90, 95];", "The type says the array contains three i32 values. It cannot be resized with push like a vector."],
      ],
      "Which collection stores a fixed number of values that may have different types?",
      ["Tuple", "Array", "Vec"],
      0,
      "A tuple can group values with different types. An array and a Vec each store elements of one element type, but a Vec can grow.",
    ),
  ],
  r4: [
    guide(
      "Use arithmetic and comparison operators and distinguish assignment from equality checks.",
      [
        "Arithmetic operators calculate with numbers. The [[%]] operator returns a remainder, which is useful for checks such as whether a value is divisible by two. Parentheses can make the intended order of operations clearer.",
        "Comparison operators produce bool values. A single equals sign assigns a value, while a double equals sign compares two values. The result of a comparison can be stored or used as a condition.",
      ],
      [
        ["Calculate a remainder", "let remainder = 10 % 3;", "The result is 1 because 3 fits into 10 three times with one left over."],
        ["Compare two values", "let is_ready = score >= 75;", "The comparison produces true when score is at least 75 and false otherwise."],
      ],
      "Which operator checks whether two values are equal?",
      ["=", "==", "=>"],
      1,
      "The double equals operator compares values for equality. A single equals sign is assignment.",
    ),
    guide(
      "Combine boolean conditions and make the logic of a rule readable.",
      [
        "Rust uses [[&&]] for logical AND, [[||]] for logical OR, and [[!]] for logical NOT. Both sides of an AND or OR expression must be boolean values, and the operators short-circuit when the result is already known.",
        "Use parentheses when a condition mixes several operators or when the grouping is not immediately clear. Rust has separate bitwise operators, so use the double-character forms for short-circuit boolean logic.",
      ],
      [
        ["Require two conditions", "let can_enter = age >= 18 && has_ticket;", "Both comparisons must be true for can_enter to be true. If the age condition is false, the second side need not be evaluated."],
        ["Negate a boolean", "let needs_help = !is_ready;", "The exclamation mark flips a boolean. If is_ready is false, needs_help becomes true."],
      ],
      "Which operator means logical OR in Rust?",
      ["||", "&&", "!="],
      0,
      "The double pipe operator means logical OR. It returns true when at least one side is true.",
    ),
    guide(
      "Use compound assignment and distinguish value-producing expressions from assignment statements.",
      [
        "Compound assignment operators such as [[+=]], [[-=]], and [[*=]] update a mutable binding using its current value. They are convenient shorthand, but they still need a binding declared with [[mut]].",
        "An expression produces a value, while a statement performs an action. Rust assignment is a statement rather than a value-producing expression, so use a separate comparison or calculation when another part of the program needs a result.",
      ],
      [
        ["Update a mutable total", "let mut total = 10;\\ntotal += 5;", "The binding must be mutable because the compound assignment changes the value it holds."],
        ["Store the result of a comparison", "let is_even = total % 2 == 0;", "The comparison produces a bool that can be stored or used in an if condition."],
      ],
      "What is required before using total += 1?",
      ["total must be mutable", "total must be a String", "total must be declared as const"],
      0,
      "Compound assignment changes the current value, so the binding needs mut. A constant or immutable binding cannot be updated this way.",
    ),
  ],
  r5: [
    guide(
      "Declare a Rust function with typed parameters and call it with matching arguments.",
      [
        "The [[fn]] keyword declares a function. Each parameter has a name and a type, so calls can be checked before the program runs. The function body is enclosed in braces.",
        "A call uses the function name and supplies arguments in the same order as the parameter list. A function can accept a borrowed reference when it needs to read a value without taking ownership.",
      ],
      [
        ["Declare a function", "fn greet(name: &str) { }", "The parameter name is a borrowed string slice. The type annotation makes the function's expected input explicit."],
        ["Call the function", "greet(\"Ada\");", "The string literal can be used as an &str, so it matches the parameter type."],
      ],
      "Which keyword declares a Rust function?",
      ["func", "fn", "function"],
      1,
      "Rust uses fn to declare functions. The parameter and return types appear in the function signature.",
    ),
    guide(
      "Return a value from a function and recognise the difference between an expression and a statement.",
      [
        "A function declares its return type with an arrow after the parameter list. It can use [[return value;]] for an early return, or let its final expression become the result.",
        "A semicolon changes an expression into a statement and discards its value. This is why a final expression without a semicolon is a common way to return a value in Rust.",
      ],
      [
        ["Declare a return type", "fn add(a: i32, b: i32) -> i32 {", "The arrow says that add returns an i32. Every path through a non-void function must produce that type."],
        ["Return the final expression", "    a + b", "There is no semicolon after the addition, so this expression becomes the function's result."],
      ],
      "What does the final expression do when it has no semicolon?",
      ["Returns its value", "Ends the whole program", "Makes the value mutable"],
      0,
      "The final expression becomes the function's return value when it is not followed by a semicolon.",
    ),
    guide(
      "Return a tuple when one function needs to provide several related values.",
      [
        "A function returns one value, but that value can be a tuple. A tuple return is useful when a small operation naturally produces two or more related results and introducing a separate struct would add unnecessary ceremony.",
        "The return type describes the shape of the tuple, including each field's type. The caller may destructure the returned tuple into separate bindings or store the whole tuple in one variable.",
      ],
      [
        ["Declare a tuple return type", "fn dimensions(width: u32, height: u32) -> (u32, u32)", "The arrow introduces the return type. The parentheses describe a tuple with two u32 fields."],
        ["Return and destructure the tuple", "let (w, h) = dimensions(640, 480);", "The caller receives both values and binds them to w and h in the same order."],
      ],
      "How can a Rust function return two related values?",
      ["Return a tuple", "Write two return arrows", "Use a global variable"],
      0,
      "A tuple can hold multiple related values and be returned as one value. The caller can then destructure its fields.",
    ),
  ],
  r6: [
    guide(
      "Use if and else branches and understand that Rust conditionals can produce values.",
      [
        "An [[if]] condition must be a bool. Rust can evaluate an if branch, an else if branch, or the final else branch depending on which condition is true.",
        "An if expression can produce a value that is assigned to a variable. When used this way, each branch must produce a compatible type so the compiler knows what the result will be.",
      ],
      [
        ["Write a condition", "if score >= 75 { \"Pass\" }", "The block runs only when the comparison is true. The condition itself must evaluate to a bool."],
        ["Provide the alternative", "else { \"Retry\" }", "The else branch supplies a value when the condition is false. Both branches return string slices in this example."],
      ],
      "What type must an if condition produce?",
      ["bool", "String only", "Any numeric type"],
      0,
      "Rust requires an if condition to be a bool. It does not treat nonzero numbers as true.",
    ),
    guide(
      "Choose between for, while, and loop based on what controls repetition.",
      [
        "A [[for]] loop visits the values produced by an iterator, such as a numeric range or a collection. A range written 1..4 stops before 4, while 1..=4 includes 4.",
        "A [[while]] loop repeats while its condition is true. A [[loop]] repeats until it is stopped with break. Use continue to skip the remaining statements in the current pass.",
      ],
      [
        ["Visit a range", "for number in 1..=3 { println!(\"{number}\"); }", "The inclusive range visits 1, 2, and 3. The loop variable is available inside the loop body."],
        ["Repeat while true", "while count < 3 { count += 1; }", "The condition is checked before each pass. When count reaches 3, the loop stops."],
      ],
      "Which range includes the final value 3?",
      ["1..3", "1..=3", "1...3"],
      1,
      "The inclusive range operator ..= includes its right-hand endpoint. The ordinary .. range stops before that value.",
    ),
    guide(
      "Control loop execution with break and continue, and understand how a loop can return a value.",
      [
        "[[break]] exits the current loop immediately. [[continue]] skips the remaining statements in the current pass and begins the next iteration. These controls are useful when a loop needs to react to a value it discovers inside its body.",
        "A [[loop]] expression can return a value with break. This lets code search for a result and produce it directly, while for and while loops are generally used when iterating through values or checking a condition.",
      ],
      [
        ["Skip one iteration", "if value == 3 { continue; }", "continue moves to the next pass without running the statements that follow it in the current iteration."],
        ["Exit with a result", "let found = loop { if ready { break 42; } };", "break 42 ends the loop and makes 42 the value of the loop expression stored in found."],
      ],
      "Which keyword ends a loop immediately?",
      ["break", "continue", "returning"],
      0,
      "break exits the current loop. continue skips the rest of the current pass but keeps the loop running.",
    ),
  ],
  r7: [
    guide(
      "Explain Rust ownership and predict what happens when an owned String is moved.",
      [
        "Every value has one owner. When that owner goes out of scope, Rust drops the value and releases its resources. This ownership model helps manage memory while checking many mistakes at compile time.",
        "Assigning a non-Copy value such as String to another binding moves ownership. The new binding becomes the owner, and the old binding can no longer be used as if it still owned the value.",
      ],
      [
        ["Create an owned String", "let first = String::from(\"hello\");", "String owns its UTF-8 text. The binding first is the value's current owner."],
        ["Move it to a new binding", "let second = first;", "Ownership transfers to second. The old name first is no longer valid for reading the String."],
      ],
      "After let second = first for a String, which binding owns the value?",
      ["first", "second", "both bindings"],
      1,
      "The assignment moves the String to second. Rust prevents both bindings from acting as owners of the same allocation.",
    ),
    guide(
      "Distinguish values that implement Copy from owned values that move or must be cloned.",
      [
        "Small values such as integers and booleans implement [[Copy]]. Assigning one copies its value, so both bindings remain usable. String does not implement Copy because it owns an allocation that should not be duplicated implicitly.",
        "Call [[clone()]] when a second owned value is genuinely needed. Cloning a String duplicates its contents, which takes additional work, so do not use it as a substitute for borrowing when read-only access is enough.",
      ],
      [
        ["Copy a small integer", "let left = 5; let right = left;", "The integer implements Copy. Both left and right remain valid after the assignment."],
        ["Clone an owned string", "let name_b = name_a.clone();", "clone creates another owned String with the same contents, so both bindings can be used independently."],
      ],
      "Which method explicitly duplicates the contents of a String?",
      ["copy()", "clone()", "move()"],
      1,
      "clone() explicitly creates another owned String. Copy is a trait for types that can be duplicated by a simple value copy.",
    ),
    guide(
      "Predict when a function call transfers ownership and choose an owned or borrowed parameter deliberately.",
      [
        "Passing a String by value transfers ownership to the function. The function can use the text, but the caller cannot use that String afterward unless the function returns ownership.",
        "When a function only needs to inspect a value, a reference is usually more suitable than taking ownership. Borrowing keeps the value with the caller and makes the function's intent clearer.",
      ],
      [
        ["Accept an owned value", "fn take_name(name: String) { }", "The function receives ownership. This is useful when it is meant to store, transform, or consume the value."],
        ["Accept a borrowed value", "fn show_name(name: &String) { }", "The function can inspect the String without taking ownership. The caller may use the value after the call."],
      ],
      "What should a read-only function usually accept when it does not need ownership?",
      ["A reference", "A cloned value every time", "A mutable global"],
      0,
      "A reference lets the function inspect the value without consuming it. This avoids unnecessary ownership transfers or clones.",
    ),
  ],
  r8: [
    guide(
      "Use shared references to read data without transferring ownership.",
      [
        "A reference provides access to a value without becoming its owner. Write [[&value]] to borrow a value, then use a reference type such as [[&String]] or the more general [[&str]] in a function parameter.",
        "Shared references are read-only and several can exist at once. Rust checks that every reference remains valid for the whole period in which the code uses it.",
      ],
      [
        ["Borrow a String", "let word = String::from(\"rust\"); let borrowed = &word;", "borrowed refers to the String but does not own it. The original binding remains responsible for the value."],
        ["Pass the reference", "let count = length(&word);", "The ampersand creates a shared borrow for the call, so length can read the value without taking ownership."],
      ],
      "Does a shared reference take ownership of the value?",
      ["Yes, always", "No, it borrows the value", "Only when the value is a String"],
      1,
      "A reference borrows a value without taking ownership. The owner remains responsible for the value's lifetime.",
    ),
    guide(
      "Create a mutable reference only when both the binding and the borrow allow mutation.",
      [
        "A mutable reference is written [[&mut value]]. It allows code to change the borrowed data, but the original binding must also be mutable. A function can accept [[&mut String]] when it needs to append or remove text.",
        "A mutable borrow is exclusive while it is active. Rust does not allow another reference to read or mutate the same data in a conflicting way during that period.",
      ],
      [
        ["Declare mutable data", "let mut message = String::from(\"Hello\");", "The mut keyword permits the String value to be changed through its binding."],
        ["Borrow it mutably", "let text = &mut message; text.push_str(\"!\");", "The mutable reference allows the code to append text. The exclusive borrow prevents conflicting access at the same time."],
      ],
      "Which declaration is required before borrowing a value with &mut?",
      ["let mut value", "const value", "let value"],
      0,
      "The owned binding must be mutable before code can create a mutable reference to it.",
    ),
    guide(
      "Recognise overlapping borrows and arrange reads and writes so Rust can verify exclusive access.",
      [
        "Rust permits many shared references or one mutable reference at a time. It rejects a mutable borrow if a shared borrow is still used later, because the read and write could conflict.",
        "A borrow usually ends after its last use. Finishing all reads before creating a mutable reference often makes a program valid without adding extra braces or cloning the value.",
      ],
      [
        ["Finish the shared read", "let view = &score; println!(\"{view}\");", "The shared reference is used by println. After its last use, it no longer needs to remain active."],
        ["Then borrow mutably", "let changed = &mut score; *changed += 1;", "The mutable reference is created after the shared reference's last use, so their active borrowing periods do not overlap."],
      ],
      "Why can Rust reject a shared reference and a mutable reference used at the same time?",
      ["They could create conflicting access", "References always copy values", "Only one reference is allowed in a program"],
      0,
      "The rule prevents code from reading through one reference while another changes the same data, avoiding data races and invalid assumptions.",
    ),
  ],
  r9: [
    guide(
      "Choose between an owned String and a borrowed string slice based on who needs to own or change the text.",
      [
        "A [[String]] owns growable UTF-8 text. A [[&str]] borrows a slice of UTF-8 text and is commonly used for function inputs when the function only needs to read the characters.",
        "Create an owned String from a string literal with String::from or to_string. Methods such as push_str can grow an owned String, but a borrowed &str cannot be modified in place.",
      ],
      [
        ["Borrow a string literal", "let greeting: &str = \"hello\";", "A string literal has a static lifetime and can be used as a borrowed string slice."],
        ["Create an owned String", "let mut message = String::from(greeting); message.push_str(\" Rust\");", "The new String owns its text and can grow. The original greeting slice remains unchanged."],
      ],
      "Which type owns a growable UTF-8 string?",
      ["&str", "String", "char"],
      1,
      "String owns its text and can grow. &str is a borrowed view into text, while char represents one Unicode scalar value.",
    ),
    guide(
      "Create a vector, append items, and choose safe access when an index might not exist.",
      [
        "A [[Vec<T>]] stores a growable sequence of one element type. The vec! macro creates a vector, push adds an item, and len reports how many elements it currently stores.",
        "Indexing with square brackets is convenient when a position is known to exist, but an invalid index causes a panic. The get method returns an Option, allowing the program to handle a missing position.",
      ],
      [
        ["Create and append", "let mut scores = vec![80, 92]; scores.push(88);", "The vector owns its integer elements. mut is required because push changes the collection."],
        ["Look up safely", "let maybe_score = scores.get(3);", "get returns Some when an element exists at that index and None when it does not."],
      ],
      "What does Vec::get return when the requested index is missing?",
      ["None", "An empty vector", "The first element"],
      0,
      "get returns None for an index outside the vector. The ordinary indexing syntax would panic instead.",
    ),
    guide(
      "Combine ownership, borrowing, strings, and vectors in a small reading-list program.",
      [
        "A vector can own several String values, while a function can accept a slice of those strings to read them without taking the vector away from its caller. This pattern keeps ownership straightforward and supports reusable functions.",
        "The capstone is a small reading list. Create an owned collection, add titles, and pass a borrowed slice to a display function. The goal is to practise collection updates without unnecessary cloning or accidental moves.",
      ],
      [
        ["Write a function that borrows the list", "fn show_books(books: &[String]) { }", "A slice is a borrowed view of the vector's elements. The function can iterate over it without taking ownership of the original vector."],
        ["Add titles and display them", "books.push(String::from(\"The Hobbit\")); show_books(&books);", "push updates the owned vector, then &books borrows it for the function call. The vector remains available afterward."],
      ],
      "Why does show_books accept &[String] instead of Vec<String>?",
      ["It can read the list without taking ownership", "It automatically sorts the books", "It makes all titles mutable"],
      0,
      "A borrowed slice lets the function inspect the items while the caller keeps ownership of the vector. It avoids moving or cloning the whole collection.",
      {
        title: "Build a tiny reading list",
        prompt: "Create a program that stores at least three book titles in a Vec<String>, adds one more title, and displays every title through a function that borrows a slice.",
        deliverable: "A Rust program with a mutable vector, a display function that accepts &[String], and a loop that prints each title.",
        criteria: [
          "The collection owns String values and is updated with push.",
          "The display function borrows the list instead of taking ownership.",
          "A loop prints every title without moving the vector.",
          "The program uses clear names and valid Rust syntax.",
        ],
        selfCheck: "After calling the display function, can main still add another title to the same vector? Explain why.",
      },
    ),
  ],
};
