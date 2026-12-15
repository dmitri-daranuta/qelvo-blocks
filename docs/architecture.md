# Architecture

## Source and build

`npm run build` compiles everything under `src/` into `build/`, and the PHP
classes in `inc/` load the compiled files:

| Source | Built to | Loaded by |
| --- | --- | --- |
| `src/blocks/<slug>/` | `build/blocks/<slug>/` and `build/blocks-manifest.php` | `Qelvo_Blocks\Registration`, on `init` |
| `src/editor/exclusions.ts` | `build/editor/exclusions.js` | `Qelvo_Blocks\Exclusions`, in the block editor |

Blocks are found through their `block.json` files; [Blocks](blocks.md#build-and-registration)
describes that step. [`webpack.config.js`](../webpack.config.js) adds the
exclusions script to the default `@wordpress/scripts` config.

## PHP structure

[`qelvo-blocks.php`](../qelvo-blocks.php) holds the plugin header, defines two
constants and loads [`inc/autoload.php`](../inc/autoload.php), which registers
an autoloader for the `Qelvo_Blocks` namespace. It then calls each class's
`register()` method, which adds its hooks:

| Class | File | Purpose |
| --- | --- | --- |
| `Qelvo_Blocks\Setup` | [`inc/class-setup.php`](../inc/class-setup.php) | Loads the PHP translations from `languages/`. |
| `Qelvo_Blocks\Registration` | [`inc/class-registration.php`](../inc/class-registration.php) | Registers the compiled blocks and points their script translations at `languages/`. |
| `Qelvo_Blocks\Exclusions` | [`inc/class-exclusions.php`](../inc/class-exclusions.php) | Hides the blocks and block variations listed in `config/blocks.php` (see [Hide blocks](blocks.md#hide-blocks)). |

| Constant | Value |
| --- | --- |
| `Qelvo_Blocks\PATH` | The plugin folder, with a trailing slash. Classes build every path from it, and `plugins_url()` every URL, so the plugin works under any folder name. |
| `Qelvo_Blocks\VERSION` | The plugin version, used when an asset file has none. Keep it in step with `Version` in the header. |

The autoloader maps the namespace after `Qelvo_Blocks\` to a file under
`inc/` and the class name to a `class-*.php` file, in lower case with
underscores turned into hyphens: `Qelvo_Blocks\Some_Dir\Some_Class` →
`inc/some-dir/class-some-class.php`. A new class in the right place needs no
`require`; add its `register()` call to `qelvo-blocks.php` if it hooks into
WordPress.

## PHP libraries

The plugin itself needs nothing from `vendor/`, so it runs without
`composer install`. To use a library, add it with Composer:

```sh
composer require vendor/package
```

`inc/autoload.php` loads `vendor/autoload.php` whenever it exists, so the
library's classes are available in the plugin without a `require`. Once
`require` in `composer.json` lists a library, the plugin needs `vendor/` on
every server ([Deploy](deploy.md) has the command). Locally, `vendor/` also
holds the development tools, and their autoloaders load too.

WordPress has no dependency isolation: if another plugin bundles another
version of the same library, whichever loads first wins. For a library that
plugins commonly bundle, prefix its namespace with a tool such as
[Strauss](https://github.com/BrianHenryIE/strauss).
