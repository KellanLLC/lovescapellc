# Lovescape LLC

Marketing site for Lovescape LLC, an owner-run landscaping and lawn service
covering Palmetto Bay, Pinecrest, Cutler Bay and greater Miami. Commercial and
residential, free estimates.

**Antonio Iglesias · 305.515.0985 · [@lovescapellc](https://www.instagram.com/lovescapellc)**

## Stack

Static HTML, CSS and vanilla JavaScript. No build step, no dependencies, no
framework. Serve the folder:

```bash
python -m http.server 8792
```

| File | Purpose |
| --- | --- |
| `index.html` | All markup, plus the icon sprite at the foot of the document |
| `styles.css` | Design tokens and every style rule |
| `main.js` | Interaction layer |
| `assets/` | Hero still and video, work photos, logo, favicon, webfonts |
| `content/` | Original source material from the client, untouched |

## Design

The palette is sampled straight off the company logo: `#154B29` for the wordmark
green and `#4F8C0D` for the leaf in the mark. The page ground is a pale green-tinted
white (`#F4F5EE`) with a limestone second surface (`#E8E9DE`), and a warm
green-black (`#0E3320`) carries the marquee, the About section, the contact panel
and the footer. Every fill is flat. The one soft transition on the page is the
hero's legibility scrim, which resolves into the dark marquee band below it
rather than stopping at a seam.

Display type is **Sentient** (Fontshare, self-hosted from `assets/f/`, licence
included). Body and UI text is a system font stack. Sentient's italic carries the
one accented word in the headline, which is the whole idea of the brand.

Icons are **Material Symbols Rounded**, fill weight (Apache 2.0), inlined as an
SVG sprite at the foot of `index.html` so there is no icon font and no network
call. They were chosen for naming the work exactly rather than for style:
`grass`, `content_cut`, `local_florist`, `park`, `agriculture`, `cottage`.

One gotcha worth knowing if you add more: Material ships its art in a
`0 -960 960 960` box. A `<use>` element defaults to a rect at `(0,0)` sized
100%, which with that negative min-y lands completely outside the viewBox and
paints nothing at all. Every symbol here is wrapped in
`<g transform="translate(0,960)">` and given a plain `0 0 960 960` viewBox so
`<use>` resolves it.

The signature is the company's own material: one of their finished properties
owns the fold, ten of their own photographs carry the middle of the page,
and the About section is proof rather than copy, showing their actual trailer
with the phone number painted on it. Nothing about a customer, a review, a rating
or a year in business is claimed anywhere, because none of that was in the source
material.

The services and the work gallery are both horizontal rails. Each service card
carries a real photograph of that job behind it, so the list of what they do and
the proof that they do it are the same object.

## Behaviour

- **Hero** runs the video on narrow screens only. The clip was shot vertically on
  a phone and stretched across a desktop it just looks soft, so from 900px up the
  page shows `hero-wide.jpg` instead and never downloads the video at all. On
  mobile the clip loops seamlessly (the tail is crossfaded back onto the head in
  the encode, so there is no jump cut), pauses once scrolled past, and fades in
  over the poster still.
- **Rails** for services and work. Cards are duplicated in the markup and
  `scrollLeft` is normalised around the halfway point, so each rail drifts
  forever in either direction with no visible seam. Cards scale and fade by
  distance from centre, and the dots track position and can be swiped past.
- **Marquee** of service areas drifts continuously.
- **Lightbox** opens from any work photo. Arrow keys, Escape, swipe, focus
  trapped inside and returned to the opening tile on close.
- **Mobile menu** slides down, closes on link, backdrop or Escape.
- **Footer wordmark** is measured at runtime and tracked out until the final
  letter lands exactly on the right gutter, then dropped so its baseline sits
  4px off the bottom edge of the page.
- **Estimate form** validates the two required fields, then swaps to a
  confirmation panel.

### Accessibility and motion

Content is visible by default and nothing is ever gated on an animation
completing. The only entrance effect is a 16px translate that JavaScript arms and
releases, with a 2.5s failsafe, so a stranded block is still fully readable
rather than invisible. `prefers-reduced-motion` disables the marquee, the hero
video and the entrance shifts. There is a skip link, focus rings tuned per
background, and photos that fail to load are hidden rather than left as broken
icons while their captions still read.

## Media

Source photos came in at 220–570 KB each and the three source videos at 2.7–8.6 MB.
Everything was re-encoded with ffmpeg: Lanczos scaling and metadata stripped.

| | Size | Weight |
| --- | --- | --- |
| Work photos | 1400px long edge | 215–470 KB |
| `hero-wide.jpg` (desktop hero) | 2200×1254 | 525 KB |
| `hero.mp4` (H.264, silent, faststart, mobile only) | 1080×1920, 8.8s loop | 3.7 MB |
| `hero.jpg` (mobile poster, frame 0 of the encode) | 1080×1920 | 220 KB |
| `svc-clearing.jpg` (from their own clearing video) | 1080×1920 | 254 KB |

Total `assets/` is 8.3 MB, of which the video is 3.7 MB and only mobile fetches
it. To replace a photo, drop a new file over the same filename in `assets/` and
the markup picks it up, since it references them by name.

## Before this goes live

- **Point the form at a real endpoint.** It currently validates and shows the
  confirmation panel client-side and sends nothing. `form()` in `main.js` is
  where the POST goes.
- Set the canonical URL and `og:image` to the production domain.
- Confirm the service list and copy with Antonio. The six services were derived
  from the Instagram captions in `content/info.txt` and from the photographs;
  they are accurate to what is shown, but he may want them named differently.
- Consider adding business hours and an email address to the contact panel. Both
  were absent from the source material, so neither is claimed on the page.
