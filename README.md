# IdeaRoute Films — You Dream It, We Film It

Static site for [idearoutefilms.com](https://idearoutefilms.com), served by GitHub Pages.

## Structure

```
index.html              page markup (sections in order: hero, intro, clients, work, figures, services, studio, Sri Lanka, contact)
assets/css/main.css     all styles
assets/js/data.js       CONTENT: films, services, partner logos  ← edit this to add work
assets/js/main.js       interactions and motion
assets/js/vendor/       Lenis (smooth scroll), GSAP + ScrollTrigger + SplitText
assets/partners/        client logos (.webp)
assets/videos/          hero loop (reel-hero-720.mp4) and full showreel
pages/                  private pitch decks (not linked from the site)
```

## Adding a film

Open `assets/js/data.js` and add a line to `work`:

```js
{ id: 'YOUTUBE_ID', cat: 'tvc', title: 'Film title', client: 'Client name' },
```

`cat` is one of `tvc`, `music`, `corporate`, `reel`. The list, filters, counts and player update automatically.

## Adding a client logo

Save a transparent logo as `assets/partners/Name.webp` and add `'Name'` to `partners` in `data.js`.

## Publishing changes

GitHub Pages caches files for about 10 minutes. After editing `main.css`, `data.js` or `main.js`, bump the `?v=` number on their links in `index.html` so visitors get the new version straight away.
