# Hero Block

## Overview

The Hero block displays a prominent banner with an image and
heading on AEM Edge Delivery Services pages.

It supports responsive layouts and light/dark theme styling.

## Configuration

The Hero block uses content authored through DA.live.

Configuration includes:

- Hero heading
- Hero image
- Responsive layout
- Theme-based background overlay

## Styling

Styles are defined in `hero.css`.

The overlay uses the existing design-system token:

- `--color-brand-600`

Overlay opacity:

- Light theme: 25%
- Dark theme: 40%

The overlay is applied using `color-mix()`.

## Integration

The block integrates with:

- AEM Edge Delivery Services
- DA.live authoring
- Global design-system tokens
- Light/dark theme switching

No block-specific URL parameters, localStorage entries,
or custom events are required.

## Behavior

1. Loads the authored hero content.
2. Displays the responsive hero image.
3. Applies the theme-specific overlay.
4. Displays the heading above the image and overlay.

## Accessibility

- Uses semantic heading elements.
- Supports alternative text for meaningful images.
- Maintains readable text contrast.
- Supports responsive layouts.

## Error Handling

- If the image is unavailable, the heading remains visible.
- Missing optional content should not prevent the page from loading.
- The block uses CSS fallbacks where appropriate.