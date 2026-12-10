export const WEB_WORKSHOP_STORAGE_KEY = "zedx_web_workshop_v1";

export const DEFAULT_WEB_FILES = {
  html: `<main class="page">
  <p class="eyebrow">A SMALL WEB EXPERIMENT</p>
  <h1>Hello, web.</h1>
  <p class="copy">Change the HTML, CSS, or JavaScript, then run the page.</p>
  <button id="helloButton" type="button">Try the button</button>
  <p id="message" class="message" aria-live="polite">Waiting for your click.</p>
</main>`,
  css: `:root {
  font-family: system-ui, sans-serif;
  color: #f0ece1;
  background: #151411;
}

* {
  box-sizing: border-box;
}

body {
  min-height: 100vh;
  margin: 0;
  display: grid;
  place-items: center;
  padding: 24px;
}

.page {
  width: min(100%, 520px);
  padding: 32px;
  border: 1px solid #51493c;
  background: #211f1a;
}

.eyebrow {
  color: #e2542f;
  font: 600 11px ui-monospace, monospace;
  letter-spacing: 0.14em;
}

h1 {
  margin: 18px 0 10px;
  font-size: clamp(32px, 7vw, 54px);
}

.copy,
.message {
  color: #c9c2b3;
  line-height: 1.6;
}

button {
  margin-top: 12px;
  padding: 12px 16px;
  border: 0;
  background: #e2542f;
  color: #14110d;
  font: 600 12px ui-monospace, monospace;
  cursor: pointer;
}

button:hover {
  background: #f07856;
}`,
  javascript: `const button = document.querySelector("#helloButton");
const message = document.querySelector("#message");

button.addEventListener("click", () => {
  message.textContent = "It works. You just ran your own JavaScript.";
  console.log("The button was clicked.");
});`,
};

export const WEB_WORKSHOP_FILES = ["html", "css", "javascript"];
