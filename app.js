{
const $=s=>document.querySelector(s),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const PAT=[['steady','Always there','is there all the time','M12 60H148'],['waves','Comes and goes','comes and goes','M8 78q18-60 36 0t36 0 36 0 36 0'],['bursts','Sudden attacks','comes in sudden attacks','M8 96h30l6-70 6 70h42l6-70 6 70h44'],['rising','Getting worse','is getting worse','M10 100Q90 96 148 18'],['falling','Getting better','is getting better','M10 18Q60 92 148 100']];
const LEV=[['I notice it, but I do everything','I can still do everything',C(84,24,12)+L('M82 44L76 74M81 48l20 14M81 48L62 62M76 74l20 14-2 20M76 74L62 92 44 100')],['It slows me down','it slows me down',C(88,32,12)+L('M80 50L72 78M79 54l22 14M72 78l12 30M72 78l-12 30')+`<path class="o" d="M102 68l4 42"/>`],['I skip some things','I have to skip some things',`<path class="o" d="M50 34v76M50 82h38v28"/>`+C(68,24,12)+L('M66 44v32M66 50l20 14M66 76h30v32')],['I can only do the basics','I can only do the basics',`<path class="o" d="M36 90h88M44 90v20M116 90v20"/>`+C(88,44,12)+L('M66 78Q66 54 80 54M66 78h34v30M72 62l24 8-2-14')],['I can’t do anything else','I can’t do anything else',`<path class="o" d="M10 60v52M10 100h140v12"/><rect class="of" x="16" y="78" width="30" height="13" rx="6"/>`+C(42,68,12)+L('M60 86h82')]];
const HELP=['Trouble breathing or shortness of breath','Chest pain or discomfort lasting two minutes or more','Fainting or loss of consciousness','Confusion, or being hard to wake','Being unable to speak','Sudden dizziness, weakness or change in vision','Sudden, severe pain anywhere','Severe belly pain or pressure','Bleeding that will not stop','Coughing up or vomiting blood','Severe vomiting or diarrhea that does not stop','Swelling of the face, eyes or tongue','A head or spine injury, or another serious injury','Choking, or swallowing something poisonous','Thoughts of ending your life or harming someone'];
const LASTS=['Seconds','Minutes','Hours','Days','It never stops'],OFTEN=['Once so far','Now and then','Most days','Every day','Many times a day'],BEFORE=['No, this is new','Yes, just like this','Yes, but this is different'];
const blank=()=>({sym:'',side:'front',places:[],feels:[],own:'',ans:{},scale:-1,num:'',unit:'days',onset:'',pat:'',lasts:'',often:'',before:'',usual:-1,worst:-1,worse:[],better:[],also:[],worry:'',tried:'',done:false});
let S={view:'start',i:0,list:[blank()]},Q=null,find='',group='';
const cur=()=>S.list[S.i],Y=()=>SYM[cur().sym];
const seq=()=>[...(Y().where?['where']:[]),'feel','ask','time','much','change','card'];
const and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const chip=(k,t,on)=>`<button class="chip" data-k="${k}:${esc(t)}" aria-pressed="${on}">${t}</button>`;
const chips=(key,list)=>`<div class="row">${list.map(t=>chip(key,t,Array.isArray(cur()[key])?cur()[key].includes(t):cur()[key]===t)).join('')}</div>`;
const tile=(d,b,t,on,k)=>`<button class="pic" data-k="${k}"${on===null?'':` aria-pressed="${on}"`}>${svg(d)}<span><b>${b}</b>${t||''}</span></button>`;
// ---- Card text
const feelOpts=e=>e.feels.map(id=>SYM[e.sym].opts.find(o=>o[0]===id)).filter(Boolean);
const since=e=>+e.num>0?`${e.num} ${+e.num===1?e.unit.slice(0,-1):e.unit}`:'';
const spots=e=>e.places.map(p=>'my '+p.toLowerCase());
const scaleText=e=>{const s=SYM[e.sym].scale;if(!s||e.scale<0)return'';const it=s[1][e.scale];return it[2]||it[0]};
function sentence(e){if(!e.sym)return'';const y=SYM[e.sym],w=feelOpts(e).map(o=>o[3]);
 let a=since(e)?`For the past ${since(e).replace(/^1 /,'')}, I’ve had `:'I have ';
 const place=e.places.length?` ${e.sym==='pain'||e.sym==='joint'||e.sym==='numb'||e.sym==='swell'?'in':'on'} ${and(spots(e))}`:'';
 a+=e.sym==='pain'?`${w.length?and(w)+' ':''}pain${place}.`:`${y.noun}${place}${w.length?(place?', ':' ')+and(w):''}.`;
 if(e.own.trim())a+=` I’d describe it as: ${e.own.trim().replace(/[.\s]+$/,'')}.`;
 const b=[e.onset&&(e.onset==='Suddenly'?'started suddenly':'came on slowly'),e.pat&&PAT.find(p=>p[0]===e.pat)[2]].filter(Boolean);
 if(b.length)a+=` It ${and(b)}.`;
 if(e.worst>=0)a+=` At its worst, ${LEV[e.worst][1]}.`;
 return a}
const facts=e=>{const y=SYM[e.sym];if(!y)return[];const med=[...new Set([y.med,...feelOpts(e).map(o=>o[4])].filter(Boolean))];
 return[['Symptom',y.name],['Where',e.places.join(', ')],['Description',feelOpts(e).map(o=>o[1]+(e.sym==='bowel'?` (${o[2].toLowerCase()})`:'')).join(', ')],['In my words',e.own.trim()],['Medical words',med.join(', ')],[y.scale?.[0].replace(/\?$/,''),scaleText(e)],...y.ask.map(q=>[q[0].replace(/\?$/,''),(e.ans[q[0]]||[]).join(', ')]),['Started',[since(e)&&since(e)+' ago',e.onset.toLowerCase()].filter(Boolean).join(', ')],['Pattern',e.pat&&PAT.find(p=>p[0]===e.pat)[1]],['Each time lasts',e.lasts],['How often',e.often],['Had it before',e.before],['Most days',e.usual>=0&&LEV[e.usual][0]],['At its worst',e.worst>=0&&LEV[e.worst][0]],['Worse with',e.worse.join(', ')],['Better with',e.better.join(', ')],['Also have',e.also.map(k=>SYM[k].name).join(', ')],['Already tried',e.tried.trim()],['My main worry',e.worry.trim()]].filter(f=>f[1])};
const entry=e=>`<div class="entry"><blockquote>${esc(sentence(e))}</blockquote>${e.feels.length?`<div class="minis">${e.feels.map(i=>svg(PIX[i])).join('')}</div>`:''}<dl>${facts(e).map(f=>`<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join('')}</dl></div>`;
const live=()=>`<h2>For my doctor</h2><p class="soft">Say this first</p>${entry(cur())}`;
// ---- Body map. Picture-left is the person's right in front view, and their left in back view.
const parts=()=>{const e=cur(),f=e.side==='front',n=f?['Face or head','Throat','Chest','Upper belly','Lower belly']:['Back of head','Back of neck','Upper back','Middle back','Lower back'];
 const mid=['<ellipse cx="100" cy="34" rx="23" ry="27"','<rect x="89" y="61" width="22" height="16" rx="4"','<path d="M72 78h56l-3 48H75z"','<path d="M75 128h50l-1 34H76z"','<path d="M76 164h48l4 34H72z"'].map((s,i)=>[n[i],s]);
 const sd=[['shoulder','<circle cx="58" cy="90" r="15"'],['upper arm','<rect x="40" y="106" width="20" height="38" rx="8"'],['elbow','<circle cx="46" cy="154" r="11"'],['forearm','<rect x="33" y="166" width="17" height="42" rx="7"'],['hand or wrist','<ellipse cx="38" cy="223" rx="12" ry="15"'],[f?'hip or groin':'buttock','<path d="M72 200h27v28H68z"'],[f?'thigh':'back of thigh','<path d="M68 230h30l-3 62H72z"'],[f?'knee':'back of knee','<circle cx="83" cy="306" r="14"'],[f?'shin':'calf','<rect x="72" y="321" width="21" height="52" rx="8"'],[f?'foot or ankle':'heel or ankle','<ellipse cx="80" cy="386" rx="16" ry="11"']];
 const shape=([name,s],tf='')=>`${s} ${tf} class="part" role="button" tabindex="0" data-k="places:${name}" aria-pressed="${e.places.includes(name)}" aria-label="${name}"><title>${name}</title></${s.slice(1).split(' ')[0]}>`;
 const l=f?'Right ':'Left ',r=f?'Left ':'Right ';
 return `<svg viewBox="0 0 200 410"><text x="6" y="18">Your ${l.trim().toLowerCase()}</text><text x="194" y="18" text-anchor="end">Your ${r.trim().toLowerCase()}</text>${mid.map(m=>shape(m)).join('')}${sd.map(m=>shape([l+m[0],m[1]])).join('')}${sd.map(m=>shape([r+m[0],m[1]],'transform="translate(200 0) scale(-1 1)"')).join('')}</svg>`};
const scaleDraw=d=>d===null?L('M50 90L110 30M50 30l60 60','o','stroke-width:3'):d[0]==='#'?SCALE.sw(d):d.startsWith('r:')?SCALE.size(+d.slice(2)):SCALE[d];
const helpHTML=`<section class="help"><h2>Get help now instead</h2><p>Call 911 in the US or Canada, or your local emergency number, for any of these. For thoughts of suicide you can also call or text 988.</p><ul>${HELP.map(h=>`<li>${h}</li>`).join('')}</ul><p class="soft">Adapted from the emergency warning signs on <a href="${ML}001927.htm" style="color:inherit">MedlinePlus</a>.</p></section>`;
const WORDS={};
const picker=()=>{const q=find.trim().toLowerCase(),hit=k=>{const y=SYM[k];if(!q)return true;WORDS[k]=[y.name,y.find,...y.opts.map(o=>o[1]+' '+o[2]+' '+(o[4]||''))].join(' ').toLowerCase().split(/[^a-z0-9’]+/);const miss=w=>!WORDS[k].some(x=>x.startsWith(w));return!q.split(/\s+/).some(miss)};
 const g=GROUPS.map(([n,ks])=>[n,ks.filter(hit)]).filter(x=>x[1].length);
 return g.length?g.map(([n,ks])=>`<section><h3>${n}</h3><div class="grid sm">${ks.map(k=>tile(PIX[SYM[k].pic],SYM[k].name,'',null,'sym:'+k)).join('')}</div></section>`).join(''):'<p>No match. Try a simpler word, such as “itchy” or “dizzy”.</p>'};
const VIEW={
start:()=>`<h1>${S.list.length>1?'Add another symptom':'Show your doctor what it feels like'}</h1><p>Pick the pictures that match. You’ll get a short card to read out or hand over.</p><label for="find"><b>What is bothering you${S.list.length>1?' too':' most'}?</b></label><div class="row"><input id="find" type="search" placeholder="Search, or pick below" value="${esc(find)}">${S.list.length>1?'<button data-k="cancel:1">Back to my card</button>':'<button data-k="demo:1">See a filled-in example</button>'}</div><div id="picker">${picker()}</div>${helpHTML}`,
where:()=>`<h2>${Y().where}</h2><p>Tap every place.</p><div class="body">${parts()}<div><div class="row">${['front','back'].map(s=>`<button class="chip" data-k="side:${s}" aria-pressed="${cur().side===s}">${s==='front'?'Front':'Back'}</button>`).join('')}</div><h3>Marked</h3>${cur().places.length?`<div class="row">${cur().places.map(p=>`<button data-k="places:${p}" aria-label="Remove ${p}">${p} ×</button>`).join('')}</div>`:'<p class="soft">Nothing yet</p>'}</div></div>`,
feel:()=>{const y=Y(),e=cur(),o=id=>y.opts.find(x=>x[0]===id);return`<h2>${y.pick||'Which picture feels most like it?'}</h2><p>Choose up to three. If none fits, use your own words below.</p><div class="grid">${y.opts.map(x=>tile(PIX[x[0]],x[1],x[2],e.feels.includes(x[0]),'feels:'+x[0])).join('')}</div><h3><label for="own">None of these, or something to add?</label></h3><textarea id="own" maxlength="200" placeholder="It feels like…">${esc(e.own)}</textarea><h2 style="margin-top:30px">Hard to choose? Compare</h2><p>These are easy to mix up. Try the check, then tap the side that fits.</p>${y.cmp.map(c=>`<div class="cmp"><h4>${c[2]}</h4><div>${[[c[0],c[1],c[3]],[c[1],c[0],c[4]]].map(([a,b,t])=>`<button class="pic" data-k="versus:${a}/${b}" aria-pressed="${e.feels.includes(a)}">${svg(PIX[a])}<span><b>${o(a)[1]}</b>${t}</span><em>${e.feels.includes(a)?'Chosen':'More like this'}</em></button>`).join('')}</div></div>`).join('')}`},
ask:()=>{const y=Y(),e=cur();return`<h2>What your doctor will likely ask</h2><p>Skip anything you’re not sure about.</p>${y.scale?`<h3>${y.scale[0]}</h3><div class="grid sm">${y.scale[1].map((s,i)=>tile(scaleDraw(s[1]),s[0],'',e.scale===i,'scale:'+i)).join('')}</div>`:''}${y.ask.map((q,i)=>`<h3>${q[0]}</h3><div class="row">${q[1].map(t=>chip('ans'+i,t,(e.ans[q[0]]||[]).includes(t))).join('')}</div>`).join('')}`},
time:()=>{const e=cur();return`<h2>When does it happen?</h2><h3>It started</h3><div class="row"><input id="num" aria-label="How many" type="number" min="1" max="99" inputmode="numeric" style="width:90px" value="${esc(e.num)}"><select id="unit" aria-label="Unit">${['hours','days','weeks','months','years'].map(u=>`<option${u===e.unit?' selected':''}>${u}</option>`).join('')}</select><span>ago</span></div><h3>It came on</h3>${chips('onset',['Suddenly','Slowly'])}<h3>Since then</h3><div class="grid sm">${PAT.map(p=>tile(`<path class="o" style="stroke-width:2" d="M8 8v104h144"/><path class="r" d="${p[3]}"/>`,p[1],'',e.pat===p[0],'pat:'+p[0])).join('')}</div><h3>Each time lasts</h3>${chips('lasts',LASTS)}<h3>How often</h3>${chips('often',OFTEN)}<h3>Have you had this before?</h3>${chips('before',BEFORE)}`},
much:()=>`<h2>How much does it stop you?</h2><p>Think of the past week. Mark most days, then the worst it got. This shows how much it affects you. It can’t tell you how serious the cause is.</p>${LEV.map((l,i)=>`<div class="lev">${svg(l[2])}<b>${l[0]}</b><div><button class="chip" data-k="usual:${i}" aria-pressed="${cur().usual===i}" aria-label="Most days: ${l[0]}">Most days</button><button class="chip" data-k="worst:${i}" aria-pressed="${cur().worst===i}" aria-label="Worst: ${l[0]}">Worst</button></div></div>`).join('')}`,
change:()=>{const e=cur();return`<h2>What changes it?</h2><h3>Worse with</h3>${chips('worse',Y().worse)}<h3>Better with</h3>${chips('better',Y().better)}<h3>Do you also have any of these?</h3><div class="row">${Object.keys(SYM).filter(k=>k!==e.sym).map(k=>`<button class="chip" data-k="also:${k}" aria-pressed="${e.also.includes(k)}">${SYM[k].name}</button>`).join('')}</div><h3><label for="tried">What have you already tried?</label></h3><textarea id="tried" maxlength="300">${esc(e.tried)}</textarea><h3><label for="worry">What worries you most about it?</label></h3><textarea id="worry" maxlength="300">${esc(e.worry)}</textarea>`},
card:()=>`<h2>Your card is ready</h2><p>Read the first sentence out loud at the start of your visit. The medical words describe the feeling and don’t name a cause.</p><aside><h2>For my doctor</h2><p class="soft">Say this first</p>${S.list.map((e,i)=>entry(e)+`<div class="row" style="margin:12px 0 0"><button data-k="edit:${i}">Edit ${SYM[e.sym].name.toLowerCase()}</button>${S.list.length>1?`<button data-k="drop:${i}">Remove</button>`:''}</div>`).join('')}</aside><div class="row" style="margin-top:16px"><button class="go" data-k="copy:card">Copy the card as text</button>${S.list.length<4?'<button data-k="more:1">Add another symptom</button>':''}<button data-k="reset:1">Start over</button><span id="said" role="status"></span></div>${helpHTML}`
};
function describe(){const st=S.view;if(st==='start'||!cur().sym)return VIEW.start();const q=seq(),i=q.indexOf(st),last=st==='card',y=Y();
 const prog=`<ol class="steps" aria-label="Step ${i+1} of ${q.length}">${q.map((_,j)=>`<li class="${j<=i?'on':''}"></li>`).join('')}</ol>`;
 const nav=`<div class="row foot"><button data-k="go:-1">Back</button>${last?'':`<button class="go" data-k="go:1">${i===q.length-2?'Make my card':'Next'}</button>`}</div>`;
 const now=i===0?`<div class="now" style="margin-bottom:22px"><b>${y.now[0]}:</b><ul>${y.now[1].map(t=>`<li>${t}</li>`).join('')}</ul><p class="soft">Adapted from <a style="color:inherit" href="${ML+y.src}.htm">MedlinePlus</a> and its <a style="color:inherit" href="${ML}001927.htm">emergency signs</a>. Not a complete list.</p></div>`:'';
 return prog+now+(last?`<div style="max-width:720px">${VIEW.card()}${nav}</div>`:`<div class="two"><section>${VIEW[st]()}${nav}</section><aside id="live" aria-label="Card so far">${live()}</aside></div>`)}
// ---- Picture test: unlabelled pictures, answers hidden until the end, totals kept across people on this device
const KEY='symptom-sketch-test-v1',shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let T={people:0,hit:{},seen:{}};try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&x.hit&&x.seen)T=x}catch{}
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(T))}catch{}};
const all=Object.entries(SYM).flatMap(([k,s])=>s.opts.map(o=>({id:o[0],word:k==='bowel'?o[2]:o[1],k,sym:s,words:s.opts.map(p=>k==='bowel'?p[2]:p[1])})));
const by=Object.fromEntries(all.map(a=>[a.id,a]));
// A mixed round takes the least-tested pictures first, so every picture fills up evenly.
const deal=pool=>shuffle(pool).map(x=>({id:x.id,sym:x.sym.name,opts:shuffle([x.word,...shuffle(x.words.filter(w=>w!==x.word)).slice(0,3)])}));
const begin=()=>{const pool=group?all.filter(a=>a.k===group):shuffle(all).sort((a,b)=>(T.seen[a.id]||0)-(T.seen[b.id]||0)).slice(0,20);Q={i:0,ans:[],items:deal(pool)}};
const pct=id=>T.seen[id]?Math.round(100*(T.hit[id]||0)/T.seen[id]):0;
const asking=()=>Q&&Q.i<Q.items.length;
const question=()=>{const q=Q.items[Q.i];return`<div class="quiz"><h2>${q.sym}: which one is this?</h2><p class="soft">Picture ${Q.i+1} of ${Q.items.length}</p>${svg(PIX[q.id])}<div class="opts">${[...q.opts,'Not sure'].map(o=>`<button data-k="ans:${esc(o)}">${o}</button>`).join('')}</div>${Q.i?'<div class="row foot"><button data-k="unanswer:1">Back</button></div>':''}</div>`};
function test(){
 if(asking())return question();
 const seen=all.filter(a=>T.seen[a.id]).sort((a,b)=>pct(a.id)-pct(b.id));
 const pick=`<div class="row"><label for="group">Pictures to test</label><select id="group"><option value="">20 mixed, least tested first</option>${Object.entries(SYM).map(([k,s])=>`<option value="${k}"${k===group?' selected':''}>${s.name} (${s.opts.length})</option>`).join('')}</select><button class="go" data-k="quiz:1">${T.people?'Start another round':'Start the test'}</button></div>`;
 return`<h1>Can people read the pictures?</h1><p>Hand this to someone who hasn’t seen the site. They see each picture without its word and choose what it shows. Answers stay hidden until the end so they can’t learn as they go.</p><p>Testing with people on their own phones? <a href="#picture-results" style="color:inherit">Get the tester link and add up their results</a>.</p>${pick}${T.people?`<h2 style="margin-top:28px">${T.people} ${T.people===1?'round':'rounds'} finished</h2><p>${seen.length} of ${all.length} pictures tested. The red line marks 66%, the pass mark used in a published test of pain pictograms. Redraw any picture that stays below it. Percentages mean little before a picture has about 20 answers.</p>${seen.map(a=>`<div class="res">${svg(PIX[a.id])}<div>${a.word} <span class="soft">${a.sym.name}</span><div class="bar"><i style="width:${pct(a.id)}%"></i></div></div><b>${T.hit[a.id]||0} of ${T.seen[a.id]}</b></div>`).join('')}<div class="row" style="margin-top:16px"><button data-k="copy:test">Copy results</button><button data-k="clear:1">Clear results</button><span id="said" role="status"></span></div>`:''}`}
// ---- Stage 1 test. A tester opens #take-picture-test on their own phone and sends back a code; #picture-results adds the codes up.
const MINE='symptom-sketch-stage1-mine',CODES='symptom-sketch-stage1-codes';
const load=(key,none)=>{try{return JSON.parse(localStorage.getItem(key))??none}catch{return none}},save=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v))}catch{}};
// mine: this tester's finished code, or their place in the test, so a reload loses neither. added: what the last paste did.
let mine={},codes=[],added=null;
const enter=()=>{Q=null;added=null;
 if(view()==='take-picture-test'){const m=load(MINE,{});mine=m.print===STAGE1.print?m:{};if(mine.Q?.items?.every(q=>by[q.id]))Q=mine.Q}
 if(view()==='picture-results'){const c=load(CODES,[]);codes=Array.isArray(c)?c:[]}};
const keepMine=m=>{mine={print:STAGE1.print,...m};save(MINE,mine)};
function take(){
 if(asking())return question();
 if(mine.code)return`<div class="quiz"><h1>Thank you. One last step</h1><p>Send this code to the person who asked you to take the test. Your answers don’t reach them until you do.</p><p class="code">${esc(mine.code)}</p><div class="row"><button class="go" data-k="copy:mine">Copy the code</button><span id="said" role="status"></span></div><p class="soft">The code holds the words you chose and a random number. It has no name and nothing about your health.</p><p class="soft">Please don’t describe the pictures to anyone who may still take the test.</p><div class="row foot"><button data-k="take:1">Start again for someone else</button></div></div>`;
 return`<div class="quiz"><h1>What do these pictures show?</h1><p>You’ll see ${STAGE1.items.length} pictures of how pain or dizziness can feel. For each one, choose the word that fits best. If you can’t tell, choose “Not sure”.</p><p>This tests the pictures, not you. It isn’t about your own health.</p><p>Please take it only if you haven’t seen Symptom sketch before, and don’t ask anyone for help.</p><div class="row"><button class="go" data-k="take:1">Start</button></div></div>`}
const testerLink=()=>location.href.split('#')[0]+'#take-picture-test';
const onlyHere=()=>location.protocol==='file:'||/^(localhost|127\.|\[::1\])/.test(location.hostname);
const count=(n,one,many)=>`${n} ${n===1?one:many}`;
function results(){const t=STAGE1.tally(codes),g=STAGE1.GOAL,total=t.pictures.length,share=p=>Math.floor(100*p.hit/t.people);
 const said=added?[added.added&&count(added.added,'result added','results added'),added.repeat&&count(added.repeat,'was already here','were already here'),added.old&&count(added.old,'is from an earlier set of drawings and was left out','are from an earlier set of drawings and were left out'),added.damaged&&count(added.damaged,'code is incomplete or mistyped. Ask for it again','codes are incomplete or mistyped. Ask for them again')].filter(Boolean).join('. ')||'No codes found in that text':'';
 const old=codes.filter(c=>STAGE1.decode(c).state==='old').length;
 const verdict=t.done?(t.passed?'Stage 1 passed':'Stage 1 not passed yet'):`${t.people} of ${g.people} people so far`;
 return`<h1>Picture test results</h1><h3>1. Send this link to ${g.people} people who haven’t seen the site</h3><p class="code">${esc(testerLink())}</p>${onlyHere()?'<p><b>This page is open from your own computer, so the link works only here.</b> Put the site online before you send it.</p>':''}<div class="row"><button data-k="copy:link">Copy the link</button></div>
<h3><label for="paste">2. Paste the codes they send back</label></h3><textarea id="paste" placeholder="Paste one code or many. Whole messages are fine."></textarea><div class="row"><button class="go" data-k="addcodes:1">Add results</button><span id="said" role="status">${said}</span></div>
${old?`<p class="soft">${count(old,'saved result is','saved results are')} from an earlier set of drawings and not counted.</p>`:''}${t.people?`<h2 style="margin-top:28px">${verdict}</h2><p>${t.reached} of ${total} pictures reach 66%. The stage passes when at least ${g.pictures} do, with ${g.people} people. “Not sure” counts as a wrong answer.</p>${[...t.pictures].sort((a,b)=>a.hit-b.hit).map(p=>`<div class="res">${svg(PIX[p.id])}<div>${p.word} <span class="soft">${SYM[p.k].name}</span><div class="bar"><i style="width:${share(p)}%"></i></div>${p.wrong.length?`<span class="soft">Chosen instead: ${p.wrong.map(w=>`${w[0]} ${w[1]}`).join(', ')}</span>`:''}</div><b>${p.hit} of ${t.people}</b></div>`).join('')}<div class="row" style="margin-top:16px"><button data-k="copy:results">Copy results</button></div>`:''}
${codes.length?`<details><summary>Codes added (${codes.length})</summary><p class="soft">They are kept only in this browser. Copy them somewhere safe.</p><div class="row"><button data-k="copy:codes">Copy all codes</button></div>${codes.map(c=>`<div class="row"><span class="code">${esc(c)}</span><button data-k="dropcode:${esc(c)}">Remove</button></div>`).join('')}</details>`:''}`}
const resultsText=()=>{const t=STAGE1.tally(codes);return`Stage 1 picture test, ${count(t.people,'person','people')}: ${t.reached} of ${t.pictures.length} pictures reach 66%\n${t.pictures.map(p=>`${SYM[p.k].name}, ${p.word}: ${p.hit} of ${t.people}${p.wrong.length?` (instead: ${p.wrong.map(w=>w.join(' ')).join(', ')})`:''}`).join('\n')}`};
// ---- Drawing and events
const PAGES={describe,'picture-test':test,'take-picture-test':take,'picture-results':results};
const view=()=>{const h=location.hash.slice(1);return Object.hasOwn(PAGES,h)?h:'describe'};
const FOOT=$('footer').innerHTML;
function draw(top){const a=document.activeElement?.dataset?.k;$('#app').innerHTML=PAGES[view()]();
 // Testers must not wander into the pages that show each picture with its word
 const tester=view()==='take-picture-test';$('nav').hidden=tester;$('footer').innerHTML=tester?'<p>This page sends your answers nowhere. They stay on this device, in the code you choose to send.</p>':FOOT;
 document.querySelectorAll('nav a').forEach(n=>n.hash==='#'+view()?n.setAttribute('aria-current','page'):n.removeAttribute('aria-current'));
 if(top){scrollTo(0,0);$('#app').focus({preventScroll:true})}else if(a)[...document.querySelectorAll('[data-k]')].find(e=>e.dataset.k===a)?.focus({preventScroll:true})}
const flip=(a,v,max=99)=>a.includes(v)?a.filter(x=>x!==v):[...a,v].slice(-max);
// "None" style answers clear the others, and the others clear them
const NONE=/^(None|None of these|Nothing|Nothing I know of|No|Neither|Not sure|Not measured|Not counted)$/;
const flipNone=(a,v)=>{const n=flip(a,v);return NONE.test(v)?n.filter(x=>x===v):n.filter(x=>!NONE.test(x))};
async function copy(kind){const text=kind==='mine'?mine.code:kind==='link'?testerLink():kind==='codes'?codes.join('\n'):kind==='results'?resultsText():kind==='card'?S.list.map(e=>`Say this first: ${sentence(e)}\n\n${facts(e).map(f=>f.join(': ')).join('\n')}`).join('\n\n----\n\n')+'\n\nMade by the patient. Not a diagnosis.':`Picture test, ${T.people} rounds\n${all.filter(a=>T.seen[a.id]).map(a=>`${a.sym.name}, ${a.word}: ${T.hit[a.id]||0} of ${T.seen[a.id]} (${pct(a.id)}%)`).join('\n')}`;
 try{await navigator.clipboard.writeText(text);$('#said').textContent='Copied'}catch{$('#said').textContent='Copying was blocked. Select the text by hand.'}}
const DEMO=()=>({...blank(),done:true,sym:'dizzy',feels:['spin'],ans:{'What sets it off?':['Rolling over in bed'],'What comes with it?':['Nausea'],'Were you sick just before it began?':['No']},num:'5',unit:'days',onset:'Suddenly',pat:'bursts',lasts:'Seconds',often:'Many times a day',before:'No, this is new',usual:1,worst:3,worse:['Turning my head'],better:['Sitting still'],also:['ears'],tried:'Resting and drinking more water',worry:'That I’ll fall on the stairs'});
function act(k,v){let top=false;const e=cur(),m=/^ans(\d)$/.exec(k);
 if(k==='sym'){S.list[S.i]={...blank(),sym:v};S.view=seq()[0];find='';top=true}
 // Backing out drops a second symptom that never reached the card, but keeps one that did (done)
 else if(k==='go'){const q=seq(),i=q.indexOf(S.view)+ +v;if(i<0){if(S.list.length>1){if(!e.done)S.list.splice(S.i,1);S.i=S.list.length-1;S.view='card'}else S.view='start'}else{S.view=q[i];if(S.view==='card')e.done=true}top=true}
 else if(k==='places')e.places=flip(e.places,v);else if(k==='feels')e.feels=flip(e.feels,v,3);
 else if(k==='versus'){const[a,b]=v.split('/');e.feels=e.feels.includes(a)?e.feels.filter(x=>x!==a):[...e.feels.filter(x=>x!==b),a].slice(-3)}
 else if(m){const q=Y().ask[+m[1]][0];e.ans={...e.ans,[q]:flipNone(e.ans[q]||[],v)}}
 else if(k==='scale')e.scale=e.scale===+v?-1:+v;
 else if(k==='worse'||k==='also')e[k]=flip(e[k],v);else if(k==='better')e.better=flipNone(e.better,v);
 else if(k==='side')e.side=v;else if(['onset','pat','lasts','often','before'].includes(k))e[k]=e[k]===v?'':v;
 else if(k==='usual'){e.usual=+v;if(e.worst<e.usual)e.worst=e.usual}else if(k==='worst'){e.worst=+v;if(e.usual>e.worst)e.usual=e.worst}
 else if(k==='more'){S.list.push(blank());S.i=S.list.length-1;S.view='start';top=true}
 else if(k==='cancel'){S.list=S.list.filter(x=>x.sym);S.i=S.list.length-1;S.view='card';find='';top=true}
 else if(k==='edit'){S.i=+v;S.view=seq()[0];top=true}
 else if(k==='drop'){S.list.splice(+v,1);S.i=S.list.length-1;top=true}
 else if(k==='reset'){S={view:'start',i:0,list:[blank()]};top=true}
 else if(k==='demo'){S={view:'card',i:0,list:[DEMO()]};top=true}
 else if(k==='copy')return copy(v);
 else if(k==='quiz'){begin();top=true}
 else if(k==='take'){Q={i:0,ans:[],items:deal(STAGE1.items.map(a=>by[a.id]))};keepMine({Q});top=true}
 else if(k==='unanswer'){Q.ans.pop();Q.i--;if(view()==='take-picture-test')keepMine({Q});top=true}
 else if(k==='addcodes'){added=STAGE1.add(codes,$('#paste').value);codes=added.codes;save(CODES,codes)}
 else if(k==='dropcode'){codes=codes.filter(c=>c!==v);added=null;save(CODES,codes)}
 else if(k==='ans'&&view()==='take-picture-test'){Q.ans.push(v);Q.i++;top=true;
  if(asking())keepMine({Q});else{keepMine({code:STAGE1.encode(Object.fromEntries(Q.items.map((q,i)=>[q.id,Q.ans[i]])))});Q=null}}
 else if(k==='ans'){Q.ans.push(v);Q.i++;top=true;if(Q.i===Q.items.length){Q.items.forEach((q,i)=>{T.seen[q.id]=(T.seen[q.id]||0)+1;if(Q.ans[i]===by[q.id].word)T.hit[q.id]=(T.hit[q.id]||0)+1});T.people++;Q=null;keep()}}
 else if(k==='clear'){T={people:0,hit:{},seen:{}};keep();top=true}
 draw(top)}
const app=$('#app');
app.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k,i=k.indexOf(':');act(k.slice(0,i),k.slice(i+1))});
app.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('part')){e.preventDefault();act('places',e.target.dataset.k.slice(7))}});
app.addEventListener('input',e=>{const t=e.target,c=cur();if(t.id==='find'){find=t.value;$('#picker').innerHTML=picker();return}if(t.id==='group'){group=t.value;return}
 if(!['num','unit','own','tried','worry'].includes(t.id))return;c[t.id]=t.id==='num'?String(Math.max(0,Math.min(99,Math.floor(+t.value||0)))||''):t.value;const l=$('#live');if(l)l.innerHTML=live()});
addEventListener('hashchange',()=>{enter();draw(true)});
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S,Q}));
// Pages left open on the first version held one symptom in S itself
const boot=d=>{enter();const o=d?.S;if(o?.list?.length)S={...o,list:o.list.map(e=>({...blank(),...e}))};else if(o?.sym&&SYM[o.sym]){const e=blank();for(const k in e)if(k in o)e[k]=o[k];S={view:o.view,i:0,list:[e]}}if(d?.Q?.items?.every(q=>by[q.id]))Q=d.Q;draw()};
hot?.ready?hot.ready(boot):boot(hot?.data);
}
