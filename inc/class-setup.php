<?php
/**
 * Plugin setup.
 *
 * @package Qelvo_Blocks
 */

namespace Qelvo_Blocks;

defined( 'ABSPATH' ) || exit;

/**
 * Loads the plugin's PHP translations.
 */
final class Setup {

	/**
	 * Text domain of the plugin's strings.
	 */
	const TEXT_DOMAIN = 'qelvo-blocks';

	/**
	 * Hook the setup into WordPress.
	 */
	public static function register() {
		add_action( 'init', array( self::class, 'load_textdomain' ) );
	}

	/**
	 * Load translations from the plugin's languages folder.
	 *
	 * Files in wp-content/languages/plugins/ still take precedence.
	 */
	public static function load_textdomain() {
		load_plugin_textdomain( self::TEXT_DOMAIN, false, dirname( plugin_basename( PATH . 'qelvo-blocks.php' ) ) . '/languages' );
	}
}
