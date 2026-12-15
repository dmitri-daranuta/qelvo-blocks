# Blocks

Each block lives in its own folder under `src/blocks/`. The plugin ships two:
[Callout](../src/blocks/callout/) saves a message as an attribute and renders
it in PHP, and [Disclosure Group](../src/blocks/disclosure-group/) adds
frontend JavaScript to a group of core Details blocks.

## Add a block

Copy `src/blocks/callout/` to `src/blocks/<slug>/`. Change the block name to
`qelvo/<slug>`, update its title and attributes, and rename the
block-specific classes in the editor, styles, and renderer. WordPress adds
the wrapper class `wp-block-qelvo-<slug>`; name inner elements
`wp-block-qelvo-<slug>__<element>`. Keep `"textdomain": "qelvo-blocks"` in
`block.json` and use the same text domain in `__()` calls.

| File | Purpose |
| --- | --- |
| `block.json` | Shared block metadata, attributes, and paths to compiled assets. |
| `index.ts` | Registers the editor component and imports styles. |
| `admin.tsx` | Controls and markup shown in Gutenberg. |
| `style.scss` | Styles shared by the frontend and editor canvas. |
| `admin.scss` | Editor-only rules. If this file is omitted, also remove its import and the `editorStyle` field. |
| `render-callback.php` | Optional dynamic markup. Use `get_block_wrapper_attributes()` and escape output. Prefix its variables with `qelvo_blocks_`: WordPress includes the file in a function, but PHPCS checks it as global code. |

## Build and registration

Use `npm run dev` for watch mode. The build discovers entries from
`block.json`, copies PHP renderers, and emits the JavaScript, CSS, and script
dependency manifests into `build/blocks/`. It also writes
`build/blocks-manifest.php`, which lists every block's metadata; the plugin
registers all blocks from it on `init` with
`wp_register_block_types_from_metadata_collection()`, so adding a block
requires no registration list. To remove a block, delete its folder and
rebuild.

## Styles

A block's styles live in its own `style.scss` and `admin.scss`; the plugin
has no global stylesheet. The plugin doesn't know which theme is active, so:

- Use the theme's presets through their CSS variables, always with a
  fallback, for example `var(--wp--preset--spacing--50, 1.5rem)`. A theme
  that defines the preset restyles the block; any other theme gets the
  fallback.
- Inherit typography and colors instead of setting them. Callout takes its
  font and text color from the page and draws its border in `currentcolor`.
- Reuse core's element classes, such as `wp-element-button`, so themes that
  style core buttons style the block's buttons too.
- Keep the look minimal. A theme can override any rule with the block's
  class names, which are part of the plugin's markup.

[`src/styles/abstracts/_breakpoints.scss`](../src/styles/abstracts/_breakpoints.scss)
holds the breakpoints and a `from()` mixin. It outputs no CSS, so blocks can
`@use` it, as Callout does:

```scss
@use "../../styles/abstracts/breakpoints" as *;

.wp-block-qelvo-callout {
	@include from(lg) {
		padding-inline-start: var(--wp--preset--spacing--50, 1.5rem);
	}
}
```

The values match the Qelvo theme's breakpoints; change them for each project.

## Static blocks

Both shipped blocks render in PHP. For a static block, remove the `render`
field from `block.json` and return markup from `save` using
`useBlockProps.save()`.

A static block keeps its saved HTML in the post, so its content still shows
if the plugin is deactivated. A dynamic block renders nothing without the
plugin. Prefer a static block, or a `save` that stores a readable fallback,
when content must survive the plugin being switched off.

## Frontend JavaScript

For frontend JavaScript, add a `front.ts` and set
`"viewScript": "file:./front.js"` in the metadata. Frontend scripts should
avoid `@wordpress/*` imports: pass translated text from PHP instead, as
Disclosure Group does.

Insert Disclosure Group to start with two core Details blocks. Its `front.ts`
is built as `front.js` and registered through `viewScript`. Its
`render-callback.php` adds the translated button labels to the saved markup
as `data-expand-label` and `data-collapse-label`, so the script loads no
WordPress libraries. On the frontend it adds an expand or collapse button to
groups of at least two Details blocks with no names set. Individual Details
controls work on their own with JavaScript disabled. Named Details keep their
native grouping behavior.

## Hide blocks

List the blocks and block variations editors should not see in
[`config/blocks.php`](../config/blocks.php):

```php
return array(
	'blocks'     => array( 'core/freeform', 'core/verse' ),
	'variations' => array(
		'core/embed' => array( 'animoto', 'tumblr' ),
	),
);
```

The values shipped there are examples; change them for each project. Find
block names in the editor's browser console with `wp.blocks.getBlockTypes()`
and a block's variations with `wp.blocks.getBlockVariations( 'core/embed' )`.
The same list hides the plugin's own blocks, core blocks and blocks from
other plugins.

A theme or another plugin can change the list without editing this plugin,
through the `qelvo_blocks_exclusions` filter. It receives the array from
`config/blocks.php`, and its result is checked the same way, so names that
are not strings are dropped:

```php
add_filter(
	'qelvo_blocks_exclusions',
	static function ( array $config ) {
		// This theme has no styles for Pullquote.
		$config['blocks'][] = 'core/pullquote';
		return $config;
	}
);
```

`Qelvo_Blocks\Exclusions` prints the list before
`build/editor/exclusions.js`, built from `src/editor/exclusions.ts`. The
script adds a `blocks.registerBlockType` filter that sets
`supports.inserter` to `false` on each listed block and removes the listed
variations. It is queued at priority 1 of `enqueue_block_editor_assets`, ahead
of the block scripts, and the editor registers core blocks only once the
page has loaded, so the filter sees every block.

- A hidden block leaves the inserter and the "Transform to" menu. Posts that
  already contain one still render it on the site and still edit it in
  Gutenberg, so hiding a block never breaks saved content. The block stays
  registered; to remove one of the plugin's own blocks, delete its folder.
- A hidden variation leaves the inserter. A block saved from one still works
  as the plain block, for example a generic Embed.
- With an empty list the script is not loaded at all.

This only changes the editor. To stop a block from rendering, unregister it
or filter its output in PHP.
