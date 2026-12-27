/* Zahlédnuto – nástěnka útržků, které člověka cestou zaujmou. Vlastní karta pro Home Assistant. v1.0.0 */
(() => {
const TAG = 'zahlednuto-card';
if (customElements.get(TAG)) return;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const KINDS = {
  videl: ['👀', 'Viděno', '#ffe38a'],
  slysel: ['👂', 'Zaslechnuto', '#c9c2ff'],
  jidlo: ['🍜', 'Ochutnat', '#ffbfa3'],
  misto: ['🧭', 'Místo', '#a9e5c0'],
  akce: ['🎟️', 'Akce', '#a8d8ff'],
};
const NONE = ['💭', '', '#f1e9dc'];
const kindOf = k => KINDS[k] || NONE;
const pl = (n, a, b, c) => n === 1 ? a : (n >= 2 && n <= 4 ? b : c);

// Údaje o lístečku jsou na začátku popisu položky, pod nimi je volná poznámka.
const META = [['kind', 'Druh'], ['date', 'Zachyceno'], ['gps', 'Poloha']];
const parse = d => {
  const lines = String(d || '').split('\n'), m = {};
  while (lines.length) {
    const hit = META.find(([, l]) => lines[0].startsWith(l + ': '));
    if (!hit) break;
    m[hit[0]] = lines.shift().slice(hit[1].length + 2).trim();
  }
  const k = Object.keys(KINDS).find(x => KINDS[x][1] === m.kind);
  return { kind: k || '', date: m.date || '', gps: /^-?[\d.]+,-?[\d.]+$/.test(m.gps || '') ? m.gps : '', note: lines.join('\n').replace(/^\n+/, '') };
};
const build = o => {
  const head = [];
  if (KINDS[o.kind]) head.push('Druh: ' + KINDS[o.kind][1]);
  if (o.date) head.push('Zachyceno: ' + o.date);
  if (o.gps) head.push('Poloha: ' + o.gps);
  const n = String(o.note || '').trim();
  return head.join('\n') + (n ? (head.length ? '\n\n' : '') + n : '');
};
const today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const ago = s => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s); if (!m) return '';
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const n = Math.round((t - new Date(+m[1], m[2] - 1, +m[3])) / 864e5);
  if (n <= 0) return 'dnes';
  if (n === 1) return 'včera';
  if (n < 14) return `před ${n} dny`;
  if (n < 60) return `před ${Math.floor(n / 7)} týdny`;
  if (n < 365) return `před ${Math.floor(n / 30)} měsíci`;
  return 'před víc než rokem';
};
const tilt = uid => { let h = 0; for (const c of String(uid)) h = (h * 31 + c.charCodeAt(0)) | 0; return ((Math.abs(h) % 25) - 12) / 10; };

const STYLE = `
:host { display: block; }
* { box-sizing: border-box; }
ha-card { display: block; overflow: hidden; border-radius: 28px; border: 1px solid rgba(255,255,255,.08); color: #fff;
  background: radial-gradient(rgba(255,255,255,.05) 1px, transparent 1.4px) 0 0 / 18px 18px, #12100f;
  font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif); }
button { font: inherit; cursor: pointer; border: 0; color: inherit; }
button:focus-visible, a:focus-visible, .paper:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
.top { padding: 20px 18px 16px; background: linear-gradient(180deg, #2b211b, rgba(43,33,27,0)); }
.row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.title { font-size: 24px; font-weight: 800; color: #ffe38a; }
.dice { min-height: 40px; padding: 0 14px; border-radius: 999px; font-size: 14px; font-weight: 700; background: rgba(255,255,255,.1); }
.sub { margin: 4px 0 14px; color: #cfc3b8; font-size: 14px; }
.inrow { display: flex; gap: 8px; }
.inp { flex: 1; min-width: 0; height: 50px; padding: 0 15px; border-radius: 16px; font: inherit; font-size: 16px; color: #2a211b; background: #fff6df; border: 2px solid transparent; outline: none; }
.inp::placeholder { color: #857767; }
.inp:focus { border-color: #ffc94d; }
.save { height: 50px; padding: 0 18px; border-radius: 16px; font-weight: 800; color: #2a211b; background: #ffc94d; }
.chips { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 11px; }
.chip { min-height: 38px; padding: 0 12px; border-radius: 999px; font-size: 14px; font-weight: 600; background: rgba(255,255,255,.09); color: #eee4da; }
.chip.on { background: var(--c); color: #2a211b; }
.toast { font-size: 14px; color: #ffe38a; min-height: 20px; margin-top: 9px; }
.toast:empty { display: none; }
.toast.err { color: #ffa3a3; }
.board { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 16px 14px; padding: 12px 18px 22px; align-items: start; }
.paper { position: relative; min-height: 138px; padding: 20px 13px 11px; border-radius: 3px 3px 14px 3px; background: var(--c); color: #2a211b;
  transform: rotate(var(--r)); box-shadow: 0 8px 16px rgba(0,0,0,.45); display: flex; flex-direction: column; cursor: pointer; }
.paper::before { content: ''; position: absolute; top: -7px; left: 50%; width: 48px; height: 16px; margin-left: -24px; background: rgba(255,255,255,.42); transform: rotate(-2deg); }
.paper.open { grid-column: 1 / -1; transform: none; cursor: default; }
.paper.lucky { animation: pop .7s ease 2; }
@keyframes pop { 50% { transform: scale(1.06); box-shadow: 0 0 0 4px #fff, 0 8px 20px rgba(0,0,0,.5); } }
@media (prefers-reduced-motion: reduce) { .paper.lucky { animation: none; outline: 4px solid #fff; } }
.e { font-size: 22px; line-height: 1; }
.t { margin-top: 8px; font-size: 16px; font-weight: 700; line-height: 1.3; overflow-wrap: anywhere; }
.n { margin-top: 5px; font-size: 13.5px; line-height: 1.4; color: #51443a; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.m { margin-top: auto; padding-top: 10px; font-size: 12px; color: #5c4e43; }
.x { width: 40px; height: 40px; border-radius: 50%; background: rgba(0,0,0,.1); font-size: 16px; }
.f { width: 100%; margin-top: 9px; padding: 11px 12px; border-radius: 12px; font: inherit; font-size: 16px; color: #2a211b; background: rgba(255,255,255,.6); border: 1px solid rgba(0,0,0,.15); outline: none; }
.f:focus { border-color: #2a211b; }
.f.name { font-weight: 700; }
textarea.f { min-height: 90px; resize: vertical; line-height: 1.45; }
.open .chip { background: rgba(0,0,0,.09); color: #2a211b; }
.open .chip.on { background: #2a211b; color: #fff; }
.acts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.acts > * { min-height: 42px; padding: 0 14px; border-radius: 999px; font-size: 14px; font-weight: 700; background: rgba(0,0,0,.1); color: #2a211b; display: inline-flex; align-items: center; text-decoration: none; }
.acts .main { background: #2a211b; color: #fff; }
.sure { background: #b3261e !important; color: #fff !important; }
.empty { grid-column: 1 / -1; padding: 28px 16px; text-align: center; color: #cfc3b8; font-size: 15px; line-height: 1.5; border: 1px dashed rgba(255,255,255,.2); border-radius: 16px; }
details { margin: 0 18px 18px; border-top: 1px solid rgba(255,255,255,.1); }
summary { padding: 14px 0; font-size: 14px; font-weight: 700; color: #a9e5c0; cursor: pointer; }
.dr { display: flex; align-items: center; gap: 10px; padding: 6px 0; font-size: 14px; color: #cfc3b8; }
.dr span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.dr button { min-height: 38px; padding: 0 12px; border-radius: 999px; background: rgba(255,255,255,.09); font-size: 13px; }
`;

class ZahlednutoCard extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._items = null; this._open = null; this._kind = ''; this._loc = true; }
  static getStubConfig() { return { entity: 'todo.zahlednuto' }; }
  setConfig(c) {
    this._config = { entity: 'todo.zahlednuto', goals: 'todo.cile_a_prani', title: 'Zahlédnuto', ...(c || {}) };
    this._build();
  }
  set hass(h) { this._hass = h; if (!this._sub && this.isConnected) this._subscribe(); this._chips(); }
  connectedCallback() { if (this._hass && !this._sub) this._subscribe(); }
  disconnectedCallback() { if (this._sub) this._sub.then(u => typeof u === 'function' && u()).catch(() => {}); this._sub = null; }
  getCardSize() { return 6; }
  getGridOptions() { return { columns: 'full', min_columns: 6 }; }

  _subscribe() {
    const conn = this._hass && this._hass.connection; if (!conn) return;
    this._sub = conn.subscribeMessage(m => { this._items = (m && m.items) || []; this._err = ''; this._render(); }, { type: 'todo/item/subscribe', entity_id: this._config.entity });
    this._sub.catch(e => { this._items = []; this._err = `Seznam ${this._config.entity} se nepodařilo načíst.`; this._render(); console.warn(TAG, e); });
  }

  // Poloha telefonu přihlášeného člověka; doma se nenabízí.
  _gps() {
    const h = this._hass; if (!h) return '';
    const st = h.states || {}, p = st[this._config.person] || (h.user && Object.values(st).find(s => s.entity_id.startsWith('person.') && s.attributes.user_id === h.user.id));
    const a = p && p.attributes;
    return a && p.state !== 'home' && Number.isFinite(a.latitude) && Number.isFinite(a.longitude) ? `${a.latitude.toFixed(5)},${a.longitude.toFixed(5)}` : '';
  }

  _build() {
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card>
      <div class="top">
        <div class="row"><div class="title">👀 ${esc(this._config.title)}</div><button class="dice" id="dice" type="button">🎲 Vytáhni jeden</button></div>
        <div class="sub" id="sub"></div>
        <form id="add" autocomplete="off"><div class="inrow"><input class="inp" id="inp" aria-label="Co tě zaujalo?" placeholder="Co tě zaujalo?" maxlength="200" enterkeyhint="done"><button class="save" type="submit">Připnout</button></div></form>
        <div class="chips" id="chips"></div><div class="toast" id="toast" role="status"></div>
      </div>
      <div class="board" id="board"></div>
      <details id="done"><summary id="done-s"></summary><div id="done-l"></div></details></ha-card>`;
    this._$ = id => this.shadowRoot.getElementById(id);
    this._chipKey = null;
    this._$('add').addEventListener('submit', e => { e.preventDefault(); this._add(); });
    this._$('dice').addEventListener('click', () => this._lucky());
    this._$('chips').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.loc) this._loc = !this._loc; else this._kind = this._kind === b.dataset.k ? '' : b.dataset.k;
      this._chips();
    });
    this._$('board').addEventListener('click', e => this._click(e));
    this._$('done-l').addEventListener('click', e => this._click(e));
    this._$('board').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('paper')) { e.preventDefault(); e.target.click(); } });
    this._$('board').addEventListener('change', e => this._change(e));
    this._$('board').addEventListener('focusout', () => setTimeout(() => { if (this._dirty && !this._busy()) this._render(); }, 0));
    // Během ťuknutí se lístečky nepřekreslují, jinak by se klepnutí ztratilo.
    const up = () => setTimeout(() => { this._down = false; if (this._dirty && !this._busy()) this._render(); }, 60);
    this._$('board').addEventListener('pointerdown', () => { this._down = true; clearTimeout(this._dt); this._dt = setTimeout(up, 1500); });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) this._$('board').addEventListener(ev, up);
    this._chips(); this._render();
  }

  _kindChips(sel) { return Object.entries(KINDS).map(([k, [e, l, c]]) => `<button type="button" class="chip${sel === k ? ' on' : ''}" aria-pressed="${sel === k}" style="--c:${c}" data-k="${k}">${e} ${l}</button>`).join(''); }
  _chips() {
    if (!this._$) return;
    const g = !!this._gps(), key = [this._kind, this._loc, g].join();
    if (key === this._chipKey) return; this._chipKey = key;
    this._$('chips').innerHTML = this._kindChips(this._kind) + (g ? `<button type="button" class="chip${this._loc ? ' on' : ''}" aria-pressed="${this._loc}" style="--c:#fff" data-loc="1">📍 Uložit polohu</button>` : '');
  }
  _toast(t, err) { const x = this._$('toast'); x.textContent = t; x.classList.toggle('err', !!err); clearTimeout(this._tt); this._tt = setTimeout(() => { x.textContent = ''; }, 3500); }
  async _call(s, data, entity) {
    try { await this._hass.callService('todo', s, data, { entity_id: entity || this._config.entity }); return true; }
    catch (e) { console.warn(TAG, e); this._toast('Nepovedlo se to uložit. Zkus to znovu.', true); return false; }
  }
  _item(uid) { return (this._items || []).find(i => i.uid === uid); }
  _busy() { const a = this.shadowRoot.activeElement; return !!(a && a.classList.contains('f')); }

  async _add() {
    const inp = this._$('inp'), text = inp.value.trim();
    if (!text) { inp.focus(); return; }
    if (this._adding) return; this._adding = true;
    const ok = await this._call('add_item', { item: text, description: build({ kind: this._kind, date: today(), gps: this._loc ? this._gps() : '' }) });
    this._adding = false;
    if (ok) { inp.value = ''; this._kind = ''; this._chips(); this._toast('Připnuto 📌'); }
  }
  _lucky() {
    const l = (this._items || []).filter(i => i.status !== 'completed' && i.uid !== this._last);
    const all = l.length ? l : (this._items || []).filter(i => i.status !== 'completed');
    if (!all.length) { this._toast('Nástěnka je zatím prázdná.'); return; }
    const it = all[Math.floor(Math.random() * all.length)]; this._last = it.uid; this._open = null; this._render(true);
    const el = [...this._$('board').children].find(x => x.dataset.uid === it.uid);
    if (el) { el.classList.add('lucky'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  }
  async _change(e) {
    const p = e.target.closest('.paper'), it = p && this._item(p.dataset.uid); if (!it) return;
    if (e.target.classList.contains('name')) {
      const v = e.target.value.trim();
      if (!v) e.target.value = it.summary; else if (v !== it.summary && await this._call('update_item', { item: it.uid, rename: v })) this._toast('Uloženo ✓');
    } else if (e.target.classList.contains('note')) {
      if (await this._call('update_item', { item: it.uid, description: build({ ...parse(it.description), note: e.target.value }) })) this._toast('Uloženo ✓');
    }
  }
  async _click(e) {
    const box = e.target.closest('[data-uid]'); if (!box) return;
    const uid = box.dataset.uid, it = this._item(uid); if (!it) return;
    const k = e.target.closest('[data-k]'), a = e.target.closest('[data-a]');
    if (k) {
      const o = parse(it.description), ta = box.querySelector('.note');
      await this._call('update_item', { item: uid, description: build({ ...o, note: ta ? ta.value : o.note, kind: o.kind === k.dataset.k ? '' : k.dataset.k }) });
    } else if (a) {
      const act = a.dataset.a;
      if (act === 'close') { this._open = null; this._render(true); }
      else if (act === 'done') { if (await this._call('update_item', { item: uid, status: 'completed' })) { this._open = null; this._render(true); this._toast('Paráda, zažito! 🎉'); } }
      else if (act === 'undo') await this._call('update_item', { item: uid, status: 'needs_action' });
      else if (act === 'goal') {
        if (this._moving) return; this._moving = true;
        const o = parse(it.description), name = box.querySelector('.name').value.trim() || it.summary, note = box.querySelector('.note').value.trim();
        const d = [note, o.gps ? 'Poloha: ' + o.gps : ''].filter(Boolean).join('\n');
        if (await this._call('add_item', { item: name, ...(d ? { description: d } : {}) }, this._config.goals) && await this._call('remove_item', { item: uid })) { this._open = null; this._render(true); this._toast('Přesunuto do Cílů a přání ✨'); }
        this._moving = false;
      } else if (act === 'del') {
        if (!a.classList.contains('sure')) { a.classList.add('sure'); a.textContent = 'Opravdu smazat?'; setTimeout(() => { a.classList.remove('sure'); a.textContent = 'Smazat'; }, 3500); }
        else if (await this._call('remove_item', { item: uid })) { this._open = null; this._render(true); }
      }
    } else if (!box.classList.contains('open') && box.classList.contains('paper')) { this._open = uid; this._render(true); }
  }

  _paper(it) {
    const o = parse(it.description), [e, l, c] = kindOf(o.kind), st = `--c:${c};--r:${tilt(it.uid)}deg`;
    if (this._open !== it.uid) {
      const meta = [ago(o.date), o.gps ? '📍' : ''].filter(Boolean).join(' · ');
      return `<div class="paper" role="button" tabindex="0" data-uid="${esc(it.uid)}" style="${st}"><div class="e" title="${l}">${e}</div><div class="t">${esc(it.summary)}</div>${o.note.trim() ? `<div class="n">${esc(o.note)}</div>` : ''}<div class="m">${esc(meta)}</div></div>`;
    }
    return `<div class="paper open" data-uid="${esc(it.uid)}" style="${st}">
      <div class="row"><div class="e">${e}</div><button type="button" class="x" data-a="close" aria-label="Zavřít">✕</button></div>
      <input class="f name" aria-label="Název" value="${esc(it.summary)}" maxlength="200" enterkeyhint="done">
      <textarea class="f note" aria-label="Poznámka" placeholder="Kde to bylo, čím tě to zaujalo, kdo o tom mluvil…">${esc(o.note)}</textarea>
      <div class="chips">${this._kindChips(o.kind)}</div>
      <div class="acts"><button type="button" class="main" data-a="done">✓ Zažito</button>${(this._hass && this._hass.states || {})[this._config.goals] ? '<button type="button" data-a="goal">✨ Do Cílů a přání</button>' : ''}${o.gps ? `<a href="https://mapy.cz/zakladni?q=${encodeURIComponent(o.gps)}" target="_blank" rel="noopener noreferrer">📍 Mapa</a>` : ''}<button type="button" data-a="del">Smazat</button></div></div>`;
  }
  _render(force) {
    if (!this._$) return;
    if (!force && (this._down || this._busy())) { this._dirty = true; return; }
    this._dirty = false;
    const items = this._items || [], open = items.filter(i => i.status !== 'completed').reverse(), done = items.filter(i => i.status === 'completed');
    const n = open.length;
    this._$('sub').textContent = n ? `${n} ${pl(n, 'věc čeká', 'věci čekají', 'věcí čeká')}, až na ně bude chvilka`.replace('na ně', n === 1 ? 'na ni' : 'na ně') : 'Pár slov stačí, zbytek doplníš potom';
    this._$('board').innerHTML = this._items === null ? '<div class="empty">Načítám…</div>' : n ? open.map(i => this._paper(i)).join('') : `<div class="empty">${this._err ? esc(this._err) : 'Nástěnka je prázdná.<br>Zahlédl jsi něco? Připni to sem.'}</div>`;
    this._$('done').style.display = done.length ? '' : 'none';
    this._$('done-s').textContent = `✓ Zažito (${done.length})`;
    this._$('done-l').innerHTML = done.map(i => `<div class="dr" data-uid="${esc(i.uid)}"><span>${kindOf(parse(i.description).kind)[0]} ${esc(i.summary)}</span><button type="button" data-a="undo">Vrátit</button><button type="button" data-a="del">Smazat</button></div>`).join('');
  }
}
customElements.define(TAG, ZahlednutoCard);
window.customCards = window.customCards || [];
window.customCards.push({ type: TAG, name: 'Zahlédnuto', description: 'Nástěnka lístečků s věcmi, které tě cestou zaujaly.' });
})();
