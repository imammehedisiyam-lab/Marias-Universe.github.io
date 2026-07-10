# Marias-Universe.github.io

A cinematic, single-purpose digital gift site — a starry 3D-feeling galaxy, an interactive gift box, a typed letter, a memory gallery, and a soft finale. Pure HTML/CSS/JS, no build step, no backend.

## Files

```
marias-universe/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── images/        6 placeholder gallery images (memory1–6.svg)
│   └── audio/          put your music.mp3 here
└── README.md
```

## Customize it

1. **The letter** — open `js/script.js`, find the `LETTER` constant near the top of section 7, and rewrite it in your own words. Keep blank lines where you want paragraph breaks.
2. **Photos** — replace `assets/images/memory1.svg` … `memory6.svg` with real photos. Keep the same filenames, or update the `src` paths in `index.html` under `#gallery`. Square images (roughly 800×800px) work best. Update the `<figcaption>` text under each photo too.
3. **Music** — drop an instrumental MP3 at `assets/audio/music.mp3` (royalty-free instrumental tracks work well — check sites like Pixabay Music or YouTube Audio Library for tracks you're free to use). If no file is present, the music button will simply say "add music.mp3" when clicked — everything else keeps working.
4. **Names / signature** — search `index.html` for "Maria" and "Siyam" and swap in whatever names you like. The closing line lives in the `.finale-section`.
5. **Colors** — all colors are defined once at the top of `css/style.css` under `:root`. Change `--gold`, `--rose`, `--ice`, etc. to retheme the whole site.

## Host it on GitHub Pages

1. Create a new GitHub repository (e.g. `marias-universe`).
2. Upload everything inside this `marias-universe` folder to the root of that repository (so `index.html` sits at the repo root, not inside a subfolder).
3. In the repo, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to `Deploy from a branch`, choose the `main` branch and the `/ (root)` folder, then save.
5. Wait a minute or two — GitHub will give you a live URL like `https://yourusername.github.io/marias-universe/`.

That's it — share the link.

## Notes

- Everything is self-contained; the only external calls are to Google Fonts. If you'd rather have zero external requests, download the fonts and self-host them, then update the `<link>` tags in `index.html`.
- The site respects `prefers-reduced-motion` and keeps visible keyboard focus states throughout.
- Tested layout breakpoints for mobile, tablet, and desktop widths.
- 
