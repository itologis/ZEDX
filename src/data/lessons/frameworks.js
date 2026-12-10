const lesson = (title, body, code, caption, wrongCode, why) => ({
  title,
  body,
  example: { code, caption },
  wrong: { code: wrongCode, why },
});

export const FRAMEWORK_LESSONS = {
  react: {
    rct1: [
      lesson(
        "A component is a function that describes UI",
        [
          "A React function component receives information and returns the interface React should display. Component names begin with a capital letter, which tells JSX that the name refers to a component rather than a built-in HTML element.",
          "JSX looks like HTML, but it is JavaScript syntax transformed by the build tool. You can place expressions inside braces, while ordinary text stays between the tags.",
        ],
        "function Welcome() {\n  const message = \"Hello, React!\";\n  return <h1>{message}</h1>;\n}",
        "A small function component with a JavaScript expression in JSX.",
        "function welcome() {\n  return <h1>Hello</h1>;\n}",
        "Lowercase names are treated like HTML tags in JSX. Use an uppercase component name such as Welcome.",
      ),
      lesson(
        "Return one coherent JSX tree",
        [
          "A component returns one JSX expression. When sibling elements need to sit beside each other, wrap them in a parent element or a Fragment. A Fragment groups elements without adding an extra DOM node.",
          "JSX attributes use familiar names such as className and htmlFor because some HTML attribute names overlap with JavaScript syntax. Keep the returned structure readable and let smaller components handle separate jobs.",
        ],
        "function ProfileHeading() {\n  return (\n    <>\n      <h1>Profile</h1>\n      <p>Account overview</p>\n    </>\n  );\n}",
        "A Fragment groups siblings without adding a wrapper element.",
        "function ProfileHeading() {\n  return (\n    <h1>Profile</h1>\n    <p>Account overview</p>\n  );\n}",
        "Adjacent JSX elements need one parent expression. Wrap them in a Fragment or a meaningful container.",
      ),
    ],
    rct2: [
      lesson(
        "Pass information with props",
        [
          "Props are the inputs to a component. A parent supplies them in JSX, and the child reads them from its parameter. Destructuring the props object makes the values used by the component easy to see.",
          "Treat props as read-only. When a value needs to change, the component that owns that state should update it and pass the new value down again.",
        ],
        "function Greeting({ name }) {\n  return <p>Hello, {name}!</p>;\n}\n\n<Greeting name=\"Mina\" />",
        "The parent provides a name, and Greeting displays it.",
        "function Greeting({ name }) {\n  name = \"Guest\";\n  return <p>Hello, {name}!</p>;\n}",
        "A component should not rewrite its props. Ask the owner of the value to provide an updated prop instead.",
      ),
      lesson(
        "Compose components instead of duplicating markup",
        [
          "Composition means assembling an interface from focused components. A Card can provide a shared frame while its parent decides which heading, text, or controls belong inside it.",
          "The special children prop contains nested JSX. This gives a component a flexible content area without forcing it to know the exact elements its parent wants to place there.",
        ],
        "function Card({ children }) {\n  return <section className=\"card\">{children}</section>;\n}\n\n<Card><h2>Reading list</h2></Card>",
        "Card owns the frame while the parent supplies its contents.",
        "function Card({ children }) {\n  return <section className=\"card\">{children}</section>;\n}\n\n<Card />",
        "The Card can render without children, but it will have no inner content. Supply the content where the component is used.",
      ),
    ],
    rct3: [
      lesson(
        "Turn arrays into interface elements",
        [
          "JavaScript array methods can produce JSX. map() transforms each item into an element, which keeps the displayed list connected to the source data instead of repeating markup by hand.",
          "Give each item a stable key based on its identity. A database ID or persistent slug is usually better than the array index, especially when items can be inserted, removed, or reordered.",
        ],
        "const names = [\"Ada\", \"Grace\"];\n\n<ul>\n  {names.map(name => <li key={name}>{name}</li>)}\n</ul>",
        "map() creates one list item for each name.",
        "names.map(name => <li>{name}</li>)",
        "Each sibling in a rendered list needs a stable key so React can track it between renders.",
      ),
      lesson(
        "Choose what to show with conditions",
        [
          "A component can use ordinary JavaScript conditions to decide which interface to return. Use a ternary when there are two clear alternatives, or && when a section should appear only when a condition is true.",
          "Keep conditions close to the interface they control. When the expression becomes difficult to scan, move the decision into a named variable or a small child component.",
        ],
        "{isLoading ? (\n  <p>Loading...</p>\n) : (\n  <Profile name={user.name} />\n)}",
        "The component displays a loading message until data is ready.",
        "{isLoading && <Profile name={user.name} />}",
        "This shows Profile while loading is true. Choose the branches carefully so the loading state does not display the wrong content.",
      ),
    ],
    rct4: [
      lesson(
        "State remembers changing values",
        [
          "useState gives a component a value that React remembers between renders, plus a setter that requests an update. Calling the setter schedules React to render the component again with the new value.",
          "Do not change state directly. Create a new value instead, because React relies on the update request to know when the interface needs to be refreshed.",
        ],
        "const [count, setCount] = useState(0);\n\n<button onClick={() => setCount(count + 1)}>\n  Count: {count}\n</button>",
        "The setter changes the value used by the next render.",
        "const [count, setCount] = useState(0);\ncount = count + 1;",
        "Changing the local variable does not ask React to render again. Use the setter returned by useState.",
      ),
      lesson(
        "Handle events and queued state updates",
        [
          "React event props use camelCase, such as onClick and onChange, and receive a function. Pass the function itself rather than calling it while the component renders.",
          "When the next state depends on the previous state, use the functional setter form. React can apply each queued update to the latest value, which avoids relying on a captured older value.",
        ],
        "setCount(current => current + 1);\n\n<button onClick={handleSave}>Save</button>",
        "A functional update uses the latest previous state.",
        "<button onClick={handleSave()}>Save</button>",
        "This calls handleSave during rendering. Pass handleSave so React can call it in response to the click.",
      ),
    ],
    rct5: [
      lesson(
        "Keep form values in React state",
        [
          "A controlled form field receives its value from state and reports edits through an event handler. React becomes the source of truth, so the displayed field and the value used during submission stay synchronized.",
          "For text inputs, the change event provides the current text through event.target.value. Update the state in the handler, then use that state when validating or saving the form.",
        ],
        "const [email, setEmail] = useState(\"\");\n\n<input\n  value={email}\n  onChange={event => setEmail(event.target.value)}\n/>",
        "The input value always comes from the email state.",
        "<input value={email} />",
        "Without an onChange handler, the controlled field cannot update. Add a handler that stores the new value.",
      ),
      lesson(
        "Validate before submitting",
        [
          "A form submit handler should prevent the browser's default page navigation when the application will process the form itself. It can then check the current state and show feedback or send the data.",
          "Validation should describe what is wrong and how to fix it. Keep validation derived from the current values when possible instead of storing a second copy that can become outdated.",
        ],
        "function handleSubmit(event) {\n  event.preventDefault();\n  if (!email.includes(\"@\")) return;\n  saveEmail(email);\n}",
        "The handler checks the value before saving it.",
        "function handleSubmit(event) {\n  saveEmail(email);\n}",
        "A normal form submission may reload or navigate the page. Prevent the default action when handling the submission in React.",
      ),
    ],
    rct6: [
      lesson(
        "Use effects to synchronize with external systems",
        [
          "An effect runs after React commits a render. It is intended for synchronization with something outside the component, such as a subscription, browser API, or network request, rather than for calculating a value that could be derived during rendering.",
          "The dependency list tells React which reactive values the effect uses. An empty list means the effect does not depend on changing props or state, while a list of values lets React rerun it when one changes.",
        ],
        "useEffect(() => {\n  document.title = \"Tasks: \" + tasks.length;\n}, [tasks.length]);",
        "The document title is synchronized when the task count changes.",
        "useEffect(() => {\n  setDouble(count * 2);\n}, [count]);",
        "A value that can be calculated from count should normally be derived during render rather than copied into state with an effect.",
      ),
      lesson(
        "Clean up subscriptions and requests",
        [
          "An effect may return a cleanup function. React runs cleanup before the effect is set up again and when the component is removed, which is where subscriptions, timers, and pending requests should be released.",
          "For network work, an AbortController can cancel a fetch when the user leaves the screen or starts a newer request. Handle errors deliberately so an expected cancellation is not shown as a normal failure.",
        ],
        "useEffect(() => {\n  const controller = new AbortController();\n  fetch(\"/api/items\", { signal: controller.signal });\n  return () => controller.abort();\n}, []);",
        "The cleanup cancels the request when this effect is no longer active.",
        "useEffect(() => {\n  window.addEventListener(\"resize\", handleResize);\n}, []);",
        "The listener remains registered after the component is removed. Return a cleanup function that removes it.",
      ),
    ],
    rct7: [
      lesson(
        "Share a value through Context",
        [
          "Context provides a value to components beneath a provider without passing it through every intermediate component. It is useful for values that many parts of a subtree need, such as a theme or current account.",
          "Create the context outside the component, provide a value near the relevant part of the tree, and read it with useContext. Keep rapidly changing, unrelated values in separate contexts when that makes updates easier to control.",
        ],
        "const ThemeContext = createContext(\"light\");\n\n<ThemeContext.Provider value=\"dark\">\n  <App />\n</ThemeContext.Provider>",
        "The provider makes the chosen theme available to descendants.",
        "const theme = useContext(\"light\");",
        "useContext expects a context object, not a fallback string. Pass the context created by createContext.",
      ),
      lesson(
        "Read shared values in child components",
        [
          "A descendant reads the closest matching provider value with useContext. If no provider exists above it, React returns the default value supplied when the context was created.",
          "Context is not a replacement for every prop. Keep local details as props when they are only used by a nearby component, and use context when passing the value through many layers would make the component tree harder to follow.",
        ],
        "function ThemeLabel() {\n  const theme = useContext(ThemeContext);\n  return <span>Theme: {theme}</span>;\n}",
        "The component reads the nearest ThemeContext value.",
        "function ThemeLabel() {\n  const theme = ThemeContext;\n  return <span>{theme}</span>;\n}",
        "The context object describes the channel. useContext reads the value provided through that channel.",
      ),
    ],
    rct8: [
      lesson(
        "Model related updates with a reducer",
        [
          "useReducer stores state and changes it through a reducer function. The reducer receives the current state and an action, then returns the next state without mutating the previous value.",
          "Reducers are useful when several actions affect related fields or when the transition rules deserve a single, testable place. A small counter may not need one, but a multi-step form or task workflow often benefits from the pattern.",
        ],
        "function reducer(state, action) {\n  if (action.type === \"add\") {\n    return { count: state.count + 1 };\n  }\n  return state;\n}",
        "The reducer returns a new state object for the add action.",
        "function reducer(state, action) {\n  state.count += 1;\n  return state;\n}",
        "Mutating and returning the same object makes state transitions harder to track. Return a new object instead.",
      ),
      lesson(
        "Extract reusable behavior with custom hooks",
        [
          "A custom hook is a function whose name begins with use and which can call other React hooks. It lets multiple components share stateful behavior while keeping their visual structure independent.",
          "Custom hooks share logic, not one shared state instance. Each component that calls the hook gets its own hook state unless the hook connects to a shared external store or context.",
        ],
        "function useCounter() {\n  const [count, setCount] = useState(0);\n  const increment = () => setCount(value => value + 1);\n  return { count, increment };\n}",
        "A component can call this hook to use its own counter state.",
        "function onlineStatus() {\n  return useState(true);\n}",
        "Hooks should use the use prefix so tooling can identify hook usage and enforce the Rules of Hooks.",
      ),
    ],
    rct9: [
      lesson(
        "Test behavior users can observe",
        [
          "Component tests should focus on what a user can see and do: text appears, a button responds, or a form shows validation. These tests are less brittle than checking private implementation details such as a component's internal state variable.",
          "Render the component, query elements by accessible roles or labels, interact with them, and assert the visible result. Keep tests small enough that a failure points toward one behavior.",
        ],
        "render(<Counter />);\nawait user.click(screen.getByRole(\"button\", { name: /add/i }));\nexpect(screen.getByText(\"1\")).toBeInTheDocument();",
        "The test describes a user interaction and its visible result.",
        "expect(component.state.count).toBe(1);",
        "Function components do not expose class-style internal state. Test the rendered behavior instead.",
      ),
      lesson(
        "Optimize only after identifying a cost",
        [
          "React already avoids many unnecessary DOM updates. Memoization tools can reduce repeated calculations or rendering in measured hot paths, but they also add complexity and should not be scattered everywhere.",
          "useMemo caches a calculated value while its dependencies remain equal. Correct dependencies matter: omitting a value can make the cached result stale, while unstable dependencies can cause the calculation to run again.",
        ],
        "const visibleItems = useMemo(\n  () => filterItems(items, query),\n  [items, query],\n);",
        "The calculation is reused while both dependencies stay the same.",
        "const visibleItems = useMemo(() => filterItems(items, query), []);",
        "The empty dependency list can leave the result based on the first render's items and query. Include every reactive value used by the calculation.",
      ),
    ],
  },
  vue: {
    vue1: [
      lesson(
        "Build a single-file component",
        [
          "A Vue single-file component commonly places its logic in script setup and its visible structure in a template. The compiler connects the two sections so values declared in the script can be used in the template.",
          "Use a clear component filename and keep one component focused on one piece of the interface. This structure makes it easier to find the markup and behavior for a feature.",
        ],
        "<script setup>\nconst title = \"Hello, Vue!\";\n</script>\n\n<template>\n  <h1>{{ title }}</h1>\n</template>",
        "The template can read the title declared in script setup.",
        "<script setup>\nconst title = \"Hello, Vue!\";\n</script>\n\n<h1>{{ title }}</h1>",
        "A single-file component needs a template block for its component markup.",
      ),
      lesson(
        "Display expressions in a template",
        [
          "Double curly braces interpolate a JavaScript expression as text. Vue escapes interpolated text by default, which helps prevent untrusted values from being interpreted as HTML.",
          "Keep expressions in templates straightforward. Move calculations and multi-step behavior into script setup so the template remains easy to scan.",
        ],
        "<script setup>\nconst firstName = \"Ada\";\nconst lastName = \"Lovelace\";\n</script>\n\n<template>\n  <p>{{ firstName }} {{ lastName }}</p>\n</template>",
        "The template combines two script values into one sentence.",
        "<p>{{ firstName + lastName + getName() }}</p>",
        "Long expressions hide the component's intent. Prepare a named value in the script when the logic grows.",
      ),
    ],
    vue2: [
      lesson(
        "Use directives to control the template",
        [
          "Vue directives are special attributes that add reactive behavior to elements. v-if conditionally creates or removes a block, while v-for repeats a block for each item in a collection.",
          "When rendering a list, provide a stable key so Vue can match each rendered item with the correct data when the list changes.",
        ],
        "<li v-for=\"task in tasks\" :key=\"task.id\">\n  {{ task.title }}\n</li>",
        "The key uses each task's stable identifier.",
        "<li v-for=\"task in tasks\">{{ task.title }}</li>",
        "A changing list should have stable keys so Vue can preserve the correct element identity.",
      ),
      lesson(
        "Respond to user events",
        [
          "The v-on directive listens for DOM events, and the @click shorthand is commonly used for click handlers. The handler can call a function declared in script setup or run a short expression.",
          "Keep non-trivial event behavior in a named function. This makes it easier to reuse, test, and understand what happens after a user interacts with the page.",
        ],
        "<script setup>\nfunction addOne() {\n  count.value += 1;\n}\n</script>\n\n<button @click=\"addOne\">Add</button>",
        "The click event calls a named handler.",
        "<button @click=\"addOne()\">Add</button>",
        "Calling the function in a template can still work, but passing the function reference is clearer when no arguments are needed.",
      ),
    ],
    vue3: [
      lesson(
        "Receive data with props",
        [
          "Props are declared by a child component and supplied by its parent. With script setup, defineProps declares which values the component accepts and makes them available to the script and template.",
          "A child should treat props as read-only. When the child needs the parent to make a change, it should emit an event rather than directly changing the prop.",
        ],
        "<script setup>\nconst props = defineProps({\n  title: String,\n});\n</script>\n\n<template><h2>{{ props.title }}</h2></template>",
        "The child declares and displays its title prop.",
        "const props = defineProps({ title: String });\nprops.title = \"Changed\";",
        "Props belong to the parent. Emit an event to request a change rather than mutating a prop.",
      ),
      lesson(
        "Emit events to communicate upward",
        [
          "A child can declare the events it emits with defineEmits. Calling the returned emit function reports an event to the parent, which can respond with its own handler.",
          "Use event names that describe what happened, such as save or remove. This keeps the child reusable because it reports intent without deciding how the parent stores or processes the data.",
        ],
        "<script setup>\nconst emit = defineEmits([\"save\"]);\nfunction submit() { emit(\"save\"); }\n</script>\n\n<button @click=\"submit\">Save</button>",
        "The child reports the save action to its parent.",
        "const emit = defineEmits([\"save\"]);\nemit(\"delete\");",
        "Declare the event that the component emits. Keeping the event contract consistent makes the parent-child interface predictable.",
      ),
    ],
    vue4: [
      lesson(
        "Create reactive values with ref",
        [
          "ref() wraps a value in a reactive reference. In script code, read and write the value through .value; in a template, Vue automatically unwraps refs used in the template.",
          "When a ref changes, Vue schedules updates for the parts of the template that depend on it. This lets the displayed interface follow the data without manual DOM updates.",
        ],
        "import { ref } from \"vue\";\nconst count = ref(0);\ncount.value += 1;",
        "Script code reads and updates the ref through .value.",
        "const count = ref(0);\ncount += 1;",
        "count is a ref object in script code. Update count.value rather than replacing the ref object.",
      ),
      lesson(
        "Calculate values with computed",
        [
          "computed() creates a value derived from reactive dependencies. Vue caches the result and recalculates it when one of those dependencies changes.",
          "Use computed for values that can be calculated from existing state, such as a total, filtered collection, or validation message. Do not store the same derived value separately unless there is a specific reason.",
        ],
        "const price = ref(12);\nconst quantity = ref(3);\nconst total = computed(() => price.value * quantity.value);",
        "The total stays in sync with price and quantity.",
        "const total = ref(price.value * quantity.value);",
        "This ref captures the initial calculation but does not automatically recalculate when its inputs change. Use computed for a derived value.",
      ),
    ],
    vue5: [
      lesson(
        "Connect form fields with v-model",
        [
          "v-model creates a two-way connection between a form control and reactive state. The field displays the current value, and user edits update the same value in the script.",
          "Use separate state for separate fields, or group related fields into a reactive object. Keep the form's data model clear so submission and validation are straightforward.",
        ],
        "const email = ref(\"\");\n\n<template>\n  <input v-model=\"email\" type=\"email\" />\n</template>",
        "Editing the input updates the email ref.",
        "<input :value=\"email\" />",
        "Binding only the value displays the current data but does not update it from user input. Use v-model or handle the input event.",
      ),
      lesson(
        "Show validation from the current state",
        [
          "Validation can be calculated from reactive form values. A computed message updates as the user types and avoids keeping a second, potentially outdated copy of the validation result.",
          "Give users a helpful message and connect it to the relevant field. Validation should support the user, not merely announce that something failed.",
        ],
        "const emailMessage = computed(() =>\n  email.value.includes(\"@\") ? \"\" : \"Enter a valid email address.\"\n);",
        "The message is empty when the email contains an at sign.",
        "const emailMessage = ref(\"Enter a valid email address.\");",
        "A fixed message cannot respond to the current input. Derive the message from the reactive value.",
      ),
    ],
    vue6: [
      lesson(
        "Watch a reactive value for side effects",
        [
          "watch() runs a callback when the selected source changes. Use it for side effects such as saving a preference or starting a request, not for values that can be calculated with computed().",
          "Choose the smallest useful source to watch. A focused watcher is easier to understand than a broad deep watcher that reacts to changes throughout a large object.",
        ],
        "watch(searchTerm, (newValue, oldValue) => {\n  console.log(\"Search:\", oldValue, \"to\", newValue);\n});",
        "The callback runs when searchTerm changes.",
        "watch(() => searchTerm, () => save());",
        "The source function should return the reactive value. When watching a ref directly, pass the ref itself.",
      ),
      lesson(
        "Extract reusable logic into a composable",
        [
          "A composable is a function that uses Vue's Composition API to package reusable behavior. Its name commonly begins with use, and it can return refs, computed values, and functions for a component to use.",
          "Keep a composable focused on a clear responsibility. It should expose the small set of values and actions a component needs rather than returning every internal detail.",
        ],
        "function useCounter() {\n  const count = ref(0);\n  const increment = () => count.value++;\n  return { count, increment };\n}",
        "The component receives the counter state and action from the composable.",
        "function useCounter() {\n  let count = 0;\n  return { count };\n}",
        "A plain local variable is not reactive. Use ref when the returned value should update Vue's interface.",
      ),
    ],
    vue7: [
      lesson(
        "Map URL paths to views",
        [
          "Vue Router connects URL paths with components. The route table describes which view belongs at each path, and RouterView marks where the matched view should appear.",
          "Use RouterLink for in-app navigation so the router can update the URL and displayed view without asking the browser to reload the entire document.",
        ],
        "const routes = [\n  { path: \"/\", component: HomeView },\n  { path: \"/about\", component: AboutView },\n];",
        "Each route maps a path to a view component.",
        "const routes = [\n  { path: \"/\", component: HomeView },\n  { path: \"/\", component: AboutView },\n];",
        "Two views should not accidentally claim the same path. Give each route a distinct URL or use a deliberate nested route.",
      ),
      lesson(
        "Use route parameters for detail pages",
        [
          "A route parameter represents a variable segment of the URL, such as an item ID. The matching view can read the parameter and use it to load the correct record.",
          "Treat route parameters as external input. Validate their shape and handle missing records so an invalid URL produces a useful not-found state rather than a broken screen.",
        ],
        "{ path: \"/books/:bookId\", component: BookDetail }",
        "The bookId segment identifies which book the detail view should display.",
        "{ path: \"/books/bookId\", component: BookDetail }",
        "Without the colon, bookId is a literal path segment. Add the colon to declare a route parameter.",
      ),
    ],
    vue8: [
      lesson(
        "Create a store for shared state",
        [
          "Pinia stores hold state and related operations that multiple components need. A store can expose its current state, derived values, and actions through a consistent interface.",
          "Keep stores organized around a feature or domain, such as a shopping cart or current account. Avoid turning one store into a container for every unrelated value in the application.",
        ],
        "export const useCartStore = defineStore(\"cart\", {\n  state: () => ({ items: [] }),\n});",
        "The store starts with its own cart state.",
        "export const useCartStore = defineStore(\"cart\", {\n  state: { items: [] },\n});",
        "Pinia's options-style state should be a function that returns a fresh object for each store instance.",
      ),
      lesson(
        "Put state changes behind store actions",
        [
          "Store actions are methods that describe changes to the store's state. They give components a clear operation to call instead of scattering the same update logic across many views.",
          "Keep action names specific and make important rules explicit. For example, a cart action can reject an invalid quantity before updating the item count.",
        ],
        "actions: {\n  addItem(product) {\n    this.items.push(product);\n  },\n}",
        "A named action centralizes how an item enters the cart.",
        "actions: {\n  addItem(product) {\n    items.push(product);\n  },\n}",
        "Use this.items inside an options-style Pinia action to refer to the store's state.",
      ),
    ],
    vue9: [
      lesson(
        "Test a component's visible behavior",
        [
          "Vue Test Utils mounts components so tests can inspect their rendered output and interact with their controls. Focus on user-observable behavior rather than private implementation details.",
          "A useful component test starts with a visible requirement, performs an action, and checks the resulting interface. This makes failures easier to understand and keeps tests resilient to refactoring.",
        ],
        "const wrapper = mount(Welcome, {\n  props: { name: \"Mina\" },\n});\nexpect(wrapper.text()).toContain(\"Mina\");",
        "The test checks that the supplied name appears in the component.",
        "const wrapper = mount(Welcome);\nexpect(wrapper.vm.name).toBe(\"Mina\");",
        "Avoid depending on private component internals when a visible output can prove the behavior.",
      ),
      lesson(
        "Organize the app around features",
        [
          "As an application grows, group related views, components, stores, and tests so each feature has a recognizable home. Shared UI belongs in shared components, while feature-specific behavior should stay close to the feature.",
          "A good structure reduces the number of places a developer must inspect to understand a change. It is a guide for the team, not a rigid rule that every small component needs its own directory.",
        ],
        "src/\n  features/\n    books/\n      BookList.vue\n      useBooks.js\n      books.test.js\n  router/\n  shared/",
        "Related files are kept together by feature.",
        "src/\n  everything.js",
        "Putting every component and behavior into one file makes the project harder to navigate as it grows.",
      ),
    ],
  },
  svelte: {
    sve1: [
      lesson(
        "Build a Svelte component",
        [
          "A Svelte component is a file that combines the markup and logic for one piece of an interface. JavaScript expressions can appear inside braces in the markup, so the displayed output stays close to the values it uses.",
          "Components can be placed inside other components to build a page from smaller pieces. Choose names that describe the responsibility of each component.",
        ],
        "<script>\n  let title = \"Hello, Svelte!\";\n</script>\n\n<h1>{title}</h1>",
        "The heading displays the value declared in the script.",
        "<script>\n  let title = \"Hello, Svelte!\";\n</script>\n\n<h1>title</h1>",
        "Without braces, title is shown as literal text. Use an expression to display the variable's value.",
      ),
      lesson(
        "Use blocks to describe dynamic markup",
        [
          "Svelte template blocks describe conditions and repeated content directly in markup. An if block chooses which content to display, while an each block creates content for the items in a collection.",
          "Keep the data transformations in the script when they become complex. The markup should make it easy to see the relationship between the data and the rendered interface.",
        ],
        "{#if tasks.length === 0}\n  <p>No tasks yet.</p>\n{:else}\n  <p>{tasks.length} tasks</p>\n{/if}",
        "The if block selects content based on the current task count.",
        "{#if tasks.length === 0}\n  <p>No tasks yet.</p>\n{/if}\n<p>{tasks.length} tasks</p>",
        "The second paragraph renders in both cases. Use an else branch when the two messages should be alternatives.",
      ),
    ],
    sve2: [
      lesson(
        "Receive component props with $props",
        [
          "Svelte 5 uses the $props rune to declare values a parent can pass into a component. Destructure the properties the component needs, and provide defaults when a sensible fallback exists.",
          "Treat props as inputs. A child can report an interaction through a callback prop or a component event pattern, while the parent remains responsible for owning shared data.",
        ],
        "<script>\n  let { name = \"Guest\" } = $props();\n</script>\n\n<p>Hello, {name}!</p>",
        "The component reads the name prop and uses a default when none is provided.",
        "<script>\n  let name = \"Guest\";\n</script>",
        "A local variable is not a prop. Use $props() to receive a value from the parent.",
      ),
      lesson(
        "Compose components with small responsibilities",
        [
          "A parent component can combine smaller child components and provide each one the information it needs. This keeps markup reusable and makes each file responsible for a manageable part of the interface.",
          "Prefer clear component boundaries over splitting every element into its own file. A component is most useful when it represents a meaningful unit that can be understood, reused, or tested on its own.",
        ],
        "<script>\n  import TaskRow from \"./TaskRow.svelte\";\n  let { tasks } = $props();\n</script>\n\n{#each tasks as task (task.id)}\n  <TaskRow {task} />\n{/each}",
        "The parent delegates each row to a focused child component.",
        "{#each tasks as task (task.id)}\n  <TaskRow />\n{/each}",
        "The child receives no information about which task it should display. Pass the current task as a prop.",
      ),
    ],
    sve3: [
      lesson(
        "Connect inputs with bind:value",
        [
          "Svelte's bind:value connects an input's value with a component variable. When the user types, the variable updates; when the variable changes, the input reflects the new value.",
          "Bindings are convenient for form controls, but they should still be used intentionally. Keep the data flow clear and validate the values before saving them.",
        ],
        "<script>\n  let email = $state(\"\");\n</script>\n\n<input bind:value={email} type=\"email\" />",
        "The email variable stays synchronized with the field.",
        "<input value={email} />",
        "A value attribute alone does not create a two-way binding. Use bind:value when edits should update the variable.",
      ),
      lesson(
        "Respond to events and show conditions",
        [
          "Svelte 5 uses event attributes such as onclick to connect an element to a handler. The handler can update state, call a function, or notify a parent component.",
          "Use if blocks to show feedback when a condition is met. This keeps the visible result connected to the current state instead of manually editing the DOM.",
        ],
        "<script>\n  let saved = $state(false);\n</script>\n\n<button onclick={() => saved = true}>Save</button>\n{#if saved}<p>Saved</p>{/if}",
        "Clicking the button updates state and reveals a message.",
        "<button onclick={saved = true}>Save</button>",
        "The assignment runs while the component renders. Pass a function so the update happens when the user clicks.",
      ),
    ],
    sve4: [
      lesson(
        "Create reactive state with $state",
        [
          "The $state rune marks a value as reactive. When that value changes, Svelte updates the parts of the component that depend on it.",
          "Use state for values that change because of user actions or other events. A local variable that never needs to trigger a UI update does not need to be wrapped in $state.",
        ],
        "<script>\n  let count = $state(0);\n  function addOne() { count += 1; }\n</script>\n\n<button onclick={addOne}>{count}</button>",
        "The button displays the current reactive count.",
        "<script>\n  let count = 0;\n</script>",
        "A plain variable does not use Svelte 5's reactive state behavior. Use $state when changes should update the interface.",
      ),
      lesson(
        "Update objects and arrays through state",
        [
          "Svelte 5 deeply tracks many objects and arrays created with $state. You can update a property or use array methods, and the affected parts of the interface will react to the change.",
          "Keep state updates predictable. For larger data structures, small helper functions can explain the intent of an update and prevent unrelated components from changing the same data in inconsistent ways.",
        ],
        "<script>\n  let task = $state({ done: false });\n  function complete() { task.done = true; }\n</script>",
        "Changing the done property updates expressions that use it.",
        "<script>\n  let task = { done: false };\n  function complete() { task.done = true; }\n</script>",
        "This task object is not marked with $state, so its property changes are not tracked as reactive state.",
      ),
    ],
    sve5: [
      lesson(
        "Calculate values with $derived",
        [
          "$derived describes a value that comes from other state. Svelte recalculates it when the values it depends on change, so the component does not need to manually keep a second variable synchronized.",
          "Use derived values for totals, filtered lists, labels, and other calculations. This keeps one source of truth and reduces the chance that two related values disagree.",
        ],
        "<script>\n  let price = $state(10);\n  let quantity = $state(3);\n  let total = $derived(price * quantity);\n</script>",
        "The total follows changes to price or quantity.",
        "let total = $state(price * quantity);",
        "This stores only the initial calculation. Use $derived when the value should follow its dependencies.",
      ),
      lesson(
        "Reserve $effect for external synchronization",
        [
          "$effect runs when the reactive values it reads change. It is intended for synchronizing with external systems, such as an imperative browser API, rather than for computing values that belong in $derived.",
          "An effect can return a cleanup function for resources it creates. Keep effects narrow so their dependencies and side effects are easy to identify.",
        ],
        "$effect(() => {\n  document.title = \"Tasks: \" + tasks.length;\n});",
        "The effect synchronizes the browser title with the task count.",
        "$effect(() => {\n  total = price * quantity;\n});",
        "This copies a derived value into mutable state. Use $derived for calculations instead of maintaining a second value with an effect.",
      ),
    ],
    sve6: [
      lesson(
        "Render keyed lists with each blocks",
        [
          "An each block repeats markup for an array. A keyed each block gives Svelte a stable identity for each item, which helps it update the correct rendered element when the collection changes.",
          "Use a unique, stable key such as an item ID. Avoid a position-based key when items can be reordered or removed, because positions do not represent the identity of the item.",
        ],
        "{#each tasks as task (task.id)}\n  <li>{task.title}</li>\n{:else}\n  <li>No tasks yet.</li>\n{/each}",
        "The item ID is used as the key and the else branch handles an empty list.",
        "{#each tasks as task (task.title)}\n  <li>{task.title}</li>\n{/each}",
        "Titles may change or repeat. Prefer a stable identifier that uniquely represents each task.",
      ),
      lesson(
        "Reuse markup with snippets",
        [
          "Svelte snippets let a component define a reusable piece of markup and render it with different values. They are useful when repeated structures need to stay consistent without creating a separate component file.",
          "Use a child component when the piece has its own meaningful behavior or should be reused across files. Use a snippet for a smaller markup pattern that belongs to one component.",
        ],
        "{#snippet label(text)}\n  <span class=\"label\">{text}</span>\n{/snippet}\n\n{@render label(\"Featured\")}",
        "The snippet is declared once and rendered with a value.",
        "{@render label(\"Featured\")}\n{#snippet label(text)}<span>{text}</span>{/snippet}",
        "Declare the snippet before rendering it so the component's structure is easy to follow.",
      ),
    ],
    sve7: [
      lesson(
        "Share values through component context",
        [
          "Svelte context lets an ancestor make a value available to descendants without passing it through every intermediate component. It is scoped to a component tree, which makes it useful for feature-level state.",
          "Set context during component initialization, then read it in descendants that belong to that tree. Use a clear key or a shared symbol so the provider and consumer refer to the same value.",
        ],
        "setContext(\"theme\", theme);\n\n// In a descendant component\nconst theme = getContext(\"theme\");",
        "The descendant reads the value provided by an ancestor.",
        "const theme = getContext(\"theme\");\nsetContext(\"theme\", theme);",
        "The provider should establish context before descendants try to read it. Set it in the ancestor component.",
      ),
      lesson(
        "Choose the right scope for shared state",
        [
          "Context is a good fit for state shared by one component subtree. Application-wide state may need a store or a deliberately shared module, while values used by only one component should remain local.",
          "Before adding a global state tool, identify which components need the value and how long it should live. A smaller scope is often easier to test and reason about.",
        ],
        "const pageState = createPageState();\nsetContext(\"page-state\", pageState);",
        "The page provides a state object to the components inside its subtree.",
        "window.pageState = createPageState();",
        "A global window property creates broad shared state and can be difficult to isolate. Prefer context or a dedicated store with a clear lifecycle.",
      ),
    ],
    sve8: [
      lesson(
        "Use the file system to define routes",
        [
          "SvelteKit creates routes from the files and folders inside src/routes. A page file describes the view for a route, while layouts provide shared structure around nested pages.",
          "A route structure should reflect the URLs and feature boundaries of the application. Use route parameters when a page represents a specific resource, such as one book or profile.",
        ],
        "src/routes/\n  +layout.svelte\n  +page.svelte\n  about/\n    +page.svelte\n  books/\n    [id]/\n      +page.svelte",
        "The file structure maps to the home, about, and book-detail routes.",
        "src/routes/about.svelte",
        "A route page uses the +page.svelte convention inside its route directory.",
      ),
      lesson(
        "Load route data before rendering",
        [
          "A SvelteKit load function obtains the data a page needs and returns it to the route. Depending on where it runs, it can use the provided fetch function to request data from an API or another route.",
          "Handle failed responses and missing records deliberately. A page should be able to show a useful error or not-found state instead of assuming every request succeeds.",
        ],
        "export async function load({ fetch }) {\n  const response = await fetch(\"/api/books\");\n  if (!response.ok) throw error(500, \"Could not load books\");\n  return { books: await response.json() };\n}",
        "The page receives the books returned by load.",
        "export async function load({ fetch }) {\n  const response = await fetch(\"/api/books\");\n  return response.json();\n}",
        "fetch returns a Response object. Check its status and parse its body before returning the data.",
      ),
    ],
    sve9: [
      lesson(
        "Handle form submissions deliberately",
        [
          "Forms in SvelteKit can use progressive enhancement so basic submission works with normal browser behavior and can be improved with JavaScript. Server actions provide a defined place to validate and process submitted data.",
          "Validate all values on the server, even when the client also checks them. Client validation improves feedback, but it cannot be trusted as the only protection for submitted data.",
        ],
        "export const actions = {\n  default: async ({ request }) => {\n    const form = await request.formData();\n    return { name: String(form.get(\"name\") ?? \"\") };\n  },\n};",
        "A server action reads form data and returns a result.",
        "export const actions = {\n  default: async ({ request }) => request.formData()\n};",
        "Return a deliberate result after reading the submitted values, and validate them before using them.",
      ),
      lesson(
        "Test components and keep boundaries clear",
        [
          "Component tests check the output and interactions of a component. Route and server behavior can be tested separately, so a failure points toward the UI, routing, or data layer that needs attention.",
          "Keep reusable UI separate from route-specific loading and submission logic. Clear boundaries make it easier to change one feature without creating unexpected effects elsewhere.",
        ],
        "render(ProfileCard, { props: { name: \"Mina\" } });\nexpect(screen.getByText(\"Mina\")).toBeTruthy();",
        "The test checks the visible output produced by the component.",
        "expect(ProfileCard.name).toBe(\"Mina\");",
        "A component's internal function name does not prove what users see. Render it and assert on the resulting interface.",
      ),
    ],
  },
};

export default FRAMEWORK_LESSONS;
