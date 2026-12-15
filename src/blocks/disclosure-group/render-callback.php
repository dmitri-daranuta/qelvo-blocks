<?php
/**
 * Add translated button labels to the saved Disclosure Group markup.
 *
 * The frontend script reads these attributes, so it needs no wp-i18n.
 *
 * @package Qelvo_Blocks
 */

defined( 'ABSPATH' ) || exit;

$qelvo_blocks_markup = new WP_HTML_Tag_Processor( $content );

if ( $qelvo_blocks_markup->next_tag() ) {
	$qelvo_blocks_markup->set_attribute( 'data-expand-label', __( 'Expand all details', 'qelvo-blocks' ) );
	$qelvo_blocks_markup->set_attribute( 'data-collapse-label', __( 'Collapse all details', 'qelvo-blocks' ) );
}

echo $qelvo_blocks_markup->get_updated_html(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Saved block markup; the processor escapes the added attributes.
