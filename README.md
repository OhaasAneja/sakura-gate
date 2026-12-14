# Kasauli Calling frontend

The trip homepage and Sakura Buddy game, with the first-screen game strip, the Game
navigation link, and the search metadata and sitemap for the existing production site.

## Preview

From this repository, run `python -m http.server 8080` and open
`http://localhost:8080/`. The homepage and game work on a static server. The
registration form is visible locally and uses the existing production backend for submissions.

## Apply to the existing Vercel project

1. In the production source repository, find the static directory serving
   `https://kasauli-site.vercel.app/`. Overlay the contents of this repository
   onto that directory. Place `index.html`, `game/`, `kasauli/`, `sakura.gif`,
   `robots.txt`, and `sitemap.xml` in the served root.
2. Keep the current Vercel project and its configuration, environment variables,
   `/api/kasauli/register`, admin routes, `/music/song.mp3`, and `/og-image.png`.
   This repository contains the frontend update only.
3. Verify the homepage, `/game/`, and `/sitemap.xml` on a deployment preview.
   Confirm **Count me in** opens `/#register` from both the homepage and the game finish.
   Deploy from the existing project so the production domain and registration stay intact.

The sitemap and canonical links use `kasauli-site.vercel.app` as requested.
Game and vendor attribution is recorded under `game/`.
