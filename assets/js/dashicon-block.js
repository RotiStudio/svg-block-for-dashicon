( function () {
	const { registerBlockType } = wp.blocks;
	const {
		Fragment,
		createElement: el,
		memo,
		useCallback,
		useEffect,
		useMemo,
		useRef,
		useState,
	} = wp.element;
	const { InspectorControls, BlockControls, useBlockProps } = wp.blockEditor;
	// Stable since WordPress 6.8; reading the experimental name there logs a deprecation.
	const LinkControl =
		wp.blockEditor.LinkControl || wp.blockEditor.__experimentalLinkControl;
	const { SVG, Path } = wp.primitives;
	const {
		PanelBody,
		TextControl,
		ToolbarGroup,
		ToolbarButton,
		Popover,
		__experimentalToggleGroupControl: ToggleGroupControl,
		__experimentalToggleGroupControlOption: ToggleGroupControlOption,
		BaseControl,
	} = wp.components;

	// Translated strings and icon paths are printed by PHP right before this script.
	const i18n = window.rsdsbI18n || {};
	const iconData = window.rsdsbDashiconData || {};
	const paths = iconData.paths || {};
	// Second names from WordPress core: core name => name used by this plugin.
	const aliases = iconData.aliases || {};
	const iconNames = Object.keys( paths );

	// Text the picker search runs on: the icon name plus its core second names.
	const searchText = {};
	iconNames.forEach( function ( iconName ) {
		searchText[ iconName ] = iconName;
	} );
	Object.keys( aliases ).forEach( function ( alias ) {
		if ( searchText[ aliases[ alias ] ] ) {
			searchText[ aliases[ alias ] ] += ' ' + alias;
		}
	} );

	function resolveIconName( iconName ) {
		return aliases[ iconName ] || iconName;
	}

	const DEFAULT_ICON = 'admin-home';
	const DEFAULT_SIZE = 20;
	const MAX_SIZE = 9999;
	const SIZE_UNITS = [ 'px', '%', 'em', 'rem', 'vw', 'vh' ];

	const linkIcon = el(
		SVG,
		{ xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 24 24' },
		el( Path, {
			d: 'M10 17.389H8.444A5.194 5.194 0 1 1 8.444 7H10v1.5H8.444a3.694 3.694 0 0 0 0 7.389H10v1.5ZM14 7h1.556a5.194 5.194 0 0 1 0 10.39H14v-1.5h1.556a3.694 3.694 0 0 0 0-7.39H14V7Zm-4.5 6h5v-1.5h-5V13Z',
		} )
	);

	const wrapperStyleKeys = [
		'backgroundColor',
		'background',
		'backgroundImage',
		'paddingTop',
		'paddingRight',
		'paddingBottom',
		'paddingLeft',
		'marginTop',
		'marginRight',
		'marginBottom',
		'marginLeft',
		'borderRadius',
		'borderTopLeftRadius',
		'borderTopRightRadius',
		'borderBottomLeftRadius',
		'borderBottomRightRadius',
	];

	// Same rule as the PHP render: a whole number, otherwise the default,
	// kept between 5 and 9999 for px and between 1 and 9999 for the other units.
	function normalizeSize( value, unit ) {
		const size = Math.abs( parseInt( value, 10 ) ) || DEFAULT_SIZE;
		return Math.min( MAX_SIZE, Math.max( minSize( unit ), size ) );
	}

	function minSize( unit ) {
		return 'px' === ( unit || 'px' ) ? 5 : 1;
	}

	// Only these link schemes are kept; relative links have no scheme at all.
	function isAllowedUrl( url ) {
		const scheme = /^([a-z][a-z0-9+.-]*):/i.exec( url );
		return (
			! scheme ||
			-1 !==
				[ 'http', 'https', 'mailto', 'tel' ].indexOf(
					scheme[ 1 ].toLowerCase()
				)
		);
	}

	// Preset slugs end up in a CSS variable name, so keep only safe characters.
	function presetVar( type, slug ) {
		return (
			'var(--wp--preset--' +
			type +
			'--' +
			String( slug ).replace( /[^A-Za-z0-9_-]/g, '' ) +
			')'
		);
	}

	function splitStyles( allStyles ) {
		const svgOnly = {};
		const wrapperOnly = {};

		Object.keys( allStyles || {} ).forEach( function ( key ) {
			if ( -1 !== wrapperStyleKeys.indexOf( key ) ) {
				wrapperOnly[ key ] = allStyles[ key ];
			} else {
				svgOnly[ key ] = allStyles[ key ];
			}
		} );

		return { svgOnly, wrapperOnly };
	}

	function renderSvg( iconName, props ) {
		return el(
			'svg',
			Object.assign(
				{
					xmlns: 'http://www.w3.org/2000/svg',
					viewBox: '0 0 20 20',
					'aria-hidden': true,
					focusable: 'false',
				},
				props
			),
			el( 'path', {
				d:
					paths[ resolveIconName( iconName ) ] ||
					paths[ DEFAULT_ICON ] ||
					'',
				fill: 'currentColor',
			} )
		);
	}

	// Icon picker with thumbnails and search. Memoized: it renders every icon.
	const IconPickerControl = memo( function ( props ) {
		const { label, value, onChange } = props;
		const [ searchTerm, setSearchTerm ] = useState( '' );

		const filteredIcons = useMemo(
			function () {
				const term = searchTerm.toLowerCase();
				return term
					? iconNames.filter( function ( iconName ) {
							return -1 !== searchText[ iconName ].indexOf( term );
					  } )
					: iconNames;
			},
			[ searchTerm ]
		);

		return el(
			BaseControl,
			{ label, __nextHasNoMarginBottom: true },
			el( TextControl, {
				className: 'rsdsb-icon-picker__search',
				placeholder: i18n.searchIcons,
				'aria-label': i18n.searchIcons,
				value: searchTerm,
				onChange: setSearchTerm,
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
			} ),
			el(
				'div',
				{
					className: 'rsdsb-icon-picker__grid',
					onClick( event ) {
						const button = event.target.closest( 'button[data-icon]' );
						if ( button ) {
							onChange( button.getAttribute( 'data-icon' ) );
						}
					},
				},
				filteredIcons.map( function ( iconName ) {
					const isSelected = iconName === resolveIconName( value );
					return el(
						'button',
						{
							key: iconName,
							type: 'button',
							className:
								'rsdsb-icon-picker__button' +
								( isSelected ? ' is-selected' : '' ),
							title: iconName,
							'aria-label': iconName,
							'aria-pressed': isSelected,
							'data-icon': iconName,
						},
						renderSvg( iconName, { width: 20, height: 20 } )
					);
				} )
			)
		);
	} );

	// Size control with a range slider, a number field and a unit selector.
	function SizeUnitControl( props ) {
		const { label, value, unit, onChangeValue, onChangeUnit } = props;
		const size = normalizeSize( value, unit );
		// What the number field shows while it is being typed in (null: the saved size).
		const [ draft, setDraft ] = useState( null );

		function onChangeSize( event ) {
			onChangeValue( normalizeSize( event.target.value, unit ) );
		}

		// While typing, keep the raw text so the field can be emptied and "12" typed in px;
		// the range is applied when the field loses focus.
		function onTypeSize( event ) {
			const typed = Math.abs( parseInt( event.target.value, 10 ) );
			setDraft( event.target.value );
			if ( typed ) {
				onChangeValue( Math.min( MAX_SIZE, typed ) );
			}
		}

		function onBlurSize() {
			setDraft( null );
			onChangeValue( size );
		}

		return el(
			BaseControl,
			{ label, __nextHasNoMarginBottom: true },
			el( 'input', {
				type: 'range',
				className: 'rsdsb-size-control__range',
				'aria-label': label,
				value: size,
				onChange: onChangeSize,
				min: minSize( unit ),
				max: 200,
				step: 1,
			} ),
			el(
				'div',
				{ className: 'rsdsb-size-control__row' },
				el( 'input', {
					type: 'number',
					className: 'rsdsb-size-control__number',
					'aria-label': label,
					value: null !== draft ? draft : size,
					onChange: onTypeSize,
					onBlur: onBlurSize,
					min: minSize( unit ),
					max: MAX_SIZE,
					step: 1,
				} ),
				el(
					'select',
					{
						className: 'rsdsb-size-control__unit',
						value: unit || 'px',
						onChange( event ) {
							onChangeUnit( event.target.value );
						},
						'aria-label': i18n.selectUnit,
					},
					SIZE_UNITS.map( function ( sizeUnit ) {
						return el(
							'option',
							{ key: sizeUnit, value: sizeUnit },
							sizeUnit
						);
					} )
				)
			)
		);
	}

	// Alignment control.
	function AlignmentControl( props ) {
		const { label, value, onChange } = props;
		const options = [
			{ value: 'none', icon: 'no', label: i18n.noAlignment },
			{ value: 'left', icon: 'align-left', label: i18n.alignLeft },
			{ value: 'center', icon: 'align-center', label: i18n.alignCenter },
			{ value: 'right', icon: 'align-right', label: i18n.alignRight },
		];

		return el(
			ToggleGroupControl,
			{
				label,
				value,
				onChange,
				isBlock: true,
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
			},
			options.map( function ( option ) {
				return el( ToggleGroupControlOption, {
					key: option.value,
					value: option.value,
					label: el( 'span', {
						className: 'dashicons dashicons-' + option.icon,
						title: option.label,
					} ),
					'aria-label': option.label,
				} );
			} )
		);
	}

	// Metadata (title, attributes, supports, example) comes from block.json.
	registerBlockType( 'rsdsb/dashicon', {
		edit( props ) {
			const { attributes, setAttributes } = props;

			// eslint-disable-next-line react-hooks/rules-of-hooks -- WP block API requires lowercase 'edit'.
			const [ isLinkOpen, setIsLinkOpen ] = useState( false );

			// eslint-disable-next-line react-hooks/rules-of-hooks -- WP block API requires lowercase 'edit'.
			const blockProps = useBlockProps();

			// Split WordPress-generated styles: visual ones go to inner wrapper, color to SVG.
			const { svgOnly, wrapperOnly } = splitStyles( blockProps.style );

			// Outer div: blockProps without visual inline styles (stripped via editor CSS).
			blockProps.style = {};

			// Align the inner wrapper with auto margins, like the PHP render does.
			const alignStyles = {};
			if ( 'center' === attributes.align || 'right' === attributes.align ) {
				alignStyles.marginLeft = wrapperOnly.marginLeft || 'auto';
			}
			if ( 'center' === attributes.align ) {
				alignStyles.marginRight = wrapperOnly.marginRight || 'auto';
			}

			const innerStyle = Object.assign(
				{},
				wrapperOnly,
				{ width: 'fit-content', height: 'fit-content', lineHeight: 0 },
				alignStyles
			);

			// Preset gradient: add as inline value (class-based gradient is stripped from outer div).
			if ( ! innerStyle.background && attributes.gradient ) {
				innerStyle.background = presetVar( 'gradient', attributes.gradient );
			}

			// Preset background color: add as inline value.
			if ( ! innerStyle.backgroundColor && attributes.backgroundColor ) {
				innerStyle.backgroundColor = presetVar(
					'color',
					attributes.backgroundColor
				);
			}

			// eslint-disable-next-line react-hooks/rules-of-hooks -- WP block API requires lowercase 'edit'.
			const innerRef = useRef( null );

			// Apply inner wrapper styles with !important via the DOM API. Each value is set
			// on its own, so the browser drops anything that is not valid for that property.
			// eslint-disable-next-line react-hooks/rules-of-hooks -- WP block API requires lowercase 'edit'.
			useEffect( function () {
				const node = innerRef.current;
				if ( ! node ) {
					return;
				}
				node.style.cssText = '';
				Object.keys( innerStyle ).forEach( function ( styleKey ) {
					node.style.setProperty(
						styleKey.replace( /([A-Z])/g, '-$1' ).toLowerCase(),
						String( innerStyle[ styleKey ] ),
						'important'
					);
				} );
			} );

			// eslint-disable-next-line react-hooks/rules-of-hooks -- WP block API requires lowercase 'edit'.
			const onChangeIcon = useCallback(
				function ( newIcon ) {
					setAttributes( { icon: newIcon } );
				},
				[ setAttributes ]
			);

			function linkLabelControl() {
				return el( TextControl, {
					label: i18n.linkLabel,
					help: i18n.linkLabelHelp,
					value: attributes.linkLabel || '',
					onChange( newLabel ) {
						setAttributes( { linkLabel: newLabel } );
					},
					__nextHasNoMarginBottom: true,
					__next40pxDefaultSize: true,
				} );
			}

			const sizeValue =
				normalizeSize( attributes.size, attributes.sizeUnit ) +
				( attributes.sizeUnit || 'px' );

			return el(
				Fragment,
				null,
				el(
					BlockControls,
					null,
					el(
						ToolbarGroup,
						null,
						el( ToolbarButton, {
							icon: linkIcon,
							title: i18n.link,
							onClick() {
								setIsLinkOpen( ! isLinkOpen );
							},
							isActive: !! attributes.linkUrl,
						} )
					)
				),
				isLinkOpen &&
					el(
						Popover,
						{
							placement: 'bottom',
							onClose() {
								setIsLinkOpen( false );
							},
							anchor: innerRef.current,
							focusOnMount: 'firstElement',
						},
						el( LinkControl, {
							value: {
								url: attributes.linkUrl || '',
								opensInNewTab: '_blank' === attributes.linkTarget,
								noFollow:
									-1 !==
									( attributes.linkRel || '' ).indexOf( 'nofollow' ),
							},
							settings: [
								{
									id: 'opensInNewTab',
									title: i18n.openInNewTab,
								},
								{
									id: 'noFollow',
									title: i18n.markAsNofollow,
								},
							],
							onChange( nextValue ) {
								if ( ! isAllowedUrl( nextValue.url || '' ) ) {
									return;
								}
								const relParts = [];
								if ( nextValue.opensInNewTab ) {
									relParts.push( 'noopener' );
								}
								if ( nextValue.noFollow ) {
									relParts.push( 'nofollow' );
								}
								setAttributes( {
									linkUrl: nextValue.url || '',
									linkTarget: nextValue.opensInNewTab ? '_blank' : '',
									linkRel: relParts.join( ' ' ),
								} );
							},
							onRemove() {
								setAttributes( {
									linkUrl: '',
									linkTarget: '',
									linkRel: '',
								} );
								setIsLinkOpen( false );
							},
						} ),
						// The linked icon needs a name for screen readers, so ask for it here too.
						!! attributes.linkUrl &&
							el(
								'div',
								{ className: 'rsdsb-link-popover__label' },
								linkLabelControl()
							)
					),
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: i18n.dashiconSettings },
						el( IconPickerControl, {
							label: i18n.icon,
							value: attributes.icon,
							onChange: onChangeIcon,
						} )
					),
					el(
						PanelBody,
						{ title: i18n.linkSettings, initialOpen: false },
						linkLabelControl()
					)
				),
				el(
					InspectorControls,
					{ group: 'styles' },
					el(
						PanelBody,
						{ title: i18n.iconStyles, initialOpen: true },
						el( SizeUnitControl, {
							label: i18n.size,
							value: attributes.size,
							unit: attributes.sizeUnit,
							onChangeValue( newSize ) {
								setAttributes( { size: newSize } );
							},
							onChangeUnit( newUnit ) {
								setAttributes( { sizeUnit: newUnit } );
							},
						} ),
						el( AlignmentControl, {
							label: i18n.alignment,
							value: attributes.align,
							onChange( newAlign ) {
								setAttributes( { align: newAlign } );
							},
						} )
					)
				),
				el(
					'div',
					blockProps,
					el(
						'div',
						{ ref: innerRef, role: 'presentation' },
						renderSvg( attributes.icon, {
							className: 'rsdsb-svg-dashicon',
							style: Object.assign(
								{
									width: sizeValue,
									height: sizeValue,
									display: 'inline-block',
									verticalAlign: 'middle',
								},
								svgOnly
							),
						} )
					)
				)
			);
		},

		// Dynamic block rendered in PHP.
		save() {
			return null;
		},
	} );
} )();
