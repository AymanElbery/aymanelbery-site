# aymanelbery-site

Source code for [aymanelbery.com](https://aymanelbery.com), the personal career site of Ayman Elbery.

One static page (Arabic/English, light/dark theme) with two extras:

- a recruiter chat widget backed by Cloudflare Workers AI (`POST /api/chat`)
- an interactive terminal (always black, macOS Terminal style)

## Repo structure

| Path | What it is |
| --- | --- |
| `index.html` | All site markup, and the source of truth for the chat knowledge base. Styles and scripts are linked, not inline. `js/theme.js` is loaded in `<head>` without `defer`/`async`: it must run before first paint to avoid a theme flash. |
| `css/style.css` | Site styles. |
| `css/widget.css` | Chat widget styles. |
| `css/terminal.css` | Terminal styles. Fixed colors only, no theme variables, so the terminal stays black in both page themes. |
| `css/fonts/` | `jfflat.woff`, `sanslat.woff`, the two site fonts, referenced with `url(fonts/...)`. |
| `js/main.js` | Language toggle (Arabic/English) and the achievements before/after animation. |
| `js/widget.js` | Chat widget logic. |
| `js/terminal.js` | Terminal logic: commands, history, completion. |
| `assets/` | `favicon.png`, `logo.png`. |
| `Ayman_Elbery_CV.pdf`, `Ayman_Elbery_CV.docx` | CV downloads linked from the site. |
| `og-image-v4.jpg` | Social preview image (current; v2 and v3 are kept for links already shared). A new image gets a new file name, because platforms cache previews by URL. |
| `_worker.js` | Cloudflare Pages advanced-mode worker. Handles `POST /api/chat`; every other request goes to static assets. Generated, see "Rebuilding the chatbot files". |
| `_routes.json` | Limits the worker to `/api/*`. Generated. |
| `chatbot-build/` | The generator for the chatbot's derived files. Dev tooling, not deployed. |

## Recruiter chat

- Floating "Ask about Ayman" button in the bottom corner. Follows the page language and theme.
- `POST /api/chat` with `{"q": "...", "lang": "ar|en"}` returns `{answer, sources: [{n, label, href}]}`.
- Retrieval over 17 bilingual passages (overview, 6 achievements, 5 jobs, skills, CV skills list, education/certs/languages, contact, CV), built only from the site text and the CV.
- Model: Workers AI `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, fallback `@cf/meta/llama-3.1-8b-instruct`. The prompt allows answers only from the passages, with `[n]` citations, otherwise `NO_INFO`, which becomes "I don't have that information" plus the public email.
- Salary and private-data questions are caught by a regex before the model and get the same fallback.
- Same-origin check, 300 character cap, 10 requests per minute per IP (best effort, in memory), plain-text output.
- If Workers AI fails or the free daily allowance runs out, the chat shows an "unavailable, see the CV" message.
- No secrets in this repo. The worker has no keys; it only uses the `AI` binding.

## Interactive terminal

- Open with the `>_` button in the bottom corner or the `` ` `` key. Close with Esc, the red dot, or `exit`.
- Commands: `help`, `whoami`, `projects [--filter <tag>]`, `experience`, `skills`, `education`, `contact`, `clear`, `exit`. Up/Down browse history, Tab completes.
- Answers are read from the page itself (the `data-ar` / `data-en` text of the hero, achievements, experience, skills, education and contact sections), so there is one source of content. Output follows the page language.
- Always black like the macOS Terminal; deliberately ignores the light/dark theme. Full-width panel, 916px tall, clamped to the viewport height on shorter screens.

## Editing

1. Page text and markup: edit `index.html`. Bilingual text lives in `data-ar` / `data-en` attribute pairs; keep both sides in sync.
2. Styles and behavior: `css/`, `js/`. The terminal is entirely `js/terminal.js` + `css/terminal.css`; `index.html` only links them.
3. After any change to page text or `chatbot-build/worker.tpl.js`: rebuild the chatbot files (below) and commit the regenerated files together with the source change.

To preview locally, serve the folder with any static server (`python3 -m http.server`). Everything works locally except `/api/chat`, which only exists on Cloudflare.

## Rebuilding the chatbot files

`index.html` is the source of truth. Run from anywhere:

```
python3 chatbot-build/build.py
```

It regenerates:

- `chatbot-build/kb.json`: the 17 knowledge-base passages, extracted from the page text plus CV facts kept inline in `build.py`.
- `_worker.js`: `worker.tpl.js` with `__KB__` replaced by the passages.
- `_routes.json`: the fixed `/api/*` route map.

With no source changes the output is byte-identical to the committed files. After an edit, review the `kb.json` diff before committing. The extraction is whitespace-sensitive: reformatting markup in `index.html` can change the passages.

## Deploy to Cloudflare Pages

Every push to `main` deploys automatically: [.github/workflows/deploy.yml](.github/workflows/deploy.yml) runs the tests, copies the site files into `dist/` and runs `wrangler pages deploy` to the `aymanelbery` project. It needs the repo secrets `CLOUDFLARE_API_TOKEN` (permission: Account, Cloudflare Pages, Edit) and `CLOUDFLARE_ACCOUNT_ID`. To deploy without a push: GitHub, Actions, Deploy to Cloudflare Pages, Run workflow. The manual upload below still works as a fallback. When adding a new root-level file the site serves, add it to the copy step in the workflow.

### What to upload

A zip of the site files only (16 files): `index.html`, `css/` (including `css/fonts/`), `js/`, `assets/`, `_worker.js`, `_routes.json`, `Ayman_Elbery_CV.pdf`, `Ayman_Elbery_CV.docx`, `og-image-v2.jpg`. Do not include `README.md`, `chatbot-build/`, or `.git`. The zip's paths must start at the folder root (`index.html` at the top of the zip, not inside a subfolder), and `css/`, `js/`, `assets/` must keep their subfolders.

```
cd aymanelbery-site
zip -r ../site.zip index.html css js assets _worker.js _routes.json \
  Ayman_Elbery_CV.pdf Ayman_Elbery_CV.docx og-image-v2.jpg
```

`_worker.js` and `_routes.json` must stay at the root of the upload. A `/functions` folder does not run on dashboard uploads.

### Steps

1. Cloudflare dashboard, Workers & Pages, project `aymanelbery`, Deployments, Create deployment.
2. Upload `site.zip` (drag and drop or the file picker). The dashboard accepts one zip and unpacks it. Wait for the "16/16 files uploaded" confirmation.
3. Environment: Production, then Deploy site.
4. Wait for the deployment to finish (Success). The new deployment becomes Production.

### One-time setup: Workers AI binding

Already configured, only needed once per project: Settings, Bindings, Add, Workers AI. Variable name exactly `AI`, enabled for Production. The worker reads `env.AI`; without this binding `/api/chat` fails.

### Verify after every deploy

- <https://aymanelbery.com> loads styled, in both languages and both themes.
- Chat works: `POST https://aymanelbery.com/api/chat` with `{"q": "What did Ayman build with Keycloak?", "lang": "en"}` returns an answer with `[n]` citations and sources.
- The terminal opens (button or `` ` ``), runs `whoami`, closes with the red dot.
- Static files return 200: `/css/style.css`, `/css/fonts/jfflat.woff`, `/css/terminal.css`, `/js/terminal.js`, `/assets/logo.png`, `/Ayman_Elbery_CV.pdf`, `/og-image-v4.jpg`.
- The CV download links work.

### Rollback

Dashboard, Workers & Pages, `aymanelbery`, Deployments: open the three-dot menu on a previous production deployment and choose "Rollback to this deployment", then confirm. Any successful production deployment that has not been deleted is a valid target (deployments older than 30 days are deleted, except the 100 most recent and the current production one; preview deployments cannot be rollback targets). Docs: <https://developers.cloudflare.com/pages/configuration/rollbacks/>

## Troubleshooting

- **The site loads unstyled.** The upload lost the folder structure: `css/`, `js/`, `assets/` were flattened or the zip contained a wrapping folder. Rebuild the zip as shown above and redeploy, or roll back.
- **Chat answers "unavailable" or `/api/chat` errors.** The Workers AI binding is missing or not named exactly `AI`. Check Settings, Bindings.
- **The worker is ignored (all requests static).** `_worker.js` and `_routes.json` were not at the root of the upload.
- **Uploaded file names have a numeric prefix like `3-Ayman_Elbery_CV.pdf`.** This happens when files are staged through an automated browser. Strip the prefix with the regex `^\d+-` (not `^\d-`, which breaks at 10 or more files) before deploying. Manual uploads do not need this.
- **Theme flash on load.** `js/theme.js` must stay the first script in `<head>`, without `defer` or `async`.
- **`build.py` output changed unexpectedly.** The extraction is whitespace-sensitive. Review the `kb.json` diff; either keep the markup change and commit the new passages, or restore the markup.

## Note: `_worker.js` is reconstructed

The original project files were not kept. `index.html` (later split into `css/`, `js/` and `assets/`), the CV files and the og image here are copies of what is served live. `_worker.js`, `_routes.json` and `chatbot-build/` were regenerated from the build scripts recorded when the chat was created. The deployed worker cannot be downloaded from Cloudflare, so a byte-for-byte match against it is not possible; the reconstruction has the same size as the deployed worker (26,505 bytes) and `build.py` reproduces the committed `_worker.js` exactly. Check the live chat after any redeploy.
