// Core state, rendering, and playback for the Visual Lab spike.
(() => {
  const LANGUAGES = {
    rust: window.RUST_LANG,
    python: window.PYTHON_LANG,
    javascript: window.JS_LANG,
  };

  const THEME_KEY = "zedx-visual-lab-spike-theme";
  const PRESET_KEY = "zedx-visual-lab-spike-presets";

  const $ = (selector) => document.querySelector(selector);

  const els = {
    kicker: $("#kicker"),
    title: $("#title"),
    lede: $("#lede"),
    langs: $("#langs"),
    tabs: $("#tabs"),
    stage: $("#stage"),
    fileName: $("#fileName"),
    code: $("#codeLines"),
    callStack: $("#callStack"),
    hands: $("#hands"),
    handA: $("#handA"),
    handB: $("#handB"),
    arrow: $("#handArrow"),
    phase: $("#phase"),
    error: $("#errorBar"),
    output: $("#outputLines"),
    takeaway: $("#takeaway"),
    takeawayText: $("#takeawayText"),
    caption: $("#caption"),
    whyToggle: $("#whyToggle"),
    whyIcon: $("#whyIcon"),
    whyText: $("#whyText"),
    run: $("#runBtn"),
    step: $("#stepBtn"),
    restart: $("#restartBtn"),
    count: $("#stepCount"),
    fill: $("#progressFill"),
    theme: $("#themeToggle"),
    editBtn: $("#editBtn"),
  };

  const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (character) => {
      switch (character) {
        case "&":
          return "&amp;";
        case "<":
          return "&lt;";
        case ">":
          return "&gt;";
        case '"':
          return "&quot;";
        default:
          return "&#39;";
      }
    });

  function defaultSlots(pattern) {
    return Object.fromEntries(pattern.fields.map((field) => [field.key, field.default]));
  }

  function loadCustoms() {
    try {
      const raw = JSON.parse(localStorage.getItem(PRESET_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      return raw
        .filter((custom) => {
          if (!custom || typeof custom.id !== "string" || typeof custom.title !== "string") return false;
          const lang = LANGUAGES[custom.langKey];
          return Boolean(lang && lang.patterns.some((pattern) => pattern.key === custom.patternKey));
        })
        .map((custom) => {
          const lang = LANGUAGES[custom.langKey];
          const pattern = lang.patterns.find((item) => item.key === custom.patternKey);
          return {
            id: custom.id,
            langKey: custom.langKey,
            patternKey: custom.patternKey,
            title: String(custom.title).slice(0, 18) || "My preset",
            slots: { ...defaultSlots(pattern), ...(custom.slots || {}) },
          };
        });
    } catch (error) {
      return [];
    }
  }

  function persistCustoms() {
    try {
      localStorage.setItem(PRESET_KEY, JSON.stringify(state.customs));
    } catch (error) {
      // The spike can survive a full localStorage.
    }
  }

  const state = {
    langKey: "rust",
    selection: { type: "default", key: "move" },
    slots: {},
    index: 0,
    playing: false,
    timer: null,
    whyOpen: false,
    customs: loadCustoms(),
    lastCode: "",
    sheetOpen: false,
  };

  const getLang = () => LANGUAGES[state.langKey];

  function customFor(id) {
    return state.customs.find((custom) => custom.id === id && custom.langKey === state.langKey);
  }

  function getPattern() {
    const lang = getLang();
    if (state.selection.type === "custom") {
      const custom = customFor(state.selection.id);
      if (custom) {
        return {
          pattern: lang.patterns.find((item) => item.key === custom.patternKey),
          custom,
        };
      }
    }
    return {
      pattern: lang.patterns.find((item) => item.key === state.selection.key) || lang.patterns[0],
      custom: null,
    };
  }

  function getView(slots) {
    const lang = getLang();
    const { pattern, custom } = getPattern();
    const built = pattern.build(slots || state.slots);
    return {
      lang,
      pattern,
      custom,
      code: built.code,
      steps: built.steps,
      takeaway: built.takeaway,
      title: custom ? custom.title : pattern.tab,
    };
  }

  function customsFor(langKey) {
    return state.customs.filter((custom) => custom.langKey === langKey);
  }

  const initials = (pattern) => defaultSlots(pattern);

  function validateSlots(pattern, slots) {
    const errors = {};
    const lang = getLang();

    pattern.fields.forEach((field) => {
      const value = String(slots[field.key] ?? "");
      if (field.kind === "name") {
        if (!value) {
          errors[field.key] = "Required.";
        } else if (value.length > (field.max || 12)) {
          errors[field.key] = `Keep it to ${field.max || 12} characters.`;
        } else if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(value)) {
          errors[field.key] = "Start with a letter or _; letters, digits and _ only.";
        } else if (lang.reserved.includes(value)) {
          errors[field.key] = `That word is reserved in ${lang.chip}.`;
        }
      } else if (value.length > (field.max || 16)) {
        errors[field.key] = `Keep it to ${field.max || 16} characters.`;
      }
    });

    if (slots.aName && slots.bName && slots.aName === slots.bName) {
      errors.bName = "Use a different name than the first.";
    }
    if (slots.owner && slots.reader && slots.owner === slots.reader) {
      errors.reader = "Use a different name than the owner.";
    }
    if (slots.owner && slots.fn && slots.owner === slots.fn) {
      errors.fn = "Use a different name than the variable.";
    }
    if (slots.aName && slots.fn && slots.aName === slots.fn) {
      errors.fn = "Use a different name than the variable.";
    }

    return errors;
  }

  function renderLanguageChips() {
    els.langs.innerHTML = Object.values(LANGUAGES)
      .map(
        (lang) => `
          <button class="lang" type="button" role="tab" data-lang="${lang.key}" aria-selected="${lang.key === state.langKey}">
            ${lang.chip}
          </button>
        `,
      )
      .join("");
  }

  function renderTabs() {
    const lang = getLang();
    const defaults = lang.patterns
      .map(
        (pattern) => `
          <button
            class="tab"
            type="button"
            role="tab"
            data-kind="default"
            data-key="${pattern.key}"
            aria-selected="${state.selection.type === "default" && state.selection.key === pattern.key}"
            aria-controls="stage"
          >
            <span class="tab-title">${escapeHtml(pattern.tab)}</span>
            <span class="tab-term">${escapeHtml(pattern.term)}</span>
          </button>
        `,
      )
      .join("");

    const customs = customsFor(lang.key)
      .map(
        (custom) => `
          <button
            class="tab"
            type="button"
            role="tab"
            data-kind="custom"
            data-id="${escapeHtml(custom.id)}"
            aria-selected="${state.selection.type === "custom" && state.selection.id === custom.id}"
            aria-controls="stage"
          >
            <span class="tab-title">${escapeHtml(custom.title)}<span class="mine-dot" aria-hidden="true"></span></span>
            <span class="tab-term">my preset</span>
          </button>
        `,
      )
      .join("");

    els.tabs.innerHTML = defaults + customs;
  }

  function renderIntro() {
    const lang = getLang();
    els.kicker.textContent = lang.kicker;
    els.title.textContent = lang.title;
    els.lede.textContent = lang.lede;
  }

  function renderCode(view) {
    els.code.innerHTML = view.code
      .map((line, index) => {
        const number = index + 1;
        const isComment = /^\s*(\/\/|#)/.test(line);
        return `
          <div class="code-line${isComment ? " comment" : ""}" data-line="${number}">
            <span class="line-no">${String(number).padStart(2, "0")}</span>
            <span class="line-code">${escapeHtml(line) || "&nbsp;"}</span>
          </div>
        `;
      })
      .join("");
    state.lastCode = view.code.join("\n");
  }

  function updateCodeHighlight(view) {
    const activeLine = view.steps[state.index].line;
    els.code.querySelectorAll(".code-line").forEach((line) => {
      line.classList.toggle("active", Number(line.dataset.line) === activeLine);
    });
  }

  function renderHand(container, current, previous, side) {
    const gained = current.state !== "none" && (!previous || previous.state === "none");
    const changed = Boolean(previous && current.state !== "none" && current.text !== previous.text);
    const animation = gained ? (side === "right" ? " enter-left" : " enter-right") : changed ? " bump" : "";
    const token =
      current.state === "none"
        ? '<span class="empty">(empty)</span>'
        : `<span class="token ${current.state}${animation}">${
            current.state === "borrow" ? '<span class="amp">&amp;</span>' : ""
          }${escapeHtml(current.text)}</span>`;
    const badge = current.tag
      ? `<span class="badge ${current.tagKind === "warn" ? "warn" : ""}">${escapeHtml(current.tag)}</span>`
      : "";

    container.innerHTML = `
      <div class="hand-head">
        <span class="hand-name">${escapeHtml(current.label)}</span>
        ${badge}
      </div>
      <div class="slot ${current.state}">${token}</div>
      <div class="hand-note">${escapeHtml(current.varName)} · ${escapeHtml(current.note)}</div>
    `;
  }

  function renderArrow(current) {
    const arrow = window.VL.ARROWS[current.arrow] || window.VL.ARROWS.none;
    els.arrow.innerHTML = `
      <span class="arrow-glyph ${current.arrow}">${arrow.glyph}</span>
      ${arrow.label ? `<span class="arrow-label">${arrow.label}</span>` : ""}
    `;
  }

  function updateControls(view) {
    const last = state.index === view.steps.length - 1;

    if (state.playing) {
      els.run.innerHTML = "❚❚ Pause";
      els.run.classList.remove("again");
    } else if (last) {
      els.run.innerHTML = "↻ Run again";
      els.run.classList.add("again");
    } else {
      els.run.innerHTML = "▶ Run";
      els.run.classList.remove("again");
    }

    els.step.disabled = last;
    els.count.textContent = `${state.index + 1} / ${view.steps.length}`;
    els.fill.style.width = `${((state.index + 1) / view.steps.length) * 100}%`;
  }

  function renderStep(view) {
    const current = view.steps[state.index];
    const previous = view.steps[state.index - 1];

    els.fileName.textContent = view.lang.file;
    els.callStack.innerHTML = `Call <span class="frame">${escapeHtml(current.frame)}</span>`;
    els.phase.textContent = current.phase;
    els.phase.classList.toggle("accent", Boolean(current.error));

    renderHand(els.handA, current.hands[0], previous && previous.hands[0], "left");
    renderHand(els.handB, current.hands[1], previous && previous.hands[1], "right");
    renderArrow(current);

    if (current.error) {
      els.error.innerHTML = `
        <div class="error-head">
          <span class="error-mark">✕</span>
          <span class="label">${escapeHtml(current.error.label)}</span>
        </div>
        <div class="error-code">${escapeHtml(current.error.code)}</div>
        <div class="error-message">${escapeHtml(current.error.message)}</div>
      `;
      els.error.hidden = false;
    } else {
      els.error.hidden = true;
      els.error.innerHTML = "";
    }

    const previousOutput = previous ? previous.output.length : 0;
    if (current.output.length === 0) {
      els.output.innerHTML = '<div class="output-empty">Nothing printed yet.</div>';
    } else {
      els.output.innerHTML = current.output
        .map(
          (line, index) => `
            <div class="output-line${index >= previousOutput ? " enter" : ""}">
              <span class="prompt">›</span><span>${escapeHtml(line)}</span>
            </div>
          `,
        )
        .join("");
    }

    els.caption.textContent = current.caption;
    els.whyText.textContent = current.why || "";
    els.whyText.hidden = !state.whyOpen || !current.why;
    els.whyToggle.hidden = !current.why;
    els.whyToggle.setAttribute("aria-expanded", String(state.whyOpen && Boolean(current.why)));
    els.whyIcon.textContent = state.whyOpen ? "−" : "+";

    const last = state.index === view.steps.length - 1;
    els.takeaway.hidden = !(last && view.takeaway);
    els.takeawayText.textContent = view.takeaway || "";

    updateCodeHighlight(view);
    updateControls(view);
  }

  function renderStage(slots) {
    const view = getView(slots);
    state.index = Math.max(0, Math.min(state.index, view.steps.length - 1));
    const codeKey = view.code.join("\n");
    if (codeKey !== state.lastCode) renderCode(view);
    renderStep(view);
    return view;
  }

  function renderAll() {
    renderIntro();
    renderLanguageChips();
    renderTabs();
    state.index = 0;
    state.whyOpen = false;
    state.lastCode = "";
    renderStage();
  }

  function stopPlay() {
    state.playing = false;
    if (state.timer) {
      clearTimeout(state.timer);
      state.timer = null;
    }
    const view = getView();
    updateControls(view);
  }

  function setStep(index) {
    const view = getView();
    state.index = Math.max(0, Math.min(index, view.steps.length - 1));
    state.whyOpen = false;
    renderStage();
  }

  function tick() {
    if (!state.playing) return;
    const view = getView();
    if (state.index >= view.steps.length - 1) {
      stopPlay();
      return;
    }
    setStep(state.index + 1);
    if (state.index >= view.steps.length - 1) {
      stopPlay();
      return;
    }
    state.timer = setTimeout(tick, 1300);
  }

  function startPlay() {
    if (state.playing) {
      stopPlay();
      return;
    }
    const view = getView();
    if (state.index >= view.steps.length - 1) {
      state.index = 0;
      state.whyOpen = false;
      renderStage();
    }
    state.playing = true;
    updateControls(getView());
    state.timer = setTimeout(tick, 1300);
  }

  function stepForward() {
    if (state.playing) stopPlay();
    const view = getView();
    if (state.index < view.steps.length - 1) {
      setStep(state.index + 1);
    }
  }

  function restart() {
    stopPlay();
    state.index = 0;
    state.whyOpen = false;
    renderStage();
  }

  function selectDefault(key) {
    const lang = getLang();
    const pattern = lang.patterns.find((item) => item.key === key);
    if (!pattern) return;
    stopPlay();
    state.selection = { type: "default", key };
    state.slots = initials(pattern);
    state.index = 0;
    state.whyOpen = false;
    state.lastCode = "";
    renderTabs();
    renderStage();
  }

  function selectCustom(custom) {
    stopPlay();
    state.selection = { type: "custom", id: custom.id };
    state.slots = { ...custom.slots };
    state.index = 0;
    state.whyOpen = false;
    state.lastCode = "";
    renderTabs();
    renderStage();
  }

  function selectLanguage(key) {
    if (key === state.langKey || !LANGUAGES[key]) return;
    stopPlay();
    state.langKey = key;
    const first = LANGUAGES[key].patterns[0];
    state.selection = { type: "default", key: first.key };
    state.slots = initials(first);
    state.index = 0;
    state.whyOpen = false;
    state.lastCode = "";
    renderAll();
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    els.theme.textContent = theme === "dark" ? "Light" : "Dark";
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      // Default theme is fine.
    }
  }

  els.langs.addEventListener("click", (event) => {
    const button = event.target.closest(".lang");
    if (!button) return;
    selectLanguage(button.dataset.lang);
  });

  els.tabs.addEventListener("click", (event) => {
    const tab = event.target.closest(".tab");
    if (!tab) return;
    if (tab.dataset.kind === "custom") {
      const custom = customFor(tab.dataset.id);
      if (custom) selectCustom(custom);
    } else {
      selectDefault(tab.dataset.key);
    }
  });

  els.run.addEventListener("click", startPlay);
  els.step.addEventListener("click", stepForward);
  els.restart.addEventListener("click", restart);

  els.whyToggle.addEventListener("click", () => {
    if (state.playing) stopPlay();
    state.whyOpen = !state.whyOpen;
    renderStage();
  });

  els.theme.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
  });

  document.addEventListener("keydown", (event) => {
    if (state.sheetOpen) return;
    if (event.target.closest("input, textarea, select, [contenteditable]")) return;

    if (event.code === "Space") {
      // Let a focused button or link handle its own Space activation.
      if (event.target.closest("button, a")) return;
      event.preventDefault();
      startPlay();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepForward();
    } else if (event.key.toLowerCase() === "r") {
      event.preventDefault();
      restart();
    } else if (event.key.toLowerCase() === "e") {
      event.preventDefault();
      if (window.VL_EDITOR) window.VL_EDITOR.open();
    }
  });

  try {
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === "light" || savedTheme === "dark") applyTheme(savedTheme);
  } catch (error) {
    // Default to dark.
  }

  state.slots = initials(getPattern().pattern);
  renderAll();

  window.VL_APP = {
    state,
    els,
    LANGUAGES,
    getLang,
    getPattern,
    getView,
    defaultSlots,
    customFor,
    customsFor,
    renderAll,
    renderStage,
    renderTabs,
    selectDefault,
    selectCustom,
    stopPlay,
    persistCustoms,
    validateSlots,
    escapeHtml,
  };
})();
