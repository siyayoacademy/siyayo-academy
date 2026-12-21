'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../../js/knowledge-connection.js'),'utf8');
const read=p=>JSON.parse(fs.readFileSync(path.join(__dirname,p),'utf8'));
const cases=read('connection-cases.json'),actual=read('../../knowledge/sector-projection.json'),manifest=read('../../data/academy.json');
const clone=x=>JSON.parse(JSON.stringify(x));
function load(code){const context={module:{exports:{}},URL,URLSearchParams};vm.runInNewContext(code,context);return context.module.exports;}
const request=(c,lang='en')=>({sector:c.sector,unit:c.unit,chapter:c.chapter,lang});
// Independent authorization fixture; this does not certify the served projection.
const projection=clone(actual);
for(const c of cases){const s=projection.sectors.find(s=>s.id===c.sector),d=s.destinations.find(d=>d.surface==='chapters');d.launch=true;d.unit=c.unit;}
function contract(api){
 for(const c of cases){
  const valid=request(c),i=projection.sectors.findIndex(s=>s.id===c.sector);
  for(const lang of ['en','es','pt']){
   const q=request(c,lang),r=api.resolve(projection,manifest,q);
   assert.equal(r?.path,c.path);assert.equal(r?.root,c.root);assert.equal(r?.number,c.number);
   assert.equal(api.parse(new URL(api.chapterURL('https://academy.example/',q)).search).unit,c.unit);
   assert.equal(api.linkIdFor(q),`connection-${c.sector}-chapters`);
   const origin=`https://academy.example/knowledge/?sector=${c.sector}&unit=${c.unit}&lang=${lang}`;
   assert.equal(api.originURL('https://academy.example/',q,true),origin+`#connection-${c.sector}-chapters`);
   assert(api.isOrigin(origin,'https://academy.example/',q));
   for(const ref of [origin.replace('academy.example','evil.example'),origin+'&lang='+lang,origin.replace('unit='+c.unit,'unit=MR-113'),origin.replace('lang='+lang,'lang=xx'),'javascript:alert(1)'])assert.equal(api.isOrigin(ref,'https://academy.example/',q),false);
  }
  const query=new URLSearchParams(valid).toString();
  for(const bad of [query+'&lang=pt',query+'&return=https://evil.example/',query+'&nick=private',query.replace('lang=en','lang=xx'),query.replace('&unit='+c.unit,''),query.replace(c.chapter,'../index'),query.replace(c.sector,'K20')])assert.equal(api.parse(bad),false,bad);
  for(const other of cases.filter(o=>o.sector!==c.sector)){
   assert.equal(api.parse(new URLSearchParams({...valid,unit:other.unit}).toString()),false);
   assert.equal(api.parse(new URLSearchParams({...valid,chapter:other.chapter}).toString()),false);
  }
  for(const mutate of [
   p=>p.sectors[i].destinations[0].launch=false,p=>p.sectors[i].destinations[0].unit='MR-113',
   p=>p.sectors[i].root='ROOT-999',p=>p.sectors[i].units=[c.unit,'MR-113'],
   p=>p.units[c.unit].sector='K20',p=>p.sectors[i].destinations[0].target=null,
   p=>p.sectors.push(clone(p.sectors[i])),p=>p.sectors[i].destinations.push(clone(p.sectors[i].destinations[0]))
  ]){const p=clone(projection);mutate(p);assert.equal(api.resolve(p,manifest,valid),null);}
  for(const mutation of [{path:'https://evil.example/'},{number:99},{status:'disabled'}]){
   const m=clone(manifest);Object.assign(m.chapters.find(x=>x.slug===c.chapter),mutation);assert.equal(api.resolve(projection,m,valid),null);
  }
  const duplicate=clone(manifest);duplicate.chapters.push(clone(duplicate.chapters.find(x=>x.slug===c.chapter)));assert.equal(api.resolve(projection,duplicate,valid),null);
  const one=clone(projection);for(const s of one.sectors)for(const d of s.destinations)if(s.id!==c.sector)d.launch=false;
  assert(api.resolve(one,manifest,valid));for(const other of cases.filter(o=>o.sector!==c.sector))assert.equal(api.resolve(one,manifest,request(other)),null);
 }
 for(const p of [null,{}, {sectors:{}}, {sectors:[{id:'K11'}]}])assert.equal(api.resolve(p,manifest,request(cases[0])),null);
 assert.equal(api.parse(''),null);assert.equal(api.resolve(projection,manifest,{}),null);
 for(const s of projection.sectors)for(const d of s.destinations)if(d.target===null)assert.equal(api.resolve(projection,manifest,{sector:s.id,unit:s.units[0],chapter:d.target,lang:'en'}),null);
}
contract(load(source));console.log('PASS adapter unit fixtures: 9 identities x 3 languages; individual authorization, cross-identity, origin and 56 inactive destinations');
const mutants=[['launch guard','destination?.launch !== true ||',''],['unit guard','destination.unit !== request.unit ||',''],['root guard','sector.root !== authorized.root ||',''],['origin guard','actual.origin === expected.origin &&',''],['canonical path','chapter.path !== authorized.path ||',''],['closed identity','!identity(request) ||',''],['canonical target','destination.target !== authorized.chapter ||','']];
for(const [name,from,to]of mutants){assert(source.includes(from),name);assert.throws(()=>contract(load(source.replace(from,to))),undefined,name);console.log('PASS killed mutation',name);}
const api=load(source);for(const c of cases){const d=actual.sectors.find(s=>s.id===c.sector).destinations.find(d=>d.surface==='chapters');assert.equal(Boolean(api.resolve(actual,manifest,request(c))),d.launch===true);}
console.log('PASS actual projection compatibility (not expansion publication)');
