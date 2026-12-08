# Responsive UI/UX review checklist

A practical pre-release checklist for designers and developers reviewing websites and web applications. Use it on a staging build and repeat after major layout or interaction changes.

## Review setup

- Record the build URL, browser, device or viewport, and date.
- Review representative narrow phone (320–390 CSS px), tablet (768 px), laptop (1280 px), and wide desktop (1440 px or wider) layouts. Also test intermediate widths rather than treating these as fixed breakpoints.
- Include an actual touch device where available, and test portrait and landscape.
- Exercise the main user journey with realistic data, not only an ideal demo account.

## Layout and typography

- [ ] Content reflows without clipping or unexpected horizontal scrolling at narrow widths.
- [ ] Heading hierarchy, spacing, alignment, and component sizing remain consistent.
- [ ] Text remains readable at 200% browser zoom; controls and important content remain reachable.
- [ ] Long names, large numbers, translated text and multi-line labels fit or wrap intentionally.
- [ ] Images preserve aspect ratio and are cropped without hiding essential information.
- [ ] Mobile navigation, sticky headers and footers do not obscure the page or focused controls.

## Accessibility and interaction

- [ ] Main flows can be completed using a keyboard, with visible focus and a logical tab order.
- [ ] Buttons, links and form controls have meaningful accessible names.
- [ ] Normal text has at least 4.5:1 contrast and large text at least 3:1, subject to WCAG exceptions.
- [ ] Important states are communicated with text or icons as well as color.
- [ ] Touch targets have sufficient size and spacing; aim for 44–48 CSS px when practical.
- [ ] Informative images have useful alternative text and decorative images do not create unnecessary announcements.
- [ ] Dialogs move focus appropriately, support dismissal where appropriate, and restore focus on close.
- [ ] Reduced-motion preferences are respected for nonessential animations.
- [ ] Check an essential journey using a screen reader.

## Forms and application states

- [ ] Fields have persistent labels and useful validation messages linked to the relevant controls.
- [ ] Loading, empty, error, offline and success states explain what happened and what to do next.
- [ ] Submission controls prevent accidental duplicate actions while a request is pending.
- [ ] Errors preserve user-entered data where appropriate and provide a recovery path.
- [ ] Mobile keyboard types match the expected input; the active field stays visible.

## Performance and release

- [ ] Check performance on a representative mobile connection and slower device.
- [ ] Optimize large assets, reserve image dimensions, and defer nonessential content.
- [ ] Check navigation, deep links, refresh behavior and browser back/forward behavior.
- [ ] Verify production-bound links and test any authentication or payment changes in a safe environment.
- [ ] Log unresolved issues with reproduction steps and severity before release.

## Issue reporting template

```text
Title:
Build / URL:
Device / browser / viewport:
Steps to reproduce:
Expected:
Actual:
Evidence (screenshot or recording):
Severity:
Suggested fix:
Retest result:
```

Use critical for blocked core journeys or serious security/accessibility problems, high for major usability failures, and lower severities for nonblocking polish. Prioritize issues based on actual user impact. Automated audits are helpful but do not replace manual interaction and assistive-technology testing.

## Further reading

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [WAI accessibility evaluation resources](https://www.w3.org/WAI/test-evaluate/)
- [Web performance fundamentals](https://web.dev/learn/performance/)
