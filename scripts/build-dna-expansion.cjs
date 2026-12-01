/* Authored Master VIP lexical expansion. Regenerate with: node scripts/build-dna-expansion.cjs.
 * Six Spanish subject positions are represented by five unique forms (ustedes, not vosotros).
 * Portuguese uses você/vocês. BE studies location (estar); quality/ser is a separate construction.
 */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'data/lexicon/verbs');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const save=(p,v)=>fs.writeFileSync(path.join(root,p),JSON.stringify(v,null,2)+'\n');
// lemma | past | participle | gerund | Spanish | Portuguese | contextual complements EN / ES / PT
const rows=`
be|was|been|being|estar|estar|here|aquí|aqui
have|had|had|having|tener|ter|time to help|tiempo para ayudar|tempo para ajudar
do|did|done|doing|hacer|fazer|the exercise|el ejercicio|o exercício
make|made|made|making|hacer|fazer|a cake|un pastel|um bolo
get|got|gotten|getting|recibir|receber|a message|un mensaje|uma mensagem
give|gave|given|giving|dar|dar|a clear answer|una respuesta clara|uma resposta clara
take|took|taken|taking|tomar|pegar|the bus|el autobús|o ônibus
put|put|put|putting|poner|colocar|the book on the table|el libro en la mesa|o livro na mesa
keep|kept|kept|keeping|guardar|guardar|the receipt|el recibo|o recibo
let|let|let|letting|dejar|deixar|the team choose|que el equipo elija|a equipe escolher
know|knew|known|knowing|saber|saber|the answer|la respuesta|a resposta
think|thought|thought|thinking|pensar|pensar|about the question|en la pregunta|na pergunta
believe|believed|believed|believing|creer|acreditar|in this idea|en esta idea|nesta ideia
feel|felt|felt|feeling|sentir|sentir|the cold|el frío|o frio
want|wanted|wanted|wanting|querer|querer|more time|más tiempo|mais tempo
like|liked|liked|liking|disfrutar|apreciar|this music|de esta música|esta música
prefer|preferred|preferred|preferring|preferir|preferir|tea|el té|chá
remember|remembered|remembered|remembering|recordar|lembrar|the story|la historia|a história
forget|forgot|forgotten|forgetting|olvidar|esquecer|the address|la dirección|o endereço
realize|realized|realized|realizing|notar|perceber|the difference|la diferencia|a diferença
seem|seemed|seemed|seeming|parecer|parecer|different|diferente|diferente
mean|meant|meant|meaning|significar|significar|a lot to the team|mucho para el equipo|muito para a equipe
look|looked|looked|looking|mirar|olhar|at the picture|la imagen|para a imagem
see|saw|seen|seeing|ver|ver|the mountains|las montañas|as montanhas
ask|asked|asked|asking|preguntar|perguntar|about the course|por el curso|sobre o curso
answer|answered|answered|answering|responder|responder|the question|a la pregunta|à pergunta
call|called|called|calling|llamar|ligar|the school|a la escuela|para a escola
say|said|said|saying|decir|dizer|hello|hola|olá
tell|told|told|telling|contar|contar|a story|una historia|uma história
introduce|introduced|introduced|introducing|presentar|apresentar|the new student|al nuevo estudiante|o novo estudante
meet|met|met|meeting|conocer|conhecer|new people|a nuevas personas|novas pessoas
send|sent|sent|sending|enviar|enviar|a message|un mensaje|uma mensagem
live|lived|lived|living|vivir|morar|near the school|cerca de la escuela|perto da escola
stay|stayed|stayed|staying|quedar|ficar|at home|en casa|em casa
clean|cleaned|cleaned|cleaning|limpiar|limpar|the kitchen|la cocina|a cozinha
wash|washed|washed|washing|lavar|lavar|the dishes|los platos|a louça
watch|watched|watched|watching|ver|assistir|the film|la película|ao filme
wait|waited|waited|waiting|esperar|esperar|for the bus|el autobús|o ônibus
sit|sat|sat|sitting|sentar|sentar|on the bench|en el banco|no banco
enjoy|enjoyed|enjoyed|enjoying|disfrutar|aproveitar|the break|del descanso|a pausa
dance|danced|danced|dancing|bailar|dançar|at the party|en la fiesta|na festa
cry|cried|cried|crying|llorar|chorar|during the film|durante la película|durante o filme
worry|worried|worried|worrying|preocupar|preocupar|about the result|por el resultado|com o resultado
die|died|died|dying|morir|morrer|in the story|en la historia|na história
cost|cost|cost|costing|costar|custar|more than expected|más de lo esperado|mais do que o esperado
pay|paid|paid|paying|pagar|pagar|the bill|la cuenta|a conta
sell|sold|sold|selling|vender|vender|books|libros|livros
save|saved|saved|saving|ahorrar|economizar|money|dinero|dinheiro
use|used|used|using|usar|usar|this tool|esta herramienta|esta ferramenta
drive|drove|driven|driving|conducir|dirigir|carefully|con cuidado|com cuidado
leave|left|left|leaving|salir|sair|early|temprano|cedo
travel|traveled|traveled|traveling|viajar|viajar|by train|en tren|de trem
follow|followed|followed|following|seguir|seguir|the instructions|las instrucciones|as instruções
fall|fell|fallen|falling|caer|cair|into the water|al agua|na água
happen|happened|happened|happening|suceder|acontecer|in the story|en la historia|na história
become|became|become|becoming|volverse|ficar|stronger|más fuerte|mais forte
learn|learned|learned|learning|aprender|aprender|a new word|una palabra nueva|uma palavra nova
decide|decided|decided|deciding|decidir|decidir|to help|ayudar|ajudar
plan|planned|planned|planning|planear|planejar|the trip|el viaje|a viagem
try|tried|tried|trying|intentar|tentar|again|de nuevo|de novo
finish|finished|finished|finishing|terminar|terminar|the task|la tarea|a tarefa
change|changed|changed|changing|cambiar|mudar|the plan|el plan|o plano
break|broke|broken|breaking|romper|quebrar|the glass|el vaso|o copo
cut|cut|cut|cutting|cortar|cortar|the paper|el papel|o papel
divide|divided|divided|dividing|dividir|dividir|the cake|el pastel|o bolo
drop|dropped|dropped|dropping|soltar|soltar|the rope|la cuerda|a corda
hold|held|held|holding|sostener|segurar|the rope|la cuerda|a corda
lose|lost|lost|losing|perder|perder|the key|la llave|a chave
miss|missed|missed|missing|extrañar|sentir|the family|a la familia|saudade da família
set|set|set|setting|poner|pôr|the table|la mesa|a mesa
throw|threw|thrown|throwing|lanzar|jogar|the ball|la pelota|a bola
fight|fought|fought|fighting|luchar|lutar|for peace|por la paz|pela paz
win|won|won|winning|ganar|ganhar|the game|el juego|o jogo`.trim().split('\n').map(r=>r.split('|'));
const esOverrides={
 estar:['estoy estás está estamos están','estuve estuviste estuvo estuvimos estuvieron'],
 tener:['tengo tienes tiene tenemos tienen','tuve tuviste tuvo tuvimos tuvieron','tendr'],
 hacer:['hago haces hace hacemos hacen','hice hiciste hizo hicimos hicieron','har'],
 dar:['doy das da damos dan','di diste dio dimos dieron'],
 poner:['pongo pones pone ponemos ponen','puse pusiste puso pusimos pusieron','pondr'],
 saber:['sé sabes sabe sabemos saben','supe supiste supo supimos supieron','sabr'],
 pensar:['pienso piensas piensa pensamos piensan'],
 creer:[null,'creí creíste creyó creímos creyeron'],
 sentir:['siento sientes siente sentimos sienten','sentí sentiste sintió sentimos sintieron'],
 querer:['quiero quieres quiere queremos quieren','quise quisiste quiso quisimos quisieron','querr'],
 preferir:['prefiero prefieres prefiere preferimos prefieren','preferí preferiste prefirió preferimos prefirieron'],
 recordar:['recuerdo recuerdas recuerda recordamos recuerdan'],
 parecer:['parezco pareces parece parecemos parecen'],
 ver:['veo ves ve vemos ven','vi viste vio vimos vieron'],
 decir:['digo dices dice decimos dicen','dije dijiste dijo dijimos dijeron','dir'],
 contar:['cuento cuentas cuenta contamos cuentan'],
 conocer:['conozco conoces conoce conocemos conocen'],
 enviar:['envío envías envía enviamos envían'],
 sentar:['siento sientas sienta sentamos sientan'],
 morir:['muero mueres muere morimos mueren','morí moriste murió morimos murieron'],
 costar:['cuesto cuestas cuesta costamos cuestan'],
 conducir:['conduzco conduces conduce conducimos conducen','conduje condujiste condujo condujimos condujeron'],
 salir:['salgo sales sale salimos salen',null,'saldr'],
 seguir:['sigo sigues sigue seguimos siguen','seguí seguiste siguió seguimos siguieron'],
 caer:['caigo caes cae caemos caen','caí caíste cayó caímos cayeron'],
 volver:['vuelvo vuelves vuelve volvemos vuelven'],
 soltar:['suelto sueltas suelta soltamos sueltan'],
 sostener:['sostengo sostienes sostiene sostenemos sostienen','sostuve sostuviste sostuvo sostuvimos sostuvieron','sostendr'],
 perder:['pierdo pierdes pierde perdemos pierden']
};
const ptOverrides={
 estar:['estou está estamos estão','estive esteve estivemos estiveram'],
 ter:['tenho tem temos têm','tive teve tivemos tiveram'],
 fazer:['faço faz fazemos fazem','fiz fez fizemos fizeram','far'],
 dar:['dou dá damos dão','dei deu demos deram'],
 saber:['sei sabe sabemos sabem','soube soube soubemos souberam'],
 sentir:['sinto sente sentimos sentem'],
 querer:['quero quer queremos querem','quis quis quisemos quiseram'],
 preferir:['prefiro prefere preferimos preferem'],
 esquecer:['esqueço esquece esquecemos esquecem'],
 parecer:['pareço parece parecemos parecem'],
 ver:['vejo vê vemos veem','vi viu vimos viram'],
 dizer:['digo diz dizemos dizem','disse disse dissemos disseram','dir'],
 conhecer:['conheço conhece conhecemos conhecem'],
 dirigir:['dirijo dirige dirigimos dirigem'],
 sair:['saio sai saímos saem','saí saiu saímos saíram'],
 seguir:['sigo segue seguimos seguem'],
 cair:['caio cai caímos caem','caí caiu caímos caíram'],
 perder:['perco perde perdemos perdem'],
 'pôr':['ponho põe pomos põem','pus pôs pusemos puseram','por']
};
function conjugate(lemma,lang,tense){
 const overrides=(lang==='es'?esOverrides:ptOverrides)[lemma]||[],i=tense==='present'?0:tense==='past'?1:2;
 if(i<2&&overrides[i])return overrides[i].split(' ');
 if(i===2){const stem=overrides[2]||lemma;return(lang==='es'?['é','ás','á','emos','án']:['ei','á','emos','ão']).map(e=>stem+e);}
 const stem=lemma.slice(0,-2),ending=lemma.slice(-2);let result;
 if(lang==='es'){
  const ends=tense==='present'?{ar:['o','as','a','amos','an'],er:['o','es','e','emos','en'],ir:['o','es','e','imos','en']}:{ar:['é','aste','ó','amos','aron'],er:['í','iste','ió','imos','ieron'],ir:['í','iste','ió','imos','ieron']};
  result=ends[ending].map(e=>stem+e);
  if(tense==='past'&&ending==='ar')result[0]=result[0].replace(/cé$/,'qué').replace(/gé$/,'gué').replace(/zé$/,'cé');
 }else{
  const ends=tense==='present'?{ar:['o','a','amos','am'],er:['o','e','emos','em'],ir:['o','e','imos','em']}:{ar:['ei','ou','amos','aram'],er:['i','eu','emos','eram'],ir:['i','iu','imos','iram']};
  result=ends[ending].map(e=>stem+e);
  if(tense==='past'&&ending==='ar')result[0]=result[0].replace(/cei$/,'quei').replace(/gei$/,'guei').replace(/çei$/,'cei');
 }return result;
}
const subjects=read('data/grammar/subjects.json').items;
const enSubjects=['I','You','He','She','It','We','You','They'],esSubjects=['Yo','Tú','Él','Ella','Eso','Nosotros','Ustedes','Ellos'],ptSubjects=['Eu','Você','Ele','Ela','Isso','Nós','Vocês','Eles'];
const esIndex=[0,1,2,2,2,3,4,4],ptIndex=[0,1,1,1,1,2,3,3];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const third=w=>w==='have'?'has':w==='do'?'does':/[^aeiou]y$/.test(w)?w.slice(0,-1)+'ies':/(s|sh|ch|x|z|o)$/.test(w)?w+'es':w+'s';
const modules=[
 ['essentials','Estrutura e ações essenciais','Structure & essential actions','Estructura y acciones esenciales','be have do make get give take put keep let'],
 ['mind','Pensamento, percepção e preferência','Thought, perception & preference','Pensamiento, percepción y preferencias','know think believe feel want like prefer remember forget realize seem mean look see need understand'],
 ['communication','Comunicação e relações','Communication & relationships','Comunicación y relaciones','ask answer call say tell introduce meet send talk speak listen write share'],
 ['daily-life','Rotina, casa e vida','Daily life & home','Vida cotidiana y hogar','live stay clean wash watch wait sit enjoy dance cry worry die eat drink sleep wake cook play'],
 ['resources','Compras e recursos','Shopping & resources','Compras y recursos','cost pay sell save use buy serve'],
 ['movement','Movimento e acontecimentos','Motion & events','Desplazamiento y acontecimientos','drive leave travel follow fall happen become go come walk run arrive'],
 ['learning','Aprendizagem e planejamento','Learning & planning','Aprendizaje y planificación','learn decide plan try finish change study read begin choose work'],
 ['results','Manipulação e resultado','Handling & results','Manipulación y resultados','break cut divide drop hold lose miss set throw fight win open close find']
].map(([id,pt,en,es,words])=>({id,title:{en,es,pt},verbs:words.split(' ')}));
const old=read('data/lexicon/verbs/actions.json'),newIds=new Set(rows.map(r=>r[0]));
const actions=old.filter(v=>!newIds.has(v.id));
const examples=read('data/lexicon/verbs/action-examples.json');examples.items=examples.items.filter(v=>!newIds.has(v.verb));
for(const row of rows){
 const [id,past,pp,gerund,esRaw,pt,enRest,esRest,ptRest]=row,es=id==='become'?'volver':esRaw;
 const reflexiveEs=['stay','sit','worry','become'].includes(id),reflexivePt=id==='worry';
 const esPronouns=['me','te','se','nos','se'],ptPronouns=['me','se','nos','se'];
 const translations={en:id,es:es+(reflexiveEs?'se':''),pt:pt+(reflexivePt?'-se':'')};
 const verb={id,lemma:id,translations,verbFunction:[id==='be'?'state':'action'],regularity:past.endsWith('ed')?'regular':'irregular',forms:{thirdPersonSingular:id==='be'?'is':third(id),past,pastParticiple:pp,gerund},tags:['master-vip'],lexicalDomain:modules.find(m=>m.verbs.includes(id)).id};
 if(['happen','cost'].includes(id))verb.allowedSubjects=['third-singular-neuter','third-plural'];
 if(id==='be'){verb.translations.es='ser / estar';verb.translations.pt='ser / estar';}
 actions.push(verb);
 const matrix={$schema:'../../schemas/verb-subject-forms.schema.json',version:'1.0.0',verb:id,tenses:{}};
 for(const tense of ['present','past','future']){
  const esForms=conjugate(es,'es',tense),ptForms=conjugate(pt,'pt',tense);matrix.tenses[tense]={forms:{}};
  for(const form of ['affirmative','negative','interrogative']){
   matrix.tenses[tense].forms[form]=subjects.map((s,k)=>{
    const singular=[2,3,4].includes(k),negative=form==='negative',question=form==='interrogative';
    let enVerb=tense==='past'?past:singular?third(id):id,enSentence;
    if(id==='be'&&tense!=='future'){
     enVerb=tense==='present'?(k===0?'am':singular?'is':'are'):([0,2,3,4].includes(k)?'was':'were');
     enSentence=question?`${cap(enVerb)} ${enSubjects[k]==='I'?'I':enSubjects[k].toLowerCase()} ${enRest}`:`${enSubjects[k]} ${enVerb}${negative?' not':''} ${enRest}`;
    }else if(tense==='future'){
     enVerb=id;enSentence=question?`Will ${enSubjects[k]==='I'?'I':enSubjects[k].toLowerCase()} ${id} ${enRest}`:`${enSubjects[k]} will${negative?' not':''} ${id} ${enRest}`;
    }else if(negative||question){
     enVerb=id;const aux=tense==='past'?'did':singular?'does':'do';
     enSentence=question?`${cap(aux)} ${enSubjects[k]==='I'?'I':enSubjects[k].toLowerCase()} ${id} ${enRest}`:`${enSubjects[k]} ${aux} not ${id} ${enRest}`;
    }else enSentence=`${enSubjects[k]} ${enVerb} ${enRest}`;
    let esVerb=esForms[esIndex[k]],ptVerb=ptForms[ptIndex[k]];
    let esTail=esRest,ptTail=ptRest;
    if(id==='let'&&tense==='past')esTail='que el equipo eligiera';
    if(['seem','become'].includes(id)&&k>=5){esTail=esTail.replace('fuerte','fuertes').replace('diferente','diferentes');ptTail=ptTail.replace('forte','fortes').replace('diferente','diferentes');}
    let esSentence=`${esSubjects[k]} ${negative?'no ':''}${reflexiveEs?esPronouns[esIndex[k]]+' ':''}${esVerb} ${esTail}`;
    let ptSentence=`${ptSubjects[k]} ${negative?'não ':''}${reflexivePt?ptPronouns[ptIndex[k]]+' ':''}${ptVerb} ${ptTail}`;
    // GUSTAR requires a dative experiencer rather than subject-for-subject substitution.
    if(id==='like'){
     const datives=['me','te','le','le','le','nos','les','les'],gustar={present:'gusta',past:'gustó',future:'gustará'};
     esVerb=gustar[tense];esSentence=`${['A mí','A ti','A él','A ella','A ese ser','A nosotros','A ustedes','A ellos'][k]} ${negative?'no ':''}${datives[k]} ${esVerb} esta música`;
    }
    return{subject:s.id,sentences:{en:enSentence+(question?'?':'.'),es:(question?'¿':'')+esSentence+(question?'?':'.'),pt:ptSentence+(question?'?':'.')},targetWords:{en:enVerb,es:esVerb,pt:ptVerb}};
   }).filter(entry=>!verb.allowedSubjects||verb.allowedSubjects.includes(entry.subject));
  }
 }
 if(id==='like')verb.translations.es='gustar';
 const sentence={$schema:'../../schemas/verb-sentence-forms.schema.json',items:Object.entries(matrix.tenses).map(([tense,node])=>({verb:id,tense,forms:Object.fromEntries(Object.entries(node.forms).map(([form,entries])=>{const{subject,...value}=entries[0];return[form,value]}))}))};
 save(`data/lexicon/verbs/${id}-subject-forms.json`,matrix);save(`data/lexicon/verbs/${id}-sentence-forms.json`,sentence);
 const sample=matrix.tenses.present.forms.affirmative[0];examples.items.push({verb:id,examples:sample.sentences,targetWords:sample.targetWords});
}
for(const verb of actions){verb.lexicalDomain=modules.find(m=>m.verbs.includes(verb.id)).id;verb.verbFunction=[verb.id==='be'?'state':'action'];}
save('data/lexicon/verbs/actions.json',actions);save('data/lexicon/verbs/action-examples.json',examples);
save('data/lexicon/verbs/dna-modules.json',{version:'1.0.0',source:{title:'Master VIP — Studying Verbs',url:'https://drive.google.com/file/d/1NEQkBPJt88KS6r9xJw9uEYZBpaGPEuiM/view'},modules});
let source=fs.readFileSync(path.join(root,'js/verb-explorer.js'),'utf8');
for(const [key,suffix]of [['SENTENCE_FORM_URLS','sentence'],['SUBJECT_FORM_URLS','subject']])source=source.replace(new RegExp(key+'=\\[[^\\]]*\\]'),key+'='+JSON.stringify(actions.map(v=>`data/lexicon/verbs/${v.id}-${suffix}-forms.json`)));
fs.writeFileSync(path.join(root,'js/verb-explorer.js'),source);
console.log(`Built ${rows.length} new verbs; ${actions.length} total; ${modules.length} modules.`);
