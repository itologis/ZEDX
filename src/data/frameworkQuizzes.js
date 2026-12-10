const q = (topicId, question, options, explanation) => ({
  topicId,
  question,
  options,
  correct: 0,
  explanation,
});

export const FRAMEWORK_QUIZZES = {
  react: {
    L1: {
      questions: [
        q("rct1", "What does a React function component return?", ["A description of UI as JSX or another React node", "A browser URL", "A CSS stylesheet", "A database connection"], "A function component returns React content that describes what should appear in the interface."),
        q("rct1", "Why do component names conventionally begin with a capital letter?", ["JSX treats the name as a component reference", "Browsers require capitalized HTML tags", "It makes the component load asynchronously", "It converts the function into a class"], "Capitalized JSX names refer to variables such as imported or locally declared components."),
        q("rct2", "What are props used for?", ["Passing information from a parent to a child component", "Saving data permanently to a database", "Replacing all component state", "Styling the browser window"], "Props are the inputs a parent supplies to a child component. They should be treated as read-only."),
        q("rct2", "What does the special children prop represent?", ["Nested content placed between a component's opening and closing tags", "The component's direct parent", "Every component on the current page", "A list of event listeners"], "Nested JSX is passed to the component through its children prop, enabling flexible composition."),
        q("rct3", "Why should mapped list elements have stable keys?", ["They help React match items between renders", "They sort the list alphabetically", "They make every item clickable", "They prevent the array from changing"], "Stable keys give React an identity for each list item when items are inserted, removed, or reordered."),
        q("rct3", "Which expression is useful for choosing between two pieces of UI?", ["A conditional expression such as a ternary", "A CSS media query only", "A database join", "A package installation command"], "JavaScript conditions such as ternary expressions can choose which JSX branch should be rendered."),
      ],
    },
    L2: {
      questions: [
        q("rct4", "What does the setter returned by useState do?", ["Requests a state update and a new render", "Changes the browser URL", "Creates a new React root", "Writes directly to localStorage"], "The setter updates the state value used by a future render and asks React to render the component again."),
        q("rct4", "When should a functional state update be preferred?", ["When the next value depends on the previous state", "Whenever a component renders text", "Only when updating CSS", "When importing a component"], "The functional form receives the latest previous state, which is useful when updates are queued."),
        q("rct5", "What makes an input controlled in React?", ["Its value is driven by React state and updated through a handler", "It has a placeholder attribute", "It is placed inside a fieldset", "It is disabled by default"], "A controlled input receives its value from state and reports changes through an event handler."),
        q("rct5", "What should a form submit handler usually do when React will process the submission?", ["Prevent the browser's default navigation before handling the data", "Remove the form element", "Disable every input permanently", "Reload the page before validation"], "Calling preventDefault stops the browser's normal form navigation so the handler can validate and process the current values."),
        q("rct6", "What is the main purpose of useEffect?", ["Synchronizing a component with an external system", "Replacing every derived value", "Declaring a component's props", "Rendering a list from an array"], "Effects synchronize React with external systems such as subscriptions, browser APIs, and network requests."),
        q("rct6", "When does React run an effect's cleanup function?", ["Before the effect is set up again and when its component is removed", "Only when the browser closes", "Only when a quiz is passed", "Before the first render"], "Cleanup releases resources from the previous effect before a changed effect is re-established and when the component unmounts."),
      ],
    },
    L3: {
      questions: [
        q("rct7", "What problem does Context help solve?", ["Passing shared values through a component subtree without forwarding props at every level", "Compiling JSX into CSS", "Replacing all event handlers", "Storing data on a remote server"], "Context lets descendants read a value from the nearest provider without intermediate components forwarding it manually."),
        q("rct7", "Which hook reads a context value?", ["useContext", "useMemo", "useReducer", "useId"], "useContext reads the value from the closest matching context provider above the calling component."),
        q("rct8", "What should a reducer return?", ["The next state without mutating the previous state", "A DOM element", "A Promise in every case", "A CSS class name"], "A reducer receives the current state and an action, then returns the next state as a new value."),
        q("rct8", "What do custom hooks primarily help share?", ["Reusable stateful logic between components", "One shared state instance automatically", "HTML templates without JavaScript", "CSS variables across domains"], "Custom hooks share hook logic. Each calling component has its own hook state unless the hook connects to a shared store or context."),
        q("rct9", "What should component tests generally focus on?", ["User-observable output and interactions", "Private variable names only", "The exact number of source lines", "The order of import statements"], "Tests based on accessible output and interactions verify behavior users rely on and are less brittle during refactoring."),
        q("rct9", "When is memoization most appropriate?", ["When measurement shows repeated work is a meaningful performance cost", "For every value in every component", "To replace state setters", "Whenever an array is created"], "Memoization adds complexity, so use it when profiling or a clear repeated calculation shows that caching is worthwhile."),
      ],
    },
  },
  vue: {
    L1: {
      questions: [
        q("vue1", "What is a Vue single-file component?", ["A file that can contain a component's script, template, and styles", "A JSON configuration file only", "A compiled CSS bundle", "A database table"], "A Vue single-file component groups the component's logic, markup, and optional styles in one .vue file."),
        q("vue1", "Which block contains a Vue component's markup?", ["The template block", "The package block", "The route block", "The database block"], "The template block describes the component markup and can use values declared in its script."),
        q("vue2", "What does v-for do?", ["Repeats an element for items in a collection", "Loads a remote stylesheet", "Declares a component prop", "Cancels an event"], "v-for renders a block for each item in a collection. Stable keys should be supplied for dynamic lists."),
        q("vue2", "What does the @click shorthand listen for?", ["A click event", "A route change only", "A database update", "A CSS transition"], "The @click shorthand is equivalent to v-on:click and connects an element to a click handler."),
        q("vue3", "What does defineProps declare?", ["The properties a component accepts from its parent", "The events a component emits", "The app's route table", "The browser's stored cookies"], "defineProps declares the component's input contract and exposes the provided values to the component."),
        q("vue3", "Why use defineEmits?", ["To declare and send events from a child component", "To create a reactive reference", "To install a package", "To define CSS variables"], "defineEmits declares events a component can emit so the parent can respond without the child mutating parent state."),
      ],
    },
    L2: {
      questions: [
        q("vue4", "How is a ref value read in script code?", ["Through its .value property", "Through .state", "Through .currentValue", "Through the DOM element"], "A ref is a reactive reference object. In script code, its wrapped value is accessed through .value."),
        q("vue4", "What is computed useful for?", ["Deriving a cached value from reactive dependencies", "Handling every click event", "Defining application routes", "Replacing component props"], "computed creates a value that recalculates when its reactive dependencies change."),
        q("vue5", "What does v-model provide for a form control?", ["A synchronized connection between the control and reactive state", "A permanent database save", "Automatic server-side validation", "A route redirect"], "v-model synchronizes a form control with its corresponding reactive value."),
        q("vue5", "Why derive a validation message with computed?", ["It stays consistent with the current form values", "It prevents users from typing", "It stores the message remotely", "It disables the form submit event"], "A computed message is recalculated from the current reactive input, avoiding a separate stale copy."),
        q("vue6", "What is watch designed to do?", ["Run a callback when a reactive source changes", "Render a component for the first time", "Declare component props", "Create a static template"], "watch tracks a selected reactive source and runs its callback when that source changes."),
        q("vue6", "What is a composable?", ["A function that packages reusable Composition API logic", "A special HTML element", "A Vue Router route record", "A CSS preprocessor"], "Composables organize reusable state and behavior with Vue's Composition API, often in functions named with a use prefix."),
      ],
    },
    L3: {
      questions: [
        q("vue7", "What does RouterView do?", ["Renders the component matched by the current route", "Defines the route table", "Stores route history in a database", "Creates a Pinia store"], "RouterView is the outlet where Vue Router displays the component matched by the current URL."),
        q("vue7", "What does a colon in a route path such as /books/:id represent?", ["A dynamic route parameter", "A query string separator", "A CSS pseudo-class", "A redirect instruction"], "The colon marks a variable segment that the matched view can read as a route parameter."),
        q("vue8", "What is a Pinia store used for?", ["Organizing shared application state and related operations", "Rendering HTML without components", "Replacing the router", "Compiling Vue templates"], "Pinia stores group state, getters, and actions that multiple components may need to use."),
        q("vue8", "In an options-style Pinia store, why is state commonly a function?", ["It returns a fresh state object for the store", "It automatically saves data to a server", "It turns state into route parameters", "It prevents actions from running"], "A state function returns a fresh object, avoiding accidental sharing of one object between store instances."),
        q("vue9", "What should component tests assert when possible?", ["Visible output and user interactions", "Private implementation details only", "The component's source filename", "The order of CSS selectors"], "Tests that focus on visible output and interactions are more resilient to internal refactoring."),
        q("vue9", "What is a useful feature-based project structure?", ["Keep related views, components, stores, and tests near one another", "Put every feature in a single huge file", "Duplicate every shared component", "Store all tests outside the project"], "Grouping related files by feature helps developers understand changes without searching unrelated parts of the project."),
      ],
    },
  },
  svelte: {
    L1: {
      questions: [
        q("sve1", "How does Svelte markup display a JavaScript expression?", ["By placing the expression inside curly braces", "By prefixing it with a colon", "By wrapping it in angle brackets", "By adding a CSS class"], "Svelte evaluates JavaScript expressions placed inside curly braces in component markup."),
        q("sve1", "What does an if block control?", ["Which markup is rendered when a condition is true or false", "Which package is installed", "Which file is compiled first", "Which CSS theme is active"], "Svelte if blocks choose which markup appears based on the current condition."),
        q("sve2", "Which rune receives component props in Svelte 5?", ["$props()", "$state()", "$effect()", "$derived()"], "The $props rune declares values supplied by a parent component."),
        q("sve2", "Why split a page into components?", ["To give meaningful interface parts focused responsibilities", "To make every line a separate file", "To avoid passing data", "To replace JavaScript with HTML"], "Focused components make an interface easier to reuse, understand, and test."),
        q("sve3", "What does bind:value do on an input?", ["Synchronizes the input value with a component variable", "Validates the value on a server automatically", "Disables the input", "Changes the input type"], "bind:value connects the field's current value with a variable in the component."),
        q("sve3", "In Svelte 5, which attribute is commonly used for a click handler?", ["onclick", "on-click-event", "click-handler", "on:press-now"], "Svelte 5 uses event attributes such as onclick to connect elements with event handlers."),
      ],
    },
    L2: {
      questions: [
        q("sve4", "What does the $state rune mark?", ["A value that should reactively update the interface", "A route parameter", "A server action", "A CSS variable"], "$state marks a value as reactive so the component updates when that value changes."),
        q("sve4", "What can deeply reactive $state objects track?", ["Changes to their tracked properties", "Only the original object reference", "Only changes made by a server", "Only string values"], "Objects and arrays created with $state can be deeply reactive, so tracked property changes update dependent UI."),
        q("sve5", "What is $derived used for?", ["Calculating a value from other reactive state", "Registering an event handler", "Providing component context", "Defining a route"], "$derived declares a value that follows the state it reads, avoiding manual synchronization."),
        q("sve5", "When is $effect most appropriate?", ["When synchronizing with an external system", "When copying every state value into another variable", "When declaring props", "When creating a route file"], "$effect is intended for side effects such as synchronizing with browser APIs or other external systems."),
        q("sve6", "Why use a keyed each block?", ["To give rendered items a stable identity", "To sort items automatically", "To prevent a list from updating", "To convert each item into a component"], "A keyed each block helps Svelte match items when a list is reordered, inserted into, or shortened."),
        q("sve6", "When is a snippet useful?", ["For a reusable markup pattern within a component", "For storing server credentials", "For defining a route parameter", "For replacing every child component"], "Snippets reuse a markup pattern locally, while a separate component is better when the behavior deserves its own reusable unit."),
      ],
    },
    L3: {
      questions: [
        q("sve7", "What is Svelte context useful for?", ["Sharing a value with descendants in a component tree", "Making a variable global to every website", "Replacing all props in every component", "Creating a URL route"], "Context provides values to descendant components without passing them through each intermediate component."),
        q("sve7", "Which function reads a value previously provided through context?", ["getContext", "readStore", "useContext", "getState"], "getContext reads the value associated with a key that an ancestor provided with setContext."),
        q("sve8", "How does SvelteKit commonly define a page route?", ["With a +page.svelte file in the route directory", "With a package.json script", "With a global routes.js file only", "With a CSS selector"], "SvelteKit uses the filesystem and +page.svelte convention to define page routes."),
        q("sve8", "What does a SvelteKit load function provide?", ["Data needed by a route before its page renders", "A global CSS theme", "A component event", "A package installation"], "A load function fetches or prepares data and returns it to the route component."),
        q("sve9", "Where should sensitive form validation occur?", ["On the server, even if client-side checks also exist", "Only in a disabled button", "Only in placeholder text", "Only after the browser reloads"], "Client checks improve feedback, but the server must validate submitted values because requests can bypass the client."),
        q("sve9", "What is a benefit of separating route and component tests?", ["Failures point more clearly to UI behavior or route/data handling", "It removes the need for tests", "It makes all tests run in the browser only", "It prevents code reuse"], "Separate test boundaries help identify whether a failure belongs to the component, route, or server/data layer."),
      ],
    },
  },
};

export default FRAMEWORK_QUIZZES;
