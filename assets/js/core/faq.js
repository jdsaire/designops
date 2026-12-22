/* core/faq.js — Progressive-enhancement Expand all / Collapse all controller for .faq-ledger.
   Works directly with native <details> elements and stays synchronized in both EN and ES. */
export function init() {
  document.querySelectorAll('[data-faq-section]').forEach((section) => {
    const toggleBtn = section.querySelector('[data-faq-toggle-all]');
    const expandLbl = toggleBtn ? toggleBtn.querySelector('[data-faq-lbl-expand]') : null;
    const collapseLbl = toggleBtn ? toggleBtn.querySelector('[data-faq-lbl-collapse]') : null;
    const items = Array.from(section.querySelectorAll('details.faq-ledger__item'));
    if (!toggleBtn || !items.length) return;

    const sync = () => {
      const allOpen = items.every((el) => el.open);
      toggleBtn.setAttribute('aria-expanded', allOpen ? 'true' : 'false');
      if (expandLbl) expandLbl.hidden = allOpen;
      if (collapseLbl) collapseLbl.hidden = !allOpen;
    };

    toggleBtn.addEventListener('click', () => {
      const nextOpen = !items.every((el) => el.open);
      items.forEach((el) => {
        el.open = nextOpen;
      });
      sync();
    });

    items.forEach((el) => {
      el.addEventListener('toggle', sync);
    });

    document.addEventListener('i18n:changed', sync);
    sync();
  });
}
