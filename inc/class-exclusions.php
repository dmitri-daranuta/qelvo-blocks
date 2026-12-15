<?php
/**
 * Hide blocks and block variations listed in config/blocks.php.
 *
 * @package Qelvo_Blocks
 */

namespace Qelvo_Blocks;

defined( 'ABSPATH' ) || exit;

/**
 * Loads the editor script that hides the configured blocks and variations.
 */
final class Exclusions {

	/**
	 * Script handle.
	 */
	const HANDLE = 'qelvo-blocks-exclusions';

	/**
	 * Hook the editor script into WordPress.
	 *
	 * Priority 1 queues the script before the block scripts WordPress adds at
	 * the default priority, so its filter is in place before they register.
	 */
	public static function register() {
		add_action( 'enqueue_block_editor_assets', array( self::class, 'enqueue' ), 1 );
	}

	/**
	 * Read the configured exclusions.
	 *
	 * The `qelvo_blocks_exclusions` filter lets a theme or another plugin change
	 * the list without editing this plugin. Its result is validated like the
	 * file, so a filter can't break the editor script.
	 *
	 * @return array{blocks: string[], variations: array<string, string[]>}
	 */
	public static function get_config() {
		$config = require PATH . 'config/blocks.php';

		/**
		 * Filters the blocks and block variations hidden from the editor.
		 *
		 * @param array{blocks?: string[], variations?: array<string, string[]>} $config
		 *     Block names, and variation names keyed by block name.
		 */
		$config = apply_filters( 'qelvo_blocks_exclusions', is_array( $config ) ? $config : array() );
		$config = is_array( $config ) ? $config : array();

		$blocks     = array_values( array_filter( (array) ( $config['blocks'] ?? array() ), 'is_string' ) );
		$variations = array();

		foreach ( (array) ( $config['variations'] ?? array() ) as $block => $names ) {
			$names = array_values( array_filter( (array) $names, 'is_string' ) );

			if ( is_string( $block ) && $names ) {
				$variations[ $block ] = $names;
			}
		}

		return array(
			'blocks'     => $blocks,
			'variations' => $variations,
		);
	}

	/**
	 * Enqueue build/editor/exclusions.js with the configuration it reads.
	 *
	 * Nothing is enqueued when the configuration is empty or before the
	 * first `npm run build`.
	 */
	public static function enqueue() {
		$config     = self::get_config();
		$asset_file = PATH . 'build/editor/exclusions.asset.php';

		if ( ( ! $config['blocks'] && ! $config['variations'] ) || ! is_readable( $asset_file ) ) {
			return;
		}

		$asset = require $asset_file;

		wp_enqueue_script(
			self::HANDLE,
			plugins_url( 'build/editor/exclusions.js', PATH . 'qelvo-blocks.php' ),
			$asset['dependencies'] ?? array(),
			$asset['version'] ?? VERSION,
			false
		);

		// An empty variations array would encode as [], not {}.
		wp_add_inline_script(
			self::HANDLE,
			'window.qelvoBlocksExclusions = ' . wp_json_encode(
				array(
					'blocks'     => $config['blocks'],
					'variations' => (object) $config['variations'],
				)
			) . ';',
			'before'
		);
	}
}
