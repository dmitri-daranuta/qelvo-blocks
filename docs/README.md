# Qelvo Blocks documentation

Each page covers one part of the plugin. Start with Getting started if you
are creating a new plugin from Qelvo Blocks.

| Page | Read it to |
| --- | --- |
| [Getting started](getting-started.md) | Create a plugin from Qelvo Blocks, rename it, build it and activate it. |
| [Architecture](architecture.md) | See how source files become `build/` and how PHP loads them, add a PHP class, or use a Composer library. |
| [Blocks](blocks.md) | Add a block, style it for any theme, give it frontend JavaScript, or hide blocks from editors. |
| [Quality](quality.md) | Run the linters, unit tests and browser tests, or see what CI checks. |
| [Translations](translations.md) | Update `qelvo-blocks.pot` and ship translation files. |
| [Deploy](deploy.md) | Get a plugin built from Qelvo Blocks onto a server. |

## Keeping the docs current

- A pull request that changes how the plugin is used updates the matching
  page in the same pull request.
- Each topic is described on one page. Other pages link to it.
- Prefer a link to a source file over a copy of code that may change.
- Commands in the docs must run as written.
- Split a page into a folder of pages only when it grows past about 300 lines.
