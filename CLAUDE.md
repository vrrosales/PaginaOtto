## Project
Spanish educational kids site for "Otto y su maleta" picture book.
Static HTML/CSS/JS — no build step, no bundler, no package manager.
Deployed on Vercel as static site.

## Dev
- Open index.html locally or run any static server
- No install/build commands needed
- Vercel auto-deploys from main branch

## Architecture
```
/index.html              → Landing page (hero + book info)
/aventuras/index.html    → Game hub (grid of game cards)
/aventuras/<game>/       → Each mini-game:
  ├── index.html          - Game page shell
  ├── config.js           - Level data, items, difficulty
  ├── game.js             - Core game logic
  └── audio.js            - Sound/music management
/aventuras/aventuras.css → Shared hub styles
/aventuras/game-navbar.css → Shared in-game navbar
/assets/game/             → Game images/sprites
```

## Games (aventuras/)
11 mini-games: letras, contar, cuento, emociones, maleta, amigos,
animales, formas, naturaleza, silabas, trazar.
Target age: 2-6 years. All content in Spanish.

## Game Pattern
Each game follows same structure: config.js defines levels/items,
game.js has logic (some use Kaplay engine), audio.js handles sounds.
HTML loads scripts via `<script>` tags — no modules/imports.
Use `var` not `let/const` for consistency with existing code.

## Style
- CSS custom properties defined in :root (--sky-1, --cream, --ink, etc.)
- Fonts: Fredoka (headings), Nunito (body)
- Design: warm, playful, child-friendly palette
- All UI text in Spanish

## Gotchas
- No .gitignore — .DS_Store files tracked accidentally
- No package.json — don't try npm/yarn commands
- Games use global vars (GAME_CONFIG, audioManager) via script order
- Kaplay engine loaded via CDN in some games
