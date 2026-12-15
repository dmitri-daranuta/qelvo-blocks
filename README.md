# Qelvo Blocks

A WordPress starter plugin that keeps each Gutenberg block in its own folder.
It works with any theme, including its companion theme,
[Qelvo](https://github.com/dmitri-daranuta/qelvo).

Qelvo Blocks is a starter, not a dependency: create a plugin from it, then
change it freely for your project.

## Features

- Each block has its own folder under `src/blocks/` and is registered from a
  generated manifest, with no registration list
  ([Blocks](docs/blocks.md)).
- Block styles use the active theme's presets, with fallbacks for themes that
  don't define them ([Styles](docs/blocks.md#styles)).
- Blocks and block variations listed in `config/blocks.php` are hidden from
  the inserter, and the `qelvo_blocks_exclusions` filter lets a theme change
  the list ([Hide blocks](docs/blocks.md#hide-blocks)).
- Composer libraries load when `vendor/` exists
  ([PHP libraries](docs/architecture.md#php-libraries)).
- CI runs the linters, optional PHP unit tests, and Playwright browser tests
  with axe-core on WordPress 6.8 and the latest release
  ([Quality](docs/quality.md)).

## Requirements

- WordPress 6.8+
- PHP 8.3+
- Composer, to create a plugin and install the PHP tools
- Node.js 24+ and npm 11+, to build the plugin

## Quick start

Create a new plugin from a tagged release, replacing `my-blocks` with the
folder name you want in `wp-content/plugins/`:

```sh
composer create-project dmitri-daranuta/qelvo-blocks my-blocks --repository='{"type":"vcs","url":"https://github.com/dmitri-daranuta/qelvo-blocks.git"}'
```

Then build it with Node 24 (`nvm use`) from the plugin directory:

```sh
npm ci
npm run build
```

Rename the plugin before you use it; [Getting started](docs/getting-started.md)
lists what to change.

## Documentation

- [Getting started](docs/getting-started.md)
- [Architecture](docs/architecture.md)
- [Blocks](docs/blocks.md)
- [Quality](docs/quality.md)
- [Translations](docs/translations.md)
- [Deploy](docs/deploy.md)

The [documentation index](docs/README.md) says what each page covers.

## License

Qelvo Blocks is licensed under the GNU General Public License v2 or later.
See `LICENSE`.
