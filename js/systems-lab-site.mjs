import { mountLab } from './systems-lab/index.mjs';

const root = document.querySelector('[data-systems-lab]');
const html = document.documentElement;
if (root) {
  const lab = mountLab(root, html.lang);
  new MutationObserver(() => lab.setLanguage(html.lang))
    .observe(html, { attributes: true, attributeFilter: ['lang'] });
}
