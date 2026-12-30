(function () {
  const button = document.querySelector('.lang-btn');
  const menu = document.getElementById('language-menu');
  if (!button || !menu) return;
  function setOpen(open) { menu.hidden = !open; button.setAttribute('aria-expanded', String(open)); }
  button.addEventListener('click', () => setOpen(menu.hidden));
  document.addEventListener('click', e => { if (!button.parentElement.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setOpen(false); button.focus(); } });
})();
