# Logs and Info Directory

This directory contains development logs, session context, and project documentation to maintain continuity across development sessions.

## Directory Structure

```
Logs and Info/
├── DEVELOPMENT_LOGS/          # Chronological development logs
│   ├── DEVELOPMENT_LOG_20250911.md
│   ├── DEVELOPMENT_LOG_20250913.md
│   ├── DEVELOPMENT_LOG_20250918.md
│   ├── DEVELOPMENT_LOG_20250919.md
│   ├── DEVELOPMENT_LOG_20250923.md
│   └── DEVELOPMENT_LOG_20250130.md
├── Context/                   # Session context and notes
│   └── Context_2025-01-30_Session.md
└── README.md                  # This file
```

## Development Logs

Development logs capture:
- Summary of work completed
- Code changes and file modifications
- Bug fixes and solutions
- Testing performed
- Commits made
- Known issues
- Next steps

**Naming Convention**: `DEVELOPMENT_LOG_YYYYMMDD.md`

## Context Files

Context files provide:
- Current state of development
- Technology stack details
- Architecture patterns
- File structure
- Environment variables
- Design system
- Common issues and solutions
- Quick reference commands

**Naming Convention**: `Context_YYYY-MM-DD_Session.md`

## Usage

### For AI Assistants
When starting a new session:
1. Read the most recent development log
2. Read the most recent context file
3. Check the current branch and status
4. Review any pending tasks or known issues

### For Developers
When resuming work:
1. Review the latest development log for recent changes
2. Check the context file for current state
3. Verify environment setup
4. Run the quick reference commands to start dev servers

## Quick Start

```bash
# Navigate to project root
cd /Users/omar/elgatoai/choco-instructions-sept3

# Check current branch
git branch

# Start development servers
cd nextjs && npm run dev
cd nextjs && npx convex dev

# View latest logs
cat "Logs and Info/DEVELOPMENT_LOGS/DEVELOPMENT_LOG_20250130.md"
cat "Logs and Info/Context/Context_2025-01-30_Session.md"
```

## Maintenance

### Creating New Logs
After each significant development session:
1. Create a new development log with the current date
2. Document all changes, commits, and decisions
3. Update the context file if architecture or patterns changed
4. Commit the logs to version control

### Archiving
- Keep all logs in chronological order
- Do not delete old logs (they provide historical context)
- Consider creating quarterly summaries for long-running projects

---

**Last Updated**: 2025-01-30  
**Maintained By**: Development Team

