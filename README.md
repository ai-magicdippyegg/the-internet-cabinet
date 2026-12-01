# The Internet Cabinet

A sprawling collection of tiny games, web experiments, oddities, and useful nonsense.

## What's inside

- Eleven themed departments and a growing, room-by-room directory
- Four browser games: Number Goblin, Rock Paper Scissors, Clicknasium, and Pattern Keeper
- Workshop tools: excuse generator, colour lab, imaginary unit converter, timer, simulated terminal, and acronym maker
- 20 × 20 pixel-art editor with PNG export
- Field notes and curiosities
- Internet Museum: a filterable timeline of web history
- Observatory: live clocks for Melbourne, London, New York, and Tokyo, plus year progress
- Oddity dispenser: a rotating collection of bite-sized facts
- Desktop 98: a pretend desktop with a local notepad and a four-function calculator
- Attic archive with filterable objects and a five-key scavenger hunt
- Procedurally generated maze with keyboard and on-screen controls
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

Everything is static HTML, CSS, and JavaScript. There is no backend, analytics, tracking, or account system. The guestbook, colour theme, visit counter, hidden-key progress, Desktop 98 notes, and oddity counter use browser local storage and are not shared between visitors.

The desktop is a contained web toy: it cannot browse the computer, open real files, or run operating-system commands. The maze is generated in the browser each time a new one is requested.

Google Fonts are an optional external font source; system fallbacks are provided.
