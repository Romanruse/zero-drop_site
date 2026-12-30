# ZERO site

The live files are in `site/`. There is no build step: the host serves that folder as it is.

- `site/config.js`: the Kit form number and Roman's own stunt clips (put the files in `site/clips/`, at most 25 MiB each).
- `site/index.html`, `site/privacy.html`, `site/404.html`: edit these directly.
- After changing classes, rebuild the styles from the repo root:
  `npx tailwindcss@3.4.19 -c site-src/tailwind.config.js -i site-src/style.css -o site/style.css --minify`
- When the domain is bought, replace `https://romanruse.github.io/zero-drop_site/site/` in the three pages with it.

Hosting: Cloudflare Workers, connected to this repository. `wrangler.jsonc` tells it to publish `site/`, so the dashboard needs no build command.
To add the domain, put `"routes": [{ "pattern": "DOMAIN", "custom_domain": true }]` in `wrangler.jsonc`.
