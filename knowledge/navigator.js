'use strict';
// NAV-03: individually authorized introductory chapter connections; no assessment routing.
const $ = id => document.getElementById(id);
const langs = ['en', 'es', 'pt'];
const copy = {
  en: {units:'Editorial units',dest:'Candidate connections',pending:'Connection not enabled yet',back:'Return',next:'Next sector',invalid:'Invalid address. Select a sector.',source:'Original editorial title',review:'Review pending',ok:'Document reviewed',heading:'Knowledge Navigator',language:'Interface language',sectors:'Knowledge sectors',home:'Return to SIYAYO Academy Home'},
  es: {units:'Unidades editoriales',dest:'Conexiones candidatas',pending:'Conexión aún no habilitada',back:'Volver',next:'Siguiente sector',invalid:'Dirección inválida. Seleccione un sector.',source:'Título editorial original',review:'Revisión pendiente',ok:'Documento revisado',heading:'Navegador del conocimiento',language:'Idioma de interfaz',sectors:'Sectores del conocimiento',home:'Volver al inicio de SIYAYO Academy'},
  pt: {units:'Unidades editoriais',dest:'Conexões candidatas',pending:'Conexão ainda não habilitada',back:'Retornar',next:'Próximo setor',invalid:'Endereço inválido. Selecione um setor.',source:'Título editorial original',review:'Revisão pendente',ok:'Documento revisado',heading:'Navegador do conhecimento',language:'Idioma da interface',sectors:'Setores de conhecimento',home:'Retornar ao início da SIYAYO Academy'}
};
const names = {chapters:'CHAPTERS & QWS',qw:'QUESTION WORDS',dna:'VERBS DNA',experience:'EXPERIENCE',func13:'FUNC-13',piano:'PIANINHO',journey:'GOLDEN SEED',master:'MASTER VIP'};
let data, academy, state, depth = 0;
const add = (parent, tag, text) => {
  const el = document.createElement(tag);
  el.textContent = text;
  if (tag === 'button') el.type = 'button';
  parent.append(el);
  return el;
};
function preferredLanguage() {
  const config = academy.localization || {};
  let saved = '';
  try { saved = localStorage.getItem(config.storageKey || 'siyayo.interfaceLanguage') || ''; } catch (_) {}
  const candidates = [saved, ...(navigator.languages || [navigator.language])];
  return candidates.map(x => String(x).trim().toLowerCase().split('-')[0]).find(x => langs.includes(x)) || config.defaultInterfaceLanguage || 'pt';
}
function read() {
  const q = new URLSearchParams(location.search);
  const k = q.get('sector') || 'K02', u = q.get('unit'), lang = q.get('lang') || preferredLanguage();
  const sector = data.sectors.find(s => s.id === k);
  if ([...q.keys()].some(x => !['sector','unit','lang'].includes(x)) ||
      ['sector','unit','lang'].some(x => q.getAll(x).length > 1 || q.has(x) && !q.get(x)) ||
      !sector || !langs.includes(lang) || u && !sector.units.includes(u)) return null;
  return {k, u, lang};
}
function saveView() {
  history.replaceState({...history.state,nav02:true,depth,focus:document.activeElement?.id || '',scroll:scrollY}, '');
}
function restoreView() {
  const view = history.state;
  if (!view?.nav02) return;
  requestAnimationFrame(() => {
    const link = document.querySelector('#destinations a');
    if (!view.focus && link && location.hash === '#' + link.id) {
      if (link) { link.focus(); link.scrollIntoView({block:'nearest'}); saveView(); return; }
    }
    $(view.focus)?.focus({preventScroll:true});
    if (Number.isFinite(view.scroll)) scrollTo(0, view.scroll);
  });
}
function change(next) {
  if (state && state.k === next.k && state.u === next.u && state.lang === next.lang) return;
  saveView();
  const q = new URLSearchParams({sector:next.k, lang:next.lang});
  if (next.u) q.set('unit', next.u);
  history.pushState({nav02:true,depth:++depth}, '', location.pathname + '?' + q);
  state = next;
  render();
  (next.u ? $('unit-' + next.u) : $('heading')).focus();
  saveView();
}
function render() {
  const invalid = !state, lang = state?.lang || preferredLanguage(), c = copy[lang];
  document.documentElement.lang = lang;
  document.documentElement.dataset.interfaceLanguage = lang;
  document.title = 'SIYAYO · ' + c.heading;
  $('pageTitle').textContent = c.heading;
  $('home').setAttribute('aria-label', c.home);
  $('langs').setAttribute('aria-label', c.language);
  $('sectors').setAttribute('aria-label', c.sectors);
  $('notice').textContent = invalid ? c.invalid : '';
  if (!invalid) {
    try { localStorage.setItem(academy.localization?.storageKey || 'siyayo.interfaceLanguage', lang); } catch (_) {}
  }
  for (const b of $('langs').querySelectorAll('button')) {
    b.id = 'language-' + b.dataset.lang;
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    b.classList.toggle('is-active', b.dataset.lang === lang);
    b.disabled = invalid;
    b.onclick = () => change({...state, lang:b.dataset.lang});
  }
  $('sectors').replaceChildren();
  for (const s of data.sectors) {
    const b = add($('sectors'), 'button', s.id + ' · ' + s.label[lang]);
    b.id = 'sector-' + s.id;
    b.setAttribute('aria-current', String(s.id === state?.k));
    b.onclick = () => change({k:s.id,u:null,lang});
  }
  $('units').replaceChildren();
  $('destinations').replaceChildren();
  $('back').textContent = c.back;
  $('back').disabled = depth === 0;
  $('back').onclick = () => history.back();
  $('next').textContent = c.next;
  $('next').disabled = invalid;
  $('next').onclick = () => change({k:data.sectors[(data.sectors.findIndex(s => s.id === state.k) + 1) % 20].id,u:null,lang});
  $('destHeading').textContent = c.dest;
  if (invalid) { $('heading').textContent = '—'; $('meta').textContent = ''; return; }
  const sector = data.sectors.find(s => s.id === state.k);
  $('heading').textContent = sector.id + ' · ' + sector.label[lang];
  const unitLabel = sector.units.length === 1
    ? {en:'Editorial unit',es:'Unidad editorial',pt:'Unidade editorial'}[lang]
    : c.units;
  $('meta').textContent = sector.root + ' · ' + sector.units.length + ' ' + unitLabel + ' · ' + c.source;
  for (const id of sector.units) {
    const u = data.units[id];
    const b = add($('units'), 'button', id + ' · ' + u.title + ' — ' + (u.review === 'REVIEWED' ? c.ok : c.review));
    b.id = 'unit-' + id;
    b.setAttribute('aria-current', String(id === state.u));
    b.onclick = () => change({...state,u:id});
  }
  for (const d of sector.destinations) {
    const request = {sector:state.k, unit:state.u, chapter:d.target, lang};
    const resolved = d.surface === 'chapters' && SIYAYOKnowledgeConnection.resolve(data, academy, request);
    if (resolved) {
      const title = academy.chapters.find(c => c.slug === resolved.chapter).title[lang];
      const label = {en:`Open ${title} · introductory study`,es:`Abrir ${title} · estudio introductorio`,pt:`Abrir ${title} · estudo introdutório`}[lang];
      const link = add($('destinations'), 'a', label);
      link.id = SIYAYOKnowledgeConnection.linkIdFor(request);
      link.href = SIYAYOKnowledgeConnection.chapterURL(new URL('../', location.href), request);
      link.addEventListener('click', () => { link.focus({preventScroll:true}); saveView(); });
    } else add($('destinations'), 'span', names[d.surface] + ' · ' + c.pending);
  }
}
Promise.all(['sector-projection.json','../data/academy.json'].map(url => fetch(url).then(r => {
  if (!r.ok) throw Error('registry');
  return r.json();
}))).then(([projection, manifest]) => {
  data = projection;
  academy = manifest;
  state = read();
  depth = history.state?.nav02 ? history.state.depth || 0 : 0;
  history.replaceState({...history.state,nav02:true,depth}, '');
  render();
  restoreView();
  $('home').addEventListener('click', saveView);
  window.addEventListener('pagehide', saveView);
  window.addEventListener('pageshow', restoreView);
  window.addEventListener('popstate', () => {
    depth = history.state?.nav02 ? history.state.depth || 0 : 0;
    state = read();
    render();
    restoreView();
  });
}).catch(() => { $('notice').textContent = 'Registry unavailable / Registro indisponível'; });
