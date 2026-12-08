# Brand identity handoff template

Use this template to organize a brand system before handing it over to a client or implementation team. Replace placeholders with approved project details. Keep working files and confidential client material separate from public examples.

## 1. Brand foundation

| Field | Approved specification |
| --- | --- |
| Brand name | |
| Audience and positioning | |
| Brand promise | |
| Personality and tone | |
| Primary applications | |
| Approval owner and version | |

Record the intended visual direction in one short paragraph. List any visual or messaging approaches that should be avoided.

## 2. Logo system

| Asset | Intended use | Approved formats |
| --- | --- | --- |
| Primary logo | Main brand applications | SVG, PDF, PNG |
| Secondary lockup | Alternate proportions | SVG, PDF, PNG |
| Symbol or monogram | Small digital placements | SVG, PNG |
| Monochrome dark and light | Single-color and reversed applications | SVG, PDF, PNG |

- Define clear space using a repeatable measurement from the logo itself.
- Set minimum usable sizes separately for screen and print after testing actual legibility.
- Identify approved backgrounds, color combinations and placement rules.
- Include examples of prohibited stretching, recoloring, rotation and effects.
- Supply editable source artwork and distinguish editable text from outlined delivery artwork.

## 3. Color palette

| Token | Role | HEX | RGB | Print specification |
| --- | --- | --- | --- | --- |
| brand-primary | Main identity | | | |
| brand-secondary | Supporting color | | | |
| surface | Background | | | |
| text-primary | Default text | | | |
| accent | Highlight | | | |

Record the intended color profile for print exports. Confirm CMYK or spot-color values with the print provider and approve a proof; identical HEX and print appearances are not guaranteed. For digital interfaces, test the contrast of actual foreground/background pairs, including interactive states.

## 4. Typography

| Role | Typeface | Weight | Web fallback | License |
| --- | --- | --- | --- | --- |
| Display | | | | |
| Heading | | | | |
| Body | | | | |
| Supporting / UI | | | | |

Document the size scale, line-height, letter spacing and sample hierarchy. Check numeral styles, language coverage and right-to-left support where relevant. Provide purchase or download instructions for fonts; include font files only when their licenses allow redistribution.

## 5. Visual language

- Define illustration, icon and photography style with approved examples.
- Specify grid, spacing, corner radii, borders and other reusable elements as applicable.
- Include social media, packaging, signage and website examples according to the brief.
- Distinguish mockups and concept artwork from final production files.

## 6. File structure and export matrix

```text
brand-delivery/
  01-guidelines/
  02-logos/
    vector/
    raster/
  03-colors-and-typography/
  04-templates/
  05-production-artwork/
  06-previews/
  README.txt
```

Use consistent filenames, for example `brand-primary-logo-rgb.svg` and `brand-primary-logo-white.png`. Keep an explicit version for revised production files.

| Destination | Typical delivery | Verify before release |
| --- | --- | --- |
| Website / UI | SVG or optimized PNG | Viewbox, transparency, legibility |
| Social media | PNG or JPEG | Platform dimensions, crop, safe area |
| Print | Print-ready PDF | Vendor profile, bleed, trim, embedded fonts or outlines |
| Packaging / signage | Vendor-approved production format | Dieline, dimensions, materials, finish |

## 7. AI-assisted asset review

When AI tools are used in the design process:

- Record the tool and the intended use of generated material when needed for client disclosure or project tracking.
- Check licensing, third-party intellectual property, and permissions for supplied references.
- Inspect typography, anatomy, geometry, edges and consistency at final output size.
- Rebuild or correct production-sensitive elements when necessary.
- Do not upload confidential client assets to external services without authorization.

## 8. Final approval checklist

- [ ] Brand name, spelling and approved copy are correct.
- [ ] Logo variants, colors and typography match the approved identity.
- [ ] All required exports open correctly and use the intended dimensions and color profiles.
- [ ] Print specifications and proofs are approved by the relevant production partner.
- [ ] Editable originals and licensed assets are organized for handoff.
- [ ] Usage rights, third-party assets and restrictions are documented.
- [ ] Deliverables contain no unintended personal data or confidential working files.
- [ ] Approval status and version are recorded.

## Handoff record

```text
Project:
Version:
Date:
Approved by:
Delivery location:
Included deliverables:
Known limitations:
Outstanding approvals:
```

This is a starting template, not a universal production specification. Adapt it to the client brief, intended applications and vendor requirements.
