(function(root){
 'use strict';
 let verbs=[],modules=[],selected='all',query='',visible=[],onSelect=null,currentId=null;
 const $=id=>document.getElementById(id);
 const fold=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function matches(v){return(selected==='all'||v.lexicalDomain===selected)&&(!query||[v.lemma,...Object.values(v.translations||{})].some(s=>fold(s).includes(query)));}
 function renderList(){
  visible=verbs.map((v,index)=>({v,index})).filter(({v})=>matches(v));
  const list=$('verbList');list.replaceChildren();
  for(const{v,index}of visible){const b=document.createElement('button');b.type='button';b.dataset.index=index;b.textContent=v.lemma;b.className=v.id===currentId?'active':'';b.setAttribute('aria-pressed',String(v.id===currentId));list.append(b);}
  $('dnaResultCount').textContent=visible.length+' de '+verbs.length+' verbos';
  $('dnaEmpty').hidden=visible.length!==0;
  $('previousVerb').disabled=$('nextVerb').disabled=visible.length<2;
 }
 function renderModules(){
  const host=$('dnaModuleList');host.replaceChildren();
  for(const m of [{id:'all',title:{pt:'Todos os módulos',en:'All modules'},verbs:verbs.map(v=>v.id)},...modules]){
   const b=document.createElement('button');b.type='button';b.dataset.module=m.id;b.className='dna-module'+(selected===m.id?' active':'');b.setAttribute('aria-pressed',String(selected===m.id));
   const title=document.createElement('span');title.textContent=m.title.pt;
   const count=document.createElement('small');count.textContent=m.verbs.length+' verbos · '+m.title.en;b.append(title,count);
   b.onclick=()=>{selected=m.id;renderModules();updateFilter();};host.append(b);
  }
 }
 function updateFilter(){renderList();if(visible.length&&!visible.some(({v})=>v.id===currentId))onSelect(visible[0].index);}
 function description(v){
  const m=modules.find(m=>m.id===v.lexicalDomain);
  return(m?.title.pt||'')+' · '+(v.regularity==='irregular'?'Irregular em inglês':'Regular em inglês');
 }
 function constructionNote(v){
  const note=v.id==='be'?'STATE · localização: be / estar. Qualidade (ser) será estudada como outra construção.':'ACTION · forma simples no modelo Master VIP.';
  const special=v.id==='like'?' Em espanhol, gustar usa o experienciador: A mí me gusta esta música.':v.allowedSubjects?' Neste sentido, as frases usam IT e THEY para coisas ou acontecimentos.':'';
  return note+special;
 }
 root.SIYAYODnaModules={
  async load(items,callback){
   const response=await fetch('data/lexicon/verbs/dna-modules.json');if(!response.ok)throw Error('DNA modules unavailable');
   const data=await response.json();verbs=items;modules=data.modules;onSelect=callback;
   const assigned=modules.flatMap(m=>m.verbs);if(assigned.length!==verbs.length||new Set(assigned).size!==verbs.length||verbs.some(v=>!assigned.includes(v.id)))throw Error('Invalid DNA module coverage');
   $('dnaSearch').addEventListener('input',e=>{query=fold(e.target.value.trim());updateFilter();});
   $('dnaClear').onclick=()=>{$('dnaSearch').value='';query='';selected='all';renderModules();updateFilter();$('dnaSearch').focus();};
   renderModules();renderList();
  },
  renderList,
  select(v){currentId=v.id;if(!matches(v)){selected=v.lexicalDomain;query='';$('dnaSearch').value='';renderModules();}renderList();$('dnaConstructionNote').textContent=constructionNote(v);},
  description,
  step(delta){if(!visible.length)return;const i=visible.findIndex(({v})=>v.id===currentId);onSelect(visible[(i+delta+visible.length)%visible.length].index);}
 };
})(window);
