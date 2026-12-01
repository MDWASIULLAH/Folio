(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('primary-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
      nav.classList.toggle('is-open', !open);
    });
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation');
        nav.classList.remove('is-open');
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Open navigation');
        nav.classList.remove('is-open');
        toggle.focus();
      }
    });
  }
})();

const contributionCheckout = document.querySelector('[data-contribution-checkout]');
if (contributionCheckout) {
  const consent = contributionCheckout.querySelector('input');
  const proceed = contributionCheckout.querySelector('button');
  const reset = () => { consent.checked = false; proceed.disabled = true; };
  reset();
  window.addEventListener('pageshow', reset);
  consent.addEventListener('change', () => { proceed.disabled = !consent.checked; });
  proceed.addEventListener('click', () => {
    if (consent.checked) location.assign(contributionCheckout.dataset.url);
  });
}
