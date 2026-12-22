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


## Public AI and crawler access

The published site is static HTML and permits crawling with robots.txt. Each release is generated from the same film metadata source for human pages, JSON-LD, the image sitemap, `/llms.txt`, `/llms-full.txt`, and `/catalog.json`. The last two supply full public film/credits/artwork metadata in plain text and JSON. Unconfirmed links remain null; Spotify search links are labeled as searches. Public crawl access is distinct from a copyright license. Run `npm run build && npm run check` after metadata changes.
