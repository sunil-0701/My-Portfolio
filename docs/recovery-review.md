# Recovery and navigation review

This is an opt-in manual checklist, not a record of passing checks. Local tests,
builds, and GitHub Actions must not be started without authorization.

## Page error fallback

- In an authorized development session, use a temporary throwing child inside
  `ErrorBoundary` to exercise the recovery page. Do not commit the injected error.
- Confirm keyboard focus moves to “Something interrupted the page.” The heading
  should be programmatically focusable without adding an extra Tab stop.
- The recovery main landmark should be named by that heading.
- Tab should reach Retry page, Reload page, Email, and View GitHub in that order. Links should
  retain their normal browser behavior.
- After removing the temporary fault, Retry page should render the portfolio
  again. A persistent fault should return to the focused recovery heading.
- Reload page should perform a full browser reload, preserving the current URL.
- At phone widths, recovery actions should stack at equal width; at larger
  widths they should return to a wrapping horizontal row.

## Mobile navigation

- Open the menu at a narrow width. Escape should close it and return focus to
  the visible trigger without moving the page.
- Section links should fill the available menu row, with a left marker for the
  active section. Hover and keyboard focus should both show their background.
- Activate a section link normally: the menu should close and the section should
  receive navigation. Ctrl/Cmd/Shift-clicks should retain native link behavior
  without forcibly closing the menu. The contact link follows the same rule.
- With the menu open, resize to desktop width. Scroll locking should be removed,
  and focus should move to the visible active section link rather than the now
  hidden mobile trigger. Desktop numbered links retain screen-reader labels;
  removed hover hints should not be reintroduced by regression checks.
- At desktop widths with a short landscape viewport, the rail should remain
  inside the screen. If it needs to scroll, every section must stay reachable.
- Keyboard controls should use two-pixel focus outlines. The focused Skip to
  content link should provide a target at least 44 pixels tall.

## Sharing a section

- Work, About, and Contact headings have a `#` link with an accessible section
  name. Copy its link address or open it in a new tab using the browser's normal
  link controls.
- Activating the link in the current tab should move focus to that section's
  heading, including when its hash is already current. A direct visit should
  open the same section without waiting through the intro.
- Permalink controls should be omitted from print without hiding the headings.

## Section tracking after layout changes

- Expand content above the current viewport without scrolling. The numbered
  navigation should update to the section now occupying the reading position.
- Repeat with a delayed web font, a resized viewport, and browser Back/Forward
  restoration. There should be no need to jiggle the scroll position to refresh
  the active link.
- Where ResizeObserver is unavailable, ordinary scroll and viewport-resize
  updates should still work.

## Contact recovery and offline notices

- Deny clipboard access. Focus should remain on Copy email address, with a
  labelled, read-only email field and Select email action available below it.
- A successful confirmation should use the signal accent; failure guidance
  should use the main text color. Both still need explicit readable wording.
- Select email should focus the field and select the complete address for the
  device's normal copy command. A successful clipboard retry should remove the
  manual fallback. No deprecated clipboard command is used.
- The manual field should have a visible keyboard focus outline, including in
  forced-colors mode, without autofill or text-correction suggestions.
- Switch the browser between online and offline. The same polite status region
  should stay mounted, receiving the offline message and clearing it on return.
  This reports only the browser's signal; it does not prove network reachability
  or send test requests to external services.
- After browser Back/Forward restores the page, the notice should refresh from
  the browser's current connectivity signal rather than retain a stale message.
- The offline message should have space above it and an accent rail, without
  reserving that space when the message is empty.

## Hero background and clock

- The contour lines should run edge to edge behind the portrait, stay still under
  reduced motion, fade in once the intro finishes, and disappear in forced-colors
  mode and in print.
- Moving the pointer across the lines should make them bend gently toward it; no
  response is expected on touch screens.
- Watch the header clock through a full city rotation: the comma and "IN" should
  stay directly after each city name, with no gap and no scrolling of "IN".
- Open the portrait's right-hand edge at wide sizes. There should be no visible
  seam between the photo and the textured background.

## Simple content and print checks

- Engineering focus should name the skills list. Contact profiles should be
  grouped as a named list, and each project's source link should identify the
  project while retaining its new-tab announcement.
- Try long skill names on a narrow viewport: chips should wrap their text rather
  than force horizontal page scrolling. Source actions should sit at the bottom
  of equal-height project cards and remain aligned to the left.
- Print preview should show each configured role once, without clipped ticker
  text, duplicated loop entries, decorative brackets, or dashed lines.
- With JavaScript disabled, section spacing and safe-area padding should keep
  content readable. Printed section links should not append meaningless hashes.

No execution-based validation was performed when these checks were added.
