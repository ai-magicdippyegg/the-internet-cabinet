# The Internet Cabinet

A sprawling collection of tiny games, web experiments, oddities, and useful nonsense.

## What's inside

- Responsive landing page with nine departments and a growing directory
- Four browser games: Number Goblin, Rock Paper Scissors, Clicknasium, and Pattern Keeper
- Workshop tools: excuse generator, colour lab, imaginary unit converter, timer, simulated terminal, and acronym maker
- 20 × 20 pixel-art editor with PNG export
- Field notes and curiosities
- Internet Museum: a filterable timeline of web history
- Observatory: live clocks for Melbourne, London, New York, and Tokyo, plus year progress
- Attic archive with filterable objects and a five-key scavenger hunt
- Local-only guestbook, day/night theme, and responsive navigation

## Run locally

No build step or dependencies are needed. Open `index.html` in a browser, or run a local static server:

```sh
python -m http.server 8000
```

Then visit http://localhost:8000.

## GitHub Pages

This repository is published from the root of the `gh-pages` branch.

## Privacy and technology

Everything is static HTML, CSS, and JavaScript. There is no backend, analytics, tracking, or account system. The guestbook, colour theme, visit counter, and hidden-key progress use browser local storage and are not shared between visitors.

Google Fonts are an optional external font source; system fallbacks are provided.
