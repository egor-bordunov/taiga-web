(function () {
  const byId = id => document.getElementById(id);
  const modal = byId('taiga-admin-modal');
  const auth = byId('ta-auth-modal');
  if (!modal || !auth) return;
  const translations = {
    en: {editor:'Create a post', type:'Type', update:'Update / Changelog', docs:'Documentation', tutorial:'Tutorial', slug:'URL name (optional)', order:'Chapter number (docs only)', token:'GitHub token', languages:'Post languages', publish:'Publish', close:'Close', slugHint:'Generated from the title', authTitle:'Admin sign-in', authHelp:'Sign in with a GitHub token for the repository owner. The token stays in memory on this page only.', login:'Sign in', checking:'Checking GitHub account…', denied:'Only the repository owner can sign in.', access:'This token needs write access to the repository contents.', invalid:'Choose a language and fill in the title and content for each selected language.', publishing:'Publishing…', published:'Published. GitHub Pages will rebuild.', error:'Error: ', create:'Create'},
    ru: {editor:'Создать публикацию', type:'Тип', update:'Обновление / Changelog', docs:'Документация', tutorial:'Учебник', slug:'Имя в URL (необязательно)', order:'Номер главы (для документации)', token:'Токен GitHub', languages:'Языки публикации', publish:'Опубликовать', close:'Закрыть', slugHint:'Создаётся из заголовка', authTitle:'Вход администратора', authHelp:'Войдите с токеном GitHub владельца репозитория. Токен хранится только в памяти этой страницы.', login:'Войти', checking:'Проверяем аккаунт GitHub…', denied:'Войти может только владелец репозитория.', access:'Токену нужен доступ на запись в репозиторий.', invalid:'Выберите язык и заполните заголовок и текст для каждого выбранного языка.', publishing:'Публикация…', published:'Опубликовано. GitHub Pages обновится.', error:'Ошибка: ', create:'Создать'}
  };
  const german = {
    denied:'Nur der Repository-Inhaber darf sich anmelden.',
    access:'Der Token benötigt Schreibzugriff auf die Repository-Inhalte.',
    checking:'GitHub-Konto wird geprüft…',
    invalid:'Wähle mindestens eine Sprache und fülle Titel und Inhalt für jede gewählte Sprache aus.',
    publishing:'Veröffentliche…', published:'Veröffentlicht. GitHub Pages wird neu gebaut.', error:'Fehler: ', create:'Erstellen'
  };
  const words = translations[document.documentElement.lang] || german;
  document.querySelectorAll('[data-i18n]').forEach(node => {
    if (words[node.dataset.i18n]) node.textContent = words[node.dataset.i18n];
  });
  if (words.close) {
    byId('ta-close').setAttribute('aria-label', words.close);
    byId('ta-auth-close').setAttribute('aria-label', words.close);
  }
  if (words.slugHint) byId('ta-slug').placeholder = words.slugHint;
  try { localStorage.removeItem('taiga_gh_token'); } catch (_) {}

  const open = byId('ta-open');
  const logout = byId('ta-logout');
  const status = byId('ta-status');
  const authStatus = byId('ta-auth-status');
  const tokenInput = byId('ta-token');
  const repository = modal.dataset.repository;
  const owner = repository.split('/')[0].toLowerCase();
  const api = 'https://api.github.com';
  let sessionToken = '';
  let pending = null;
  let previousFocus = open;
  let authAttempt = 0;
  let publishing = false;

  async function github(token, path, method = 'GET', body) {
    const response = await fetch(api + path, {
      method, cache: 'no-store',
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body)
    });
    if (!response.ok) throw Error('GitHub ' + response.status);
    return response.json();
  }
  async function verifyOwner(token) {
    const user = await github(token, '/user');
    if (!user.login || user.login.toLowerCase() !== owner) throw Error(words.denied);
    const repo = await github(token, '/repos/' + repository);
    if (!repo.permissions || !repo.permissions.push) throw Error(words.access);
    return repo;
  }
  function selectedLanguages() {
    return Array.from(document.querySelectorAll('.ta-language:checked'), el => el.value);
  }
  function editor(type, trigger) {
    if (!sessionToken) return;
    previousFocus = trigger || open;
    if (type) byId('ta-type').value = type;
    status.textContent = '';
    modal.style.display = 'block';
    byId('ta-close').focus();
  }
  function closeEditor() {
    if (publishing) return;
    modal.style.display = 'none';
    previousFocus.focus();
  }
  function closeAuth() {
    authAttempt++;
    auth.hidden = true;
    tokenInput.value = '';
    authStatus.textContent = '';
    if (pending) pending.trigger.focus();
    pending = null;
  }
  function start(type, trigger) {
    if (sessionToken) { editor(type, trigger); return; }
    pending = { type, trigger: trigger || open };
    auth.hidden = false;
    authStatus.textContent = '';
    tokenInput.focus();
  }
  function setUnlocked(unlocked) {
    document.body.classList.toggle('ta-admin-unlocked', unlocked);
    logout.hidden = !unlocked;
    open.querySelector('span').textContent = unlocked ? words.create : 'Admin';
  }

  open.onclick = () => start(null, open);
  document.querySelectorAll('[data-create]').forEach(button => {
    button.addEventListener('click', () => start(({docs:'docs', updates:'changelog', tutorials:'tutorial'})[button.dataset.create], button));
  });
  byId('ta-auth-close').onclick = closeAuth;
  byId('ta-close').onclick = closeEditor;
  byId('ta-login').onclick = async () => {
    const token = tokenInput.value.trim();
    if (!token) { tokenInput.focus(); return; }
    const attempt = ++authAttempt;
    const button = byId('ta-login');
    button.disabled = true;
    authStatus.textContent = words.checking;
    try {
      await verifyOwner(token);
      if (attempt !== authAttempt) return;
      sessionToken = token;
      tokenInput.value = '';
      auth.hidden = true;
      const next = pending;
      pending = null;
      setUnlocked(true);
      editor(next?.type, next?.trigger);
    } catch (error) {
      if (attempt === authAttempt) authStatus.textContent = words.error + error.message;
    } finally { button.disabled = false; }
  };
  tokenInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); byId('ta-login').click(); }
  });
  logout.onclick = () => {
    if (publishing) return;
    sessionToken = '';
    modal.style.display = 'none';
    document.querySelectorAll('#taiga-admin-modal input[type=text], #taiga-admin-modal textarea, #ta-slug, #ta-title-de, #ta-title-en, #ta-title-ru').forEach(el => { el.value = ''; });
    setUnlocked(false);
    open.focus();
  };
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'e') { e.preventDefault(); start(null, open); }
    if (e.key === 'Escape') {
      if (!auth.hidden) closeAuth();
      else if (modal.style.display === 'block') closeEditor();
    }
  });
  function updateTabs() {
    const active = selectedLanguages();
    document.querySelectorAll('.ta-tab').forEach(tab => { tab.hidden = !active.includes(tab.dataset.lang); });
    const current = document.querySelector('.ta-tab.active');
    if (active.length && !active.includes(current.dataset.lang)) {
      document.querySelector('.ta-tab[data-lang="' + active[0] + '"]').click();
    }
  }
  document.querySelectorAll('.ta-language').forEach(box => box.addEventListener('change', updateTabs));
  document.querySelectorAll('.ta-tab').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('.ta-tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.ta-pane').forEach(p => { p.style.display = 'none'; });
      btn.classList.add('active');
      byId('ta-pane-' + btn.dataset.lang).style.display = 'block';
    };
  });
  updateTabs();

  function makeSlug(value) {
    const ru = {а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ы:'y',э:'e',ю:'yu',я:'ya',ь:'',ъ:''};
    return value.toLowerCase().replace(/[а-яё]/g, c => ru[c] ?? c).normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  byId('ta-publish').onclick = async () => {
    if (!sessionToken || publishing) return;
    const button = byId('ta-publish');
    const langs = selectedLanguages();
    const rawSlug = byId('ta-slug').value.trim() || (langs[0] && byId('ta-title-' + langs[0]).value.trim()) || '';
    const slug = makeSlug(rawSlug);
    const type = byId('ta-type').value;
    const order = Number(byId('ta-order').value);
    if (!langs.length || !slug || !Number.isInteger(order) || langs.some(l => !byId('ta-title-' + l).value.trim() || !byId('ta-body-' + l).value.trim())) {
      status.textContent = words.invalid; return;
    }
    const token = sessionToken;
    const path = '/repos/' + repository;
    const request = (suffix, method, body) => github(token, path + suffix, method, body);
    publishing = true;
    button.disabled = true;
    status.textContent = words.publishing;
    try {
      const repo = await verifyOwner(token);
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
        const filePath = prefix + 'beitraege/' + section + '-' + slug + '.md';
        const meta = { layout: section === 'docs' ? 'docs' : 'entry', title, lang, section, kind: section === 'docs' ? 'chapter' : 'entry', translation_key: section + '-' + slug, permalink: '/' + prefix + route + '/' + slug + '/' };
        if (section === 'docs') meta.order = order;
        else meta.date_label = new Date().toISOString().slice(0, 10);
        const front = Object.entries(meta).map(([k,v]) => k + ': ' + JSON.stringify(v)).join('\n');
        return { path: filePath, mode: '100644', type: 'blob', content: '---\n' + front + '\n---\n\n' + body + '\n', route: meta.permalink };
      });
      if ((type === 'docs' && slug === 'download') || files.some(f => existing.has(f.path)) ||
          tree.tree.some(x => files.some(f => x.path === f.route.slice(1, -1) + '/index.html'))) {
        throw Error('Dieser Slug ist bereits vorhanden.');
      }
      const newTree = await request('/git/trees', 'POST', { base_tree: commit.tree.sha, tree: files.map(({route, ...f}) => f) });
      const newCommit = await request('/git/commits', 'POST', { message: 'Add ' + type + ': ' + slug, tree: newTree.sha, parents: [ref.object.sha] });
      await request('/git/refs/heads/' + encodeURIComponent(branch), 'PATCH', { sha: newCommit.sha, force: false });
      status.textContent = words.published;
    } catch (error) { status.textContent = words.error + error.message; }
    finally { publishing = false; button.disabled = false; }
  };
})();
