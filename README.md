# aymanelbery.pages.dev

Personal career site of Ayman Elbery (bilingual Arabic/English, light/dark theme) with a recruiter chat widget. Live: https://aymanelbery.pages.dev

## Structure

| File | What it is |
| --- | --- |
| `index.html` | The whole site: HTML, CSS and JS in one file. Includes the chat widget (CSS, markup, JS). |
| `Ayman_Elbery_CV.pdf`, `Ayman_Elbery_CV.docx` | CV downloads linked from the site. |
| `og-image-v2.jpg` | Social preview image. |
| `_worker.js` | Cloudflare Pages advanced-mode worker. Handles `POST /api/chat`; every other request goes to static assets (`env.ASSETS.fetch`). Contains the knowledge base inline. |
| `_routes.json` | Runs the worker only for `/api/*`. |
| `chatbot-build/` | Scripts used to generate the widget and `_worker.js` (see below). |

## Recruiter chat

- Widget: floating "Ask about Ayman" button, bottom corner. Arabic/English, follows the page language and theme.
- `POST /api/chat` with `{"q": "...", "lang": "ar|en"}`. Returns `{answer, sources: [{n, label, href}]}`.
- Retrieval over 17 bilingual passages (overview, 6 achievements, 5 jobs, skills, CV skills list, education/certs/languages, contact, CV). Built only from the site text and the CV.
- Model: Workers AI `@cf/meta/llama-3.3-70b-instruct-fp8-fast`, fallback `@cf/meta/llama-3.1-8b-instruct`. The prompt allows answers only from the passages, with `[n]` citations, otherwise `NO_INFO`, which becomes "I don't have that information" plus the public email.
- Salary and private-data questions are caught by a regex before the model and get the same fallback.
- Same-origin check, 300 character cap, 10 requests per minute per IP (best effort, in memory), plain-text output.
- If Workers AI fails or the free daily allowance runs out, the chat shows an "unavailable, see the CV" message.
- No secrets in this repo. The worker has no keys; it only uses the `AI` binding.

## Deploy (Cloudflare Pages, dashboard upload)

The project is deployed by manual upload, not Git integration.

1. Cloudflare dashboard, Workers & Pages, the `aymanelbery` project, Deployments, Create deployment.
2. Upload a folder with `index.html`, `_worker.js`, `_routes.json`, the CV files and `og-image-v2.jpg` at the root. `_worker.js` must be at the root; a `/functions` folder does not work with dashboard upload.
3. Settings, Bindings: add a Workers AI binding named exactly `AI` (Production). The worker reads `env.AI`.

Note on staged uploads: when files were pushed through an automated browser, the file names got an `N-` numeric prefix (for example `3-Ayman_Elbery_CV.pdf`). The upload step stripped it with the regex `^\d+-` (not `^\d-`, which breaks at 10 or more files). If you upload by hand you do not need this.

## chatbot-build/

`build.py` takes the plain site (before the widget), adds `id="exp-N"` / `id="ach-N"` anchors to jobs and achievements, builds the passages (`kb.json`), injects `widget.css`, `widget.html` and `widget.js` into `index.html`, and fills `worker.tpl.js` (`__KB__`) to produce `_worker.js` and `_routes.json`. It expects the pre-widget page at `/tmp/site/index.html`, which is not kept; the current `index.html` here already has the widget applied, so you only need the build scripts to change the knowledge base or the worker logic. To change what the chat knows, edit the passages in `build.py` or `worker.tpl.js` and rebuild.

## Important: `_worker.js` is reconstructed

The original project files were not kept. `index.html`, the CV files and the og image here are copies of what is served live. `_worker.js`, `_routes.json` and `chatbot-build/` were regenerated from the same build scripts recorded in the session that created the chat (the output is the same size as the deployed worker, 26,505 bytes), but the deployed worker cannot be downloaded from Cloudflare, so a byte-for-byte match is not verified. Check the live chat after any redeploy.
