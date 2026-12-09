// Shared code for every Hub page: task storage, task rows, bottom tab bar.
const Hub = (() => {
  const KEY = 'hub.tasks.v1', PRI = { High: 0, Medium: 1, Low: 2 };
  let tasks = [];
  try { tasks = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch (e) {} };

  const dstr = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
  const today = () => dstr(new Date());
  const addDays = (s, n) => { const d = new Date(s + 'T00:00'); d.setDate(d.getDate() + n); return dstr(d); };
  function fmtDue(s) {
    if (!s) return '';
    const t = today(); if (s === t) return 'Today';
    const d = new Date(s + 'T00:00'), diff = Math.round((d - new Date(t + 'T00:00')) / 864e5);
    if (diff === 1) return 'Tomorrow'; if (diff === -1) return 'Yesterday';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  const sort = arr => [...arr].sort((a, b) =>
    (a.done - b.done) || ((a.due || '9999') < (b.due || '9999') ? -1 : (a.due || '9999') > (b.due || '9999') ? 1 : 0) || (PRI[a.priority] - PRI[b.priority]));

  function add(o) {
    tasks.push({ id: Date.now() + Math.random(), title: o.title, priority: o.priority || 'Medium', area: o.area || 'Work', due: o.due || '', star: false, done: false, created: Date.now() });
    save();
  }
  const bigCount = () => tasks.filter(t => t.star && !t.done).length;

  // One task row. onChange(reason) is called after any change so the page can re-render.
  function item(t, onChange) {
    const li = document.createElement('li'); li.className = 'task' + (t.done ? ' done' : '');
    const over = t.due && !t.done && t.due < today();
    li.innerHTML = `<button class="chk" aria-label="Complete"></button>
      <div class="body"><div class="tt"></div><div class="meta">
        <span class="chip p-${t.priority}">● ${t.priority}</span>
        <span class="chip">${t.area}</span>
        ${t.due ? `<span class="chip ${over ? 'over' : ''}">${over ? 'Overdue · ' : ''}${fmtDue(t.due)}</span>` : ''}
      </div></div>
      <button class="icon star ${t.star ? 'on' : ''}" aria-label="Big 3">★</button>
      <button class="icon del" aria-label="Delete">✕</button>`;
    li.querySelector('.tt').textContent = t.title;
    li.querySelector('.chk').onclick = () => { t.done = !t.done; t.doneAt = t.done ? Date.now() : null; if (t.done) t.star = false; save(); onChange(); };
    li.querySelector('.star').onclick = () => { if (!t.star && bigCount() >= 3) { onChange('limit'); return; } t.star = !t.star; save(); onChange(); };
    li.querySelector('.del').onclick = () => { tasks = tasks.filter(x => x !== t); save(); onChange(); };
    return li;
  }

  const ICONS = {
    today: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    tasks: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12l3 3 5-6"/>',
    abide: '<path d="M12 3v3M4.9 7.9l1.4 1.4M19.1 7.9l-1.4 1.4M2 17h20M6.5 17a5.5 5.5 0 0 1 11 0M5 21h14"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    more: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'
  };
  function nav(active) {
    const tabs = [['today', 'Today', './'], ['tasks', 'Tasks', 'tasks.html'], ['abide', 'Abide', 'abide.html'], ['calendar', 'Calendar', 'calendar.html'], ['more', 'More', 'more.html']];
    const n = document.createElement('nav'); n.className = 'tabbar';
    n.innerHTML = tabs.map(([k, label, href]) =>
      `<a href="${href}" class="${k === active ? 'on' : ''}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>${label}</a>`).join('');
    document.body.appendChild(n);
  }

  return {
    get tasks() { return tasks; }, set tasks(v) { tasks = v; save(); },
    save, today, addDays, fmtDue, sort, add, item, nav, bigCount
  };
})();
