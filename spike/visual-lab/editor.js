// Editable preset sheet for the Visual Lab spike.
(() => {
  const {
    state,
    els,
    getPattern,
    getView,
    defaultSlots,
    renderStage,
    renderTabs,
    selectCustom,
    selectDefault,
    stopPlay,
    persistCustoms,
    validateSlots,
    escapeHtml,
  } = window.VL_APP;

  const $ = (selector) => document.querySelector(selector);
  const sheet = $("#sheet");
  const backdrop = $("#sheetBackdrop");
  const fieldsEl = $("#fields");
  const titleEl = $("#presetTitle");
  const sheetTitle = $("#sheetTitle");
  const sheetCode = $("#sheetCode");
  const sheetFile = $("#sheetFile");
  const saveBtn = $("#savePresetBtn");
  const deleteBtn = $("#deletePresetBtn");
  const doneBtn = $("#doneEditBtn");
  const cancelBtn = $("#cancelEditBtn");
  const resetBtn = $("#resetFieldsBtn");

  let draft = null;
  let draftTitle = "";
  let draftPattern = null;
  let draftCustom = null;
  let deleteArmed = false;

  function setDeleteArmed(armed) {
    deleteArmed = armed;
    deleteBtn.classList.toggle("armed", armed);
    deleteBtn.textContent = armed ? "Tap again to delete" : "Delete preset";
  }

  function fieldMarkup(field, value) {
    return `
      <label class="field">
        <span class="field-label">${escapeHtml(field.label)}</span>
        <input
          id="field-${field.key}"
          class="field-input"
          data-field="${field.key}"
          type="text"
          value="${escapeHtml(value)}"
          maxlength="${field.max || 16}"
          autocomplete="off"
          spellcheck="false"
        />
        <span class="field-help" data-help="${field.key}">${escapeHtml(field.hint)}</span>
      </label>
    `;
  }

  function currentErrors() {
    if (!draftPattern || !draft) return { value: "Missing preset." };
    return validateSlots(draftPattern, draft);
  }

  function paintErrors(errors) {
    draftPattern.fields.forEach((field) => {
      const input = fieldsEl.querySelector(`[data-field="${field.key}"]`);
      const help = fieldsEl.querySelector(`[data-help="${field.key}"]`);
      if (!input || !help) return;
      const error = errors[field.key];
      input.setAttribute("aria-invalid", error ? "true" : "false");
      help.textContent = error || field.hint;
      help.classList.toggle("error", Boolean(error));
    });

    const valid = Object.keys(errors).length === 0;
    doneBtn.disabled = !valid;
    saveBtn.disabled = !valid;
    return valid;
  }

  function refreshPreview() {
    const errors = currentErrors();
    const valid = paintErrors(errors);
    if (!valid) return;

    const view = getView(draft);
    sheetCode.textContent = view.code.join("\n");
    sheetFile.textContent = view.lang.file;
    renderStage(draft);
  }

  function renderFields() {
    fieldsEl.innerHTML = draftPattern.fields
      .map((field) => fieldMarkup(field, draft[field.key] ?? ""))
      .join("");

    fieldsEl.querySelectorAll("[data-field]").forEach((input) => {
      input.addEventListener("input", () => {
        const key = input.dataset.field;
        const field = draftPattern.fields.find((item) => item.key === key);
        let value = input.value;
        if (field.kind === "text") {
          value = value.replace(/[\r\n]/g, " ").slice(0, field.max || 16);
          if (input.value !== value) input.value = value;
        }
        draft[key] = value;
        refreshPreview();
      });
    });

    refreshPreview();
  }

  function open() {
    if (state.sheetOpen) return;
    if (state.playing) stopPlay();

    const { pattern, custom } = getPattern();
    draftPattern = pattern;
    draftCustom = custom;
    draft = { ...state.slots };
    draftTitle = custom ? custom.title : `My ${pattern.tab}`;
    setDeleteArmed(false);

    sheetTitle.textContent = custom ? "Edit my preset" : "Edit this preset";
    saveBtn.textContent = custom ? "Save as new preset" : "Save as my preset";
    deleteBtn.hidden = !custom;
    titleEl.value = draftTitle;

    renderFields();
    state.sheetOpen = true;
    sheet.hidden = false;
    backdrop.hidden = false;
    document.body.classList.add("sheet-open");
    sheet.focus();
  }

  function close({ revert = true } = {}) {
    if (!state.sheetOpen) return;
    state.sheetOpen = false;
    sheet.hidden = true;
    backdrop.hidden = true;
    document.body.classList.remove("sheet-open");
    draft = null;
    draftPattern = null;
    draftCustom = null;
    setDeleteArmed(false);
    if (revert) renderStage();
    els.editBtn.focus();
  }

  function commitCustom(custom) {
    custom.title = draftTitle.trim().slice(0, 18) || custom.title;
    custom.slots = { ...draft };
    persistCustoms();
    state.slots = { ...draft };
    renderTabs();
    renderStage();
  }

  function saveAsPreset() {
    const errors = currentErrors();
    if (!paintErrors(errors)) return;

    const fresh = {
      id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      langKey: state.langKey,
      patternKey: draftPattern.key,
      title: draftTitle.trim().slice(0, 18) || `My ${draftPattern.tab}`,
      slots: { ...draft },
    };
    state.customs.push(fresh);
    persistCustoms();
    close({ revert: false });
    selectCustom(fresh);
  }

  function done() {
    const errors = currentErrors();
    if (!paintErrors(errors)) {
      const first = fieldsEl.querySelector('[aria-invalid="true"]');
      if (first) first.focus();
      return;
    }

    if (draftCustom) {
      commitCustom(draftCustom);
      close({ revert: false });
    } else {
      state.slots = { ...draft };
      close({ revert: false });
      renderStage();
    }
  }

  function remove() {
    if (!draftCustom) return;
    if (!deleteArmed) {
      setDeleteArmed(true);
      return;
    }

    state.customs = state.customs.filter((custom) => custom.id !== draftCustom.id);
    persistCustoms();
    const wasActive = state.selection.type === "custom" && state.selection.id === draftCustom.id;
    close({ revert: !wasActive });
    if (wasActive) {
      const first = window.VL_APP.LANGUAGES[state.langKey].patterns[0];
      selectDefault(first.key);
    }
  }

  els.editBtn.addEventListener("click", open);
  cancelBtn.addEventListener("click", () => close());
  backdrop.addEventListener("click", () => close());
  doneBtn.addEventListener("click", done);
  saveBtn.addEventListener("click", saveAsPreset);
  deleteBtn.addEventListener("click", remove);

  titleEl.addEventListener("input", () => {
    draftTitle = titleEl.value.slice(0, 18);
  });

  resetBtn.addEventListener("click", () => {
    if (!draftPattern) return;
    draft = defaultSlots(draftPattern);
    renderFields();
  });

  document.addEventListener("keydown", (event) => {
    if (!state.sheetOpen) return;
    if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  });

  window.VL_EDITOR = { open, close };
})();
