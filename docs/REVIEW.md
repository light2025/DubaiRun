# Dubai Fitness Challenge — homepage review

Reviewed: https://www.dubaifitnesschallenge.com/en/ on 1 Dec 2026, desktop (800 px) and mobile (375 px), in a real browser.

## How a visitor experiences it

1. Lands on a full-screen video with "WHAT'S YOUR 30X30?" in italic gradient caps.
2. Reads "Thank you for being part of Dubai Fitness Challenge 2026. See you next year!", so the event is over, but there is no next step (no date for 2027, no "notify me", no recap).
3. Scrolls, and hits several **screen-heights of pure black** while pinned/animated sections load. On mobile one scroll of 8 notches showed nothing but black. Many people will think the page is broken and leave.
4. Highlight cards show grey placeholders until late; white label boxes cover most of each photo.
5. Partner logos at the bottom are washed out to near-invisible.

## Mistakes found

### Broken or buggy
- **Mega-menu overlaps the hero** on load/hover: the four event names overlap each other ("DUBAI RIDE PRESENTED BY DP WORLD" collides with the next line) and cover the H1.
- **Sticky header jumps to the bottom** of the viewport mid-scroll (seen at two scroll positions).
- **Huge empty black voids** (page is 5,363 px tall; large parts render as nothing).
- **"No content to display"** is published as a visible H3 (an empty component leaking).
- A hidden H2 "This is added to your favourites" comes **before the H1** in the document.
- Partner carousel is **duplicated 3× in the DOM**: screen readers hear every partner three times.

### Content and messaging
- Hero says the event is over; the meta description says "register today". Search results promise something the page doesn't offer.
- No primary call to action anywhere above the fold.
- Inconsistent card subtitles: three say "presented by …", Dubai Run says "Sheikh Zayed Road".
- Four identical links all reading "Presenting partner".
- The RTA partner link sends English visitors to the Arabic RTA site (`?lang=ar`).
- "Inspiring Millions" heading with no figures to back it.

### Readability and design
- Everything is set in **italic all-caps**: slow to read, shouty, and it weakens hierarchy because every heading looks the same.
- Gradient text on top of moving video gives low, changing contrast.
- Too many visual devices at once: glass header, gradient pill, rounded cards, carousels, arrows, video, cookie bar.
- Cookie banner covers the bottom ~15% of the screen on every visit until dismissed.

### Accessibility
- 7 images with no alt text; many icon-only links with no accessible name (article thumbnails, partner logos).
- Autoplay video with only a tiny pause button.
- Low-contrast partner logos and greyed text.

## What the redesigns fix (all three)
- One clear message + one primary action ("Get notified for 2027") and a secondary ("Explore events").
- Normal-case headings, real hierarchy, readable body text (16–18 px, 1.6 line height).
- Real image content everywhere, no pinned scroll, no empty space that looks broken.
- Every event gets the same structure: name, partner, place, distances/format, link.
- Semantic headings, alt text, labelled links, visible focus, `prefers-reduced-motion` respected, video pause control.

## Media note
The site sits behind Akamai bot protection: scripted downloads return 403 "Access Denied", so I did not download the files. The designs load the official images and video directly from dubaifitnesschallenge.com, the same way a browser does. To make them fully offline, save each file from the browser into `assets/` and change the URLs.
