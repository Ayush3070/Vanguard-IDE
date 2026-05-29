# Vanguard IDE 🛡️

_A browser-first cybersecurity IDE for writing code and scanning it for vulnerabilities in real time._

**Vanguard IDE** is a web-based, AI-powered cybersecurity Integrated Development Environment built to help developers write code and scan it for vulnerabilities directly in the browser.

It combines a modern Monaco-powered editor, a local workspace workflow, and a dedicated security scanning panel to create a fast feedback loop for secure coding. Instead of jumping between tools, you can open a folder, edit code, and inspect potential issues in one place.

**Author:** Ayush Mishra

## ✨ Project Overview

Vanguard IDE is designed around a simple goal: make security analysis feel like a native part of the coding experience.

The application runs as a browser-based IDE with a local Node.js backend. The frontend handles file browsing, editing, search, theming, and security analysis UI. The backend provides workspace persistence and powers the current mock security scanner.

Because browsers cannot directly overwrite arbitrary local files, Vanguard IDE saves changes through a local server into a cloned `vanguard_workspace` directory. This keeps the workflow safe, controlled, and easy to understand.

## 🔑 Key Features

- **Custom File Explorer** — Uses HTML5 `input[webkitdirectory]` to safely open local folders and render them as a hierarchical, recursive, collapsible tree.
- **Advanced Editor UI** — Integrates Microsoft Monaco Editor with a custom tab system for opening multiple files, switching between them, and tracking unsaved changes with a dirty-state indicator.
- **Vanguard Security Scanner** — Sends the currently active file to the backend for vulnerability analysis, including checks for unsafe `eval()` usage, exposed secrets, and other risky patterns.
- **Local Workspace Saving** — Routes `Cmd + S` / `Ctrl + S` to the backend, which writes updates into the local `vanguard_workspace` directory.
- **Dynamic Theme Engine** — Instantly switches the IDE UI and Monaco syntax highlighting between Dark and Light modes.
- **Global Search** — Filters and searches through the currently loaded workspace file names from the sidebar panel.

## 🧰 Tech Stack

### Frontend

- React 19
- Vite
- TypeScript
- Monaco Editor via `@monaco-editor/react`
- Lucide React for icons

### Backend

- Node.js
- Express
- CORS

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### 1) Install frontend dependencies

From the project root:

```bash
npm install
```

### 2) Install backend dependencies

Open a second terminal and install the backend dependencies:

```bash
cd vanguard-server
npm install
```

### 3) Start the backend server

From the `vanguard-server` directory:

```bash
node server.js
```

This starts the local API server on `http://localhost:3000`.

### 4) Start the frontend app

From the project root in your first terminal:

```bash
npm run dev
```

Open the Vite URL shown in the terminal, usually:

```bash
http://localhost:5173
```

## 🧭 How to Use Vanguard IDE

1. Click **Open Folder** in the file explorer.
2. Select a local folder to load it into the workspace.
3. Click any file to open it in Monaco Editor.
4. Edit code across multiple tabs as needed.
5. Use `Ctrl + S` on Windows/Linux or `Cmd + S` on macOS to save changes.
6. Open the **Security** panel to scan the active file for vulnerabilities.
7. Use the **Settings** panel to switch between Dark and Light themes.
8. Use the **Search** panel to quickly find files by name.

## 🏗️ Project Structure

```bash
.
├── src/                      # Frontend application source
│   ├── components/           # Explorer, editor, search, scanner, settings
│   ├── App.tsx               # Main IDE shell and state management
│   └── main.tsx              # React entry point
├── vanguard-server/          # Local Node.js backend
│   ├── server.js             # API endpoints for save and scan
│   └── vanguard_workspace/   # Workspace where edited files are written
└── README.md
```

## 🔌 Backend Endpoints

- `POST /api/scan` — Scans the active code for suspicious or vulnerable patterns.
- `POST /api/save` — Saves edited file content into the local workspace.

## 🛣️ Future Roadmap

- Replace the current mock security scanner with real Large Language Model (LLM) integration.
- Improve vulnerability classification and remediation guidance.
- Add deeper language-aware analysis for JavaScript, TypeScript, Python, and more.
- Support richer workspace operations, including file creation, rename, and deletion.
- Persist editor sessions and workspace state across browser reloads.

## 📝 Notes

- Vanguard IDE is currently optimized for local development workflows.
- The scanner is intentionally lightweight today and is designed to evolve into a true AI security engine.
- File saving is mediated through the backend to work around browser filesystem restrictions safely.

---

<p align="center"><sub><strong>Made with ❤️, effort, and `TypeScript` by Ayush Mishra</strong></sub></p>
