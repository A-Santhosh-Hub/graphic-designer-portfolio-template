/* =====================================================================
   ✏️ YOUR CONTENT — edit this file to fill the Work, Posters and Clients sections.

   projects  → "Things I've made" grid + the project slideshow
     title   : project name
     cat     : one of the category keys below (used by the filter buttons)
     year    : year
     span    : how wide the card is on desktop, out of 12 columns (4 = narrow, 6 = half, 7–8 = wide)
     offset  : optional push-down in px, for an editorial staggered look
     role, tools, desc : shown in the slideshow
     images  : first image is the cover (4:3 works best); the rest appear in the slideshow

   posters   → horizontal poster slides (3:4 portrait images)
   clients   → names in the scrolling client strip
   ===================================================================== */
window.PORTFOLIO = {
  categories: [
    ["branding", "Branding"],
    ["poster", "Posters"],
    ["packaging", "Packaging"],
    ["social", "Social media"],
    ["illustration", "Illustration"],
  ],

  projects: [
    { title: "Project One", cat: "branding", year: 2026, span: 7, role: "Brand identity", tools: "Illustrator · Photoshop", desc: "A complete identity for a new brand: logo, colours, typography and a small guideline book. Replace this text with the story of your project.", images: ["assets/work/01.webp", "assets/work/01-2.webp", "assets/work/01-3.webp"] },
    { title: "Project Two", cat: "poster", year: 2026, span: 5, offset: 90, role: "Poster series", tools: "Illustrator · InDesign", desc: "A series of event posters built on one flexible grid.", images: ["assets/work/02.webp", "assets/work/02-2.webp", "assets/work/02-3.webp"] },
    { title: "Project Three", cat: "packaging", year: 2025, span: 5, role: "Packaging design", tools: "Illustrator · Blender", desc: "Boxes and labels for a product range, with 3D mockups.", images: ["assets/work/03.webp", "assets/work/03-2.webp", "assets/work/03-3.webp"] },
    { title: "Project Four", cat: "social", year: 2025, span: 7, offset: 60, role: "Social media kit", tools: "Figma · Photoshop", desc: "Post, story and carousel templates that keep a feed consistent.", images: ["assets/work/04.webp", "assets/work/04-2.webp", "assets/work/04-3.webp"] },
    { title: "Project Five", cat: "illustration", year: 2025, span: 4, role: "Illustration", tools: "Illustrator · Procreate", desc: "A set of editorial illustrations in a bold, geometric style.", images: ["assets/work/05.webp", "assets/work/05-2.webp", "assets/work/05-3.webp"] },
    { title: "Project Six", cat: "branding", year: 2024, span: 4, offset: 70, role: "Logo & stationery", tools: "Illustrator", desc: "Logo refresh and stationery for a small studio.", images: ["assets/work/06.webp", "assets/work/06-2.webp", "assets/work/06-3.webp"] },
    { title: "Project Seven", cat: "poster", year: 2024, span: 4, role: "Festival poster", tools: "Photoshop · Illustrator", desc: "A festival key visual adapted to posters, banners and tickets.", images: ["assets/work/07.webp", "assets/work/07-2.webp", "assets/work/07-3.webp"] },
    { title: "Project Eight", cat: "packaging", year: 2023, span: 6, role: "Label design", tools: "Illustrator · InDesign", desc: "A label system for a family of products.", images: ["assets/work/08.webp", "assets/work/08-2.webp", "assets/work/08-3.webp"] },
    { title: "Project Nine", cat: "social", year: 2023, span: 6, offset: 50, role: "Campaign visuals", tools: "Figma · After Effects", desc: "Static and animated visuals for a product launch campaign.", images: ["assets/work/09.webp", "assets/work/09-2.webp", "assets/work/09-3.webp"] },
  ],

  posters: [
    { title: "Poster 01", year: 2026, img: "assets/posters/01.webp" },
    { title: "Poster 02", year: 2026, img: "assets/posters/02.webp" },
    { title: "Poster 03", year: 2025, img: "assets/posters/03.webp" },
    { title: "Poster 04", year: 2025, img: "assets/posters/04.webp" },
    { title: "Poster 05", year: 2025, img: "assets/posters/05.webp" },
    { title: "Poster 06", year: 2024, img: "assets/posters/06.webp" },
    { title: "Poster 07", year: 2024, img: "assets/posters/07.webp" },
    { title: "Poster 08", year: 2023, img: "assets/posters/08.webp" },
  ],

  clients: ["Client One", "Client Two", "Client Three", "Client Four", "Client Five", "Client Six", "Client Seven", "Client Eight"],
};
