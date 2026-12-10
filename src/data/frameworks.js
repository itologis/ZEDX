const topic = (id, title, syntax, description) => ({
  id,
  title,
  syntax,
  description,
});

export const FRAMEWORKS = [
  {
    key: "react",
    label: "React",
    kind: "UI library",
    summary: "Build interfaces from small, reusable components.",
    focus: "JSX · Props · State",
    data: {
      intro: {
        title: "React",
        tagline: "Think in components. Build interfaces from state.",
        description:
          "React is a JavaScript library for building user interfaces. This course moves from components and JSX to state, effects, reusable hooks, and the patterns used to organize larger interfaces.",
        useCases: [
          "Interactive web applications",
          "Reusable component systems",
          "Dashboards and data-driven interfaces",
          "Cross-platform interfaces with React Native",
        ],
      },
      levels: [
        {
          level: "L1",
          label: "Beginner",
          topics: [
            topic(
              "rct1",
              "Components & JSX",
              'function Welcome() {\n  return <h1>Hello, React!</h1>;\n}',
              "A component is a reusable function that describes a part of the interface. JSX lets you write markup-like expressions inside JavaScript.",
            ),
            topic(
              "rct2",
              "Props & Composition",
              'function Greeting({ name }) {\n  return <p>Hello, {name}!</p>;\n}\n\n<Greeting name="Mina" />',
              "Props pass information into components. Composition combines smaller components to create richer interfaces without coupling them together.",
            ),
            topic(
              "rct3",
              "Lists, Keys & Conditional UI",
              "{items.map((item) => (\n  <li key={item.id}>{item.name}</li>\n))}",
              "Lists are rendered from JavaScript data, and stable keys help React match items between renders. Conditional expressions show the interface that fits the current situation.",
            ),
          ],
        },
        {
          level: "L2",
          label: "Intermediate",
          topics: [
            topic(
              "rct4",
              "Events & State",
              'const [count, setCount] = useState(0);\n\n<button onClick={() => setCount(c => c + 1)}>\n  {count}\n</button>',
              "Event handlers respond to user actions. State stores information that can change over time and causes React to render the updated interface.",
            ),
            topic(
              "rct5",
              "Forms & Controlled Inputs",
              'const [name, setName] = useState("");\n\n<input value={name} onChange={e => setName(e.target.value)} />',
              "A controlled input gets its value from React state. This makes validation, conditional fields, and form submission easier to reason about.",
            ),
            topic(
              "rct6",
              "Effects & Data Loading",
              'useEffect(() => {\n  const controller = new AbortController();\n  loadItems({ signal: controller.signal });\n  return () => controller.abort();\n}, []);',
              "Effects synchronize a component with systems outside React, such as browser APIs or network requests. Cleanup prevents outdated work from continuing after a component is no longer using it.",
            ),
          ],
        },
        {
          level: "L3",
          label: "Advanced",
          topics: [
            topic(
              "rct7",
              "Shared State with Context",
              'const ThemeContext = createContext("light");\n\n<ThemeContext value="dark">\n  <App />\n</ThemeContext>',
              "Context makes a value available to a subtree without passing the same prop through every layer. It is useful for shared concerns such as themes and signed-in user information.",
            ),
            topic(
              "rct8",
              "Reducers & Custom Hooks",
              'function reducer(state, action) {\n  if (action.type === "reset") return initialState;\n  return state;\n}',
              "Reducers make multi-step state transitions explicit. Custom hooks package reusable stateful behavior so components can share logic without sharing their markup.",
            ),
            topic(
              "rct9",
              "Testing & Performance",
              'const total = useMemo(\n  () => calculateTotal(items),\n  [items],\n);',
              "Larger applications need reliable component tests and measured performance improvements. Memoization is a targeted optimization, not a default requirement for every component.",
            ),
          ],
        },
      ],
    },
  },
  {
    key: "vue",
    label: "Vue",
    kind: "Progressive framework",
    summary: "Create interfaces with approachable templates and reactive state.",
    focus: "Templates · Reactivity · Components",
    data: {
      intro: {
        title: "Vue",
        tagline: "Describe the interface. Let reactivity keep it in sync.",
        description:
          "Vue is a progressive JavaScript framework for building user interfaces. This course introduces single-file components, templates, component communication, the Composition API, and the structure of larger applications.",
        useCases: [
          "Interactive websites",
          "Single-page applications",
          "Admin panels and dashboards",
          "Progressively enhancing existing pages",
        ],
      },
      levels: [
        {
          level: "L1",
          label: "Beginner",
          topics: [
            topic(
              "vue1",
              "Single-File Components",
              '<script setup>\nconst title = "Hello, Vue!";\n</script>\n\n<template>\n  <h1>{{ title }}</h1>\n</template>',
              "A Vue single-file component keeps its script, template, and optional styles together. The template describes what should appear on screen.",
            ),
            topic(
              "vue2",
              "Template Directives & Events",
              '<button @click="count++">\n  {{ count }}\n</button>\n<p v-if="count > 0">Started</p>',
              "Directives add behavior to templates, such as conditional rendering and list rendering. Event shorthand connects user actions to component logic.",
            ),
            topic(
              "vue3",
              "Props & Component Events",
              'const props = defineProps({ title: String });\nconst emit = defineEmits(["save"]);',
              "Props let a parent provide data to a child component. Emitted events let a child report that something happened without directly changing its parent's state.",
            ),
          ],
        },
        {
          level: "L2",
          label: "Intermediate",
          topics: [
            topic(
              "vue4",
              "Reactive State & Computed Values",
              'const count = ref(0);\nconst doubled = computed(() => count.value * 2);',
              "Refs make values reactive, while computed values derive results from other reactive data. Vue updates the parts of the template that depend on those values.",
            ),
            topic(
              "vue5",
              "Forms & Bindings",
              '<input v-model="email" />\n<p v-if="!email.includes(\"@\")">\n  Enter a valid email address.\n</p>',
              "The v-model directive connects form controls to reactive state. Validation can then be derived from the current values rather than copied into a second state variable.",
            ),
            topic(
              "vue6",
              "Watchers & Composables",
              'watch(searchTerm, (value) => {\n  console.log("Search changed:", value);\n});',
              "Watchers run side effects when selected reactive data changes. Composables move reusable Composition API logic into focused functions.",
            ),
          ],
        },
        {
          level: "L3",
          label: "Advanced",
          topics: [
            topic(
              "vue7",
              "Routing with Vue Router",
              'const routes = [\n  { path: "/", component: HomeView },\n  { path: "/about", component: AboutView },\n];',
              "A router maps URLs to views and supports navigation without a full page reload. Route parameters and nested routes help organize larger applications.",
            ),
            topic(
              "vue8",
              "Shared State with Pinia",
              'export const useCartStore = defineStore("cart", {\n  state: () => ({ items: [] }),\n});',
              "A store provides shared application state with a consistent API. Pinia organizes state, derived values, and actions into focused stores.",
            ),
            topic(
              "vue9",
              "Testing & Application Structure",
              'expect(wrapper.text()).toContain("Welcome");\nexpect(wrapper.find("button").exists()).toBe(true);',
              "Component tests check visible behavior and user interactions. A clear feature structure keeps routes, stores, components, and tests understandable as an application grows.",
            ),
          ],
        },
      ],
    },
  },
  {
    key: "svelte",
    label: "Svelte",
    kind: "UI framework",
    summary: "Build reactive interfaces with concise components.",
    focus: "Components · Runes · SvelteKit",
    data: {
      intro: {
        title: "Svelte",
        tagline: "Write components. Build interfaces that react.",
        description:
          "Svelte is a UI framework that compiles components into efficient JavaScript. This course uses modern Svelte 5 conventions, including runes, bindings, reusable component logic, and an introduction to SvelteKit.",
        useCases: [
          "Interactive web applications",
          "Small and content-focused websites",
          "Reactive dashboards",
          "Full-stack applications with SvelteKit",
        ],
      },
      levels: [
        {
          level: "L1",
          label: "Beginner",
          topics: [
            topic(
              "sve1",
              "Components & Markup",
              '<script>\n  let title = "Hello, Svelte!";\n</script>\n\n<h1>{title}</h1>',
              "Svelte components combine JavaScript and markup in a focused file. Expressions inside the markup display values from the component.",
            ),
            topic(
              "sve2",
              "Props & Component Composition",
              '<script>\n  let { name = "Guest" } = $props();\n</script>\n\n<p>Hello, {name}!</p>',
              "Props allow a parent component to configure a child. Composition keeps each component responsible for a small, understandable part of the interface.",
            ),
            topic(
              "sve3",
              "Events, Bindings & Conditions",
              '<script>\n  let name = $state("");\n</script>\n\n<input bind:value={name} />\n{#if name}<p>Hello, {name}</p>{/if}',
              "Bindings connect element properties with component state. Svelte's template blocks handle conditional content and repeated items.",
            ),
          ],
        },
        {
          level: "L2",
          label: "Intermediate",
          topics: [
            topic(
              "sve4",
              "Reactive State with $state",
              '<script>\n  let count = $state(0);\n</script>\n\n<button onclick={() => count++}>\n  {count}\n</button>',
              "The $state rune marks values that should update the interface when they change. State can be used in event handlers and expressions throughout a component.",
            ),
            topic(
              "sve5",
              "Derived Values & Effects",
              '<script>\n  let price = $state(20);\n  let quantity = $state(2);\n  let total = $derived(price * quantity);\n</script>',
              "$derived describes a value calculated from other state. $effect is reserved for synchronizing with external systems, not for copying one reactive value into another.",
            ),
            topic(
              "sve6",
              "Lists, Components & Snippets",
              '{#each tasks as task (task.id)}\n  <TaskRow {task} />\n{:else}\n  <p>No tasks yet.</p>\n{/each}',
              "Each blocks render collections and use keys to identify items. Snippets and small child components make repeated interface patterns easier to maintain.",
            ),
          ],
        },
        {
          level: "L3",
          label: "Advanced",
          topics: [
            topic(
              "sve7",
              "Context & Shared State",
              'setContext("theme", theme);\nconst theme = getContext("theme");',
              "Context passes values through a component tree without threading props through every intermediate component. It works well for state scoped to a page or feature.",
            ),
            topic(
              "sve8",
              "SvelteKit Routes & Loading Data",
              'export async function load({ fetch }) {\n  const response = await fetch("/api/items");\n  return { items: await response.json() };\n}',
              "SvelteKit uses the file system to define routes. Load functions fetch the data a page needs and return it to the route component.",
            ),
            topic(
              "sve9",
              "Forms, Tests & Production Structure",
              'import { render, screen } from "@testing-library/svelte";\nrender(Profile, { props: { name: "Mina" } });\nexpect(screen.getByText("Mina")).toBeTruthy();',
              "Production-ready Svelte projects separate route concerns, reusable components, and data logic. Component tests verify what users can see and do.",
            ),
          ],
        },
      ],
    },
  },
];

export const FRAMEWORK_MAP = Object.fromEntries(
  FRAMEWORKS.map((framework) => [framework.key, framework]),
);

export const getFramework = (key) => FRAMEWORK_MAP[key] || null;
