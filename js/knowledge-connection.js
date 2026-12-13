/* NAV-03: presentation-only connection adapter. No assessment or storage authority. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SIYAYOKnowledgeConnection = api;
})(typeof globalThis === 'undefined' ? this : globalThis, function () {
  'use strict';
  const languages = ['en', 'es', 'pt'];
  const linkId = 'connection-K11-chapters';
  function parse(search) {
    const q = new URLSearchParams(search);
    const keys = ['sector', 'unit', 'chapter', 'lang'];
    if (!q.size) return null;
    if ([...q.keys()].some(k => !keys.includes(k)) || keys.some(k => q.getAll(k).length !== 1 || !q.get(k))) return false;
    const request = Object.fromEntries(keys.map(k => [k, q.get(k)]));
    if (request.sector !== 'K11' || request.unit !== 'MR-104' || request.chapter !== 'nouns' || !languages.includes(request.lang)) return false;
    return Object.freeze(request);
  }
  function resolve(projection, manifest, request) {
    if (!request || parse(new URLSearchParams(request).toString()) === false) return null;
    const sector = projection?.sectors?.find(s => s.id === request.sector);
    const unit = projection?.units?.[request.unit];
    const destination = sector?.destinations?.find(d => d.surface === 'chapters' && d.target === request.chapter);
    const chapter = manifest?.chapters?.find(c => c.slug === request.chapter);
    if (sector?.root !== 'ROOT-125' || sector.units.length !== 1 || sector.units[0] !== request.unit || unit?.sector !== sector.id ||
        destination?.launch !== true || destination.unit !== request.unit ||
        chapter?.number !== 1 || chapter.path !== 'chapters/01-nouns/chapter.json' || !['active', 'ready'].includes(chapter.status)) return null;
    return Object.freeze({...request, root: sector.root, surface: 'chapters', path: chapter.path, number: chapter.number});
  }
  function chapterURL(base, request) {
    if (!parse(new URLSearchParams(request).toString())) return null;
    return new URL('index.html?' + new URLSearchParams(request), base).href;
  }
  function originURL(base, request, focus = false) {
    if (!parse(new URLSearchParams(request).toString())) return null;
    return new URL('knowledge/?' + new URLSearchParams({sector:request.sector, unit:request.unit, lang:request.lang}) + (focus ? '#' + linkId : ''), base).href;
  }
  function isOrigin(referrer, base, request) {
    if (!referrer || !parse(new URLSearchParams(request).toString())) return false;
    try {
      const actual = new URL(referrer), expected = new URL(originURL(base, request));
      const q = actual.searchParams;
      return actual.origin === expected.origin && [expected.pathname, expected.pathname+'index.html'].includes(actual.pathname) &&
        [...q.keys()].length === 3 && ['sector','unit','lang'].every(k => q.getAll(k).length === 1 && q.get(k) === expected.searchParams.get(k));
    } catch (_) { return false; }
  }
  return Object.freeze({parse, resolve, chapterURL, originURL, isOrigin, linkId});
});
