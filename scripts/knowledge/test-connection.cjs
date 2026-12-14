'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../../js/knowledge-connection.js'),'utf8');
const projection=JSON.parse(fs.readFileSync(path.join(__dirname,'../../knowledge/sector-projection.json'),'utf8'));
const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../../data/academy.json'),'utf8'));
const clone=x=>JSON.parse(JSON.stringify(x));
function load(code){const context={module:{exports:{}},URL,URLSearchParams};vm.runInNewContext(code,context);return context.module.exports;}
const valid={sector:'K11',unit:'MR-104',chapter:'nouns',lang:'en'};
function contract(api){
 for(const lang of ['en','es','pt']) {
  const request={...valid,lang};const result=api.resolve(projection,manifest,request);
  assert.equal(result?.path,'chapters/01-nouns/chapter.json');assert.equal(result?.root,'ROOT-125');
  assert.equal(api.parse(new URL(api.chapterURL('https://academy.example/',request)).search).unit,'MR-104');
 }
 for(const q of ['sector=K11&unit=MR-105&chapter=nouns&lang=en','sector=K12&unit=MR-104&chapter=nouns&lang=en','sector=K11&unit=MR-104&chapter=pronouns&lang=en','sector=K11&unit=MR-104&chapter=absent&lang=en','sector=K11&unit=MR-104&chapter=nouns&lang=xx','sector=K11&unit=MR-104&chapter=nouns&lang=en&lang=pt','sector=K11&unit=MR-104&chapter=nouns&lang=en&return=https://evil.example/','sector=K11&chapter=nouns&lang=en','sector=K11&unit=MR-104&chapter=nouns&lang=en&nick=private']) assert.equal(api.parse(q),false,q);
 for(const mutate of [p=>p.sectors[10].destinations[0].launch=false,p=>p.sectors[10].destinations[0].unit='MR-105',p=>p.sectors[10].root='ROOT-130',p=>p.sectors[10].units=['MR-104','MR-105'],p=>p.units['MR-104'].sector='K12',p=>p.sectors[10].destinations[0].target=null]) {const p=clone(projection);mutate(p);assert.equal(api.resolve(p,manifest,valid),null);}
 const m=clone(manifest);m.chapters[0].path='https://evil.example/';assert.equal(api.resolve(projection,m,valid),null);
 assert(api.isOrigin('https://academy.example/knowledge/?sector=K11&unit=MR-104&lang=en','https://academy.example/',valid));
 for(const ref of ['https://evil.example/knowledge/?sector=K11&unit=MR-104&lang=en','https://academy.example/knowledge/?sector=K11&unit=MR-105&lang=en','https://academy.example/knowledge/?sector=K11&unit=MR-104&lang=en&lang=en','javascript:alert(1)']) assert.equal(api.isOrigin(ref,'https://academy.example/',valid),false);
}
contract(load(source));console.log('PASS independent positive/negative connection fixtures');
const mutants=[['launch guard',"destination?.launch !== true ||",''],['unit guard',"destination.unit !== request.unit ||",''],['root guard',"sector?.root !== 'ROOT-125' ||",''],['origin guard','actual.origin === expected.origin &&',''],['canonical path',"chapter.path !== 'chapters/01-nouns/chapter.json' ||",''],['sector allowlist',"request.sector !== 'K11' ||",'']];
for(const [name,from,to]of mutants){assert(source.includes(from),name);assert.throws(()=>contract(load(source.replace(from,to))),undefined,name);console.log('PASS killed mutation',name);}
