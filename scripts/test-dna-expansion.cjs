const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const verbs=read('data/lexicon/verbs/actions.json'),modules=read('data/lexicon/verbs/dna-modules.json').modules;
assert.equal(verbs.length,101);assert.equal(modules.length,8);
const assigned=modules.flatMap(m=>m.verbs);assert.equal(assigned.length,101);assert.equal(new Set(assigned).size,101);
for(const v of verbs){assert(assigned.includes(v.id));assert(modules.find(m=>m.id===v.lexicalDomain).verbs.includes(v.id));assert(!v.verbFunction.includes('movement'),'Lexical displacement must not imply progressive aspect');}
const subject=(v,t,f,s='first-singular',l='en')=>read('data/lexicon/verbs/'+v+'-subject-forms.json').tenses[t].forms[f].find(x=>x.subject===s)?.sentences[l];
const cases=[
 ['be','present','interrogative','first-singular','en','Am I here?'],
 ['be','past','negative','third-singular-feminine','en','She was not here.'],
 ['be','future','interrogative','third-plural','en','Will they be here?'],
 ['have','present','negative','third-singular-masculine','en','He does not have time to help.'],
 ['do','past','interrogative','first-singular','en','Did I do the exercise?'],
 ['make','past','affirmative','first-singular','en','I made a cake.'],
 ['give','present','affirmative','first-singular','es','Yo doy una respuesta clara.'],
 ['give','present','affirmative','third-plural','pt','Eles dão uma resposta clara.'],
 ['like','present','affirmative','first-singular','es','A mí me gusta esta música.'],
 ['like','past','interrogative','first-plural','es','¿A nosotros nos gustó esta música?'],
 ['prefer','past','affirmative','third-plural','es','Ellos prefirieron el té.'],
 ['say','future','affirmative','first-singular','es','Yo diré hola.'],
 ['say','future','affirmative','first-singular','pt','Eu direi olá.'],
 ['put','past','affirmative','first-singular','pt','Eu coloquei o livro na mesa.'],
 ['stay','present','affirmative','first-singular','es','Yo me quedo en casa.'],
 ['sit','present','affirmative','first-plural','es','Nosotros nos sentamos en el banco.'],
 ['become','present','affirmative','first-plural','es','Nosotros nos volvemos más fuertes.'],
 ['set','future','affirmative','first-singular','pt','Eu porei a mesa.'],
 ['die','past','affirmative','third-plural','es','Ellos murieron en la historia.'],
 ['drive','past','affirmative','first-singular','es','Yo conduje con cuidado.'],
 ['leave','past','affirmative','first-plural','pt','Nós saímos cedo.'],
 ['happen','past','interrogative','third-singular-neuter','en','Did it happen in the story?']
];
for(const[v,t,f,s,l,expected]of cases)assert.equal(subject(v,t,f,s,l),expected,[v,t,f,s,l].join('/'));
for(const id of ['happen','cost']){
 assert.equal(subject(id,'present','affirmative'),undefined);
 for(const node of Object.values(read('data/lexicon/verbs/'+id+'-subject-forms.json').tenses))for(const list of Object.values(node.forms))assert.deepEqual(list.map(x=>x.subject),['third-singular-neuter','third-plural']);
}
for(const v of verbs){
 for(const [tense,node]of Object.entries(read('data/lexicon/verbs/'+v.id+'-subject-forms.json').tenses)){
  for(const[form,list]of Object.entries(node.forms)){
   for(const entry of list){
    const en=entry.sentences.en;
    if(v.id==='be')assert(!/\b(?:do|does|did)\b/i.test(en));
    if(tense==='past'&&form==='affirmative'&&v.id!=='be')assert.equal(entry.targetWords.en,v.forms.past);
    if(tense==='present'&&form==='affirmative'&&entry.subject.startsWith('third-singular')&&v.id!=='be')assert.equal(entry.targetWords.en,v.forms.thirdPersonSingular);
   }
  }
 }
}
console.log('PASS: 101 verbs, exclusive module coverage, lexical/grammatical axes, restricted subjects and 22 independent EN/ES/PT language fixtures.');
