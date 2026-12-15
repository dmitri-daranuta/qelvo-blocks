# Translations

Strings use the `qelvo-blocks` text domain. The plugin loads PHP translations
and the blocks' JavaScript translations from `languages/`; files in
`wp-content/languages/plugins/` take precedence. The Composer scripts use
WP-CLI's i18n command, which needs PHP's `mbstring` extension:

```sh
npm run build          # make-pot reads strings from the compiled JavaScript
composer make-pot      # update languages/qelvo-blocks.pot
composer make-mo       # compile languages/<locale>.po into .mo files
composer make-json     # create the JSON files the block scripts load
```

Translate `qelvo-blocks.pot` into `languages/qelvo-blocks-<locale>.po` (for
example `qelvo-blocks-de_DE.po`), then run `make-mo` and `make-json`. Commit
the `.pot`, `.po`, `.mo` and `.json` files.

Frontend scripts get their translated text from PHP instead of loading
`@wordpress/i18n`; see [Frontend JavaScript](blocks.md#frontend-javascript).
