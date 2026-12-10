'use dom';

import { useEffect, useRef, useState } from "react";
import { basicSetup } from "codemirror";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { html } from "@codemirror/lang-html";
import { css } from "@codemirror/lang-css";
import { javascript } from "@codemirror/lang-javascript";

import { DEFAULT_WEB_FILES } from "../data/webWorkshop";
import "./WebWorkshopDOM.css";

const CHANNEL = "zedx-web-workshop-preview";

function makePreviewDocument(files) {
  const parsed = new DOMParser().parseFromString(files.html || "", "text/html");
  const headContent = parsed.head?.innerHTML || "";
  const bodyContent = parsed.body?.innerHTML || files.html || "";
  const safeJavaScript = String(files.javascript || "").replace(/<\/script/gi, "<\\/script");
  const safeCss = String(files.css || "");
  const policy =
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; " +
    "img-src data: blob:; font-src data:; media-src data: blob:; " +
    "connect-src 'none'; frame-src 'none'; object-src 'none'; " +
    "base-uri 'none'; form-action 'none'";

  const bridge = [
    "<script>",
    "(() => {",
    "  const stringify = (value) => {",
    "    try {",
    "      if (typeof value === 'string') return value;",
    "      if (value instanceof Error) return value.stack || value.message;",
    "      const encoded = JSON.stringify(value);",
    "      return encoded === undefined ? String(value) : encoded;",
    "    } catch { return String(value); }",
    "  };",
    "  const send = (level, args) => parent.postMessage({",
    "    channel: '" + CHANNEL + "', level, args: args.map(stringify)",
    "  }, '*');",
    "  ['log', 'info', 'warn', 'error'].forEach((level) => {",
    "    const original = console[level].bind(console);",
    "    console[level] = (...args) => { original(...args); send(level, args); };",
    "  });",
    "  window.addEventListener('error', (event) => {",
    "    send('error', [event.message || 'A script error occurred.']);",
    "  });",
    "  window.addEventListener('unhandledrejection', (event) => {",
    "    send('error', ['Unhandled promise rejection:', event.reason]);",
    "  });",
    "})();",
    "</script>",
  ].join("\n");

  return (
    "<!doctype html><html lang='en'><head>" +
    "<meta charset='utf-8'>" +
    "<meta name='viewport' content='width=device-width, initial-scale=1'>" +
    '<meta http-equiv="Content-Security-Policy" content="' + policy + '">' +
    bridge +
    headContent +
    "<style>" + safeCss + "\nhtml, body, * { scrollbar-width: none; -ms-overflow-style: none; } html::-webkit-scrollbar, body::-webkit-scrollbar, *::-webkit-scrollbar { display: none; width: 0; height: 0; }" + "</style>" +
    "</head><body>" +
    bodyContent +
    "<script>" + safeJavaScript + "\n//# sourceURL=zedx-workshop.js\n</script>" +
    "</body></html>"
  );
}

function makeEditorTheme(colors) {
  return EditorView.theme(
    {
      "&": {
        height: "280px",
        backgroundColor: colors.plate,
        color: colors.code,
        fontSize: "13px",
      },
      ".cm-scroller": {
        overflow: "auto",
        fontFamily: "IBM Plex Mono, ui-monospace, monospace",
        lineHeight: "1.65",
      },
      ".cm-gutters": {
        backgroundColor: colors.plate,
        color: colors.muted,
        border: "none",
      },
      ".cm-activeLine, .cm-activeLineGutter": {
        backgroundColor: colors.paper,
      },
      ".cm-cursor": { borderLeftColor: colors.accent },
      ".cm-selectionBackground, ::selection": {
        backgroundColor: colors.ruleStrong,
      },
      ".cm-focused": { outline: "none" },
      ".cm-content": { caretColor: colors.accent },
      ".cm-tooltip": {
        backgroundColor: colors.plate,
        color: colors.ink,
        border: "1px solid " + colors.ruleStrong,
      },
    },
    { dark: colors.scheme === "dark" },
  );
}

export default function WebWorkshopDOM({ initialFiles, colors, onSave, dom }) {
  void dom;
  const [activeFile, setActiveFile] = useState("html");
  const [editorRevision, setEditorRevision] = useState(0);
  const [previewSource, setPreviewSource] = useState("");
  const [previewVersion, setPreviewVersion] = useState(0);
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState("Edit a file, then run the preview.");
  const [dirty, setDirty] = useState(false);
  const editorHost = useRef(null);
  const previewFrame = useRef(null);
  const filesRef = useRef(initialFiles || DEFAULT_WEB_FILES);

  const themeKey = JSON.stringify({
    paper: colors.paper,
    plate: colors.plate,
    ink: colors.ink,
    body: colors.body,
    muted: colors.muted,
    ruleStrong: colors.ruleStrong,
    accent: colors.accent,
    onAccent: colors.onAccent,
    code: colors.code,
    scheme: colors.scheme,
  });

  useEffect(() => {
    if (!editorHost.current) return undefined;

    const language =
      activeFile === "html" ? html() : activeFile === "css" ? css() : javascript();

    const state = EditorState.create({
      doc: filesRef.current[activeFile] || "",
      extensions: [
        basicSetup,
        language,
        makeEditorTheme(JSON.parse(themeKey)),
        EditorView.updateListener.of((update) => {
          if (!update.docChanged) return;
          const nextValue = update.state.doc.toString();
          filesRef.current = { ...filesRef.current, [activeFile]: nextValue };
          setDirty(true);
          setStatus("Unsaved changes");
        }),
      ],
    });

    const view = new EditorView({ state, parent: editorHost.current });
    return () => view.destroy();
  }, [activeFile, themeKey, editorRevision]);

  useEffect(() => {
    const receivePreviewMessage = (event) => {
      if (event.source !== previewFrame.current?.contentWindow) return;
      if (event.data?.channel !== CHANNEL) return;

      const args = Array.isArray(event.data.args) ? event.data.args : [];
      const entry = {
        id: Date.now() + Math.random(),
        level: event.data.level || "log",
        text: args.join(" "),
      };
      setLogs((current) => [...current.slice(-59), entry]);
    };

    window.addEventListener("message", receivePreviewMessage);
    return () => window.removeEventListener("message", receivePreviewMessage);
  }, []);

  const runPreview = () => {
    setLogs([]);
    setPreviewSource(makePreviewDocument(filesRef.current));
    setPreviewVersion((version) => version + 1);
    setStatus("Preview updated");
  };

  const saveProject = async () => {
    if (typeof onSave !== "function") {
      setStatus("Local saving is unavailable in this build.");
      return;
    }

    setStatus("Saving to this device…");
    try {
      await onSave(filesRef.current);
      setDirty(false);
      setStatus("Saved on this device");
    } catch (error) {
      setStatus(error?.message || "Could not save this project.");
    }
  };

  const resetStarter = () => {
    filesRef.current = DEFAULT_WEB_FILES;
    setActiveFile("html");
    setEditorRevision((revision) => revision + 1);
    setPreviewSource("");
    setLogs([]);
    setDirty(true);
    setStatus("Starter project loaded · save to keep it");
  };

  const fileTabs = [
    { key: "html", label: "HTML" },
    { key: "css", label: "CSS" },
    { key: "javascript", label: "JS" },
  ];

  return (
    <div
      className="workshopRoot"
      style={{
        "--paper": colors.paper,
        "--plate": colors.plate,
        "--ink": colors.ink,
        "--body": colors.body,
        "--muted": colors.muted,
        "--rule": colors.rule,
        "--rule-strong": colors.ruleStrong,
        "--accent": colors.accent,
        "--on-accent": colors.onAccent,
      }}
    >
      <header className="workshopHeader">
        <div>
          <div className="eyebrow">WEB WORKSHOP / LOCAL PROJECT</div>
          <div className="meta">HTML · CSS · JAVASCRIPT</div>
        </div>
        <button className="saveButton" type="button" onClick={saveProject}>
          {dirty ? "Save project" : "Saved"}
        </button>
      </header>

      <section className="panel">
        <div className="panelHeader">
          <span className="eyebrow">SOURCE FILES</span>
          <span className="meta">EDITABLE CODE</span>
        </div>
        <div className="fileTabs" role="tablist" aria-label="Project files">
          {fileTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className="fileTab"
              role="tab"
              aria-selected={activeFile === tab.key}
              aria-pressed={activeFile === tab.key}
              onClick={() => setActiveFile(tab.key)}
            >
              {tab.label}
            </button>
          ))}
          <span className="meta fileName">
            {activeFile === "javascript" ? "APP.JS" : "INDEX." + activeFile}
          </span>
        </div>
        <div ref={editorHost} className="editorHost" />
        <div className="toolbar">
          <span className="status">{status}</span>
          <div className="toolbarActions">
            <button className="toolButton" type="button" onClick={resetStarter}>
              Reset starter
            </button>
            <button className="runButton" type="button" onClick={runPreview}>
              Run preview
            </button>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panelHeader">
          <span className="eyebrow">PREVIEW PAGE</span>
          <span className="meta">SANDBOXED PREVIEW</span>
        </div>
        {previewSource ? (
          <iframe
            key={previewVersion}
            ref={previewFrame}
            className="previewFrame"
            title="Your web project preview"
            sandbox="allow-scripts"
            referrerPolicy="no-referrer"
            srcDoc={previewSource}
          />
        ) : (
          <div className="previewEmpty">
            Your page will appear here. Edit the files, then choose Run preview.
          </div>
        )}
        <p className="helper">
          Preview scripts run in an isolated frame. Network requests, external
          files, pop-ups, and navigation out of the preview are blocked.
        </p>
      </section>

      <section className="panel">
        <div className="consoleHeader panelHeader">
          <span className="eyebrow">CONSOLE</span>
          <button className="toolButton" type="button" onClick={() => setLogs([])}>
            Clear
          </button>
        </div>
        <div className="consoleBody" aria-live="polite">
          {logs.length ? logs.map((entry) => (
            <div key={entry.id} className={"consoleLine " + entry.level}>
              {"[" + entry.level + "] " + entry.text}
            </div>
          )) : <div className="emptyConsole">Console output appears when your JavaScript runs.</div>}
        </div>
      </section>
    </div>
  );
}
