# iMessage Exporter App - Claude Context

## Project Overview

An Electron-based GUI application that provides a user-friendly interface for the `imessage-exporter` Rust binary. This app allows users to backup, export, and view their iMessage data with a modern desktop interface.

## Architecture

- **Frontend**: Electron with Vite + TypeScript
- **Backend**: Integration with `imessage-exporter` Rust binary
- **Database**: Read-only access to macOS iMessage database at `~/Library/Messages/chat.db`
- **Security**: No modifications to original database, local-only processing
- **Package Manager**: pnpm (preferred)

## Key Features (Planned)

- GUI for exporting messages to HTML/TXT formats
- Message preview and browsing
- Contact and date filtering
- Attachment handling and conversion
- Export history and management
- Diagnostic tools for database issues

## Development Setup

### Dependencies

- Node.js and pnpm
- Electron Forge with Vite plugin
- imessage-exporter binary (Rust)
- TypeScript

### Installation Commands

```bash
# Project was created with:
npx create-electron-app@latest . --template=vite-typescript

# Switch to pnpm and install dependencies
pnpm install
pnpm start
```

## File Structure

```
imessage-exporter-app/
├── src/
│   ├── main.ts           # Electron main process
│   ├── preload.ts        # Preload scripts
│   └── renderer.ts       # Frontend renderer entry
├── vite.main.config.ts   # Vite config for main process
├── vite.preload.config.ts # Vite config for preload
├── vite.renderer.config.ts # Vite config for renderer
├── forge.config.ts       # Electron Forge configuration
├── package.json
└── CLAUDE.md            # This file
```

## Safety Guidelines

- **CRITICAL**: Never write to or modify `~/Library/Messages/chat.db`
- Always use read-only database connections
- Validate all file paths before operations
- Handle sensitive message data securely
- No network requests with personal data

## Integration with imessage-exporter

The app will integrate with the imessage-exporter Rust binary through:
- Child process spawning for CLI operations
- File system operations for exports
- JSON/structured communication for complex operations

## Commands to Remember

```bash
# Development
pnpm start               # Start development server
pnpm run build          # Build for production
pnpm run lint           # Run linting
pnpm run typecheck      # TypeScript checking

# imessage-exporter usage examples
imessage-exporter -f html -c full                    # Export as HTML with attachments
imessage-exporter -f txt -o output -c clone         # Export as TXT to output folder
imessage-exporter -d                                 # Run diagnostics
```

## Development Rules

### Testing Requirements

- **CRITICAL**: Always test builds and functionality after making changes
- Never tell the user something "should work" without testing it first
- After configuration changes, always run `pnpm start` to verify the app still works
- After dependency changes, always run `pnpm run lint` and `pnpm run typecheck`
- Test the complete workflow before asking user to verify

## Notes

- Project uses Electron Forge v7.8.2 with Vite support
- Template provides TypeScript configuration
- Hot Module Replacement (HMR) available in development
- Native Node modules may need external configuration in Vite
- Using pnpm for package management
- pnpm requires `node-linker=hoisted` in .npmrc for Electron Forge compatibility