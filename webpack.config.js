/**
 * Extends the @wordpress/scripts webpack config with the editor script that
 * hides blocks (src/editor/exclusions.ts).
 */
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

/**
 * Add the editor script entry to a script config, keeping its own entries.
 *
 * @param {Object} config Webpack config from @wordpress/scripts.
 * @return {Object} Extended config.
 */
function withEditorScripts( config ) {
	return {
		...config,
		entry: async () => {
			const entries =
				typeof config.entry === 'function'
					? await config.entry()
					: config.entry;

			return {
				...entries,
				'editor/exclusions': './src/editor/exclusions.ts',
			};
		},
	};
}

// The config is an array only with the experimental modules flag; then the
// first item is the script config and the module config stays as it is.
module.exports = Array.isArray( defaultConfig )
	? [ withEditorScripts( defaultConfig[ 0 ] ), ...defaultConfig.slice( 1 ) ]
	: withEditorScripts( defaultConfig );
