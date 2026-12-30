(function () {
  const byId = id => document.getElementById(id);
  const modal = byId('taiga-admin-modal');
  if (!modal) return;
  const translations = {
    en: {editor:'Create a post', type:'Type', update:'Update / Changelog', docs:'Documentation', tutorial:'Tutorial', slug:'URL name (optional)', order:'Chapter number (docs only)', token:'GitHub token (this session only)', languages:'Post languages', publish:'Publish', close:'Close', slugHint:'Generated from the title', invalid:'Choose at least one language and enter a token, chapter number, title and content for each selected language.', publishing:'Publishing…', published:'Published. GitHub Pages will rebuild.', error:'Error: '},
    ru: {editor:'Создать публикацию', type:'Тип', update:'Обновление / Changelog', docs:'Документация', tutorial:'Учебник', slug:'Имя в URL (необязательно)', order:'Номер главы (для документации)', token:'Токен GitHub (только на время сеанса)', languages:'Языки публикации', publish:'Опубликовать', close:'Закрыть', slugHint:'Создаётся из заголовка', invalid:'Выберите язык и заполните токен, номер, заголовок и текст для каждого выбранного языка.', publishing:'Публикация…', published:'Опубликовано. GitHub Pages обновится.', error:'Ошибка: '}
  };
  const words = translations[document.documentElement?.lang] || {};
  document.querySelectorAll('[data-i18n]').forEach(node => {
    if (words[node.dataset.i18n]) node.textContent = words[node.dataset.i18n];
  });
  if (words.close) byId('ta-close').setAttribute('aria-label', words.close);
  if (words.slugHint) byId('ta-slug').placeholder = words.slugHint;
  try { localStorage.removeItem('taiga_gh_token'); } catch (_) {}
  const status = byId('ta-status');
  const open = byId('ta-open');
  let previousFocus = open;
  function close() { modal.style.display = 'none'; byId('ta-token').value = ''; previousFocus.focus(); }
  function show(type, trigger) {
    previousFocus = trigger || open;
    if (type) byId('ta-type').value = type;
    modal.style.display = 'block'; byId('ta-close').focus();
  }
  open.onclick = () => show(null, open);
  document.querySelectorAll('[data-create]').forEach(button => {
    button.addEventListener('click', () => show(({docs:'docs', updates:'changelog', tutorials:'tutorial'})[button.dataset.create], button));
  });
  const selectedLanguages = () => Array.from(document.querySelectorAll('.ta-language:checked'), el => el.value);
  document.querySelectorAll('.ta-language').forEach(box => box.addEventListener('change', () => {
    const active = selectedLanguages();
    document.querySelectorAll('.ta-tab').forEach(tab => { tab.hidden = !active.includes(tab.dataset.lang); });
    if (active.length && !active.includes(document.querySelector('.ta-tab.active').dataset.lang)) {
      document.querySelector('.ta-tab[data-lang="' + active[0] + '"]').click();
    }
  }));
  document.querySelectorAll('.ta-tab').forEach(tab => { tab.hidden = !selectedLanguages().includes(tab.dataset.lang); });
  byId('ta-close').onclick = close;
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'e') { e.preventDefault(); open.click(); }
    if (e.key === 'Escape' && modal.style.display === 'block') close();
  });
  document.querySelectorAll('.ta-tab').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.ta-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.ta-pane').forEach(p => p.style.display = 'none');
      btn.classList.add('active');
      byId('ta-pane-' + btn.dataset.lang).style.display = 'block';
    };
  });
  const api = 'https://api.github.com/repos/' + modal.dataset.repository;
  function encode(s) {
    const bytes = new TextEncoder().encode(s);
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  }
  byId('ta-publish').onclick = async () => {
    const button = byId('ta-publish');
    const token = byId('ta-token').value.trim();
    const firstLang = selectedLanguages()[0];
    const rawSlug = byId('ta-slug').value.trim() || (firstLang && byId('ta-title-' + firstLang).value.trim()) || '';
    const slug = rawSlug.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const type = byId('ta-type').value;
    const order = Number(byId('ta-order').value);
    const langs = selectedLanguages();
    if (!langs.length || !token || !slug || !Number.isInteger(order) || langs.some(l => !byId('ta-title-' + l).value.trim() || !byId('ta-body-' + l).value.trim())) {
      status.textContent = words.invalid || 'Bitte mindestens eine Sprache, Token, Kapitelnummer sowie Titel und Inhalt für die gewählten Sprachen ausfüllen.'; return;
    }
    const headers = { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' };
    async function request(path, method = 'GET', body) {
      const r = await fetch(api + path, { method, headers, body: body && JSON.stringify(body) });
      if (!r.ok) throw Error('GitHub ' + r.status + ': ' + (await r.text()).slice(0, 250));
      return r.json();
    }
    button.disabled = true;
    status.textContent = words.publishing || 'Veröffentliche…';
    try {
      const repo = await request('');
      const branch = repo.default_branch;
      const ref = await request('/git/ref/heads/' + encodeURIComponent(branch));
      const commit = await request('/git/commits/' + ref.object.sha);
      const tree = await request('/git/trees/' + commit.tree.sha + '?recursive=1');
      if (tree.truncated) throw Error('Repository-Verzeichnis ist zu groß für die Kollisionsprüfung.');
      const existing = new Set(tree.tree.map(x => x.path));
      const files = langs.map(lang => {
        const prefix = lang === 'de' ? '' : lang + '/';
        const title = byId('ta-title-' + lang).value.trim();
        const body = byId('ta-body-' + lang).value;
        const section = type === 'docs' ? 'docs' : type === 'changelog' ? 'updates' : 'tutorials';
        const route = section === 'docs' ? 'dokumentation' : section;
        const path = prefix + 'beitraege/' + section + '-' + slug + '.md';
        const meta = { layout: section === 'docs' ? 'docs' : 'entry', title, lang, section, kind: section === 'docs' ? 'chapter' : 'entry', translation_key: section + '-' + slug, permalink: '/' + prefix + route + '/' + slug + '/' };
        if (section === 'docs') meta.order = order;
        else meta.date_label = new Date().toISOString().slice(0, 10);
        const front = Object.entries(meta).map(([k,v]) => k + ': ' + JSON.stringify(v)).join('\n');
        return { path, mode: '100644', type: 'blob', content: '---\n' + front + '\n---\n\n' + body + '\n', route: '/' + prefix + route + '/' + slug + '/' };
      });
      if ((type === 'docs' && slug === 'download') || files.some(f => existing.has(f.path)) || tree.tree.some(x => files.some(f => x.path === f.route.slice(1, -1) + '/index.html'))) throw Error('Dieser Slug ist bereits vorhanden.');
      const newTree = await request('/git/trees', 'POST', { base_tree: commit.tree.sha, tree: files.map(({route, ...f}) => f) });
      const newCommit = await request('/git/commits', 'POST', { message: 'Add ' + type + ': ' + slug, tree: newTree.sha, parents: [ref.object.sha] });
      await request('/git/refs/heads/' + encodeURIComponent(branch), 'PATCH', { sha: newCommit.sha, force: false });
      byId('ta-token').value = '';
      status.textContent = words.published || 'Veröffentlicht. GitHub Pages wird neu gebaut.';
    } catch (e) { status.textContent = (words.error || 'Fehler: ') + e.message; }
    finally { button.disabled = false; }
  };
})();
