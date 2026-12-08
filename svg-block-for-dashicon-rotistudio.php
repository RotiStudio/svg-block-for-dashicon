<?php
/**
 * Plugin Name: SVG Block for Dashicons by RotiStudio
 * Plugin URI: https://rotistudio.hu/bovitmenyek/dashicon-svg-block/
 * Description: Adds a native Gutenberg block for inserting 334 WordPress Dashicons as inline SVG - fast, lightweight, and fully customizable.
 * Version: 1.5.0
 * Requires at least: 6.6
 * Requires PHP: 7.4
 * Author: RotiStudio - Tamas Rottenbacher
 * Author URI: https://rotistudio.hu
 * License: GPLv2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: svg-block-for-dashicon-rotistudio
 * Domain Path: /languages
 *
 * @package SVG_Block_for_Dashicons_by_RotiStudio
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'RSDSB_PATH', plugin_dir_path( __FILE__ ) );
define( 'RSDSB_URL', plugin_dir_url( __FILE__ ) );

// Register Dashicons with the core Icons API (WP 7.1+) for the core Icon block.
require_once RSDSB_PATH . 'includes/icon-registration.php';

/**
 * Register the Dashicons SVG block and its editor assets.
 *
 * @return void
 */
function rsdsb_register_dashicons_svg_block() {
	$rsdsb_js_path  = 'assets/js/dashicon-block.js';
	$rsdsb_css_path = 'assets/css/editor.css';

	// Loads in the header, so the inline data objects are printed right before it.
	wp_register_script(
		'rsdsb-dashicons-svg-block-editor',
		RSDSB_URL . $rsdsb_js_path,
		array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-primitives' ),
		(string) filemtime( RSDSB_PATH . $rsdsb_js_path ),
		false
	);

	wp_register_style(
		'rsdsb-dashicons-svg-block-editor',
		RSDSB_URL . $rsdsb_css_path,
		array(),
		(string) filemtime( RSDSB_PATH . $rsdsb_css_path )
	);

	// Register from block.json; keep PHP render for the dynamic frontend output.
	register_block_type(
		RSDSB_PATH,
		array(
			'render_callback' => 'rsdsb_render_dashicon_block',
		)
	);
}
add_action( 'init', 'rsdsb_register_dashicons_svg_block', 10 );

/**
 * Hand the icon paths and the translated strings to the editor script.
 *
 * Runs only where the block editor loads, so other requests never load or
 * encode the path data.
 *
 * @return void
 */
function rsdsb_add_editor_script_data() {
	wp_add_inline_script(
		'rsdsb-dashicons-svg-block-editor',
		'var rsdsbDashiconData = ' . wp_json_encode(
			array(
				'paths'   => rsdsb_get_dashicon_svg_paths(),
				'aliases' => rsdsb_get_dashicon_aliases(),
			),
			JSON_HEX_TAG | JSON_HEX_AMP
		) . ';'
			. 'var rsdsbI18n = ' . wp_json_encode( rsdsb_get_editor_strings(), JSON_HEX_TAG | JSON_HEX_AMP ) . ';',
		'before'
	);
}
add_action( 'enqueue_block_editor_assets', 'rsdsb_add_editor_script_data', 10 );

/**
 * Get the translated strings used by the editor script.
 *
 * @return array<string,string> String key => translated text.
 */
function rsdsb_get_editor_strings() {
	return array(
		'searchIcons'      => __( 'Search icons…', 'svg-block-for-dashicon-rotistudio' ),
		'selectUnit'       => __( 'Select unit', 'svg-block-for-dashicon-rotistudio' ),
		'noAlignment'      => __( 'No alignment', 'svg-block-for-dashicon-rotistudio' ),
		'alignLeft'        => __( 'Align left', 'svg-block-for-dashicon-rotistudio' ),
		'alignCenter'      => __( 'Align center', 'svg-block-for-dashicon-rotistudio' ),
		'alignRight'       => __( 'Align right', 'svg-block-for-dashicon-rotistudio' ),
		'dashiconSettings' => __( 'Dashicon settings', 'svg-block-for-dashicon-rotistudio' ),
		'icon'             => __( 'Icon', 'svg-block-for-dashicon-rotistudio' ),
		'iconStyles'       => __( 'Icon styles', 'svg-block-for-dashicon-rotistudio' ),
		'size'             => __( 'Size', 'svg-block-for-dashicon-rotistudio' ),
		'alignment'        => __( 'Alignment', 'svg-block-for-dashicon-rotistudio' ),
		'link'             => __( 'Link', 'svg-block-for-dashicon-rotistudio' ),
		'openInNewTab'     => __( 'Open in new tab', 'svg-block-for-dashicon-rotistudio' ),
		'markAsNofollow'   => __( 'Mark as nofollow', 'svg-block-for-dashicon-rotistudio' ),
		'linkSettings'     => __( 'Link settings', 'svg-block-for-dashicon-rotistudio' ),
		'linkLabel'        => __( 'Link label (aria-label)', 'svg-block-for-dashicon-rotistudio' ),
		'linkLabelHelp'    => __( 'Descriptive text for screen readers, e.g. "Go to homepage".', 'svg-block-for-dashicon-rotistudio' ),
	);
}

/**
 * Build the color declaration for the SVG element.
 *
 * The text color is repeated on the SVG itself, because inside a link the
 * icon would otherwise inherit the link color instead of the block color.
 * The style engine validates the value, so nothing unsafe reaches the output.
 *
 * @param array $attributes Block attributes.
 * @return string CSS declaration such as "color:#ff0000;" or an empty string.
 */
function rsdsb_get_svg_color_css( $attributes ) {
	$rsdsb_color = '';

	if ( isset( $attributes['textColor'] ) && is_string( $attributes['textColor'] ) && '' !== $attributes['textColor'] ) {
		$rsdsb_color = 'var:preset|color|' . $attributes['textColor'];
	} elseif ( isset( $attributes['style']['color']['text'] ) && is_string( $attributes['style']['color']['text'] ) ) {
		$rsdsb_color = $attributes['style']['color']['text'];
	}

	if ( '' === $rsdsb_color ) {
		return '';
	}

	$rsdsb_styles = wp_style_engine_get_styles( array( 'color' => array( 'text' => $rsdsb_color ) ) );

	return isset( $rsdsb_styles['css'] ) ? $rsdsb_styles['css'] : '';
}

/**
 * Check whether the block has its own margin on the given side.
 *
 * @param array  $attributes Block attributes.
 * @param string $side       Side name: "left" or "right".
 * @return bool True when a margin value is set for that side.
 */
function rsdsb_has_side_margin( $attributes, $side ) {
	return isset( $attributes['style']['spacing']['margin'][ $side ] )
		&& is_string( $attributes['style']['spacing']['margin'][ $side ] )
		&& '' !== $attributes['style']['spacing']['margin'][ $side ];
}

/**
 * Wrap the icon markup in a link when the block has a URL.
 *
 * @param string $svg_html   Escaped SVG markup.
 * @param array  $attributes Block attributes.
 * @param string $icon       Validated icon slug, used for the fallback label.
 * @return string The SVG markup, linked when a valid URL is set.
 */
function rsdsb_wrap_icon_in_link( $svg_html, $attributes, $icon ) {
	$rsdsb_url = esc_url( $attributes['linkUrl'], array( 'http', 'https', 'mailto', 'tel' ) );

	if ( '' === $rsdsb_url ) {
		return $svg_html;
	}

	// Only the browsing context keywords of HTML; anything else drops the target.
	$rsdsb_target = in_array( $attributes['linkTarget'], array( '_blank', '_self', '_parent', '_top' ), true )
		? $attributes['linkTarget']
		: '';
	$rsdsb_rel    = sanitize_text_field( $attributes['linkRel'] );
	$rsdsb_label  = sanitize_text_field( $attributes['linkLabel'] );

	// The SVG is hidden from assistive technology, so the link always needs a name.
	if ( '' === $rsdsb_label ) {
		$rsdsb_label = rsdsb_dashicon_label_from_slug( $icon );
	}

	// Keep "noopener" for hand-edited or older content too.
	if ( '_blank' === $rsdsb_target && false === strpos( $rsdsb_rel, 'noopener' ) ) {
		$rsdsb_rel = trim( $rsdsb_rel . ' noopener' );
	}

	$rsdsb_link_attrs = sprintf( 'href="%s"', $rsdsb_url );

	if ( '' !== $rsdsb_target ) {
		$rsdsb_link_attrs .= sprintf( ' target="%s"', esc_attr( $rsdsb_target ) );
	}

	if ( '' !== $rsdsb_rel ) {
		$rsdsb_link_attrs .= sprintf( ' rel="%s"', esc_attr( $rsdsb_rel ) );
	}

	$rsdsb_link_attrs .= sprintf( ' aria-label="%s"', esc_attr( $rsdsb_label ) );

	return sprintf( '<a %s>%s</a>', $rsdsb_link_attrs, $svg_html );
}

/**
 * Render the block as inline SVG.
 *
 * Colors, spacing, border radius and the custom class come from core's block
 * supports through get_block_wrapper_attributes(), which validates the values.
 *
 * @param array $attributes Block attributes, with the block.json defaults filled in.
 * @return string Block markup.
 */
function rsdsb_render_dashicon_block( $attributes ) {
	$rsdsb_paths = rsdsb_get_dashicon_svg_paths();
	$rsdsb_icon  = rsdsb_resolve_dashicon_name( sanitize_key( $attributes['icon'] ) );

	if ( ! isset( $rsdsb_paths[ $rsdsb_icon ] ) ) {
		$rsdsb_icon = 'admin-home';
	}

	$rsdsb_unit = in_array( $attributes['sizeUnit'], array( 'px', '%', 'em', 'rem', 'vw', 'vh' ), true )
		? $attributes['sizeUnit']
		: 'px';

	// An empty or zero size would hide the icon, so fall back to the default.
	$rsdsb_size = absint( $attributes['size'] );
	if ( 0 === $rsdsb_size ) {
		$rsdsb_size = 20;
	}

	// Keep the size in a sane range: 5-9999 px, 1-9999 in the other units.
	$rsdsb_size = min( 9999, max( 'px' === $rsdsb_unit ? 5 : 1, $rsdsb_size ) );

	$rsdsb_svg_html = sprintf(
		'<svg class="rsdsb-svg-dashicon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" aria-hidden="true" focusable="false" style="%s"><path d="%s" fill="currentColor"></path></svg>',
		esc_attr(
			sprintf(
				'width: %1$s; height: %1$s; display: inline-block; vertical-align: middle; %2$s',
				$rsdsb_size . $rsdsb_unit,
				rsdsb_get_svg_color_css( $attributes )
			)
		),
		esc_attr( $rsdsb_paths[ $rsdsb_icon ] )
	);

	$rsdsb_icon_html = rsdsb_wrap_icon_in_link( $rsdsb_svg_html, $attributes, $rsdsb_icon );

	// Inner box: carries the block supports (colors, spacing, radius, custom class).
	$rsdsb_box_style = 'width: fit-content; height: fit-content; line-height: 0;';

	// Align the box inside the full-width outer wrapper with auto margins,
	// unless the block has its own margin on that side.
	$rsdsb_auto_sides = array(
		'center' => array( 'left', 'right' ),
		'right'  => array( 'left' ),
	);

	if ( isset( $rsdsb_auto_sides[ $attributes['align'] ] ) ) {
		foreach ( $rsdsb_auto_sides[ $attributes['align'] ] as $rsdsb_side ) {
			if ( ! rsdsb_has_side_margin( $attributes, $rsdsb_side ) ) {
				$rsdsb_box_style .= ' margin-' . $rsdsb_side . ': auto;';
			}
		}
	}

	// Without a link the icon is decorative.
	$rsdsb_aria = $rsdsb_icon_html === $rsdsb_svg_html ? ' aria-hidden="true"' : '';

	// The outer wrapper is a plain block-level element, so the theme layout places
	// it in the content column like any other block. get_block_wrapper_attributes()
	// returns escaped attributes.
	return sprintf(
		'<div class="rsdsb-dashicon-wrapper"%s><div %s>%s</div></div>',
		$rsdsb_aria,
		get_block_wrapper_attributes( array( 'style' => $rsdsb_box_style ) ),
		$rsdsb_icon_html
	);
}

/**
 * Load Dashicon SVG path data.
 *
 * @return array<string,string> Icon name => SVG path data.
 */
function rsdsb_get_dashicon_svg_paths() {
	static $rsdsb_paths = null;

	if ( null === $rsdsb_paths ) {
		$rsdsb_paths = require RSDSB_PATH . 'assets/dashicon-paths.php';
	}

	return $rsdsb_paths;
}

/**
 * Get the second names WordPress core uses for icons this plugin has under another name.
 *
 * Core's dashicons.css gives some glyphs two class names. The plugin's own
 * names stay as they are, because saved blocks store them; the core names
 * are only accepted in addition.
 *
 * @return array<string,string> Core icon name => plugin icon name.
 */
function rsdsb_get_dashicon_aliases() {
	return array(
		'editor-distractionfree' => 'editor-expand',
		'exerpt-view'            => 'excerpt-view',
		'format-links'           => 'admin-links',
		'format-standard'        => 'admin-post',
		'post-trash'             => 'trash',
		'share1'                 => 'share',
		'welcome-edit-page'      => 'welcome-write-blog',
	);
}

/**
 * Translate a core second name to the plugin's icon name.
 *
 * @param string $icon Icon name.
 * @return string The plugin's name for the icon, or the given name when it is not an alias.
 */
function rsdsb_resolve_dashicon_name( $icon ) {
	$rsdsb_aliases = rsdsb_get_dashicon_aliases();

	return isset( $rsdsb_aliases[ $icon ] ) ? $rsdsb_aliases[ $icon ] : $icon;
}
