// Offline debugging challenges. Learners identify and repair a faulty line.
// Checks compare the edited line with authored valid repairs; learner code is
// never evaluated or executed by the app.
const makeChallenge = (
  id, title, focus, goal, code, bugLine, solution, hint, explanation, expected,
  commonMistakes = [],
) => ({
  id, title, focus, goal, code, bugLine, solution, hint, explanation, expected,
  commonMistakes,
});

export const DEBUGGING_LAB_LEVELS = [
  { id: "L1", label: "Beginner", description: "Syntax and basic structure" },
  { id: "L2", label: "Intermediate", description: "Logic and program behavior" },
  { id: "L3", label: "Advanced", description: "Edge cases and deeper semantics" },
];

export const DEBUGGING_LAB = {
  html: {
    L1: [
      makeChallenge(
        "html-l1-01", "A heading that never closes", "HTML structure",
        "Show Welcome as the page's main heading.",
        ["<main>", "  <h1>Welcome</h2>", "  <p>Start here.</p>", "</main>"], 2,
        "  <h1>Welcome</h1>",
        "The opening and closing heading tags must use the same level.",
        "The browser needs a matching h1 closing tag. A different closing level can change how the remaining document is interpreted.",
        "The page displays Welcome as its main heading.",
        [{ line: "  <h1>Welcome</h3>", feedback: "The closing tag still uses the wrong heading level. Both tag names must match." }],
      ),
      makeChallenge(
        "html-l1-02", "The image with no source", "Image elements",
        "Display banner.png and provide the text description Site banner.",
        ["<figure>", "  <img link=\"banner.png\" alt=\"Site banner\">", "  <figcaption>Our homepage</figcaption>", "</figure>"], 2,
        "  <img src=\"banner.png\" alt=\"Site banner\">",
        "Look for the attribute that tells an img element where its image file is located.",
        "The alt text is already present. The missing piece is the image source attribute, which is named src.",
        "The browser loads banner.png and exposes Site banner as its text alternative.",
        [{ line: "  <img alt=\"banner.png\" href=\"Site banner\">", feedback: "href belongs on links, and the filename should not be placed in alt. An img still needs src." }],
      ),
    ],
    L2: [
      makeChallenge(
        "html-l2-01", "A label pointing nowhere", "Form accessibility",
        "Selecting the Email label should focus the matching input.",
        ["<form>", "  <label for=\"email\">Email</label>", "  <input id=\"user-email\" type=\"email\">", "</form>"], 2,
        "  <label for=\"user-email\">Email</label>",
        "Compare the label's for value with the input's id.",
        "A label is associated with a form control when its for attribute exactly matches that control's id.",
        "The label and input share the same identifier, so clicking Email focuses the field.",
        [{ line: "  <label for=\"email-address\">Email</label>", feedback: "email-address still does not match the input id. The two values must be identical." }],
      ),
      makeChallenge(
        "html-l2-02", "The list item in the wrong place", "Semantic elements",
        "Show First step as the first item in an ordered list.",
        ["<ol>", "  <section>First step</section>", "  <li>Second step</li>", "</ol>"], 2,
        "  <li>First step</li>",
        "An ordered list expects list-item elements as its direct items.",
        "section groups a page section. The li element represents an individual item in an ordered or unordered list.",
        "The ordered list contains First step followed by Second step.",
        [{ line: "  <option>First step</option>", feedback: "option belongs inside a select control or a related form element, not directly inside an ordered list." }],
      ),
    ],
    L3: [
      makeChallenge(
        "html-l3-01", "Two interactive controls nested together", "Interactive semantics",
        "Make Account a single button without nesting another interactive element inside it.",
        ["<div class=\"account-action\">", "  <button type=\"button\">", "    <a href=\"/account\">Account</a>", "  </button>", "</div>"], 3,
        "    Account",
        "Buttons and links are both interactive. Keep one control for this action.",
        "Interactive content should not be nested inside another interactive control. The button can contain plain text directly.",
        "Account is announced and operated as one button.",
        [{ line: "    <button type=\"button\">Account</button>", feedback: "That would create a button inside the existing button. Replace the nested link with plain text instead." }],
      ),
      makeChallenge(
        "html-l3-02", "A photo missing its description", "Accessibility",
        "Give the team photo a useful text alternative for people who cannot see it.",
        ["<article>", "  <h2>Meet the team</h2>", "  <img src=\"team-photo.png\" title=\"Our team\">", "</article>"], 3,
        "  <img src=\"team-photo.png\" alt=\"The project team together\">",
        "A tooltip is not a reliable replacement for an image's text alternative.",
        "The alt attribute provides the text alternative exposed to assistive technology. Write a concise description of the meaningful image content.",
        "The image has an accessible text alternative describing the team photo.",
        [{ line: "  <img src=\"team-photo.png\" role=\"presentation\">", feedback: "presentation removes the image's meaning from the accessibility tree. This photo needs a description, not to be hidden." }],
      ),
    ],
  },
  css: {
    L1: [
      makeChallenge(
        "css-l1-01", "The background rule does nothing", "CSS declarations",
        "Give the h1 heading a white background.",
        ["h1 {", "  background-color white;", "  color: #222;", "}"], 2,
        "  background-color: white;",
        "A CSS declaration needs a separator between its property and value.",
        "CSS declarations use the property name, a colon, the value, and a semicolon. The property name is already correct.",
        "The h1 heading receives a white background.",
        [{ line: "  background: colour white;", feedback: "The colon is present, but colour is not a valid value here. Use the color value directly." }],
      ),
      makeChallenge(
        "css-l1-02", "The class selector misses its target", "Selectors",
        "Apply a border to the element whose class is card.",
        ["<section class=\"card\">News</section>", "", "card {", "  border: 1px solid #777;", "}"], 3,
        ".card {",
        "A class selector starts with a dot. An ID selector starts with a hash.",
        "Without the dot, card selects an HTML element named card. The supplied element has a class attribute, so the selector needs the class prefix.",
        "The section with class card receives the border.",
        [{ line: "#card {", feedback: "The hash selects an id, but the markup uses class=\"card\". Use a dot for a class selector." }],
      ),
    ],
    L2: [
      makeChallenge(
        "css-l2-01", "The flex items refuse to center", "Flexbox alignment",
        "Center the toolbar items vertically inside their flex row.",
        [".toolbar {", "  display: flex;", "  align-content: center;", "  gap: 12px;", "}"], 3,
        "  align-items: center;",
        "Which property aligns individual flex items along the cross axis?",
        "align-content distributes flex lines when wrapping creates multiple lines. align-items aligns the items on the cross axis of the flex container.",
        "The toolbar items are centered vertically within the row.",
        [{ line: "  text-align: center;", feedback: "text-align centers inline content inside an element. It does not align the flex items themselves." }],
      ),
      makeChallenge(
        "css-l2-02", "The compact layout activates too late", "Responsive design",
        "Use the compact layout at viewport widths of 600 pixels and below.",
        ["@media (min-width: 600px) {", "  .gallery {", "    grid-template-columns: 1fr;", "  }", "}"], 1,
        "@media (max-width: 600px) {",
        "The requirement says 600 pixels or narrower, not 600 pixels or wider.",
        "max-width matches viewports up to the given width. min-width would apply at 600 pixels and above, which reverses this requirement.",
        "The one-column gallery applies at widths up to 600 pixels.",
        [{ line: "@media (width: 600px) {", feedback: "This matches only a viewport exactly 600 pixels wide. The requirement includes all narrower widths too." }],
      ),
    ],
    L3: [
      makeChallenge(
        "css-l3-01", "The card grows wider than its limit", "Box sizing",
        "Keep the card's total rendered width at 320 pixels, including padding and border.",
        [".card {", "  width: 320px;", "  padding: 24px;", "  border: 2px solid;", "  box-sizing: content-box;", "}"], 5,
        "  box-sizing: border-box;",
        "Think about whether the declared width includes padding and border.",
        "content-box adds padding and border outside the declared width. border-box includes both inside the 320-pixel width.",
        "The card's border-box width remains 320 pixels.",
        [{ line: "  box-sizing: padding-box;", feedback: "padding-box is not a standard box-sizing value. Use the widely supported model that includes padding and border." }],
      ),
      makeChallenge(
        "css-l3-02", "The panel overflows its parent", "Sizing functions",
        "Make the panel fill its parent without exceeding the available width.",
        [".panel {", "  width: 100vw;", "  padding: 16px;", "  border: 1px solid;", "}"], 2,
        "  width: auto;",
        "The viewport width and the parent's content width are not necessarily the same.",
        "100vw measures the viewport. A child that should fit its parent should use the parent's available width, with box sizing accounted for by the stylesheet's global rule or its own sizing.",
        "The panel uses its parent's available width rather than the full viewport width.",
        [{ line: "  width: 100vh;", feedback: "vh measures viewport height, not the available width. Use a width relative to the parent." }],
      ),
    ],
  },
  java: {
    L1: [
      makeChallenge(
        "java-l1-01", "A statement missing its ending", "Java syntax",
        "Print Hello using valid Java syntax.",
        ["public class Main {", "  public static void main(String[] args) {", "    System.out.println(\"Hello\")", "  }", "}"], 3,
        "    System.out.println(\"Hello\");",
        "Java statements normally end with a semicolon.",
        "The method call is correct. Java needs a semicolon to terminate this statement.",
        "The program prints Hello.",
        [{ line: "    System.out.println(\"Hello\"):", feedback: "A colon does not terminate a Java statement. Use a semicolon." }],
      ),
      makeChallenge(
        "java-l1-02", "The variable with the wrong case", "Variables",
        "Print the value stored in the variable message.",
        ["public class Main {", "  public static void main(String[] args) {", "    String message = \"Ready\";", "    System.out.println(MESSAGE);", "  }", "}"], 4,
        "    System.out.println(message);",
        "Java identifiers are case-sensitive. Compare the variable's spelling exactly.",
        "message and MESSAGE are two different identifiers. The declared variable uses lowercase letters.",
        "The program prints Ready.",
        [{ line: "    System.out.println(\"message\");", feedback: "The quotes turn message into literal text. Print the variable without quotation marks." }],
      ),
    ],
    L2: [
      makeChallenge(
        "java-l2-01", "The running total never changes", "Accumulation",
        "Add every value to total so it contains the sum of the collection.",
        ["int[] values = {2, 4, 6};", "int total = 0;", "for (int value : values) {", "  total == value;", "}", "System.out.println(total);"], 4,
        "  total += value;",
        "The loop must update total on every pass, not compare two values.",
        "== checks equality and produces a boolean. += adds the current value to total and stores the new sum.",
        "The program prints 12.",
        [{ line: "  value += total;", feedback: "This changes the loop variable instead of the running total. Accumulate into total." }],
      ),
      makeChallenge(
        "java-l2-02", "The loop skips the last item", "Array traversal",
        "Print every array element exactly once without going beyond the array.",
        ["int[] values = {3, 5, 7};", "for (int i = 0; i < values.length - 1; i++) {", "  System.out.println(values[i]);", "}"], 2,
        "for (int i = 0; i < values.length; i++) {",
        "Array indexes begin at zero, and the final valid index is length minus one.",
        "The condition i < values.length visits indexes 0 through length - 1. Subtracting one from the boundary skips the final element.",
        "The program prints 3, then 5, then 7.",
        [{ line: "for (int i = 1; i <= values.length; i++) {", feedback: "Starting at one skips index zero, and using <= length eventually accesses an index outside the array." }],
      ),
    ],
    L3: [
      makeChallenge(
        "java-l3-01", "Integer division loses the fraction", "Numeric precision",
        "Calculate 7 divided by 2 and keep the decimal part.",
        ["int total = 7;", "int count = 2;", "double average = total / count;", "System.out.println(average);"], 3,
        "double average = (double) total / count;",
        "The division happens before the result is assigned to a double.",
        "When both operands are integers, Java performs integer division and discards the fractional part. Convert one operand before dividing.",
        "The program prints 3.5.",
        [{ line: "double average = (int) total / count;", feedback: "Casting to int keeps integer division. Convert an operand to double instead." }],
      ),
      makeChallenge(
        "java-l3-02", "The null check comes too late", "Null safety",
        "Check that name is not null before calling a method on it.",
        ["String name = getName();", "if (!name.isEmpty() && name != null) {", "  System.out.println(name);", "}"], 2,
        "if (name != null && !name.isEmpty()) {",
        "The first condition is evaluated before the second. Which check is safe to perform first?",
        "The null check must run first. With &&, Java stops evaluating once a condition is false, so isEmpty is called only for a non-null name.",
        "A null name is handled without calling a method on it.",
        [{ line: "if (name.length() >= 0) {", feedback: "length() is still called before checking whether name is null, so the unsafe access remains." }],
      ),
    ],
  },
  python: {
    L1: [
      makeChallenge(
        "python-l1-01", "The condition has no block marker", "Conditionals",
        "Print Passed when score is 75 or higher.",
        ["score = 82", "if score >= 75", "    print(\"Passed\")", "else:", "    print(\"Try again\")"], 2,
        "if score >= 75:",
        "Python marks the start of a conditional block with punctuation at the end of its header.",
        "An if statement needs a colon before its indented body. The comparison itself is already correct.",
        "The program prints Passed when score is 75 or higher.",
        [{ line: "if (score >= 75) {", feedback: "That block syntax belongs to other languages. Python uses a colon and indentation." }],
      ),
      makeChallenge(
        "python-l1-02", "The variable name changes halfway", "Variables",
        "Print the value stored in learner_name.",
        ["learner_name = \"Mika\"", "print(Learner_name)"], 2,
        "print(learner_name)",
        "Python treats uppercase and lowercase letters as different characters in identifiers.",
        "The defined variable is learner_name. Learner_name starts with a capital L and is a different, undefined name.",
        "The program prints Mika.",
        [{ line: "print(\"learner_name\")", feedback: "The quotation marks make this literal text. Remove them to print the variable's value." }],
      ),
    ],
    L2: [
      makeChallenge(
        "python-l2-01", "The sum is only being compared", "Accumulation",
        "Add each number to total without losing the values already added.",
        ["numbers = [2, 4, 6]", "total = 0", "for number in numbers:", "    total == number", "print(total)"], 4,
        "    total += number",
        "The loop should update the running total on each iteration.",
        "== compares values and returns True or False. += updates total by adding the current number to its previous value.",
        "The program prints 12.",
        [{ line: "    number += total", feedback: "This updates number, not the running total. Accumulate each value into total." }],
      ),
      makeChallenge(
        "python-l2-02", "The range stops one number early", "Loop boundaries",
        "Print the numbers 1, 2, 3, 4, and 5.",
        ["for number in range(1, 5):", "    print(number)"], 1,
        "for number in range(1, 6):",
        "The stop value in range is excluded from the sequence.",
        "range(1, 5) produces 1 through 4. Increase the stop value to 6 so that 5 is included.",
        "The program prints 1, 2, 3, 4, and 5 on separate lines.",
        [{ line: "for number in range(0, 5):", feedback: "This includes zero and still stops before five. The required sequence starts at one and ends at five." }],
      ),
    ],
    L3: [
      makeChallenge(
        "python-l3-01", "The backup is not independent", "Mutable collections",
        "Make backup an independent copy so that changing items does not change backup.",
        ["items = [\"pen\", \"book\"]", "backup = items", "items.append(\"lamp\")", "print(backup)"], 2,
        "backup = items.copy()",
        "Two names can refer to the same list. Use a shallow copy for this flat list.",
        "Assignment creates another reference to the same mutable list. copy() creates a separate list containing the current items.",
        "backup remains ['pen', 'book'] after lamp is appended to items.",
        [{ line: "backup = items.append(\"lamp\")", feedback: "append changes the original list and returns None. It does not create an independent copy." }],
      ),
      makeChallenge(
        "python-l3-02", "An empty list still gets indexed", "Edge cases",
        "Return None for an empty list. Otherwise, return its first item.",
        ["def first_item(values):", "    if values:", "        return values[0]", "    return values[0]"], 4,
        "    return None",
        "The fallback branch runs when the list has no items.",
        "An empty list has no valid index zero. Return None in the empty case instead of trying to access an element.",
        "first_item([]) returns None, while first_item(['a']) returns 'a'.",
        [{ line: "    return values[-1] if values else values[0]", feedback: "The empty-list branch still reads values[0], which is exactly the access that fails." }],
      ),
    ],
  },
  javascript: {
    L1: [
      makeChallenge(
        "javascript-l1-01", "The console call has mismatched brackets", "Function calls",
        "Print the value of greeting without a syntax error.",
        ["const greeting = \"Hello\";", "console.log(greeting];"], 2,
        "console.log(greeting);",
        "The opening parenthesis of a function call needs a matching closing parenthesis.",
        "A square bracket cannot close a function call. Use the same bracket type that opened the argument list.",
        "The console displays Hello.",
        [{ line: "console.log(greeting))", feedback: "This has an extra closing parenthesis. The call needs one matching pair." }],
      ),
      makeChallenge(
        "javascript-l1-02", "The browser method is misspelled", "DOM selection",
        "Find the element with id page-title and change its text to Welcome.",
        ["const title = document.getElementByID(\"page-title\");", "title.textContent = \"Welcome\";"], 1,
        "const title = document.getElementById(\"page-title\");",
        "DOM method names use exact capitalization. Check the capital letters in Id.",
        "The method is getElementById, with a lowercase d at the end. JavaScript does not treat differently cased names as equivalent.",
        "The element with id page-title displays Welcome.",
        [{ line: "const title = document.getElementByID(\"Page-title\");", feedback: "The method spelling is still incorrect, and the ID text no longer matches the markup." }],
      ),
    ],
    L2: [
      makeChallenge(
        "javascript-l2-01", "The condition changes the score", "Comparisons",
        "Print Perfect only when score is exactly 100 without changing score.",
        ["let score = 100;", "if (score = 100) {", "  console.log(\"Perfect\");", "}"], 2,
        "if (score === 100) {",
        "A comparison should test a value, not assign a new one.",
        "A single equals sign assigns 100 to score. Strict equality uses three equals signs and does not change the variable.",
        "The message appears only when score is the number 100.",
        [{ line: "if (score !== 100) {", feedback: "This tests whether the score is different from 100, which reverses the required condition." }],
      ),
      makeChallenge(
        "javascript-l2-02", "The loop walks away from the end", "Loop control",
        "Visit every item in the array once without reading beyond its end.",
        ["const items = [\"a\", \"b\", \"c\"];", "for (let i = 0; i < items.length; i--) {", "  console.log(items[i]);", "}"], 2,
        "for (let i = 0; i < items.length; i++) {",
        "The index should move toward the loop's stopping boundary.",
        "The condition expects i to increase toward items.length. Decrementing makes the index move in the opposite direction and can prevent the loop from ending.",
        "The console displays a, b, and c once each.",
        [{ line: "for (let i = 1; i < items.length; i++) {", feedback: "The loop now increases correctly, but starting at one skips the first item at index zero." }],
      ),
    ],
    L3: [
      makeChallenge(
        "javascript-l3-01", "The name is read before the request finishes", "Promises and async",
        "Wait for fetchUser to finish before reading the returned user's name.",
        ["async function showName(id) {", "  const user = fetchUser(id);", "  console.log(user.name);", "}"], 2,
        "  const user = await fetchUser(id);",
        "An async function can pause until a Promise settles. What keyword does that?",
        "fetchUser returns a Promise. Without await, user is the Promise itself, not the resolved user object.",
        "showName waits for the user object and then prints its name.",
        [{ line: "  const user = Promise.resolve(fetchUser(id));", feedback: "This still leaves user as a Promise. The function must await the result before reading name." }],
      ),
      makeChallenge(
        "javascript-l3-02", "Numbers are being sorted as text", "Array sorting",
        "Sort the scores from smallest to largest as numbers.",
        ["const scores = [100, 20, 3, 45];", "scores.sort();", "console.log(scores);"], 2,
        "scores.sort((a, b) => a - b);",
        "The default sort compares string representations. Supply a numeric comparator.",
        "For ascending numeric order, the comparator should return a negative number when a belongs before b. Subtracting b from a provides that ordering.",
        "The array becomes [3, 20, 45, 100].",
        [{ line: "scores.sort((a, b) => b - a);", feedback: "This comparator sorts in descending order. The task asks for ascending order." }],
      ),
    ],
  },
  rust: {
    L1: [
      makeChallenge(
        "rust-l1-01", "The value cannot be updated", "Mutability",
        "Add five to score and print the updated value.",
        ["fn main() {", "    let score = 80;", "    score += 5;", "    println!(\"{score}\");", "}"], 2,
        "    let mut score = 80;",
        "Rust bindings are immutable by default. Which keyword allows reassignment?",
        "let creates an immutable binding by default. Add mut when the variable must be changed after its initial assignment.",
        "The program compiles and prints 85.",
        [{ line: "    let score: mut = 80;", feedback: "mut belongs between let and the variable name. It is not a type annotation." }],
      ),
      makeChallenge(
        "rust-l1-02", "The declared type and value disagree", "Primitive types",
        "Store the number 18 in age and print it.",
        ["fn main() {", "    let age: i32 = \"18\";", "    println!(\"{age}\");", "}"], 2,
        "    let age: i32 = 18;",
        "The type annotation says integer. The value currently uses quotation marks.",
        "A quoted value is a string slice, not an i32. Remove the quotes so the assigned value matches the declared integer type.",
        "The program prints 18.",
        [{ line: "    let age: String = 18;", feedback: "Changing the annotation to String does not help because 18 is still an integer value. Make the value and type agree." }],
      ),
    ],
    L2: [
      makeChallenge(
        "rust-l2-01", "The String was moved", "Ownership",
        "Keep name available after creating copied for the greeting.",
        ["fn main() {", "    let name = String::from(\"Mika\");", "    let copied = name;", "    println!(\"{name} meets you\");", "    println!(\"Hello, {copied}\");", "}"], 3,
        "    let copied = name.clone();",
        "Assigning a String to another binding moves it. What method makes a separate owned copy?",
        "String is not Copy. name is moved into copied, so the original binding cannot be used afterward. clone() creates another owned String.",
        "Both print statements work, and name remains available.",
        [{ line: "    let copied = &name;", feedback: "That creates a reference, not a second owned String. The later formatting use and type expectations need to be consistent with borrowing." }],
      ),
      makeChallenge(
        "rust-l2-02", "The mutable borrow conflicts", "Borrowing rules",
        "Read the original score and then update it through a mutable reference.",
        ["fn main() {", "    let mut score = 10;", "    let first = &score;", "    let second = &mut score;", "    println!(\"{first} {second}\");", "}"], 3,
        "    let first = score;",
        "The first binding only needs the number's value. i32 is Copy, so it does not need to borrow score.",
        "The immutable reference remains used after the mutable borrow begins. Copy the i32 value into first so the mutable borrow can be exclusive.",
        "The program prints 10 and 10 without overlapping immutable and mutable borrows.",
        [{ line: "    let first = &mut score;", feedback: "That creates another mutable borrow while second also borrows score mutably. Only one mutable borrow may be active at a time." }],
      ),
    ],
    L3: [
      makeChallenge(
        "rust-l3-01", "The parse result is wrapped twice", "Result propagation",
        "Return the parsed integer while preserving a parsing error for the caller.",
        ["fn parse_age(text: &str) -> Result<i32, std::num::ParseIntError> {", "    let age = text.parse::<i32>();", "    Ok(age)", "}", "", "fn main() {", "    println!(\"{:?}\", parse_age(\"18\"));", "}"], 2,
        "    let age = text.parse::<i32>()?;",
        "parse returns a Result. The function already returns a Result, so it can propagate an error with the question-mark operator.",
        "Without ?, age is itself a Result<i32, ParseIntError>, making Ok(age) a nested Result. ? unwraps the success value or returns the error from this function.",
        "parse_age(\"18\") returns Ok(18), while invalid text returns the parsing error.",
        [{ line: "    let age = text.parse::<i32>().unwrap();", feedback: "unwrap panics on invalid input instead of returning the parsing error through this Result-returning function." }],
      ),
      makeChallenge(
        "rust-l3-02", "The returned reference needs a shared lifetime", "Lifetimes",
        "Return the longer string slice while expressing that the result borrows from one of the inputs.",
        ["fn longest(a: &str, b: &str) -> &str {", "    if a.len() > b.len() { a } else { b }", "}", "", "fn main() {", "    println!(\"{}\", longest(\"rust\", \"language\"));", "}"], 1,
        "fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {",
        "The compiler needs to know how the returned reference relates to the input references.",
        "The output lifetime must be connected to the inputs. The shared 'a annotation says the returned slice cannot outlive either borrowed input.",
        "The function compiles and returns language for these arguments.",
        [{ line: "fn longest<'a>(a: &'a str, b: &str) -> &'a str {", feedback: "The return value may come from b too, so b must participate in the output lifetime relationship." }],
      ),
    ],
  },
  sql: {
    L1: [
      makeChallenge(
        "sql-l1-01", "The query has no source table", "SELECT structure",
        "Read the name column from the users table.",
        ["SELECT name", "users;"], 2,
        "FROM users;",
        "A SELECT query needs a clause that identifies the table to read from.",
        "FROM introduces the source table. A bare table name after the selected column is not a valid clause.",
        "The query returns the name column from users.",
        [{ line: "WHERE users;", feedback: "WHERE filters rows after a source table has been named. It cannot replace FROM." }],
      ),
      makeChallenge(
        "sql-l1-02", "The text comparison uses the wrong quotes", "String values",
        "Find users whose city is Manila.",
        ["SELECT name, city", "FROM users", "WHERE city = \"Manila\";"], 3,
        "WHERE city = 'Manila';",
        "SQL text literals use single quotes in standard SQL.",
        "Double quotes usually delimit identifiers such as column or table names. Single quotes delimit text values.",
        "Only rows whose city value is Manila are returned.",
        [{ line: "WHERE city == 'Manila';", feedback: "SQL uses a single equals sign for equality comparison, not the double-equals operator." }],
      ),
    ],
    L2: [
      makeChallenge(
        "sql-l2-01", "An aggregate filter is in the wrong place", "Grouping and aggregates",
        "Show only departments that have more than three employees.",
        ["SELECT department, COUNT(*)", "FROM employees", "GROUP BY department", "WHERE COUNT(*) > 3;"], 4,
        "HAVING COUNT(*) > 3;",
        "Which clause filters groups after GROUP BY has created them?",
        "WHERE filters individual rows before grouping. HAVING filters grouped results and can use aggregate expressions such as COUNT(*).",
        "Only departments with more than three employees appear.",
        [{ line: "ORDER BY COUNT(*) > 3;", feedback: "ORDER BY sorts returned rows. It does not filter groups using an aggregate condition." }],
      ),
      makeChallenge(
        "sql-l2-02", "The count has no groups", "GROUP BY",
        "Return one row per department with its employee count.",
        ["SELECT department, COUNT(*)", "FROM employees", "GROUP BY employee_name;", "ORDER BY department;"], 3,
        "GROUP BY department;",
        "The query selects a regular column alongside an aggregate. Which column should form the groups?",
        "GROUP BY creates one group for each department, allowing COUNT(*) to return a count for every department rather than grouping by each employee name.",
        "The result contains one row per department and its employee count.",
        [{ line: "DISTINCT department", feedback: "DISTINCT removes duplicate department values, but it does not create groups for the COUNT aggregate." }],
      ),
    ],
    L3: [
      makeChallenge(
        "sql-l3-01", "Departments without employees disappear", "Join behavior",
        "List every department, including departments that have no employees.",
        ["SELECT departments.name, employees.name", "FROM departments", "INNER JOIN employees ON employees.department_id = departments.id;"], 3,
        "LEFT JOIN employees ON employees.department_id = departments.id;",
        "Keep all rows from the table on the left, even when no match exists on the right.",
        "INNER JOIN returns only matching pairs. LEFT JOIN preserves every department and fills employee columns with NULL when no employee matches.",
        "Every department appears, including those without employees.",
        [{ line: "RIGHT JOIN employees ON employees.department_id = departments.id;", feedback: "RIGHT JOIN preserves all rows from employees, not all departments as the report requires." }],
      ),
      makeChallenge(
        "sql-l3-02", "The filter includes the wrong tickets", "Boolean precedence",
        "List open or pending tickets only when their priority is high.",
        ["SELECT id, status, priority", "FROM tickets", "WHERE status = 'open' OR status = 'pending' AND priority = 'high';"], 3,
        "WHERE (status = 'open' OR status = 'pending') AND priority = 'high';",
        "AND is evaluated before OR. Group the two accepted statuses before applying the priority condition.",
        "Parentheses make the intended condition explicit: either status may match, but priority must be high for both. Without them, open tickets can pass regardless of priority.",
        "Only high-priority tickets with open or pending status are returned.",
        [{ line: "WHERE status = 'open' OR (status = 'pending' AND priority = 'high');", feedback: "This still allows every open ticket through, including low-priority tickets. Group the two statuses together first." }],
      ),
    ],
  },
};

export const getDebuggingChallenges = (languageKey, level) =>
  DEBUGGING_LAB[languageKey]?.[level] ?? [];

export const getDebuggingChallengeCount = (languageKey) =>
  DEBUGGING_LAB_LEVELS.reduce(
    (sum, level) => sum + getDebuggingChallenges(languageKey, level.id).length,
    0,
  );

const normalizeLine = (value) => String(value ?? "").trim();

export const isRepairAccepted = (challenge, editedLines) => {
  if (!challenge || !Array.isArray(editedLines) || editedLines.length !== challenge.code.length) {
    return false;
  }

  return challenge.code.every((line, index) => {
    const expected = index + 1 === challenge.bugLine ? challenge.solution : line;
    return normalizeLine(editedLines[index]) === normalizeLine(expected);
  });
};

export const getRepairFeedback = (challenge, editedLines) => {
  if (!challenge || !Array.isArray(editedLines)) {
    return "Load the challenge again and try the repair once more.";
  }

  const changedOutsideTarget = challenge.code.some((line, index) =>
    index + 1 !== challenge.bugLine && normalizeLine(editedLines[index]) !== normalizeLine(line),
  );
  if (changedOutsideTarget) {
    return "This challenge has one intended fault. Keep the other lines unchanged and focus on the highlighted line.";
  }

  const attempted = normalizeLine(editedLines[challenge.bugLine - 1]);
  const knownMistake = challenge.commonMistakes?.find(
    (item) => normalizeLine(item.line) === attempted,
  );

  return knownMistake?.feedback || "That repair does not meet the goal yet. Re-read the hint and check the syntax and behavior of this line.";
};
