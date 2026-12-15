# Quality

## JavaScript and CSS checks

`npm run typecheck`, `npm run lint:js`, and `npm run lint:css` check the
source. `npm run format` applies WordPress JavaScript and JSON formatting.
Types come from the `@wordpress/*` packages themselves; WordPress provides
those packages at runtime, so the build does not bundle them.

`.editorconfig` sets tabs, LF line endings and final newlines for editors.

## PHP checks

PHP follows the WordPress Coding Standards and is checked for PHP 8.3
compatibility. `composer install` adds the tools, then:

```sh
composer lint:php    # report violations
composer format:php  # fix what can be fixed automatically
```

The rules live in [`phpcs.xml.dist`](../phpcs.xml.dist); a local `phpcs.xml`
overrides them.

## Unit tests

Unit tests are optional. [`tests/php/`](../tests/php/) holds a PHPUnit setup
and an example test for `Qelvo_Blocks\Exclusions`. Tests run without
WordPress: they replace the WordPress functions and filters a class calls
with [Brain Monkey](https://giuseppe-mazzapica.gitbook.io/brain-monkey).
[`bootstrap.php`](../tests/php/bootstrap.php) points `Qelvo_Blocks\PATH` at
`tests/php/fixtures/`, so classes read test files such as
`fixtures/config/blocks.php` instead of the plugin's own. Test classes live
in the `Qelvo_Blocks\Tests` namespace, one `*Test.php` file per class named
after it.

```sh
composer test
```

If a project does not want unit tests, delete `tests/php/`, drop
`autoload-dev` and the `test` script from `composer.json`, and remove
`phpunit/phpunit` and `brain/monkey` with `composer remove --dev`. CI skips the
tests when `tests/php/` is missing.

## Continuous integration

GitHub Actions ([`.github/workflows/ci.yml`](../.github/workflows/ci.yml)) runs
on every push to `main`, every `v*` tag and every pull request. A newer push
to a pull request cancels its older run.

| Job | What it runs |
| --- | --- |
| `assets` | `npm ci`, build, typecheck, JS and CSS lint. |
| `php` | On PHP 8.3 and 8.4: `composer validate`, `composer install` and `php -l` on every plugin PHP file, and the unit tests when `tests/php/` exists. PHPCS runs once, on 8.3; `PHPCompatibilityWP` with `testVersion 8.3-` already checks every newer version. |
| `e2e` | After `assets` passes: the [browser tests](#browser-tests) on wp-env, once with WordPress 6.8 and PHP 8.3 (the minimum supported) and once with the latest WordPress and PHP 8.4. Traces and screenshots are uploaded as an artifact when a run fails. |

## Browser tests

The Playwright tests in [`tests/browser/`](../tests/browser/) run against a
real WordPress site as an administrator and as a visitor. They create the
pages they need through the REST API, delete them afterwards, and run one at
a time.

They run with Twenty Twenty-Five active, a theme that knows nothing about the
plugin. That proves the blocks work without the Qelvo theme; the accessibility
scan covers only the plugin's blocks, so the theme's own markup can't fail it.

### With wp-env

`@wordpress/env` starts WordPress in Docker with the plugin mapped and
activated, and Twenty Twenty-Five as the theme (`.wp-env.json`). With Docker
running, from the plugin directory:

```sh
npm ci
npm run build
npx playwright install chromium
npm run env:start   # http://localhost:8888, user admin, password password
npm run test:e2e
npm run env:stop
```

`test:e2e` uses wp-env's public local defaults unless `WP_BASE_URL`,
`WP_USERNAME` or `WP_PASSWORD` are set; extra arguments go to Playwright, for
example `npm run test:e2e -- gutenberg`. `npm run env:clean` resets the
databases. If another wp-env site already uses port 8888, start this one on
other ports and point the tests at it:

```sh
WP_ENV_PORT=8890 WP_ENV_TESTS_PORT=8891 npm run env:start
WP_BASE_URL=http://localhost:8890/ npm run test:e2e
```

To test other versions, set `WP_ENV_CORE` (a source such as
`https://wordpress.org/wordpress-6.8.13.zip`; empty means the latest release)
and `WP_ENV_PHP_VERSION` (for example `8.4`) before `env:start`, and run
`env:clean` when moving between WordPress versions, because a database from a
newer version asks for an update. Keep personal settings in
`.wp-env.override.json`, which Git ignores.

### Against another site

Use a disposable WordPress site with the plugin active, an English editor,
and an account that can publish and delete pages:

```sh
PLAYWRIGHT_BROWSERS_PATH=0 npm exec -- playwright install chromium
export WP_BASE_URL=http://localhost:8080/
export WP_USERNAME=admin
read -rsp 'WordPress password: ' WP_PASSWORD
export WP_PASSWORD
PLAYWRIGHT_BROWSERS_PATH=0 npm run test:smoke
```

### What they check

- `gutenberg.spec.cjs` inserts Callout and Disclosure Group, edits the Callout
  in the Gutenberg iframe, reloads the editor, and checks the published page
  as a visitor. It also checks that the Disclosure Group works, that its
  script is absent on a page without the block, and that individual Details
  work with JavaScript disabled.
- `exclusions.spec.cjs` checks that every hidden block is missing from the
  inserter and the paragraph "Transform to" menu but still loads as valid in
  the editor, that the hidden variations are gone, and that Paragraph and the
  YouTube embed are still offered. It reads the list the editor received, so
  it also covers changes made with the `qelvo_blocks_exclusions` filter. It is
  skipped when the list is empty.
- `accessibility.spec.cjs` scans the plugin's blocks on a published page with
  axe-core (WCAG 2.0, 2.1 and 2.2 A and AA rules) and expects no violations;
  a failure lists each rule, its impact, the elements and a help link. It
  also checks with the keyboard that the Disclosure Group button is reachable
  with Tab, shows its focus, and toggles all details with Enter and Space.

When you add a block, add it to the page in `accessibility.spec.cjs` and its
wrapper class to `blockSelectors`.
