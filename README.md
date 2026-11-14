# Geoffrey Nash Erestain - Portfolio

React + Vite portfolio with an interactive ID badge, portrait reveal, featured projects, Spotify playlist, and a contact form that opens an email draft.

## Local development

Use Node.js 22.12 or later.

```powershell
npm.cmd ci
npm.cmd run dev -- --configLoader runner
```

Production build:

```powershell
npm.cmd run build -- --configLoader runner
```

## GitHub

Create an empty GitHub repository without generating a README, license, or .gitignore. If Git has not already been initialized in this folder:

```powershell
git init -b main
git add .
git commit -m "Initial portfolio"
```

Connect it using your actual GitHub repository URL, then push:

```powershell
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Complete GitHub authentication if prompted. Dependencies, build output, preview logs, and local environment files are excluded by .gitignore.

## Vercel

1. Sign in to Vercel with GitHub.
2. Choose Add New > Project, then import this repository.
3. Keep the root directory at the repository root. The included vercel.json configures Vite, `npm run build`, and the `dist` output directory.
4. Deploy. Vercel supplies an HTTPS URL; later pushes to the production branch trigger new deployments.

No environment variables are required for the current portfolio. The contact form opens the visitor's email application; it does not send mail through a backend. Spotify playback follows Spotify's embed behavior.

## Content

- `src/content.js`: projects, skills, contact links, education, experience, and playlist.
- `src/styles.css`: theme and responsive styling.
- `src/WorkSection.jsx`: featured LearnMatch project and filters.
- `src/ContactSection.jsx`: contact form and social links.
- `public/images/`: portraits, logos, and their source notes.

References: https://vite.dev/guide/static-deploy#vercel and https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github
