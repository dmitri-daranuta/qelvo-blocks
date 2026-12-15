# Getting started

Qelvo Blocks is a starter WordPress plugin that keeps each Gutenberg block in
its own folder. It requires WordPress 6.8+ and PHP 8.3+, and works with any
theme.

## Starter, not dependency

A plugin created from Qelvo Blocks belongs to your project. Edit any file:
add and remove blocks, change the classes in `inc/`, rewrite the build. There
is no upstream to stay compatible with, and later Qelvo Blocks releases never
reach your copy on their own; port a change by hand if you want it.

Keep the plugin about data and behavior: blocks, their editor controls and
anything that must keep working when the site changes theme. Layout and the
site's look belong in the theme.

## Create a plugin

Create a new plugin from a tagged release with Composer, replacing
`my-blocks` with the folder name you want in `wp-content/plugins/`:

```sh
composer create-project dmitri-daranuta/qelvo-blocks my-blocks --repository='{"type":"vcs","url":"https://github.com/dmitri-daranuta/qelvo-blocks.git"}'
```

The copy has no link back to Qelvo Blocks. Change these before you use it:

- `Plugin Name`, `Description`, `Author`, `Author URI` and `Update URI` in
  `qelvo-blocks.php`
- `name` in `package.json`
- `name` and `authors` in `composer.json`

Point `Update URI` at your project's repository. It stops WordPress from
offering a wordpress.org plugin with the same folder name as an update that
would overwrite yours.

Nothing else needs renaming: PHP code lives in the `Qelvo_Blocks` namespace,
blocks use the `qelvo/` namespace, and strings use the `qelvo-blocks` text
domain. If you want project-specific identifiers, change them before any
content is saved, because block names are stored in post content.

## Coming from the Qelvo theme

Earlier Qelvo theme releases shipped Callout and Disclosure Group inside the
theme. The plugin registers them under the same names, so saved content keeps
rendering. Activate the plugin before you update the theme to a release
without the blocks; until then a Callout renders nothing.

## Build and activate

The repository does not include `build/`, so build the plugin once before
activating it. Until then WordPress loads the plugin without its blocks.

Use Node 24 (`nvm use`) and run these commands from the plugin directory:

```sh
npm ci
npm run build
```

Activate Qelvo Blocks under Plugins on a development site. Insert Callout in
Gutenberg, enter a message, and preview the page. The example saves its
message as a block attribute and renders it in PHP.

`npm run dev` rebuilds on every change. `build/` is generated and ignored by
Git; [Deploy](deploy.md) explains how to get it onto a server.

To run WordPress locally in Docker, use wp-env as described in
[Quality](quality.md#with-wp-env).
