# weddinginvite

Animated Nikkah invitation for Shana Binu & Mohammed Ansib — 24 December 2026.

Mobile-first, built with plain HTML/CSS and GSAP (ScrollTrigger).

## Sections
1. **Cover** – wax-seal doors that swing open, falling petals
2. **Bismillah & names** – calligraphy reveal, handwritten names
3. **Nikkah certificate** – dua, blessing, scratch-to-reveal date, couple illustration
4. **Save the date** – live countdown, event details, add-to-calendar, RSVP

## Editing details
Open `script.js` and fill in the `CONFIG` block at the top (time, venue, map link, WhatsApp number for RSVP).

## Deploy
Static site — no build step. Deploy the folder as-is (Vercel, Netlify or GitHub Pages).
After deploying, set `og:image` in `index.html` to the full `https://` URL of `assets/og.jpg` so WhatsApp shows the preview.
