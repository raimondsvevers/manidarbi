export const page = `<!doctype html>
<html lang="lv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Uzdevumu uzskaite</title>
<style>
  :root { color-scheme: light dark; --bg:#f5f6f8; --card:#fff; --text:#1c2230; --muted:#6b7385; --line:#e3e6ec; --accent:#2457d6; --danger:#c0362c; }
  @media (prefers-color-scheme: dark) { :root { --bg:#12141a; --card:#1b1e27; --text:#e8eaf0; --muted:#969db0; --line:#2c303c; --accent:#6d94f5; --danger:#f0786e; } }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--text); font:16px/1.45 system-ui, sans-serif; }
  main { max-width:560px; margin:0 auto; padding:24px 16px; }
  h1 { font-size:1.5rem; margin:0 0 4px; }
  .muted { color:var(--muted); font-size:.875rem; }
  [hidden] { display:none !important; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:12px; }
  #guest { padding:32px 24px; text-align:center; margin-top:15vh; }
  .btn, button { font:inherit; border:1px solid var(--line); background:var(--card); color:var(--text); border-radius:8px; padding:10px 14px; cursor:pointer; text-decoration:none; display:inline-block; }
  .primary { background:var(--accent); border-color:var(--accent); color:#fff; }
  header { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:16px; }
  header > div { min-width:0; overflow-wrap:anywhere; }
  form { display:flex; flex-wrap:wrap; gap:8px; padding:12px; margin-bottom:12px; }
  input[type=text], input[type=date] { font:inherit; padding:10px; border-radius:8px; border:1px solid var(--line); background:var(--bg); color:var(--text); }
  input[type=text] { flex:1 1 100%; }
  input[type=date] { flex:1 1 100%; min-width:0; }
  nav { display:flex; gap:8px; margin-bottom:12px; }
  nav button[aria-pressed=true] { border-color:var(--accent); color:var(--accent); font-weight:600; }
  ul { list-style:none; margin:0; padding:0; }
  li { display:flex; align-items:center; gap:12px; padding:12px; margin-bottom:8px; }
  li input { width:20px; height:20px; flex:none; accent-color:var(--accent); }
  li .text { flex:1; min-width:0; overflow-wrap:anywhere; }
  li.done .title { text-decoration:line-through; color:var(--muted); }
  .late { color:var(--danger); }
  li button { border:0; background:none; color:var(--muted); font-size:1.25rem; padding:4px 8px; }
  #error { color:var(--danger); }
  #views button { flex:1; padding-left:4px; padding-right:4px; }
  #views button[aria-pressed=true] { border-color:var(--accent); color:var(--accent); font-weight:600; }
  #period { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:12px; text-align:center; }
  #calendar { display:grid; grid-template-columns:repeat(7,1fr); gap:2px; padding:8px; margin-bottom:12px; text-align:center; }
  #calendar button { border:0; padding:4px 0; min-height:44px; line-height:1.2; }
  #calendar button.other { color:var(--muted); }
  #calendar button[aria-pressed=true] { outline:2px solid var(--accent); }
  #calendar button.today { background:var(--accent); color:#fff; }
  #calendar .dot { display:block; height:8px; font-size:.75rem; line-height:8px; color:var(--accent); }
  #calendar .dot.late { color:var(--danger); }
  #calendar .today .dot { color:#fff; }
  li.group { display:block; padding:0; margin:12px 0 6px; font-size:.875rem; font-weight:600; color:var(--muted); }
  li.group.late { color:var(--danger); }
  li.group.now { color:var(--accent); }
  form button { flex:1 1 100%; }
  select { flex:1 1 40%; min-width:0; font:inherit; padding:10px; border-radius:8px; border:1px solid var(--line); background:var(--bg); color:var(--text); }
  .kind-majas { --kind:#c2410c; } .kind-darba { --kind:#15803d; } .kind-macibas { --kind:#7c3aed; }
  @media (prefers-color-scheme: dark) { .kind-majas { --kind:#fb923c; } .kind-darba { --kind:#4ade80; } .kind-macibas { --kind:#a78bfa; } }
  li.card[class*=kind-] { border-color:var(--kind); border-left-width:6px; }
  select[class*=kind-] { border-color:var(--kind); color:var(--kind); font-weight:600; }
  .tags { display:flex; flex-wrap:wrap; gap:6px; margin-top:4px; }
  .tag { font-size:.75rem; font-weight:600; border:1px solid currentColor; border-radius:6px; padding:1px 7px; }
  .tag.kind { color:var(--kind); }
  #by { display:flex; gap:8px; margin-bottom:12px; }
  input[type=number], textarea { font:inherit; padding:10px; border-radius:8px; border:1px solid var(--line); background:var(--bg); color:var(--text); }
  input[type=number] { flex:1 1 40%; min-width:0; }
  textarea { flex:1 1 100%; resize:vertical; }
  label { flex:1 1 100%; margin-bottom:-4px; font-size:.875rem; color:var(--muted); }
  #views button { font-size:.875rem; }
  #goalList li { align-items:flex-start; }
  #goalList p { margin:4px 0 0; white-space:pre-wrap; }
  dialog { width:min(92vw,420px); padding:0; border:1px solid var(--line); border-radius:12px; background:var(--card); color:var(--text); }
  dialog::backdrop { background:rgba(0,0,0,.5); }
  dialog form { margin:0; }
  #editError:empty { display:none; }
  dialog h2 { flex:1 1 100%; margin:0; font-size:1.125rem; }
</style>
</head>
<body>
<main>
  <section id="guest" class="card" hidden>
    <h1>Uzdevumu uzskaite</h1>
    <p class="muted">Pieraksties, lai redzētu savus uzdevumus.</p>
    <a class="btn primary" href="/auth/login">Pieteikties ar Google</a>
  </section>
  <section id="app" hidden>
    <header>
      <div><h1 id="heading">Mani uzdevumi</h1><span id="email" class="muted"></span></div>
      <button id="logout">Iziet</button>
    </header>
    <nav id="views" aria-label="Skati">
      <button data-view="saraksts">Saraksts</button>
      <button data-view="diena">Diena</button>
      <button data-view="nedela">Nedēļa</button>
      <button data-view="menesis">Mēnesis</button>
      <button data-view="merki">Mērķi</button>
    </nav>
    <div id="period" hidden>
      <button id="prev" aria-label="Iepriekšējais periods">‹</button>
      <strong id="label"></strong>
      <button id="next" aria-label="Nākamais periods">›</button>
    </div>
    <div id="calendar" class="card" hidden></div>
    <form id="add" class="card">
      <input id="title" type="text" maxlength="200" placeholder="Kas jāizdara?" aria-label="Uzdevums" required>
      <input id="due" type="date" aria-label="Termiņš">
      <select id="kind" aria-label="Veids (neobligāts)">
        <option value="">Veids</option><option>mājas</option><option>darba</option><option>mācības</option>
      </select>
      <select id="priority" aria-label="Prioritāte (neobligāta)">
        <option value="">Prioritāte</option><option>Steidzams</option><option>Svarīgs</option><option>Neatliekams</option>
      </select>
      <button class="primary">Pievienot</button>
    </form>
    <nav id="filters">
      <button data-filter="active" aria-pressed="true">Aktīvie</button>
      <button data-filter="done" aria-pressed="false">Pabeigtie</button>
      <button data-filter="all" aria-pressed="false">Visi</button>
    </nav>
    <div id="by">
      <select id="byKind" aria-label="Filtrēt pēc veida">
        <option value="">Visi veidi</option><option>mājas</option><option>darba</option><option>mācības</option>
      </select>
      <select id="byPriority" aria-label="Filtrēt pēc prioritātes">
        <option value="">Visas prioritātes</option><option>Steidzams</option><option>Svarīgs</option><option>Neatliekams</option>
      </select>
    </div>
    <div id="goals" hidden>
      <form id="goalForm" class="card">
        <label for="goalTitle">Mērķa nosaukums</label>
        <input id="goalTitle" type="text" maxlength="200" required>
        <label for="goalYear">Gads un mēnesis</label>
        <input id="goalYear" type="number" min="2000" max="2100" required>
        <select id="goalMonth" aria-label="Mēnesis (neobligāts)"><option value="">Visu gadu</option></select>
        <label for="goalDescription">Apraksts</label>
        <textarea id="goalDescription" rows="3" maxlength="2000"></textarea>
        <label for="goalResult">Rezultāts</label>
        <textarea id="goalResult" rows="2" maxlength="2000"></textarea>
        <button class="primary" id="goalSave">Pievienot</button>
        <button type="button" id="goalCancel" hidden>Atcelt</button>
      </form>
      <ul id="goalList"></ul>
      <p id="noGoals" class="muted" hidden>Mērķu vēl nav.</p>
    </div>
    <ul id="list"></ul>
    <p id="empty" class="muted" hidden>Šeit vēl nav uzdevumu.</p>
  </section>
  <dialog id="editor" aria-labelledby="editorTitle">
    <form id="edit">
      <h2 id="editorTitle">Labot uzdevumu</h2>
      <input id="editText" type="text" maxlength="200" aria-label="Uzdevums" required>
      <input id="editDue" type="date" aria-label="Termiņš">
      <select id="editKind" aria-label="Veids (neobligāts)">
        <option value="">Veids</option><option>mājas</option><option>darba</option><option>mācības</option>
      </select>
      <select id="editPriority" aria-label="Prioritāte (neobligāta)">
        <option value="">Prioritāte</option><option>Steidzams</option><option>Svarīgs</option><option>Neatliekams</option>
      </select>
      <button class="primary">Saglabāt</button>
      <button type="button" id="cancel">Atcelt</button>
      <p id="editError" class="late" role="alert"></p>
    </form>
  </dialog>
  <p id="error" role="alert"></p>
</main>
<script>
  const $ = (id) => document.getElementById(id);
  let tasks = [], goals = [], editingGoal = null, filter = 'active';

  async function api(path, method = 'GET', body) {
    const res = await fetch(path, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body) });
    if (res.status === 401) { show(false); throw new Error('unauthorized'); }
    if (!res.ok) throw new Error(res.status);
    return res.status === 204 ? null : res.json();
  }

  function show(signedIn) { $('app').hidden = !signedIn; $('guest').hidden = signedIn; }

  async function load() {
    const [data, goalData] = await Promise.all([api('/api/tasks'), api('/api/goals')]);
    tasks = data.tasks;
    goals = goalData.goals;
    $('email').textContent = data.email;
    show(true);
    render();
  }

  async function act(fn) {
    $('error').textContent = $('editError').textContent = '';
    try { await fn(); await load(); }
    catch (e) { if (e.message !== 'unauthorized') $($('editor').open ? 'editError' : 'error').textContent = 'Neizdevās. Mēģini vēlreiz.'; }
  }

  // Datumi kā 'GGGG-MM-DD'; aprēķini UTC, lai vasaras laiks neko nenobīda.
  const WEEKDAYS = ['Pirmdiena', 'Otrdiena', 'Trešdiena', 'Ceturtdiena', 'Piektdiena', 'Sestdiena', 'Svētdiena'];
  const MONTHS = ['janvāris', 'februāris', 'marts', 'aprīlis', 'maijs', 'jūnijs', 'jūlijs', 'augusts', 'septembris', 'oktobris', 'novembris', 'decembris'];
  const TITLES = { saraksts: 'Mani uzdevumi', diena: 'Dienas uzdevumi', nedela: 'Nedēļas uzdevumi', menesis: 'Mēneša uzdevumi', merki: 'Mērķi' };
  const iso = (d) => d.toISOString().slice(0, 10);
  const date = (s) => new Date(s + 'T00:00:00Z');
  const addDays = (s, n) => { const d = date(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const addMonths = (s, n) => { const d = date(s); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + n); return iso(d); };
  const weekday = (s) => (date(s).getUTCDay() + 6) % 7;
  const short = (s) => s.slice(8) + '.' + s.slice(5, 7);
  const full = (s) => short(s) + '.' + s.slice(0, 4);
  const todayIso = () => { const n = new Date(); return iso(new Date(n - n.getTimezoneOffset() * 60000)); };
  let view = 'saraksts', selected = todayIso();

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  const KIND_CLASS = { 'mājas': 'kind-majas', 'darba': 'kind-darba', 'mācības': 'kind-macibas' };

  function row(t) {
    const li = el('li', 'card' + (t.done ? ' done' : '') + (t.kind ? ' ' + KIND_CLASS[t.kind] : ''));
    const box = el('input');
    box.type = 'checkbox'; box.checked = !!t.done; box.setAttribute('aria-label', 'Pabeigts: ' + t.title);
    box.onchange = () => act(() => api('/api/tasks/' + t.id, 'PATCH', { done: box.checked }));
    const text = el('div', 'text');
    text.append(el('div', 'title', t.title));
    if (t.due_date) text.append(el('div', 'muted' + (!t.done && t.due_date < todayIso() ? ' late' : ''), 'Termiņš: ' + full(t.due_date)));
    if (t.kind || t.priority) {
      const tags = el('div', 'tags');
      if (t.kind) tags.append(el('span', 'tag kind', t.kind));
      if (t.priority) tags.append(el('span', 'tag', t.priority));
      text.append(tags);
    }
    const del = el('button', '', '×');
    del.setAttribute('aria-label', 'Dzēst: ' + t.title);
    del.onclick = () => { if (confirm('Dzēst uzdevumu?')) act(() => api('/api/tasks/' + t.id, 'DELETE')); };
    const edit = el('button', '', '✎');
    edit.setAttribute('aria-label', 'Labot: ' + t.title);
    edit.onclick = () => openEditor(t);
    li.append(box, text, edit, del);
    return li;
  }

  for (const [i, name] of MONTHS.entries()) $('goalMonth').append(new Option(name, i + 1));

  function resetGoal() {
    editingGoal = null;
    $('goalForm').reset();
    $('goalYear').value = todayIso().slice(0, 4);
    $('goalSave').textContent = 'Pievienot';
    $('goalCancel').hidden = true;
  }

  function goalRow(g) {
    const li = el('li', 'card');
    const text = el('div', 'text');
    text.append(el('div', 'title', g.title), el('div', 'muted', g.year + (g.month ? '. gada ' + MONTHS[g.month - 1] : '. gads')));
    if (g.description) text.append(el('p', '', g.description));
    if (g.result) text.append(el('p', '', 'Rezultāts: ' + g.result));
    const edit = el('button', '', '✎');
    edit.setAttribute('aria-label', 'Labot mērķi: ' + g.title);
    edit.onclick = () => {
      editingGoal = g.id;
      $('goalTitle').value = g.title;
      $('goalYear').value = g.year;
      $('goalMonth').value = g.month || '';
      $('goalDescription').value = g.description || '';
      $('goalResult').value = g.result || '';
      $('goalSave').textContent = 'Saglabāt';
      $('goalCancel').hidden = false;
      $('goalForm').scrollIntoView();
      $('goalTitle').focus();
    };
    const del = el('button', '', '×');
    del.setAttribute('aria-label', 'Dzēst mērķi: ' + g.title);
    del.onclick = () => {
      if (!confirm('Dzēst mērķi?')) return;
      act(async () => {
        await api('/api/goals/' + g.id, 'DELETE');
        if (editingGoal === g.id) resetGoal();
      });
    };
    li.append(text, edit, del);
    return li;
  }

  let editing = null;
  function openEditor(t) {
    editing = t.id;
    $('editText').value = t.title;
    $('editDue').value = t.due_date || '';
    $('editKind').value = t.kind || '';
    $('editPriority').value = t.priority || '';
    $('editKind').className = KIND_CLASS[t.kind] || '';
    $('editor').showModal();
  }

  const onDay = (d) => tasks.filter((t) => t.due_date === d);
  const group = (title, list, extra = '') => list.length ? [el('li', 'group ' + extra, title), ...list.map(row)] : [];

  function calendar() {
    const first = selected.slice(0, 8) + '01';
    const start = addDays(first, -weekday(first));
    const end = addDays(addMonths(first, 1), -1);
    const cells = ['P', 'O', 'T', 'C', 'Pk', 'S', 'Sv'].map((d) => el('strong', 'muted', d));
    for (let d = start; d <= end || weekday(d) !== 0; d = addDays(d, 1)) {
      const cell = el('button', (d.slice(0, 7) !== first.slice(0, 7) ? 'other' : '') + (d === todayIso() ? ' today' : ''), String(+d.slice(8)));
      const open = onDay(d).filter((t) => !t.done);
      cell.append(el('span', 'dot' + (d < todayIso() ? ' late' : ''), open.length ? '•' : ''));
      cell.setAttribute('aria-label', full(d) + (open.length ? ', nepabeigti: ' + open.length : ''));
      cell.setAttribute('aria-pressed', String(d === selected));
      cell.onclick = () => { selected = d; render(); };
      cells.push(cell);
    }
    $('calendar').replaceChildren(...cells);
  }

  function render() {
    const today = todayIso();
    $('heading').textContent = TITLES[view];
    for (const b of $('views').children) b.setAttribute('aria-pressed', String(b.dataset.view === view));
    $('add').hidden = $('filters').hidden = $('by').hidden = view !== 'saraksts';
    $('period').hidden = view === 'saraksts' || view === 'merki';
    $('goals').hidden = view !== 'merki';
    $('list').hidden = view === 'merki';
    $('calendar').hidden = view !== 'menesis';
    let items = [];
    if (view === 'saraksts') {
      const kind = $('byKind').value, priority = $('byPriority').value;
      $('byKind').className = KIND_CLASS[kind] || '';
      items = tasks.filter((t) => (filter === 'all' || (filter === 'done') === !!t.done) &&
        (!kind || t.kind === kind) && (!priority || t.priority === priority)).map(row);
    } else if (view === 'diena') {
      $('label').textContent = WEEKDAYS[weekday(selected)] + ', ' + full(selected);
      const late = selected === today ? tasks.filter((t) => !t.done && t.due_date && t.due_date < today) : [];
      items = [...group('Nokavētie', late, 'late'), ...group(selected === today ? 'Šodien' : full(selected), onDay(selected))];
    } else if (view === 'nedela') {
      const monday = addDays(selected, -weekday(selected));
      $('label').textContent = full(monday) + ' – ' + full(addDays(monday, 6));
      for (let i = 0; i < 7; i++) {
        const d = addDays(monday, i);
        const list = onDay(d);
        const extra = d === today ? 'now' : d < today && list.some((t) => !t.done) ? 'late' : '';
        items.push(...group(WEEKDAYS[i] + ', ' + short(d) + (d === today ? ' (šodien)' : ''), list, extra));
      }
    } else if (view === 'merki') {
      $('goalList').replaceChildren(...goals.map(goalRow));
      $('noGoals').hidden = goals.length > 0;
    } else {
      $('label').textContent = selected.slice(0, 4) + '. gada ' + MONTHS[+selected.slice(5, 7) - 1];
      calendar();
      items = group(short(selected) + (selected === today ? ' (šodien)' : ''), onDay(selected), selected === today ? 'now' : '');
    }
    $('list').replaceChildren(...items);
    const narrowed = view === 'saraksts' && ($('byKind').value || $('byPriority').value);
    $('empty').textContent = narrowed ? 'Nav atbilstošu uzdevumu.' : 'Šeit vēl nav uzdevumu.';
    $('empty').hidden = view === 'merki' || items.length > 0;
  }

  function step(n) {
    if (view === 'menesis') {
      const month = addMonths(selected, n);
      selected = month.slice(0, 7) === todayIso().slice(0, 7) ? todayIso() : month;
    } else selected = addDays(selected, view === 'nedela' ? 7 * n : n);
    render();
  }
  $('prev').onclick = () => step(-1);
  $('next').onclick = () => step(1);

  function fromHash() {
    const name = location.hash.slice(1);
    view = Object.hasOwn(TITLES, name) ? name : 'saraksts';
    selected = todayIso();
    render();
  }
  window.onhashchange = fromHash;
  $('views').onclick = (e) => { if (e.target.dataset.view) location.hash = e.target.dataset.view; };
  view = Object.hasOwn(TITLES, location.hash.slice(1)) ? location.hash.slice(1) : 'saraksts';

  $('add').onsubmit = (e) => {
    e.preventDefault();
    act(async () => {
      await api('/api/tasks', 'POST', { title: $('title').value, due_date: $('due').value || null, kind: $('kind').value || null, priority: $('priority').value || null });
      $('add').reset();
      $('kind').className = '';
    });
  };
  $('kind').onchange = () => { $('kind').className = KIND_CLASS[$('kind').value] || ''; };
  $('editKind').onchange = () => { $('editKind').className = KIND_CLASS[$('editKind').value] || ''; };
  $('cancel').onclick = () => $('editor').close();
  $('edit').onsubmit = (e) => {
    e.preventDefault();
    act(async () => {
      await api('/api/tasks/' + editing, 'PATCH', { title: $('editText').value, due_date: $('editDue').value || null, kind: $('editKind').value || null, priority: $('editPriority').value || null });
      $('editor').close();
    });
  };
  $('byKind').onchange = $('byPriority').onchange = render;
  $('goalCancel').onclick = resetGoal;
  $('goalForm').onsubmit = (e) => {
    e.preventDefault();
    act(async () => {
      const body = { title: $('goalTitle').value, year: $('goalYear').value, month: $('goalMonth').value || null, description: $('goalDescription').value, result: $('goalResult').value };
      await api(editingGoal ? '/api/goals/' + editingGoal : '/api/goals', editingGoal ? 'PATCH' : 'POST', body);
      resetGoal();
    });
  };
  resetGoal();
  $('filters').onclick = (e) => {
    if (!e.target.dataset.filter) return;
    filter = e.target.dataset.filter;
    for (const b of document.querySelectorAll('#filters button')) b.setAttribute('aria-pressed', String(b === e.target));
    render();
  };
  $('logout').onclick = async () => { await api('/auth/logout', 'POST'); show(false); };

  if (location.search.includes('kluda')) $('error').textContent = 'Pieteikšanās neizdevās. Mēģini vēlreiz.';
  load().catch((e) => { if (e.message !== 'unauthorized') { show(false); $('error').textContent = 'Neizdevās ielādēt datus.'; } });
</script>
</body>
</html>`;
