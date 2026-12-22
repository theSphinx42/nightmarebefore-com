# Nightmare Before AI — The Lost Holiday Cycle
Dependency-free static site rebuild aligned with Graveyard of Creation and Shards of the Force. Original soundtrack PNGs and legacy generated bundles remain in the repository; the build deploys optimized, local WebP artwork and dedicated static pages only.

## Update
Edit `src/films.json` to set public YouTube links, synopsis, runtime, and chapter order. Null links are intentionally not presented as public releases. The finale remains locked until a verified release link and editorial status update are ready. Spotify buttons perform clearly labeled album searches, not guessed direct album links.

## Build
```
npm run build
npm run check
```
Vercel publishes `dist/`. Historical /film/* URLs are preserved, and old /teaser/* URLs redirect to their corresponding chapter. The /teaser/prequel and /film/prequel routes redirect to the finale. All new artwork is locally hosted. Generated stylized backdrop is atmospheric promotional art, not a film still.
