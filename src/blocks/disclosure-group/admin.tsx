import { useBlockProps, useInnerBlocksProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';

import metadata from './block.json';

export function Edit() {
	const blockProps = useBlockProps();
	const innerBlocksProps = useInnerBlocksProps( blockProps, {
		allowedBlocks: metadata.allowedBlocks,
		template: [
			[
				'core/details',
				{ summary: __( 'First detail', 'qelvo-blocks' ) },
			],
			[
				'core/details',
				{ summary: __( 'Second detail', 'qelvo-blocks' ) },
			],
		],
	} );

	return <div { ...innerBlocksProps } />;
}

export function Save() {
	return <div { ...useInnerBlocksProps.save( useBlockProps.save() ) } />;
}
