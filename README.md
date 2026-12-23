# Graphic Designer Portfolio — HTML / CSS / JS template

A one-page portfolio for graphic designers, built with plain HTML, CSS and JavaScript. It needs no frameworks, no build step and no libraries.

The page works like a design app:
- rulers, a cursor that shows X/Y coordinates, and a 12-column layout grid (press **G**)
- vector shapes you can drag
- a logo that builds itself as you scroll, from sketch to mockups

All images, names and text are **placeholders**. Replace them with your own.

> Looking for a video editor portfolio? See the sister template: [video-editor-portfolio-template](https://github.com/A-Santhosh-Hub/video-editor-portfolio-template).

## Features

- **Preloader**: four CMYK ink plates slide into register.
- **Hero**:
  - variable-font letters that get thinner and change colour near the mouse, and ripple on their own when the mouse is still
  - floating Bauhaus shapes you can drag, with parallax
  - a pen-tool curve that draws itself, with anchor points and handles
- **Crossed marquee bands**: they speed up and lean with how fast you scroll.
- **From sketch to brand**: a pinned scroll scene in a design-app window. A logo goes through sketch → construction grid → vector paths → colour → mockups (business card, phone, tote bag, poster). Tools, steps and layers highlight as you go.
- **Work grid**:
  - category filters
  - wipe-in reveals
  - a duotone image and RGB-split title on hover
  - a project slideshow with arrows, dots, keyboard and swipe
- **Poster slides**: a horizontal, pinned 3D carousel.
- **Statement**: words fill with colour as you scroll, with highlighter marks and little shapes. Behind them, a vector blob morphs: circle → star → squircle → flower → blob.
- **About**:
  - a halftone duotone photo with crop marks
  - count-up stats, experience and education
  - toolkit "swatch" cards
- **Services**: icons draw themselves, and a colour fill starts from wherever the mouse enters.
- **Palette lab**:
  - press Space to generate colour palettes
  - lock the colours you like and click to copy a hex code
  - "Paint the site" applies the palette to the whole page
- **Contact**: particle text that scatters around the mouse and bursts when clicked.
- **4 colour themes** in the nav: Bauhaus, Neon, Earth, Mono.
- Responsive layout that respects `prefers-reduced-motion`.
- SEO and share preview tags (Open Graph, Twitter card, JSON-LD).

## Quick start

```bash
cd graphic-designer-template
python -m http.server 8000
```
Then open http://localhost:8000. Opening `index.html` directly also works.

## Make it yours

| What | Where |
| --- | --- |
| Name, intro, about text, experience, education, stats | `index.html` (search for `Your Name`, `Company Name`, `✏️ EDIT`) |
| Initials in the preloader and logo | `index.html`: the `.plates` letters and `.nav__logo` |
| Projects, categories, posters, client names | `js/data.js` |
| Project images | `assets/work/` (4:3, about 1200×900; the first image is the cover) |
| Posters | `assets/posters/` (3:4, about 900×1200) |
| Your photo | `assets/img/profile.webp` (portrait, about 900×1100; shown as a halftone duotone) |
| Share image (WhatsApp, LinkedIn…) | `assets/img/og-image.jpg` (1200×630) |
| Resume | `assets/resume.pdf` |
| Email, WhatsApp, social links | the contact section of `index.html` |
| Particle text | `data-text="LET’S TALK"` on the contact canvas |
| Default colours and fonts | CSS variables at the top of `css/style.css` (`--c1`, `--c2`, `--c3`) and the `THEMES` list in `js/main.js` |
| Logo in "From sketch to brand" | the `<symbol id="markFinal">` and the paths in the `.mark` SVG in `index.html` |

### Tips

- Keep project images under about 300 KB each. WebP at 75–80% quality works well.
- A card's `span` in `data.js` sets how wide it is out of 12 columns, and `offset` pushes it down for a staggered, editorial layout.
- After publishing, change `og:image` and `twitter:image` to the **full** address of the image, for example `https://your-site.netlify.app/assets/img/og-image.jpg`. Share previews need it.

## Deploy

Any static host works:
- **Netlify Drop**: drag the folder onto https://app.netlify.com/drop
- **GitHub Pages**: Settings → Pages → deploy from the `main` branch, root folder
- Vercel and Cloudflare Pages work too.

## Credits

- Fonts from [Google Fonts](https://fonts.google.com/) (SIL Open Font License): Bricolage Grotesque, Instrument Serif and Space Mono.
- Adobe, Figma and Blender names are trademarks of their owners. The "Ps / Ai / Id…" chips are plain styled text, used only to name skills.
- All placeholder artwork is generated, and all code was written from scratch for this template.

## License

[MIT](LICENSE). You are free to use this for your own portfolio, change it and share it.
