/* NAV-03: presentation-only connection adapter. No assessment or storage authority. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SIYAYOKnowledgeConnection = api;
})(typeof globalThis === 'undefined' ? this : globalThis, function () {
  'use strict';
  const languages = ['en', 'es', 'pt'];
  const linkId = 'connection-K11-chapters';
  // Individually authorized canonical identities. Existence in a manifest alone
  // cannot grant a connection; resolve also requires matching launch permission.
  const policy = Object.freeze([
    ['K11','ROOT-125','MR-104','nouns',1],
    ['K12','ROOT-130','MR-105','pronouns',2],
    ['K13','ROOT-150','MR-106','articles',6],
    ['K14','ROOT-155','MR-107','adjectives',4],
    ['K15','ROOT-166','MR-108','adverbs',5],
    ['K16','ROOT-173','MR-109','prepositions',7],
    ['K17','ROOT-189','MR-110','conjunctions',8],
    ['K18','ROOT-198','MR-111','numerals',10],
    ['K19','ROOT-202','MR-112','interjections',9]
  ].map(([sector,root,unit,chapter,number]) => Object.freeze({sector,root,unit,chapter,number,
    path:`chapters/${String(number).padStart(2,'0')}-${chapter}/chapter.json`})));
  const identity = request => policy.find(p => p.sector === request.sector && p.unit === request.unit && p.chapter === request.chapter);
  function parse(search) {
    const q = new URLSearchParams(search);
    const keys = ['sector', 'unit', 'chapter', 'lang'];
    if (!q.size) return null;
    if ([...q.keys()].some(k => !keys.includes(k)) || keys.some(k => q.getAll(k).length !== 1 || !q.get(k))) return false;
    const request = Object.fromEntries(keys.map(k => [k, q.get(k)]));
    if (!identity(request) || !languages.includes(request.lang)) return false;
    return Object.freeze(request);
  }
  function resolve(projection, manifest, request) {
    if (!request || !parse(new URLSearchParams(request).toString())) return null;
    const authorized = identity(request);
    if (!Array.isArray(projection?.sectors) || !Array.isArray(manifest?.chapters)) return null;
    const sectors = projection.sectors.filter(s => s?.id === request.sector);
    if (sectors.length !== 1) return null;
    const sector = sectors[0];
    const unit = projection?.units?.[request.unit];
    if (!Array.isArray(sector.destinations) || !Array.isArray(sector.units)) return null;
    const destinations = sector.destinations.filter(d => d?.surface === 'chapters');
    const chapters = manifest.chapters.filter(c => c?.slug === request.chapter);
    if (destinations.length !== 1 || chapters.length !== 1) return null;
    const destination = destinations[0], chapter = chapters[0];
    if (sector.root !== authorized.root || sector.units.length !== 1 || sector.units[0] !== request.unit || unit?.sector !== sector.id ||
        destination.target !== authorized.chapter ||
        destination?.launch !== true || destination.unit !== request.unit ||
        chapter.number !== authorized.number || chapter.path !== authorized.path || !['active', 'ready'].includes(chapter.status)) return null;
    return Object.freeze({...request, root: sector.root, surface: 'chapters', path: chapter.path, number: chapter.number});
  }
  function chapterURL(base, request) {
    if (!parse(new URLSearchParams(request).toString())) return null;
    return new URL('index.html?' + new URLSearchParams(request), base).href;
  }
  function originURL(base, request, focus = false) {
    if (!parse(new URLSearchParams(request).toString())) return null;
    return new URL('knowledge/?' + new URLSearchParams({sector:request.sector, unit:request.unit, lang:request.lang}) + (focus ? '#' + linkIdFor(request) : ''), base).href;
  }
  function linkIdFor(request) {
    return request && parse(new URLSearchParams(request).toString()) ? `connection-${request.sector}-chapters` : null;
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
  return Object.freeze({parse, resolve, chapterURL, originURL, isOrigin, linkId, linkIdFor});
});
