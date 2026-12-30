(function () {
  const input = document.getElementById('taiga-query');
  const status = document.getElementById('taiga-search-status');
  const results = document.getElementById('taiga-results');
  if (!input || !status || !results) return;
  const messages = {
    de: ['Suchbegriff eingeben.', 'Keine Treffer.', 'Suche konnte nicht geladen werden.'],
    en: ['Enter a search term.', 'No results.', 'Search could not be loaded.'],
    ru: ['Введите запрос.', 'Ничего не найдено.', 'Не удалось загрузить поиск.']
  };
  const msg = messages[status.dataset.lang] || messages.de;
  let entries = null;
  function render() {
    results.replaceChildren();
    const q = input.value.trim().toLocaleLowerCase();
    if (!q) { status.textContent = msg[0]; return; }
    if (!entries) return;
    const matches = entries.filter(e => e.lang === status.dataset.lang && (e.title + ' ' + e.text).toLocaleLowerCase().includes(q));
    status.textContent = matches.length ? String(matches.length) : msg[1];
    matches.forEach(e => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = e.url; a.textContent = e.title; li.append(a); results.append(li);
    });
  }
  input.addEventListener('input', render);
  const index = new URL('../search-index.json', document.currentScript.src);
  fetch(index).then(r => { if (!r.ok) throw Error(); return r.json(); })
    .then(data => { entries = data; render(); }).catch(() => { status.textContent = msg[2]; });
  render();
})();
