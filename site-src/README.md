# ZERO site

The live files are in `site/`. There is no build step: the host serves that folder as it is.

- `site/config.js`: the Kit form number and Roman's own stunt clips (put the files in `site/clips/`, under 25 MB each).
- `site/index.html`, `site/privacy.html`, `site/404.html`: edit these directly.
- After changing classes, rebuild the styles from the repo root:
  `npx tailwindcss@3.4.19 -c site-src/tailwind.config.js -i site-src/style.css -o site/style.css --minify`
- When the domain is bought, replace `https://romanruse.github.io/zero-drop_site/site/` in the three pages with it.

Cloudflare Pages settings: production branch `main`, no build command, build output directory `site`.
