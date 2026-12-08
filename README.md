<!-- Generated from readme.txt by ~/rotistudio-wp/bin/readme-md. Edit readme.txt, not this file. -->

![SVG Block for Dashicons by RotiStudio](.wordpress-org/banner-1544x500.png)

# SVG Block for Dashicons by RotiStudio

> Adds a native Gutenberg block for inserting 334 WordPress Dashicons as inline SVG - fast, lightweight, and fully customizable.

| | |
|---|---|
| Contributors | rtomo, rotistudio |
| Tags | dashicons, svg, gutenberg, block, icons |
| Requires at least | 6.6 |
| Tested up to | 7.2 |
| Requires PHP | 7.4 |
| Stable tag | 1.5.0 |
| License | GPLv2 or later |
| License URI | [https://www.gnu.org/licenses/gpl-2.0.html](https://www.gnu.org/licenses/gpl-2.0.html) |
| Donate link | [https://rotistudio.com/contact/](https://rotistudio.com/contact/) |

[Plugin page on wordpress.org](https://wordpress.org/plugins/svg-block-for-dashicon-rotistudio/)

## Description

Hungarian: [Magyar nyelvű bővítmény leírás](https://rotistudio.hu/bovitmenyek/dashicon-svg-block/)

This plugin adds a Gutenberg block that lets you pick a Dashicon and render it on the frontend as an inline SVG. The icons are lightweight, scalable, and fully customizable, making them ideal for modern WordPress block-based sites.

The plugin does not rely on the traditional icon rendering approach (CSS-based icon fonts with pseudo-elements and large icons.css files). Instead, it uses a far more optimized yet fully compatible method. There is no separate CSS icon font file, and not a single extra asset is loaded on the frontend. Only the pure SVG icon markup is embedded and rendered by the browser. There are no image files and no CSS files involved, while icons remain perfectly sharp at any size.

**Why is this plugin beneficial?**
- Easily use Dashicons on the frontend
- Choose from 334 icons
- Core Web Vitals friendly
- No icon font or CSS file loading
- No images or image files
- No overengineered or unnecessary features
- No accessibility-hindering CSS pseudo-elements
- Icons scale to any size and stay sharp
- SVG icons appear as clean inline code in the content
- Secure and validated

**Icons the way Gutenberg expects**
The Dashicons set is finally available as a native block element. No HTML hacks, no font dependency - just clean inline SVG markup directly from the editor.

**Works with the core Icon block (WordPress 7.1+)**
On WordPress 7.1 and newer, all 334 Dashicons are also registered with the core Icons API. They appear in the core Icon block's Icon Library under a dedicated "Dashicons" collection tab, so you can use them with the native Icon block as well - no extra setup needed.

**Faster loading, more stable layout**
Instead of downloading and rendering icon fonts, icons appear instantly in the HTML. No FOIT, no CSS pseudo-elements, no CLS risk - better Core Web Vitals and predictable rendering.

**Safe SVG usage**
No SVG uploads and no user-supplied markup. The plugin ships a fixed set of path data based on the WordPress Dashicons, and every value is escaped on output - the markup is always the same.

**JS-free, cache-friendly**
No icon library JavaScript, no sprite loader, nothing runs in the browser. The SVG is rendered on the server as plain HTML - ideal for page caching and block themes.

**Editor experience for users**
The Dashicons picker block uses a fast, familiar UI. Simple and consistent to use. Content creators choose icons - not edit code.

**In your own language**
The plugin can be easily and quickly translated on the official translate.wordpress.org platform, making it even easier to use in your own language.

Looking for more plugins? See [rotistudio.com](https://rotistudio.com/).
Want to learn more about my work? Visit my personal website: [rottenbacher.hu](https://rottenbacher.hu/).
Development / source code: [GitHub repository](https://github.com/RotiStudio/svg-block-for-dashicon)

## Installation

1. Upload the plugin folder to the `/wp-content/plugins/svg-block-for-dashicon-rotistudio` directory.
2. Activate the plugin through the 'Plugins' menu in WordPress.

## Frequently Asked Questions

### How can I use?

First install and activate it, then in the editor (Gutenberg) if you start typing /svg in a paragraph it will output it. Or you will find it in the editor when adding blocks if you search for SVG there.

### How many icons are included in the plugin?

The plugin includes 334 Dashicons in SVG code format. (No files, just paths.)

### How compatible is inline SVG icon usage?

Icons are rendered using SVG path markup, which has long been supported by all modern browsers.

### Does it work with existing themes?

Yes. The block uses the standard WordPress block supports (inline styles and the preset color classes that WordPress itself prints), so it works with block themes and classic themes as well.

### Is it lightweight and fast?

Yes. The plugin code is minimal, fast, and performance-optimized. Only the selected SVG icon is rendered on the frontend, and no script or stylesheet is loaded there.

### Can I customize the icons?

Yes. You can customize icon size, color, background color, border radius, padding, and margin.

### Why do I see a color contrast warning in the block editor?

The WordPress block editor may show a contrast warning when comparing the icon’s text color to the page background. This warning can be safely ignored because it checks an incorrect color combination.

**What the editor checks:** Text color vs. page background color
**What matters on the frontend:** Text color vs. icon background color (applied to the icon wrapper)

On the frontend, the text color is applied to the SVG element and the background, padding, margin and border radius to its wrapper, ensuring proper contrast ratios where they actually matter.

### Is the plugin translated into other languages?

The plugin is fully internationalized and ready for translation. A Hungarian translation is bundled with the plugin; other languages can be added on translate.wordpress.org.

### Compatible with Classic Editor?

Unfortunately no, this is specifically designed for the Gutenberg editor.

### Do the icons work with the core Icon block?

Yes, on WordPress 7.1 and newer. The plugin registers all 334 Dashicons with the WordPress Icons API, so they show up in the core Icon block's Icon Library under a "Dashicons" collection tab. On older WordPress versions the plugin's own block keeps working, only the core Icon block integration is skipped.

## Screenshots

1. Rendered inline SVG icon on the frontend.

   ![Rendered inline SVG icon on the frontend.](.wordpress-org/screenshot-1.png)

2. Dashicons SVG block selector in the Gutenberg editor.

   ![Dashicons SVG block selector in the Gutenberg editor.](.wordpress-org/screenshot-2.png)

3. Customization options: color, size, background, spacing, and border radius.

   ![Customization options: color, size, background, spacing, and border radius.](.wordpress-org/screenshot-3.png)

## Upgrade Notice

### 1.5.0

Security and alignment fixes. Left and right aligned icons no longer float, so check the pages that use them. Requires WordPress 6.6 or newer.

## Changelog

### 1.5.0

* Safer: colors, spacing and rounded corners now go through WordPress's own block supports, so a hand-edited block can no longer sneak extra CSS into the page or crash it with a PHP error.
* Alignment fixed: in block themes the icon now lines up with your text column. "No alignment" no longer centers it, and left/right no longer push it to the edge of the screen. Left/right aligned icons do not float anymore, so text does not wrap around them.
* Your "Additional CSS class(es)" and the color classes (has-text-color, has-background) now show up on the frontend.
* A linked icon always gets a name for screen readers (aria-label), and you can type it right in the link popup.
* An empty or zero size no longer makes the icon disappear.
* Icon size stays in a sensible range: 5-9999 px, or 1-9999 in em, rem, %, vw and vh.
* Icon links accept only http(s), mailto and tel addresses (plus relative links), and the link target only the standard HTML values (_blank, _self, _parent, _top).
* The block name, description and search keywords are translated again.
* The icon search also finds seven icons by their second WordPress name (for example `post-trash` finds `trash`, `format-links` finds `admin-links`). Existing icon names did not change, so nothing moves on your pages.
* Lighter: the icon data loads only in the block editor, not on every page view. The icon picker is snappier too.
* Under the hood: block API version 3, editor texts are translated in PHP, and the icon box now sits in an outer `div.rsdsb-dashicon-wrapper` (check your custom CSS if it targets the block).
* Requires WordPress 6.6 or newer.

### 1.4.0

* Add core Icon block integration: all 334 Dashicons are registered with the WordPress 7.1+ Icons API under a "Dashicons" collection.
* Migrate block registration to block.json: block metadata (attributes, supports, example) now lives in a single source instead of being duplicated in PHP and JavaScript. Existing content is not affected.

### 1.3.1

* WordPress 7.0 compatibility check
* PHP 8.5 compatibility check

### 1.3.0

* Fix 100% border-radius.
* Fix the original SVG paths for the 4 admin-site icons.
* Increased accessibility.
* Add fit-content width and height style value.
* Add gradient background color support.
* Add link support.

### 1.2.0

* Change plugin name, slug and textdomain.
* WordPress Coding Standards (WPCS) and ESLint fixes.
* Add block preview.

### 1.1.0

* Full internationalization (i18n) support with Hungarian translation included.
* WordPress.org Plugin Check compliant (automatic translation loading for WordPress 4.6+).

### 1.0.0

* Initial release.

## Support

- RotiStudio.com/support - Official
- WordPress.org Plugin Support forum
