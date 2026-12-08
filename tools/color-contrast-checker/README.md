# Color contrast checker

A small, dependency-free browser utility for designers and developers evaluating solid text and background color pairs.

## Use it locally

1. Download [index.html](./index.html) from GitHub (use the download raw file button).
2. Open the downloaded file in your browser. No server, installation or API key is required.
3. Enter foreground and background hex values, or use the color pickers.
4. Check the contrast ratio and AA/AAA results; swap or reset the colors as needed.

The tool supports 3- and 6-digit hex values with or without a leading hash. It does not transmit the selected colors.

## How it works

The checker converts sRGB channels to linear light, computes relative luminance using the standard channel weights, then divides the lighter luminance plus 0.05 by the darker luminance plus 0.05. Comparisons use the unrounded ratio.

| Criterion | Minimum ratio |
| --- | --- |
| AA normal text | 4.5:1 |
| AA large text | 3:1 |
| AAA normal text | 7:1 |
| AAA large text | 4.5:1 |
| AA applicable non-text elements | 3:1 |

See [WCAG 2.2](https://www.w3.org/TR/WCAG22/) for definitions, applicability and exceptions.

## Automated regression checks

Run `node tools/color-contrast-checker/test.cjs` from the repository root using Node.js. No dependencies are required. The checks exercise the actual inline script using a small DOM test double, including color calculations, validation, threshold decisions and control event wiring. These are not real browser or screen-reader tests.

## Manual verification

| Foreground | Background | Expected |
| --- | --- | --- |
| #000000 | #FFFFFF | 21:1 |
| #123456 | #123456 | 1:1 |
| #777777 | #FFFFFF | Below 4.5:1, fails AA normal text |
| #767676 | #FFFFFF | Above 4.5:1, passes AA normal text |
| #ABC | #FFFFFF | Same ratio as #AABBCC on white |
| invalid | #FFFFFF | Validation message; no result |

Also check keyboard navigation, color picker changes, swapping, resetting, mobile layout and screen-reader announcements.

## Limitations

This utility evaluates two opaque solid sRGB colors. It does not sample images, handle alpha compositing or evaluate gradients, text weight, layout, focus, contextual exceptions or full WCAG compliance. Downloading the HTML and opening it locally is the supported usage; this repository does not currently provide a hosted application.
