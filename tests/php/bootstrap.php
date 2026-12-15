<?php
/**
 * PHPUnit bootstrap: loads the plugin's classes without WordPress.
 *
 * Tests replace the WordPress functions a class calls with Brain Monkey
 * (see TestCase), so no database or WordPress install is needed. PATH points
 * at fixtures/, so classes read the test configuration instead of the
 * plugin's own.
 *
 * @package Qelvo_Blocks
 */

define( 'ABSPATH', __DIR__ . '/' );
define( 'Qelvo_Blocks\PATH', __DIR__ . '/fixtures/' );
define( 'Qelvo_Blocks\VERSION', '0.0.0' );

require dirname( __DIR__, 2 ) . '/inc/autoload.php';
