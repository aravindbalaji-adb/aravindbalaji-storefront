# Hero Block

## Overview

The Hero block displays a responsive banner with an authored image and heading in the Adobe Commerce AEM Edge Delivery Services storefront.

The block supports light and dark themes using a solid violet background overlay.

## Configuration

Hero content is managed through DA.live authoring.

The block supports:

- Hero heading (`h2`)
- Hero image (`picture` and `img`)
- Responsive image display
- Theme-specific background colors
- Responsive spacing and layout

## Styling

The block's styles are defined in `hero.css`.

### Theme Configuration

The Hero block uses the `--hero-overlay` CSS custom property.

**Light Theme**

```css
:root {
  --hero-overlay: rgb(91 33 182 / 25%);
}
```

**Dark Theme**

```css
:root[data-theme='dark'] {
  --hero-overlay: rgb(76 29 149 / 40%);
}
```

The background is applied to `.hero-container .hero-wrapper`.

### Layout

- Maximum wrapper width is unrestricted.
- Minimum hero height is `300px`.
- Mobile padding is `40px 24px`.
- Desktop padding is `40px 32px` at `900px` and above.
- Hero images use `object-fit: cover`.
- Headings have a maximum width of `1200px`.
- Heading color uses the `--surface` design token.

## Integration

The Hero block integrates with:

- Adobe Experience Manager Edge Delivery Services
- DA.live content authoring
- Global design-system CSS variables
- Light and dark theme configuration

### URL Parameters

No block-specific URL parameters are required.

### Local Storage

The Hero block does not directly use localStorage.

### Events

The CSS implementation does not define custom JavaScript events.

Theme changes are reflected automatically when the root `data-theme` attribute changes.

## Behavior

1. AEM EDS renders the authored Hero block.
2. The heading and image are displayed.
3. The image fills the available hero area.
4. The theme-specific violet background is applied.
5. The layout adjusts according to the viewport width.

## Accessibility

- Uses semantic heading elements.
- Supports image alternative text provided through authoring.
- Maintains responsive image presentation.
- Uses design-system colors for heading styling.
- Heading levels should follow the page's semantic hierarchy.
- Text contrast should be verified against the displayed image.

## Error Handling

The CSS implementation does not include JavaScript error handling.

If an image fails to load, the block's layout and background styling remain available.

Missing or invalid authored content should be addressed through the AEM EDS authoring workflow.

## Responsive Behavior

| Viewport | Padding | Minimum Height |
|---|---|---|
| Below 900px | `40px 24px` | `300px` |
| 900px and above | `40px 32px` | `300px` |

## Files

```text
blocks/
└── hero/
    ├── hero.css
    └── README.md
```