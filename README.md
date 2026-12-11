# Simon Adhikari — Portfolio

Personal portfolio website of **Simon Adhikari**, Cyber Security & Network Technology student based in Kathmandu, Nepal.

Live at [simonadhikari.com.np](https://simonadhikari.com.np)

## Tech Stack

<p>
  <img src="https://skillicons.dev/icons?i=html,css,js" alt="HTML5, CSS3, JavaScript" />
</p>

Plain HTML, CSS, and JavaScript. No frameworks, no build step, nothing to install.

## Features

- Responsive layout — sticky sidebar on desktop, top bar with hamburger menu on mobile
- Light/dark theme toggle, saved to local storage, defaults to OS preference
- Scroll-spy navigation, scroll-reveal animations, back-to-top button
- Confirmation dialog before any external link opens
- Contact form with per-field validation (opens the visitor's email app — no backend)
- Accessible by default: semantic HTML, visible focus states, reduced-motion support

## Run Locally

```bash
git clone https://github.com/SimonAdhikari/My-Portfolio.git
cd My-Portfolio
python -m http.server 8000
```

Open http://localhost:8000 in your browser. With Node.js instead: `npx serve .`

Or simply open `index.html` in a browser — all paths are relative.

## Project Structure

```
.
├── index.html   # Page structure and content (includes inline SVG icon sprite)
├── style.css    # All styles: theme tokens, layout, components, responsive rules
├── script.js    # Theme, navigation, scroll-spy, dialogs, form validation
└── assets/      # Profile photo in responsive sizes, favicon
```

<details>
<summary><strong>Deployment (click to expand)</strong></summary>

The repo root is the site root — any static host works, no build command needed.

- **Cloudflare Pages:** connect the repo → framework preset "None", build command empty, output directory `/`
- **Netlify:** import the repo → build command empty, publish directory `.`
- **Vercel:** import the repo → framework preset "Other", no build command
- **GitHub Pages:** Settings → Pages → deploy from `master` root
- **Custom domain:** point `simonadhikari.com.np` DNS at the host, then add the domain in the host dashboard

</details>

## Credits

Built by [Bisu Ghalan](https://bisu.com.np) for **Simon Adhikari**, including deployment.

Icons: Font Awesome and Simple Icons, inlined as an SVG sprite. Font: Inter (variable, OFL), self-hosted subsets in `assets/fonts/`.

## Contact

- Email: [adhikarisimon8000@gmail.com](mailto:adhikarisimon8000@gmail.com)
- GitHub: [github.com/SimonAdhikari](https://github.com/SimonAdhikari)
- LinkedIn: [linkedin.com/in/simon-adhikari-8103a2275](https://www.linkedin.com/in/simon-adhikari-8103a2275/)
