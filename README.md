# Folio public website

Static information site for the Folio Android app. It contains the home page, privacy policy, Terms of Use, support guide, data-deletion instructions, security overview and site update log. It uses local HTML, CSS and JavaScript only; there are no analytics scripts, cookies, external fonts or contact-form services.

## Preview locally

Open `index.html` in a browser, or run a small static server from this directory:

```powershell
py -m http.server 8000
```

Then open `http://localhost:8000`.

## Publish with GitHub Pages

1. Create a **public** GitHub repository named `folio-website` under the Folio developer account.
2. Put the contents of this directory at the repository root, commit them to `main`, and push.
3. In repository **Settings → Pages**, choose **GitHub Actions** as the build and deployment source.
4. Wait for the `Deploy Folio website to GitHub Pages` workflow to finish. The project site URL will be `https://mdwasiullah.github.io/Folio/`.
5. Check the home page, privacy page and every footer link over HTTPS. Add that public home page and policy URL to Google OAuth branding only after the published links work.

## Publish with Vercel

1. Import the `folio-website` GitHub repository into the Vercel account.
2. Keep this as a static deployment: no framework, build command or install command is required; use the repository root as the output directory.
3. Deploy and verify `/`, `/privacy/`, `/terms/`, `/support/`, `/security/` and `/data-deletion/` over HTTPS.
4. Check Vercel's current plan terms before deployment. Vercel's Hobby plan is limited to personal, non-commercial use; choose an eligible plan if Folio's distribution or use is commercial.

GitHub Pages and Vercel default hostnames can serve the site publicly, but a shared `github.io` or `vercel.app` hostname is not a domain owned by the developer. Google OAuth brand verification may require a verified custom domain. Do not describe OAuth branding as approved until Google confirms it.

The included workflow deploys this repository root. It intentionally does not contain the Android app or APK.

## Before publishing

- Confirm the developer/support contact path. The current pages link to the developer's public GitHub profile; a dedicated privacy/support email is preferable for privacy requests and Google OAuth branding.
- Review the privacy policy against the exact release build, merged manifest, dependency tree and observed network traffic.
- Confirm that the current account, scanner, backup, vault and permission behavior still matches the text.
- Add genuine Folio screenshots only after removing names, email addresses, real file names, notifications and other personal content.
- Have the privacy notice reviewed for the locations and audiences where Folio will be distributed. This site does not certify legal compliance.

## Site structure

```text
index.html
privacy/index.html
terms/index.html
support/index.html
data-deletion/index.html
security/index.html
updates/index.html
assets/site.css
assets/site.js
.github/workflows/pages.yml
vercel.json
```
