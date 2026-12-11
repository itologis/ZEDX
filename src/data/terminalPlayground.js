export const TERMINAL_STORAGE_KEY = "zedx_terminal_playground_fs_v1";
export const TERMINAL_HOME = "/home/learner";

const RYUU_ASCII_FRAMES = [
  [
    "             .-.",
    "            /   \\",
    "           |     |",
    "           |     |",
    "            \\   /",
    "             '-'",
    "",
    "             RYUU",
  ].join("\n"),
  [
    "             .-.",
    "            /   \\",
    "           |  /  |",
    "           | /   |",
    "            \\   /",
    "             '-'",
    "",
    "             RYUU",
  ].join("\n"),
  [
    "           /\\    /\\",
    "          /  \\__/  \\",
    "         |  o    o  |",
    "         |    ><    |",
    "          \\________/",
    "            /|  |\\",
    "           /_|__|_\\",
    "",
    "             RYUU",
  ].join("\n"),
  [
    "          /\\    /\\",
    "         /  \\__/  \\",
    "     ___|  o    o  |___",
    "    /   |    ><    |   \\",
    "        \\________/",
    "         /|      |\\",
    "        /_|______|_\\_/",
    "",
    "             RYUU",
  ].join("\n"),
  [
    "           /\\    /\\",
    "          /  \\__/  \\",
    "         |  o    o  |",
    "         |   \\__/   |",
    "          \\________/",
    "         _/  |  |  \\_",
    "        /___/    \\___\\",
    "",
    "       RYUU HAS AWAKENED.",
  ].join("\n"),
];

export function createDefaultFileSystem() {
  return {
    "/": { type: "dir" },
    "/home": { type: "dir" },
    "/home/learner": { type: "dir" },
    "/home/learner/README.md": {
      type: "file",
      content: "Welcome to the ZEDX Terminal Playground.\n\nThis is a simulated Linux workspace. Try pwd, ls, tree, and cat README.md.",
    },
    "/home/learner/projects": { type: "dir" },
    "/home/learner/projects/hello.txt": {
      type: "file",
      content: "Your first virtual project lives here.\n",
    },
    "/home/learner/notes": { type: "dir" },
  };
}

export function normalizeFileSystem(value) {
  if (!value || typeof value !== "object" || !value["/"] || value["/"].type !== "dir") {
    return createDefaultFileSystem();
  }

  const safe = {};
  for (const [path, entry] of Object.entries(value)) {
    if (
      typeof path === "string" &&
      path.startsWith("/") &&
      entry &&
      (entry.type === "dir" || entry.type === "file")
    ) {
      safe[path] = entry.type === "dir"
        ? { type: "dir" }
        : { type: "file", content: typeof entry.content === "string" ? entry.content : "" };
    }
  }

  return safe["/"] ? safe : createDefaultFileSystem();
}

export function resolveTerminalPath(path, cwd) {
  const target = path.startsWith("/") ? path : cwd + "/" + path;
  const parts = [];

  for (const part of target.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") parts.pop();
    else parts.push(part);
  }

  return "/" + parts.join("/");
}

function tokenize(command) {
  const matches = command.match(/"[^"]*"|'[^']*'|\S+/g) || [];
  return matches.map((part) => {
    if (
      (part.startsWith('"') && part.endsWith('"')) ||
      (part.startsWith("'") && part.endsWith("'"))
    ) {
      return part.slice(1, -1);
    }
    return part;
  });
}

function childPaths(fileSystem, parent) {
  const prefix = parent === "/" ? "/" : parent + "/";
  return Object.keys(fileSystem)
    .filter((path) => {
      if (!path.startsWith(prefix) || path === parent) return false;
      return !path.slice(prefix.length).includes("/");
    })
    .sort((a, b) => a.localeCompare(b));
}

function displayName(path) {
  if (path === "/") return "/";
  return path.split("/").pop();
}

function isWithinHome(path) {
  return path === TERMINAL_HOME || path.startsWith(TERMINAL_HOME + "/");
}

function buildTree(fileSystem, root, depth, prefix, lines) {
  if (depth > 5 || lines.length > 50) return;
  const children = childPaths(fileSystem, root);

  children.forEach((path, index) => {
    const last = index === children.length - 1;
    const directory = fileSystem[path].type === "dir";
    lines.push(prefix + (last ? "└── " : "├── ") + displayName(path) + (directory ? "/" : ""));
    if (directory) buildTree(fileSystem, path, depth + 1, prefix + (last ? "    " : "│   "), lines);
  });
}

export function runTerminalCommand(command, cwd, currentFileSystem, commandHistory = []) {
  const source = command.trim();
  const fileSystem = { ...currentFileSystem };
  let currentDirectory = cwd;

  if (!source) return { output: "", cwd: currentDirectory, fileSystem };

  const echoMatch = source.match(/^echo\s+([\s\S]*?)\s*(>>?)\s+(.+)$/);
  if (echoMatch) {
    const destination = resolveTerminalPath(tokenize(echoMatch[3])[0] || "", currentDirectory);
    const entry = fileSystem[destination];
    if (!isWithinHome(destination)) {
      return { output: "Permission denied: the sandbox is limited to " + TERMINAL_HOME + ".", cwd: currentDirectory, fileSystem };
    }
    if (entry && entry.type === "dir") {
      return { output: "echo: " + destination + ": is a directory", cwd: currentDirectory, fileSystem };
    }
    const parent = destination.slice(0, destination.lastIndexOf("/")) || "/";
    if (!fileSystem[parent] || fileSystem[parent].type !== "dir") {
      return { output: "echo: parent directory does not exist", cwd: currentDirectory, fileSystem };
    }
    const value = tokenize(echoMatch[1]).join(" ");
    const nextContent = echoMatch[2] === ">>"
      ? (entry?.content || "") + value + "\n"
      : value + "\n";
    fileSystem[destination] = { type: "file", content: nextContent };
    return { output: "", cwd: currentDirectory, fileSystem };
  }

  const args = tokenize(source);
  const operation = args.shift();

  if (operation === "help" || operation === "man") {
    const help = [
      "ZEDX TERMINAL COMMANDS",
      "pwd                 Show your current directory",
      "ls [path]           List files and directories",
      "cd [path]           Move to another directory",
      "tree [path]        Show a directory tree",
      "mkdir <name>        Create a directory",
      "touch <file>        Create an empty file",
      "cat <file>          Read a file",
      "echo <text>         Print text",
      "echo <text> > file  Write text to a file",
      "rm <file>           Remove a virtual file",
      "rmdir <directory>   Remove an empty virtual directory",
      "whoami              Show the sandbox user",
      "fastfetch           Show simulated system information",
      "date                Show the current date",
      "history             Show recent commands",
      "clear               Clear the terminal output",
      "reset               Restore the starter workspace",
      "help                Show this guide",
      "",
      "This is a simulated shell. It cannot access your device's real files.",
    ];
    return { output: help.join("\n"), cwd: currentDirectory, fileSystem };
  }

  if (operation === "pwd") {
    return { output: currentDirectory, cwd: currentDirectory, fileSystem };
  }

  if (operation === "fastfetch") {
    return {
      output: [
        "      /\\    /\\          learner@zedx",
        "     /  \\__/  \\         ----------------",
        "    |  o    o  |        OS: ZEDX Learning Sandbox 1.0",
        "    |    ><    |        Host: Terminal Playground",
        "     \\________/         Kernel: zedx-sim 1.0",
        "       /|  |\\           Uptime: current session",
        "      /_|__|_\\          Shell: zedx-shell (simulated)",
        "",
        "Home: /home/learner (virtual)",
        "Filesystem: isolated workspace",
        "Device access: disabled",
      ].join("\n"),
      cwd: currentDirectory,
      fileSystem,
    };
  }

  if (operation === "ryuu") {
    return {
      output: "",
      animationFrames: RYUU_ASCII_FRAMES,
      cwd: currentDirectory,
      fileSystem,
    };
  }

  if (operation === "whoami") {
    return { output: "learner", cwd: currentDirectory, fileSystem };
  }

  if (operation === "date") {
    return { output: new Date().toString(), cwd: currentDirectory, fileSystem };
  }

  if (operation === "history") {
    return {
      output: commandHistory.length
        ? commandHistory.map((item, index) => String(index + 1).padStart(2, " ") + "  " + item).join("\n")
        : "No commands yet.",
      cwd: currentDirectory,
      fileSystem,
    };
  }

  if (operation === "ls") {
    const targetArg = args.find((arg) => !arg.startsWith("-")) || ".";
    const target = resolveTerminalPath(targetArg, currentDirectory);
    const entry = fileSystem[target];

    if (!entry) return { output: "ls: cannot access '" + targetArg + "': No such file or directory", cwd: currentDirectory, fileSystem };
    if (entry.type === "file") return { output: displayName(target), cwd: currentDirectory, fileSystem };

    const items = childPaths(fileSystem, target).map((path) =>
      displayName(path) + (fileSystem[path].type === "dir" ? "/" : ""),
    );
    return { output: items.length ? items.join("    ") : "(empty directory)", cwd: currentDirectory, fileSystem };
  }

  if (operation === "cd") {
    const target = resolveTerminalPath(args[0] || TERMINAL_HOME, currentDirectory);
    if (!fileSystem[target]) {
      return { output: "cd: " + (args[0] || "") + ": No such directory", cwd: currentDirectory, fileSystem };
    }
    if (fileSystem[target].type !== "dir") {
      return { output: "cd: " + (args[0] || "") + ": Not a directory", cwd: currentDirectory, fileSystem };
    }
    currentDirectory = target;
    return { output: "", cwd: currentDirectory, fileSystem };
  }

  if (operation === "tree") {
    const target = resolveTerminalPath(args[0] || ".", currentDirectory);
    if (!fileSystem[target] || fileSystem[target].type !== "dir") {
      return { output: "tree: " + (args[0] || target) + ": Not a directory", cwd: currentDirectory, fileSystem };
    }
    const lines = [displayName(target)];
    buildTree(fileSystem, target, 0, "", lines);
    return { output: lines.join("\n"), cwd: currentDirectory, fileSystem };
  }

  if (operation === "mkdir" || operation === "touch") {
    if (!args[0]) {
      return { output: operation + ": missing name", cwd: currentDirectory, fileSystem };
    }
    const target = resolveTerminalPath(args[0], currentDirectory);
    if (!isWithinHome(target)) {
      return { output: "Permission denied: the sandbox is limited to " + TERMINAL_HOME + ".", cwd: currentDirectory, fileSystem };
    }
    if (fileSystem[target]) {
      return { output: operation + ": " + args[0] + ": already exists", cwd: currentDirectory, fileSystem };
    }
    const parent = target.slice(0, target.lastIndexOf("/")) || "/";
    if (!fileSystem[parent] || fileSystem[parent].type !== "dir") {
      return { output: operation + ": parent directory does not exist", cwd: currentDirectory, fileSystem };
    }
    fileSystem[target] = operation === "mkdir"
      ? { type: "dir" }
      : { type: "file", content: "" };
    return { output: "", cwd: currentDirectory, fileSystem };
  }

  if (operation === "cat") {
    if (!args[0]) return { output: "cat: missing file name", cwd: currentDirectory, fileSystem };
    const target = resolveTerminalPath(args[0], currentDirectory);
    const entry = fileSystem[target];
    if (!entry) return { output: "cat: " + args[0] + ": No such file", cwd: currentDirectory, fileSystem };
    if (entry.type === "dir") return { output: "cat: " + args[0] + ": Is a directory", cwd: currentDirectory, fileSystem };
    return { output: entry.content || "(empty file)", cwd: currentDirectory, fileSystem };
  }

  if (operation === "echo") {
    return { output: args.join(" "), cwd: currentDirectory, fileSystem };
  }

  if (operation === "rmdir" || operation === "rm") {
    if (!args[0]) return { output: operation + ": missing path", cwd: currentDirectory, fileSystem };
    const target = resolveTerminalPath(args[0], currentDirectory);
    if (!isWithinHome(target)) {
      return { output: "Permission denied: the sandbox is limited to " + TERMINAL_HOME + ".", cwd: currentDirectory, fileSystem };
    }
    const entry = fileSystem[target];
    if (!entry) return { output: operation + ": " + args[0] + ": No such file or directory", cwd: currentDirectory, fileSystem };
    if (operation === "rmdir" && entry.type !== "dir") {
      return { output: "rmdir: " + args[0] + ": Not a directory", cwd: currentDirectory, fileSystem };
    }
    if (operation === "rmdir" &&
      (target === currentDirectory || currentDirectory.startsWith(target + "/"))) {
      return { output: "rmdir: cannot remove the current working directory or one of its parents", cwd: currentDirectory, fileSystem };
    }
    if (operation === "rm" && entry.type === "dir") {
      return { output: "rm: " + args[0] + ": Is a directory (use rmdir for empty directories)", cwd: currentDirectory, fileSystem };
    }
    if (operation === "rmdir" && childPaths(fileSystem, target).length) {
      return { output: "rmdir: " + args[0] + ": Directory not empty", cwd: currentDirectory, fileSystem };
    }
    delete fileSystem[target];
    return { output: "", cwd: currentDirectory, fileSystem };
  }

  return {
    output: operation + ": command not found. Type help to see available commands.",
    cwd: currentDirectory,
    fileSystem,
  };
}
