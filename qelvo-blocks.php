<?php
/**
 * Plugin Name:       Qelvo Blocks
 * Description:       A starter plugin with one folder per Gutenberg block.
 * Version:           1.0.0
 * Requires at least: 6.8
 * Requires PHP:      8.3
 * Author:            Dmitri Daranuta
 * Author URI:        https://github.com/dmitri-daranuta
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       qelvo-blocks
 * Domain Path:       /languages
 * Update URI:        https://github.com/dmitri-daranuta/qelvo-blocks
 *
 * @package Qelvo_Blocks
 */

namespace Qelvo_Blocks;

defined( 'ABSPATH' ) || exit;

const VERSION = '1.0.0';

/*
 * The plugin folder with a trailing slash. Classes build every path and URL
 * from it, so the plugin works under any folder name.
 */
const PATH = __DIR__ . '/';

require PATH . 'inc/autoload.php';

Setup::register();
Registration::register();
Exclusions::register();
