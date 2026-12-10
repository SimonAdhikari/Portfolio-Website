# Simon Adhikari — Portfolio

Portfolio website for [simonadhikari.com.np](https://simonadhikari.com.np):
plain HTML, CSS and JavaScript. No build step.

## Run locally

```powershell
python -m http.server 8000
# open http://localhost:8000
```

Or just open `index.html` in a browser (paths are relative).

## Deploy

Any static host works — the repo root is the site root.

- **Vercel:** import the repo, framework preset "Other", no build command.
- **GitHub Pages:** Settings → Pages → deploy from `master` root.
- **Custom domain:** point `simonadhikari.com.np` DNS at the host, then add the
  domain in the host dashboard.

## Content to review before publishing

- The contact form opens the visitor's email app (`mailto:` — no backend).
  Swap in a form service (Formspree etc.) later if wanted.
- Project cards link to the GitHub profile; point each card at its repo when
  those repos are public.
