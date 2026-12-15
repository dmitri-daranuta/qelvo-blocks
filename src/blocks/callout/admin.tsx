import { RichText, useBlockProps } from '@wordpress/block-editor';
import type { BlockEditProps } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';

export type CalloutAttributes = {
	message: string;
};

export default function Edit( {
	attributes: { message },
	setAttributes,
}: BlockEditProps< CalloutAttributes > ) {
	const blockProps = useBlockProps();

	return (
		<div { ...blockProps }>
			<RichText
				tagName="p"
				className="wp-block-qelvo-callout__message"
				aria-label={ __( 'Callout message', 'qelvo-blocks' ) }
				placeholder={ __( 'Write a callout…', 'qelvo-blocks' ) }
				value={ message }
				onChange={ ( value ) => setAttributes( { message: value } ) }
			/>
		</div>
	);
}
