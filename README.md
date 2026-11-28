# Folio public website

Static public information and legal pages for the Folio Android application. The source uses HTML, CSS and a small progressive-enhancement script. It has no analytics, advertising, cookies, external font service or third-party contact form.

## Preview and build

Run `node scripts/build-site.mjs` to create the deployment-ready `dist/` directory. Configuration is centralized in `site-config.json`: production URL, public support email and developer name. Generated pages receive canonical/social metadata, consistent navigation, a sitemap and a robots file. `dist/` is build output and is not committed.

For a local preview, run `py -m http.server 8000` from this directory and open `http://localhost:8000`.

## Vercel

The repository is configured for a static Vercel deployment. Import the repository, keep the Framework Preset as Other, and use the checked-in build command and `dist` output directory. The configured public URL is `https://folio-public-site.vercel.app/`. After pushing, confirm the Vercel deployment is Ready and check the root, legal pages, About, licenses, sitemap, and security response headers.

## GitHub Pages

The workflow builds the same source and publishes `dist/` to `https://mdwasiullah.github.io/Folio/`. GitHub Pages must be enabled once in repository settings:

1. Open **MDWASIULLAH/Folio → Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Save, then open **Actions → Deploy Folio website to GitHub Pages** and rerun the latest workflow if it did not start automatically.

The initial workflow failed because Pages was not enabled/configured for Actions. The workflow cannot change this repository setting using the default `GITHUB_TOKEN`; do not add a personal token to the repository. Relative site links are preserved so the Pages project subdirectory works. Canonical URLs intentionally point at the configured Vercel production URL.

## Accuracy and release review

The website describes behavior inspected in the Android source, but source inspection is not a substitute for checking the exact signed release APK and observed network behavior. Re-check account, scanner, backup, Private Folder, permissions and SDK behavior after meaningful app changes. The license page lists direct Gradle declarations and available notices; it does not claim a complete transitive-license inventory. Review legal wording with a qualified lawyer for each distribution market. This site does not certify legal compliance or Google OAuth verification.

Do not publish real user screenshots, names, email addresses, file names, PINs, tokens, private documents, signing keys or keystores. The GitHub Pages and Vercel hostnames are provider-owned shared hostnames; they are not custom domains owned by the developer.
