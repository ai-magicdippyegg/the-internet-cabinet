# The Internet Cabinet

A ridiculously large collection of tiny games, web experiments, oddities, and useful nonsense.

## What's inside

- A responsive landing page with seven departments and a big directory
- Four small browser games: Number Goblin, Rock Paper Scissors, Clicknasium, and Pattern Keeper
- Workshop tools: excuse generator, colour lab, imaginary unit converter, timer, simulated terminal, and acronym maker
- A 20 × 20 pixel-art editor with PNG export
- Field notes and curiosities
- A local-only guestbook (entries stay in the visitor's browser)
- Day/night theme toggle and responsive navigation

## Run locally

No build step or dependencies are needed. Open `index.html` in a browser, or run a local static server:

```sh
python -m http.server 8000
```

Then visit http://localhost:8000.

## GitHub Pages

This repository is designed to be published from the root of the `gh-pages` branch.

In the repository's **Settings → Pages**, choose **Deploy from a branch**, select **gh-pages**, and choose **/(root)**. The site will then be published at the repository's GitHub Pages URL.

Everything is static. There is no backend, analytics, tracking, or account system. The guestbook uses browser local storage and is not shared between visitors.

## Technology

Plain HTML, CSS, and JavaScript. The Google Fonts import is optional; system fonts are used as fallbacks.
