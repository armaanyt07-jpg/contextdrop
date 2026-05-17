# 🧠 ContextDrop

**Git tracks your code. ContextDrop tracks your thinking.**

A local-first CLI tool that acts as a persistent "brain" for software projects. Save decisions, goals, progress, and context so any AI assistant (ChatGPT, Claude, Gemini, etc.) can instantly understand your ongoing work — without re-reading entire conversations.

---

## 🚀 Why ContextDrop?

Ever lost project context because:

- ❌ AI free limits expired
- ❌ You switched models or platforms
- ❌ A new chat session started
- ❌ Token limits removed older messages

**ContextDrop solves this.** Instead of re-explaining everything, just load your project brain.

---

## 📦 Installation

### Prerequisites

- **Node.js** v18 or higher — [Download here](https://nodejs.org/)
- **npm** (comes bundled with Node.js)

Verify you have them:

```bash
node --version
npm --version
```

### Install from source

```bash
# 1. Clone or download the repo
git clone https://github.com/your-username/contextdrop.git
cd contextdrop

# 2. Install dependencies
npm install

# 3. Build the CLI
npm run build

# 4. Link it globally so you can use it from anywhere
npm link
```

After linking, you can use `context` or `contextdrop` from any terminal, in any project directory.

### Uninstall

```bash
npm unlink -g contextdrop
```

---

## 🛠️ Usage

### 1. Initialize in your project

Navigate to any project folder and run:

```bash
cd your-project
context init
```

This creates a `.contextdrop/` folder with:

```
.contextdrop/
├── brain.json       # Your project's brain state
├── timeline.json    # Event history
└── snapshots/       # Point-in-time snapshots
```

You can also pass a name and goal directly:

```bash
context init --name "MyApp" --goal "Build a task management API"
```

### 2. Save context

After making progress, save your context:

```bash
context save --message "Added authentication system"
```

You can also tag completed tasks, pending work, decisions, issues, and next steps:

```bash
context save \
  --message "Auth system complete" \
  --tasks "Login flow,JWT tokens,Password hashing" \
  --pending "OAuth integration,2FA" \
  --decisions "Using bcrypt for hashing,JWT over sessions" \
  --issues "Token refresh not implemented" \
  --next "Build OAuth flow"
```

Each save:
- Scans your project files
- Updates `brain.json`
- Creates a numbered snapshot
- Logs the event to the timeline

### 3. Load context

View your current project brain:

```bash
context load
```

Output:

```
╔══════════════════════════════════════╗
║        PROJECT CONTEXT              ║
╚══════════════════════════════════════╝

  Project: MyApp
  Goal: Build a task management API

  Current Progress:
  • Auth system complete

  Completed:
  ✅ Login flow
  ✅ JWT tokens
  ✅ Password hashing

  Pending:
  ⬜ OAuth integration
  ⬜ 2FA

  Next Steps:
  →  Build OAuth flow
```

For raw JSON output:

```bash
context load --json
```

### 4. Export for AI

Generate portable files to share with any AI:

```bash
context export
```

This creates three files in your project root:

| File | Purpose |
|------|---------|
| `context.md` | Human-readable markdown summary |
| `context.json` | Machine-readable full export |
| `AI-prompt.txt` | Ready-to-paste prompt for any AI |

**Just copy the contents of `AI-prompt.txt` and paste it into ChatGPT, Claude, Gemini, or any other AI** to instantly give it full project context.

You can also export individual formats:

```bash
context export --md-only
context export --json-only
context export --prompt-only
context export --output ./exports   # Custom output directory
```

### 5. Import context

Load context from an exported JSON file:

```bash
# Full replace
context import context.json

# Smart merge (adds to existing brain without duplicates)
context import context.json --merge
```

A safety snapshot is automatically created before any import.

### 6. Manage snapshots

```bash
# List all snapshots
context snapshot list

# View a specific snapshot
context snapshot show snapshot-001

# Restore brain from a past snapshot
context snapshot restore snapshot-001
```

---

## 📁 What gets tracked

ContextDrop scans your project and tracks:

| Field | Description |
|-------|-------------|
| `projectName` | Name of your project |
| `goal` | What you're building |
| `description` | Project description |
| `currentState` | What's happening right now |
| `decisions` | Key technical decisions made |
| `completedTasks` | What's done |
| `pendingTasks` | What's left to do |
| `knownIssues` | Bugs and problems |
| `nextSteps` | What to work on next |
| `importantFiles` | Auto-detected key files |

---

## 🚫 What gets ignored

ContextDrop automatically ignores noise:

- `node_modules/`, `.git/`, `dist/`, `build/`
- Lock files (`package-lock.json`, `yarn.lock`, etc.)
- Binary files (images, fonts, archives, executables)
- Hidden/dot files

---

## 📋 Full Command Reference

```
Usage: context [command] [options]

Commands:
  init [options]             Initialize ContextDrop in current project
  save [options]             Save current project context
  load [options]             Load and display project context
  export [options]           Export as portable files
  import [options] <file>    Import context from exported file
  snapshot                   Manage snapshots
    list                     List all snapshots
    show <id>                Show snapshot details
    restore <id>             Restore brain from snapshot
  help [command]             Display help for a command

Init Options:
  -n, --name <name>          Project name (defaults to folder name)
  -g, --goal <goal>          Project goal

Save Options:
  -m, --message <msg>        Description of what changed
  --tasks <list>             Comma-separated completed tasks
  --pending <list>           Comma-separated pending tasks
  --issues <list>            Comma-separated known issues
  --decisions <list>         Comma-separated decisions
  --next <list>              Comma-separated next steps

Load Options:
  --json                     Output raw JSON

Export Options:
  -o, --output <dir>         Output directory (default: current)
  --md-only                  Export only markdown
  --json-only                Export only JSON
  --prompt-only              Export only AI prompt

Import Options:
  --merge                    Merge with existing brain (default: replace)
```

---

## 🔧 Development

```bash
# Run directly without building (for development)
npx tsx src/cli.ts --help
npx tsx src/cli.ts init

# Build production bundle
npm run build

# Run built version
node dist/cli.js --help
```

---

## 🏗️ Tech Stack

| Component | Technology |
|-----------|-----------|
| Language | TypeScript |
| Runtime | Node.js |
| CLI Framework | Commander.js |
| Validation | Zod |
| Terminal Styling | Chalk |
| Bundler | tsup |
| Storage | Local JSON files |

---

## 📄 License

MIT

---

## 🗺️ Roadmap (Future)

- [ ] Cloud sync
- [ ] Website dashboard
- [ ] Chrome extension
- [ ] VS Code extension
- [ ] GitHub integration
- [ ] Multi-user collaboration
- [ ] AI adapters (ChatGPT, Claude, Gemini plugins)
