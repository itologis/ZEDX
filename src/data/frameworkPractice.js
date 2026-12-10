const p = (q, code, a, w, why) => ({ q, code, a, w, why });

export const FRAMEWORK_PRACTICE = {
  rct1: p("Which syntax displays the value of message inside JSX?", "<h1>{____}</h1>", "message", ["{message}", "message()"], "Curly braces tell JSX to evaluate a JavaScript expression. The expression is the variable name without adding another pair of braces."),
  rct2: p("Which prop contains the JSX nested inside a component?", "function Card({ ____ }) { ... }", "children", ["content", "nested"], "React passes nested JSX through the special children prop, allowing a wrapper component to accept flexible content."),
  rct3: p("Which prop gives each mapped list element a stable identity?", "<li ____={task.id}>{task.title}</li>", "key", ["id", "index"], "React uses key to match list items between renders. A stable identifier is preferable when the list can change."),
  rct4: p("Which hook stores a value that can trigger a re-render?", "const [count, setCount] = ____(0);", "useState", ["useEffect", "useRef"], "useState returns a state value and a setter that schedules a render when the value changes."),
  rct5: p("Which event property provides the current text in a text input?", "setEmail(event.target.____);", "value", ["text", "content"], "For an input change event, event.target.value contains the current text entered by the user."),
  rct6: p("Which function can stop a fetch request during effect cleanup?", "return () => controller.____();", "abort", ["cancel", "close"], "AbortController.abort() signals that the associated fetch should be cancelled."),
  rct7: p("Which hook reads a context value inside a component?", "const theme = ____(ThemeContext);", "useContext", ["useState", "createContext"], "useContext reads the value from the nearest matching provider above the component."),
  rct8: p("Which hook pairs state with a reducer function?", "const [state, dispatch] = ____(reducer, initialState);", "useReducer", ["useState", "useMemo"], "useReducer is designed for state transitions described by a reducer and actions sent through dispatch."),
  rct9: p("Which hook memoizes a calculated value while dependencies stay equal?", "const total = ____(calculate, [items]);", "useMemo", ["useEffect", "useContext"], "useMemo caches the calculation result while its dependency values remain unchanged. Use it when measurement shows the work is worth caching."),

  vue1: p("Which block contains the markup of a Vue single-file component?", "<____><h1>{{ title }}</h1></____>", "template", ["markup", "view"], "The template block defines the component markup and can interpolate values declared in its script."),
  vue2: p("Which directive repeats an element for every item in a collection?", "<li v-____='task in tasks'>", "for", ["each", "repeat"], "v-for creates repeated markup from a collection. Provide a stable key when rendering a list."),
  vue3: p("Which macro declares the events emitted by a script-setup component?", "const emit = ____(['save']);", "defineEmits", ["Props", "Events"], "defineEmits declares the component's event contract and returns a function used to emit those events."),
  vue4: p("Which Composition API function creates a reactive reference?", "const count = ____(0);", "ref", ["reactive", "computed"], "ref wraps a value in a reactive reference. In script code, read or update its value through .value."),
  vue5: p("Which directive connects a form field to reactive state?", "<input v-____='email' />", "model", ["bind", "value"], "v-model keeps a form control and its reactive value synchronized."),
  vue6: p("Which function observes a reactive source for side effects?", "____(searchTerm, callback);", "watch", ["computed", "ref"], "watch runs a callback when the specified reactive source changes. Use computed for values that can be derived."),
  vue7: p("Which router component renders the matched route component?", "<____ />", "RouterView", ["RouterPage", "RouteSlot"], "RouterView is the outlet where Vue Router displays the component matched by the current route."),
  vue8: p("Which Pinia function declares a store?", "export const useCart = ____('cart', { ... });", "defineStore", ["createStore", "useState"], "defineStore declares a Pinia store using a unique store ID and its state, getters, or actions."),
  vue9: p("Which Vue testing utility mounts a component for a test?", "const wrapper = ____(ProfileCard);", "mount", ["renderPage", "createView"], "Vue Test Utils mount creates a component wrapper so tests can inspect its rendered output and interact with it."),

  sve1: p("Which syntax inserts a JavaScript value into Svelte markup?", "<h1>{____}</h1>", "title", ["[title]", "(title)"], "Svelte uses braces to evaluate JavaScript expressions inside component markup."),
  sve2: p("Which Svelte 5 rune receives component properties?", "let { name } = $____();", "props", ["state", "data"], "$props() declares the values a component receives from its parent."),
  sve3: p("Which binding keeps an input value synchronized with a variable?", "<input ____:value={email} />", "bind", ["sync", "link"], "bind:value connects the field with its variable so edits update the component state."),
  sve4: p("Which Svelte 5 rune marks a value as reactive state?", "let count = $____(0);", "state", ["reactive", "store"], "$state marks a value as reactive so changes update the interface."),
  sve5: p("Which rune declares a value derived from other state?", "let total = $____(price * quantity);", "derived", ["effect", "computed"], "$derived recalculates a value when the state it reads changes."),
  sve6: p("Which each-block feature identifies items by a stable expression?", "{#each tasks as task (task.____)}", "id", ["index", "titleText"], "A keyed each block uses an identity expression to match each item as the collection changes. A stable ID is a good choice."),
  sve7: p("Which function provides a value to descendant Svelte components?", "____('theme', theme);", "setContext", ["provideContext", "shareState"], "setContext establishes a value that descendant components can read with getContext."),
  sve8: p("Which SvelteKit filename defines the page for a route?", "src/routes/about/+____.svelte", "page", ["view", "route"], "SvelteKit uses +page.svelte to define a route's page component."),
  sve9: p("Which SvelteKit export defines server-side form handlers?", "export const ____ = { default: async () => ({}) };", "actions", ["forms", "handlers"], "The actions export defines server-side form actions for a route."),
};

export default FRAMEWORK_PRACTICE;
