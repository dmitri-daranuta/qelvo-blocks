const { expect, test } = require( '@playwright/test' );
const { default: AxeBuilder } = require( '@axe-core/playwright' );

const wcagTags = [ 'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa' ];

// The plugin's blocks, as axe scopes its scan: the active theme is not ours
// to check.
const blockSelectors = [
	'.wp-block-qelvo-callout',
	'.wp-block-qelvo-disclosure-group',
];

const pageContent = `
<!-- wp:qelvo/callout {"message":"A callout for the accessibility test."} /-->

<!-- wp:qelvo/disclosure-group -->
<div class="wp-block-qelvo-disclosure-group"><!-- wp:details {"summary":"First detail"} -->
<details class="wp-block-details"><summary>First detail</summary><!-- wp:paragraph -->
<p>The first answer.</p>
<!-- /wp:paragraph --></details>
<!-- /wp:details -->

<!-- wp:details {"summary":"Second detail"} -->
<details class="wp-block-details"><summary>Second detail</summary><!-- wp:paragraph -->
<p>The second answer.</p>
<!-- /wp:paragraph --></details>
<!-- /wp:details --></div>
<!-- /wp:qelvo/disclosure-group -->
`;

/**
 * Scan the plugin's blocks on the current page with axe and fail with a
 * readable report.
 *
 * @param {import('@playwright/test').Page} page  Page to scan.
 * @param {string}                          label Name of the view, for the report.
 */
async function expectNoViolations( page, label ) {
	let builder = new AxeBuilder( { page } ).withTags( wcagTags );
	for ( const selector of blockSelectors ) {
		builder = builder.include( selector );
	}
	const { violations } = await builder.analyze();
	const report = violations
		.map( ( violation ) =>
			[
				`${ violation.id } (${ violation.impact }): ${ violation.help }`,
				`  ${ violation.helpUrl }`,
				...violation.nodes.map(
					( node ) => `  - ${ node.target.join( ' ' ) }`
				),
			].join( '\n' )
		)
		.join( '\n' );
	expect( violations, `axe violations on ${ label }:\n${ report }` ).toEqual(
		[]
	);
}

/**
 * Describe the focused element and how its focus is shown.
 *
 * @param {import('@playwright/test').Page} page Page to inspect.
 */
function describeFocus( page ) {
	return page.evaluate( () => {
		const element = document.querySelector( ':focus' );
		if ( ! element ) {
			return null;
		}
		const style = window.getComputedStyle( element );
		return {
			tag: element.tagName.toLowerCase(),
			text: element.textContent.trim(),
			outlineStyle: style.outlineStyle,
			outlineWidth: parseFloat( style.outlineWidth ),
			boxShadow: style.boxShadow,
		};
	} );
}

test( 'passes axe and keyboard checks on the plugin blocks', async ( {
	baseURL,
	browser,
	page,
} ) => {
	const { WP_USERNAME, WP_PASSWORD } = process.env;
	if ( ! baseURL || ! WP_USERNAME || ! WP_PASSWORD ) {
		throw new Error( 'Set WP_BASE_URL, WP_USERNAME and WP_PASSWORD.' );
	}

	await page.goto( 'wp-login.php' );
	await page.locator( '#user_login' ).fill( WP_USERNAME );
	await page.locator( '#user_pass' ).fill( WP_PASSWORD );
	await page.locator( '#wp-submit' ).click();
	await page.waitForURL( '**/wp-admin/**' );

	// The request context shares the login cookies; REST also needs a nonce.
	const nonceResponse = await page.request.get(
		'wp-admin/admin-ajax.php?action=rest-nonce'
	);
	expect( nonceResponse.ok() ).toBe( true );
	const headers = { 'X-WP-Nonce': await nonceResponse.text() };
	const rest = async ( method, route, data ) => {
		const response = await page.request.fetch( '?rest_route=' + route, {
			method,
			headers,
			data,
		} );
		expect( response.ok(), method + ' ' + route ).toBe( true );
		return response.json();
	};

	const contentPage = await rest( 'POST', '/wp/v2/pages', {
		status: 'publish',
		title: 'Qelvo Blocks accessibility ' + Date.now(),
		content: pageContent,
	} );

	// axe needs a page from an explicit browser context.
	const context = await browser.newContext( { baseURL } );
	const visitor = await context.newPage();
	try {
		await test.step( 'axe: the plugin blocks', async () => {
			await visitor.goto( '?page_id=' + contentPage.id );
			await expect(
				visitor.locator( '.wp-block-qelvo-callout' )
			).toBeVisible();
			await expectNoViolations( visitor, 'the content page' );
		} );

		await test.step( 'keyboard: Disclosure Group button', async () => {
			await visitor.goto( '?page_id=' + contentPage.id );
			const details = visitor.locator(
				'.wp-block-qelvo-disclosure-group > details'
			);
			let focus = null;
			for ( let index = 0; index < 40; index++ ) {
				await visitor.keyboard.press( 'Tab' );
				focus = await describeFocus( visitor );
				if ( focus?.text === 'Expand all details' ) {
					break;
				}
			}
			expect( focus?.text, 'Tab reaches "Expand all details"' ).toBe(
				'Expand all details'
			);
			expect(
				( focus.outlineStyle !== 'none' && focus.outlineWidth > 0 ) ||
					focus.boxShadow !== 'none',
				'the focused button shows an outline or shadow'
			).toBe( true );

			await visitor.keyboard.press( 'Enter' );
			await expect(
				details.and( visitor.locator( '[open]' ) )
			).toHaveCount( 2 );
			await expect(
				visitor.getByRole( 'button', {
					name: 'Collapse all details',
				} )
			).toBeFocused();

			await visitor.keyboard.press( 'Space' );
			await expect(
				details.and( visitor.locator( '[open]' ) )
			).toHaveCount( 0 );
			await expect(
				visitor.getByRole( 'button', {
					name: 'Expand all details',
				} )
			).toBeFocused();
		} );
	} finally {
		await context.close();
		await rest(
			'DELETE',
			'/wp/v2/pages/' + contentPage.id + '&force=true'
		);
	}
} );
