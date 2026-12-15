<?php
/**
 * Tests for Qelvo_Blocks\Exclusions.
 *
 * @package Qelvo_Blocks
 */

namespace Qelvo_Blocks\Tests;

use Brain\Monkey\Filters;
use Qelvo_Blocks\Exclusions;

/**
 * Checks how the configured exclusions are read.
 */
final class ExclusionsTest extends TestCase {

	public function test_get_config_keeps_only_valid_names(): void {
		$this->assertSame(
			array(
				'blocks'     => array( 'core/verse', 'core/freeform' ),
				'variations' => array(
					'core/embed'   => array( 'animoto', 'tumblr' ),
					'core/heading' => array( 'h1' ),
				),
			),
			Exclusions::get_config()
		);
	}

	public function test_filter_changes_the_list_and_is_validated(): void {
		Filters\expectApplied( 'qelvo_blocks_exclusions' )
			->once()
			->andReturnUsing(
				static function ( array $config ) {
					$config['blocks'][]                 = 'core/pullquote';
					$config['blocks'][]                 = false;
					$config['variations']['core/quote'] = array( 'plain' );
					return $config;
				}
			);

		$this->assertSame(
			array(
				'blocks'     => array( 'core/verse', 'core/freeform', 'core/pullquote' ),
				'variations' => array(
					'core/embed'   => array( 'animoto', 'tumblr' ),
					'core/heading' => array( 'h1' ),
					'core/quote'   => array( 'plain' ),
				),
			),
			Exclusions::get_config()
		);
	}

	public function test_filter_returning_a_non_array_hides_nothing(): void {
		Filters\expectApplied( 'qelvo_blocks_exclusions' )->once()->andReturn( null );

		$this->assertSame(
			array(
				'blocks'     => array(),
				'variations' => array(),
			),
			Exclusions::get_config()
		);
	}
}
