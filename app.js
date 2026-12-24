{
const $=s=>document.querySelector(s),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const PAT=[['steady','Always there','is there all the time','M12 60H148'],['waves','Comes and goes','comes and goes','M8 78q18-60 36 0t36 0 36 0 36 0'],['bursts','Sudden attacks','comes in sudden attacks','M8 96h30l6-70 6 70h42l6-70 6 70h44'],['rising','Getting worse','is getting worse','M10 100Q90 96 148 18'],['falling','Getting better','is getting better','M10 18Q60 92 148 100']];
const LEV=[['I notice it, but I do everything','I can still do everything',C(84,24,12)+L('M82 44L76 74M81 48l20 14M81 48L62 62M76 74l20 14-2 20M76 74L62 92 44 100')],['It slows me down','it slows me down',C(88,32,12)+L('M80 50L72 78M79 54l22 14M72 78l12 30M72 78l-12 30')+`<path class="o" d="M102 68l4 42"/>`],['I skip some things','I have to skip some things',`<path class="o" d="M50 34v76M50 82h38v28"/>`+C(68,24,12)+L('M66 44v32M66 50l20 14M66 76h30v32')],['I can only do the basics','I can only do the basics',`<path class="o" d="M36 90h88M44 90v20M116 90v20"/>`+C(88,44,12)+L('M66 78Q66 54 80 54M66 78h34v30M72 62l24 8-2-14')],['I can’t do anything else','I can’t do anything else',`<path class="o" d="M10 60v52M10 100h140v12"/><rect class="of" x="16" y="78" width="30" height="13" rx="6"/>`+C(42,68,12)+L('M60 86h82')]];
const HELP=['Trouble breathing or shortness of breath','Chest pain or discomfort lasting two minutes or more','Fainting or loss of consciousness','Confusion, or being hard to wake','Being unable to speak','Sudden dizziness, weakness or change in vision','Sudden, severe pain anywhere','Severe belly pain or pressure','Bleeding that will not stop','Coughing up or vomiting blood','Severe vomiting or diarrhea that does not stop','Swelling of the face, eyes or tongue','A head or spine injury, or another serious injury','Choking, or swallowing something poisonous','Thoughts of ending your life or harming someone'];
const {blank,UNITS,LASTS,OFTEN,BEFORE}=STORE;
let S={view:'start',i:0,list:[blank()]},Q=null,find='',group='';
// ---- Language. Answers stay in English inside; t() translates what is shown. The picture tests are in English only.
const LANGKEY='symptom-sketch-lang';
let LANG=(()=>{let l;try{l=localStorage.getItem(LANGKEY)}catch{}return l==='zh'||l==='en'?l:/^zh/i.test(navigator.language||'')?'zh':'en'})();
const t=(s,ctx,...fill)=>I18N.tr(LANG,s,ctx,...fill);
const nameOf=(k,lang=LANG)=>I18N.tr(lang,SYM[k].name,k+'.name');
const day=(at,lang=LANG,o={dateStyle:'medium'})=>new Date(at).toLocaleString(lang==='zh'?'zh-CN':'en-US',o);
const cur=()=>S.list[S.i],Y=()=>SYM[cur().sym];
const seq=()=>[...(Y().where?['where']:[]),'feel','ask','time','much','change','card'];
const and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const chip=(k,v,on,shown=v)=>`<button class="chip" data-k="${k}:${esc(v)}" aria-pressed="${on}">${shown}</button>`;
const chips=(key,list,ctx)=>`<div class="row">${list.map(v=>chip(key,v,Array.isArray(cur()[key])?cur()[key].includes(v):cur()[key]===v,t(v,ctx))).join('')}</div>`;
const tile=(d,b,s,on,k)=>`<button class="pic" data-k="${k}"${on===null?'':` aria-pressed="${on}"`}>${svg(d)}<span><b>${b}</b>${s||''}</span></button>`;
// ---- Card text
const feelOpts=e=>e.feels.map(id=>SYM[e.sym].opts.find(o=>o[0]===id)).filter(Boolean);
const since=e=>+e.num>0?`${e.num} ${+e.num===1?e.unit.slice(0,-1):e.unit}`:'';
const spots=e=>e.places.map(p=>'my '+p.toLowerCase());
const scaleText=e=>{const s=SYM[e.sym].scale;if(!s||e.scale<0)return'';const it=s[1][e.scale];return it[2]||it[0]};
const optZh=(e,o)=>I18N.tr('zh',o[1],e.sym+'.opt')+(e.sym==='bowel'?`（${I18N.tr('zh',o[2],'bowel.desc')}）`:'');
const zhNum=e=>+e.num>0?`${e.num}${I18N.tr('zh',e.unit)}`:'';
// The Chinese sentence is for the person to check their own answers. It says the same facts in the same order.
function sentenceZh(e){const z=(s,c)=>I18N.tr('zh',s,c),w=feelOpts(e).map(o=>optZh(e,o));
 let a=`${zhNum(e)?`过去${zhNum(e)}，`:''}我有${nameOf(e.sym,'zh')}`;
 if(e.places.length)a+=`，部位是${e.places.map(p=>I18N.place('zh',p)).join('、')}`;
 if(w.length)a+=`，感觉是${w.join('、')}`;
 a+='。';
 if(e.own.trim())a+=`我自己的描述：${e.own.trim().replace(/[.。\s]+$/,'')}。`;
 const b=[e.onset&&(e.onset==='Suddenly'?'突然开始':'慢慢出现'),e.pat&&z(PAT.find(p=>p[0]===e.pat)[1])].filter(Boolean);
 if(b.length)a+=b.join('，')+'。';
 if(e.worst>=0)a+=`最严重时，${z(LEV[e.worst][0])}。`;
 return a}
function sentence(e,lang='en'){if(!e.sym)return'';if(lang==='zh')return sentenceZh(e);const y=SYM[e.sym],w=feelOpts(e).map(o=>o[3]);
 let a=since(e)?`For the past ${since(e).replace(/^1 /,'')}, I’ve had `:'I have ';
 const place=e.places.length?` ${e.sym==='pain'||e.sym==='joint'||e.sym==='numb'||e.sym==='swell'?'in':'on'} ${and(spots(e))}`:'';
 a+=e.sym==='pain'?`${w.length?and(w)+' ':''}pain${place}.`:`${y.noun}${place}${w.length?(place?', ':' ')+and(w):''}.`;
 if(e.own.trim())a+=` I’d describe it as: ${e.own.trim().replace(/[.\s]+$/,'')}.`;
 const b=[e.onset&&(e.onset==='Suddenly'?'started suddenly':'came on slowly'),e.pat&&PAT.find(p=>p[0]===e.pat)[2]].filter(Boolean);
 if(b.length)a+=` It ${and(b)}.`;
 if(e.worst>=0)a+=` At its worst, ${LEV[e.worst][1]}.`;
 return a}
const diaryText=(e,lang)=>{const s=e.diary&&STORE.summary(STORE.entries(e.sym));if(!s)return'';const l=i=>I18N.tr(lang,LEV[i][0]),a=day(s.from,lang),b=day(s.to,lang);
 return lang==='zh'?`${a}到${b}共${s.count}次记录。最严重：${l(s.worst)}（${s.worstCount}次）。最常见：${l(s.most)}（${s.mostCount}次）。`
 :`${s.count} entries, ${a===b?`on ${a}`:`${a} to ${b}`}. Worst noted: ${l(s.worst)} (${s.worstCount} of ${s.count}). Noted most: ${l(s.most)} (${s.mostCount} of ${s.count}).`};
const facts=(e,lang='en')=>{const y=SYM[e.sym];if(!y)return[];const zh=lang==='zh',z=(s,c)=>s&&I18N.tr(lang,s,c),k=e.sym,join=a=>a.filter(Boolean).join(zh?'、':', '),bare=s=>s.replace(/[?？]$/,'');
 const med=[...new Set([y.med,...feelOpts(e).map(o=>o[4])].filter(Boolean))];
 return[[z('Symptom'),nameOf(k,lang)],[z('Where'),join(e.places.map(p=>I18N.place(lang,p)))],[z('Description'),join(feelOpts(e).map(o=>zh?optZh(e,o):o[1]+(k==='bowel'?` (${o[2].toLowerCase()})`:'')))],[z('In my words'),e.own.trim()],[z('Medical words'),med.join(', ')],
 [y.scale&&bare(z(y.scale[0],k+'.scaleq')),zh?e.scale>=0&&y.scale&&z(y.scale[1][e.scale][0],k+'.scale'):scaleText(e)],...y.ask.map((q,i)=>[bare(z(q[0],k+'.q')),join((e.ans[q[0]]||[]).map(a=>z(a,`${k}.ask${i}`)))]),
 [z('Started'),zh?join([zhNum(e)&&zhNum(e)+'前',z(e.onset)]):[since(e)&&since(e)+' ago',e.onset.toLowerCase()].filter(Boolean).join(', ')],[z('Pattern'),e.pat&&z(PAT.find(p=>p[0]===e.pat)[1])],[z('Each time lasts'),z(e.lasts)],[z('How often'),z(e.often)],[z('Had it before'),z(e.before)],[z('Most days'),e.usual>=0&&z(LEV[e.usual][0])],[z('At its worst'),e.worst>=0&&z(LEV[e.worst][0])],
 [z('Worse with'),join(e.worse.map(v=>z(v,k+'.worse')))],[z('Better with'),join(e.better.map(v=>z(v,k+'.better')))],[z('Also have'),join(e.also.map(a=>nameOf(a,lang)))],[z('My diary'),diaryText(e,lang)],[z('Already tried'),e.tried.trim()],[z('My main worry'),e.worry.trim()]].filter(f=>f[1])};
const entry=(e,lang='en')=>`<div class="entry" lang="${lang==='zh'?'zh-Hans':'en'}"><blockquote>${esc(sentence(e,lang))}</blockquote>${e.feels.length?`<div class="minis">${e.feels.map(i=>svg(PIX[i])).join('')}</div>`:''}<dl>${facts(e,lang).map(f=>`<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join('')}</dl></div>`;
const live=()=>`<h2>${t('For my doctor')}</h2><p class="soft">${t('Say this first')}</p>${entry(cur(),LANG)}`;
// ---- Body map. Picture-left is the person's right in front view, and their left in back view.
const parts=()=>{const e=cur(),f=e.side==='front',n=STORE.MID[e.side],m=STORE.SIDE[e.side];
 const mid=['<ellipse cx="100" cy="34" rx="23" ry="27"','<rect x="89" y="61" width="22" height="16" rx="4"','<path d="M72 78h56l-3 48H75z"','<path d="M75 128h50l-1 34H76z"','<path d="M76 164h48l4 34H72z"'].map((s,i)=>[n[i],s]);
 const sd=['<circle cx="58" cy="90" r="15"','<rect x="40" y="106" width="20" height="38" rx="8"','<circle cx="46" cy="154" r="11"','<rect x="33" y="166" width="17" height="42" rx="7"','<ellipse cx="38" cy="223" rx="12" ry="15"','<path d="M72 200h27v28H68z"','<path d="M68 230h30l-3 62H72z"','<circle cx="83" cy="306" r="14"','<rect x="72" y="321" width="21" height="52" rx="8"','<ellipse cx="80" cy="386" rx="16" ry="11"'].map((s,i)=>[m[i],s]);
 const shape=([name,s],tf='')=>{const shown=I18N.place(LANG,name);return`${s} ${tf} class="part" role="button" tabindex="0" data-k="places:${name}" aria-pressed="${e.places.includes(name)}" aria-label="${shown}"><title>${shown}</title></${s.slice(1).split(' ')[0]}>`};
 const l=f?'Right ':'Left ',r=f?'Left ':'Right ',your=s=>t('Your '+s.trim().toLowerCase());
 return `<svg viewBox="0 0 200 410"><text x="6" y="18">${your(l)}</text><text x="194" y="18" text-anchor="end">${your(r)}</text>${mid.map(m=>shape(m)).join('')}${sd.map(m=>shape([l+m[0],m[1]])).join('')}${sd.map(m=>shape([r+m[0],m[1]],'transform="translate(200 0) scale(-1 1)"')).join('')}</svg>`};
const scaleDraw=d=>d===null?L('M50 90L110 30M50 30l60 60','o','stroke-width:3'):d[0]==='#'?SCALE.sw(d):d.startsWith('r:')?SCALE.size(+d.slice(2)):SCALE[d];
const linked=(text,url,word='MedlinePlus')=>text.replace(word,`<a style="color:inherit" href="${url}">${word}</a>`);
const helpHTML=()=>`<section class="help"><h2>${t('Get help now instead')}</h2><p>${t('Call 911 in the US or Canada, or your local emergency number, for any of these. For thoughts of suicide you can also call or text 988.')}</p><ul>${HELP.map(h=>`<li>${t(h)}</li>`).join('')}</ul><p class="soft">${linked(t('Adapted from the emergency warning signs on MedlinePlus.'),ML+'001927.htm')}</p></section>`;
const nowHTML=k=>{const y=SYM[k],signs=t('Adapted from MedlinePlus and its emergency signs. Not a complete list.');return`<div class="now" style="margin-bottom:22px"><b>${t(y.now[0])}${LANG==='zh'?'：':':'}</b><ul>${y.now[1].map(s=>`<li>${t(s,k+'.now')}</li>`).join('')}</ul><p class="soft">${linked(linked(signs,ML+y.src+'.htm'),ML+'001927.htm',LANG==='zh'?'紧急警示症状':'emergency signs')}</p></div>`};
const WORDS={};
const picker=()=>{const q=find.trim().toLowerCase(),hit=k=>{const y=SYM[k],z=ZH_SYM[k];if(!q)return true;
  if(/[^\x00-\x7f’]/.test(q)){const all=[z.name,z.find,...z.opts.flat()].join(' ');return q.split(/\s+/).every(w=>all.includes(w))}
  WORDS[k]=[y.name,y.find,...y.opts.map(o=>o[1]+' '+o[2]+' '+(o[4]||''))].join(' ').toLowerCase().split(/[^a-z0-9’]+/);const miss=w=>!WORDS[k].some(x=>x.startsWith(w));return!q.split(/\s+/).some(miss)};
 const g=GROUPS.map(([n,ks])=>[n,ks.filter(hit)]).filter(x=>x[1].length);
 return g.length?g.map(([n,ks])=>`<section><h3>${t(n)}</h3><div class="grid sm">${ks.map(k=>tile(PIX[SYM[k].pic],nameOf(k),'',null,'sym:'+k)).join('')}</div></section>`).join(''):`<p>${t('No match. Try a simpler word, such as “itchy” or “dizzy”.')}</p>`};
const symName=k=>LANG==='zh'?nameOf(k):nameOf(k).toLowerCase();
const cardLang=()=>LANG==='zh'&&S.check?'zh':'en';
const signed=()=>`<p class="soft signed">${I18N.tr(cardLang(),'Made by the patient. Not a diagnosis.')} ${day(Date.now(),cardLang())}</p>`;
const VIEW={
start:()=>{const more=S.list.length>1;return`<h1>${t(more?'Add another symptom':'Show your doctor what it feels like')}</h1><p>${t('Pick the pictures that match. You’ll get a short card to read out or hand over.')}</p><label for="find"><b>${t(more?'What is bothering you too?':'What is bothering you most?')}</b></label><div class="row"><input id="find" type="search" placeholder="${t('Search, or pick below')}" value="${esc(find)}">${more?`<button data-k="cancel:1">${t('Back to my card')}</button>`:`<button data-k="demo:1">${t('See a filled-in example')}</button>`}</div><div id="picker">${picker()}</div>${helpHTML()}`},
where:()=>`<h2>${t(Y().where,cur().sym+'.name')}</h2><p>${t('Tap every place.')}</p><div class="body">${parts()}<div><div class="row">${['Front','Back'].map(s=>chip('side',s.toLowerCase(),cur().side===s.toLowerCase(),t(s))).join('')}</div><h3>${t('Marked')}</h3>${cur().places.length?`<div class="row">${cur().places.map(p=>{const n=I18N.place(LANG,p);return`<button data-k="places:${p}" aria-label="${t('Remove {0}','',n)}">${n} ×</button>`}).join('')}</div>`:`<p class="soft">${t('Nothing yet')}</p>`}</div></div>`,
feel:()=>{const y=Y(),e=cur(),k=e.sym,o=id=>y.opts.find(x=>x[0]===id);return`<h2>${y.pick?t(y.pick,k+'.name'):t('Which picture feels most like it?')}</h2><p>${t('Choose up to three. If none fits, use your own words below.')}</p><div class="grid">${y.opts.map(x=>tile(PIX[x[0]],t(x[1],k+'.opt'),t(x[2],k+'.desc'),e.feels.includes(x[0]),'feels:'+x[0])).join('')}</div><h3><label for="own">${t('None of these, or something to add?')}</label></h3><textarea id="own" maxlength="200" placeholder="${t('It feels like…')}">${esc(e.own)}</textarea><h2 style="margin-top:30px">${t('Hard to choose? Compare')}</h2><p>${t('These are easy to mix up. Try the check, then tap the side that fits.')}</p>${y.cmp.map((c,i)=>{const x=`${k}.cmp${i}`;return`<div class="cmp"><h4>${t(c[2],x)}</h4><div>${[[c[0],c[1],c[3]],[c[1],c[0],c[4]]].map(([a,b,s])=>`<button class="pic" data-k="versus:${a}/${b}" aria-pressed="${e.feels.includes(a)}">${svg(PIX[a])}<span><b>${t(o(a)[1],k+'.opt')}</b>${t(s,x)}</span><em>${t(e.feels.includes(a)?'Chosen':'More like this')}</em></button>`).join('')}</div></div>`}).join('')}`},
ask:()=>{const y=Y(),e=cur(),k=e.sym;return`<h2>${t('What your doctor will likely ask')}</h2><p>${t('Skip anything you’re not sure about.')}</p>${y.scale?`<h3>${t(y.scale[0],k+'.scaleq')}</h3><div class="grid sm">${y.scale[1].map((s,i)=>tile(scaleDraw(s[1]),t(s[0],k+'.scale'),'',e.scale===i,'scale:'+i)).join('')}</div>`:''}${y.ask.map((q,i)=>`<h3>${t(q[0],k+'.q')}</h3><div class="row">${q[1].map(v=>chip('ans'+i,v,(e.ans[q[0]]||[]).includes(v),t(v,`${k}.ask${i}`))).join('')}</div>`).join('')}`},
time:()=>{const e=cur();return`<h2>${t('When does it happen?')}</h2><h3>${t('It started')}</h3><div class="row"><input id="num" aria-label="${t('How many')}" type="number" min="1" max="99" inputmode="numeric" style="width:90px" value="${esc(e.num)}"><select id="unit" aria-label="${t('Unit')}">${UNITS.map(u=>`<option value="${u}"${u===e.unit?' selected':''}>${t(u)}</option>`).join('')}</select><span>${t('ago')}</span></div><h3>${t('It came on')}</h3>${chips('onset',['Suddenly','Slowly'])}<h3>${t('Since then')}</h3><div class="grid sm">${PAT.map(p=>tile(`<path class="o" style="stroke-width:2" d="M8 8v104h144"/><path class="r" d="${p[3]}"/>`,t(p[1]),'',e.pat===p[0],'pat:'+p[0])).join('')}</div><h3>${t('Each time lasts')}</h3>${chips('lasts',LASTS)}<h3>${t('How often')}</h3>${chips('often',OFTEN)}<h3>${t('Have you had this before?')}</h3>${chips('before',BEFORE)}`},
much:()=>`<h2>${t('How much does it stop you?')}</h2><p>${t('Think of the past week. Mark most days, then the worst it got. This shows how much it affects you. It can’t tell you how serious the cause is.')}</p>${LEV.map((l,i)=>`<div class="lev">${svg(l[2])}<b>${t(l[0])}</b><div><button class="chip" data-k="usual:${i}" aria-pressed="${cur().usual===i}" aria-label="${t('Most days')}: ${t(l[0])}">${t('Most days')}</button><button class="chip" data-k="worst:${i}" aria-pressed="${cur().worst===i}" aria-label="${t('Worst')}: ${t(l[0])}">${t('Worst')}</button></div></div>`).join('')}`,
change:()=>{const e=cur(),k=e.sym;return`<h2>${t('What changes it?')}</h2><h3>${t('Worse with')}</h3>${chips('worse',Y().worse,k+'.worse')}<h3>${t('Better with')}</h3>${chips('better',Y().better,k+'.better')}<h3>${t('Do you also have any of these?')}</h3><div class="row">${Object.keys(SYM).filter(x=>x!==k).map(x=>chip('also',x,e.also.includes(x),nameOf(x))).join('')}</div><h3><label for="tried">${t('What have you already tried?')}</label></h3><textarea id="tried" maxlength="300">${esc(e.tried)}</textarea><h3><label for="worry">${t('What worries you most about it?')}</label></h3><textarea id="worry" maxlength="300">${esc(e.worry)}</textarea>`},
card:()=>{const l=cardLang(),x=s=>I18N.tr(l,s);return`<h2>${t('Your card is ready')}</h2><p>${t('Read the first sentence out loud at the start of your visit. The medical words describe the feeling and don’t name a cause.')}</p>${LANG==='zh'?`<div class="row" role="group" aria-label="${t('Card language')}">${chip('check','',!S.check,t('English, for the doctor'))}${chip('check','1',!!S.check,t('Chinese, to check'))}</div><p class="soft">${t('What you typed yourself stays in the language you typed it in.')}</p>`:''}<aside class="paper"><h2>${x('For my doctor')}</h2><p class="soft">${x('Say this first')}</p>${S.list.map((e,i)=>entry(e,l)+`<div class="row noprint" style="margin:12px 0 0"><button data-k="edit:${i}">${t('Edit {0}','',symName(e.sym))}</button>${S.list.length>1?`<button data-k="drop:${i}">${t('Remove')}</button>`:''}${STORE.summary(STORE.entries(e.sym))?chip('withdiary',i,e.diary,t('Include my diary')):''}</div>`).join('')}${signed()}</aside><div class="row" style="margin-top:16px"><button class="go" data-k="show:1">${t('Show to my doctor')}</button><button data-k="save:1">${t(S.cardId?'Save changes':'Save on this device')}</button><button data-k="print:1">${t('Print or save as PDF')}</button>${navigator.share?`<button data-k="share:1">${t('Share')}</button>`:''}<button data-k="copy:card">${t('Copy the card as text')}</button></div><p id="said" role="status">${note}</p><div class="row">${S.list.length<4?`<button data-k="more:1">${t('Add another symptom')}</button>`:''}<button data-k="reset:1">${t('Start over')}</button></div>${helpHTML()}`}
};
// Only the card, large, to hand over. It is always the English one.
const showCard=()=>`<div class="show"><div class="row foot noprint"><button data-k="show:">${t('Close')}</button></div>${S.list.map(e=>entry(e,'en')).join('')}<p class="soft signed">Made by the patient. Not a diagnosis. ${day(Date.now(),'en')}</p></div>`;
function describe(){const st=S.view;if(st==='start'||!cur().sym)return VIEW.start();const q=seq(),i=q.indexOf(st),last=st==='card';
 if(last&&S.show)return showCard();
 const prog=`<ol class="steps" aria-label="${t('Step {0} of {1}','',i+1,q.length)}">${q.map((_,j)=>`<li class="${j<=i?'on':''}"></li>`).join('')}</ol>`;
 const nav=`<div class="row foot"><button data-k="go:-1">${t('Back','nav')}</button>${last?'':`<button class="go" data-k="go:1">${t(i===q.length-2?'Make my card':'Next')}</button>`}</div>`;
 return prog+(i===0?nowHTML(cur().sym):'')+(last?`<div style="max-width:720px">${VIEW.card()}${nav}</div>`:`<div class="two"><section>${VIEW[st]()}${nav}</section><aside id="live" aria-label="${t('Card so far')}">${live()}</aside></div>`)}
// ---- Diary: one tap a day on the same five pictures as the card. It shows what was noted and draws no conclusion.
const freshLog=sym=>({sym,level:-1,during:[],note:'',when:''});
let D=freshLog(''),note='',sure='';
const local=at=>{const d=new Date(at);d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
const del=(k,label='Delete',again='Tap again to delete')=>`<button data-k="${k}">${t(sure===k?again:label)}</button>`;
function chart(list){const DAY=864e5,mid=at=>new Date(at).setHours(0,0,0,0),end=mid(Date.now()),from=Math.min(end-6*DAY,Math.max(mid(list[0].at),end-89*DAY)),span=Math.round((end-from)/DAY);
 const x=at=>62+Math.round((mid(at)-from)/DAY)/span*284,y=l=>20+(4-l)*36,dots=new Map();
 for(const e of list)if(mid(e.at)>=from){const k=mid(e.at)+':'+e.level;dots.set(k,{at:mid(e.at),level:e.level,n:(dots.get(k)?.n||0)+1})}
 const short={month:'short',day:'numeric'};
 return`<svg class="chart" viewBox="0 0 360 208" role="img" aria-label="${t('History')}">${LEV.map((l,i)=>`<g><title>${t(l[0])}</title><rect class="tilebg" x="2" y="${y(i)-15}" width="40" height="30" rx="5"/><g transform="translate(2 ${y(i)-15}) scale(.25)">${l[2]}</g><path class="grid-line" d="M50 ${y(i)}H352"/></g>`).join('')}${[...dots.values()].map(d=>`<g class="dot"><title>${t(LEV[d.level][0])} · ${t('{0} entries on {1}','',d.n,day(d.at))}</title><circle class="hit" cx="${x(d.at).toFixed(1)}" cy="${y(d.level)}" r="12"/><circle class="mark" cx="${x(d.at).toFixed(1)}" cy="${y(d.level)}" r="5"/></g>`).join('')}<text x="62" y="202">${day(from,LANG,short)}</text><text x="346" y="202" text-anchor="end">${day(end,LANG,short)}</text></svg>`}
function diary(){const list=D.sym?STORE.entries(D.sym):[],k=D.sym;
 const pick=`<h1>${t('Symptom diary')}</h1><p>${t('Note how it is today. Over a few days this shows your doctor how often it happens and how much it stops you.')}</p><div class="row"><label for="logsym"><b>${t('Which symptom?')}</b></label><select id="logsym"><option value="">${t('Choose a symptom')}</option>${GROUPS.map(([g,ks])=>`<optgroup label="${t(g)}">${ks.map(x=>`<option value="${x}"${x===k?' selected':''}>${nameOf(x)}</option>`).join('')}</optgroup>`).join('')}</select></div>`;
 const remind=`<h2 style="margin-top:28px">${t('Daily reminder')}</h2><p>${t('Adds an event to your phone’s calendar, every day for 30 days. It doesn’t mention your symptom.')}</p><div class="row"><label for="remind">${t('Time')}</label><input id="remind" type="time" value="20:00"><button data-k="remind:1">${t('Download the reminder')}</button></div>`;
 if(!k)return pick+helpHTML();
 return pick+nowHTML(k)+`<div class="two"><section><h2>${t('How much is it stopping you?')}</h2><div class="grid sm">${LEV.map((l,i)=>tile(l[2],t(l[0]),'',D.level===i,'level:'+i)).join('')}</div><h3>${t('What was going on?')}</h3><div class="row">${SYM[k].worse.map(v=>chip('during',v,D.during.includes(v),t(v,k+'.worse'))).join('')}</div><h3><label for="lognote">${t('Note')}</label></h3><textarea id="lognote" maxlength="200">${esc(D.note)}</textarea><div class="row"><label for="logwhen">${t('When')}</label><input id="logwhen" type="datetime-local" max="${local(Date.now())}" value="${esc(D.when)}"><span class="soft">${t('Leave empty for now')}</span></div><div class="row"><button class="go" data-k="log:1">${t('Add to diary')}</button><span id="said" role="status">${note}</span></div>${remind}</section>
<section><h2>${t('History')}</h2>${list.length?`${chart(list)}<p class="soft">${t('Each dot marks a day. Higher means it stopped you more, not that the cause is more serious.')}</p><button data-k="logcard:1">${t(sure==='logcard:1'?'Tap again. This replaces the card you’re making':'Make a card for this symptom')}</button><ul class="log">${[...list].reverse().map(x=>`<li><div><b>${t(LEV[x.level][0])}</b><br><span class="soft">${[day(x.at,LANG,{dateStyle:'medium',timeStyle:'short'}),...x.during.map(v=>t(v,k+'.worse'))].join(' · ')}</span>${x.note?`<br>${esc(x.note)}`:''}</div>${del('droplog:'+x.id)}</li>`).join('')}</ul>`:`<p class="soft">${t('Nothing yet')}</p>`}</section></div>`}
// ---- Saved cards, backup and delete
let installer=null;
function saved(){const d=STORE.read(),open=x=>'open:'+x.id;
 return`<h1>${t('Saved cards')}</h1>${d.cards.length?`<ul class="log">${[...d.cards].sort((a,b)=>b.at-a.at).map(c=>`<li><div><b>${c.list.map(e=>nameOf(e.sym)).join(LANG==='zh'?'、':', ')}</b><br><span class="soft">${day(c.at)}</span><br>${esc(sentence(c.list[0],LANG))}</div><div class="row"><button data-k="${open(c)}">${t(sure===open(c)?'Tap again. This replaces the card you’re making':'Open')}</button>${del('dropcard:'+c.id)}</div></li>`).join('')}</ul>`:`<p>${t('No saved cards yet. Finish a card, then tap “Save on this device”.')}</p>`}
<h2 style="margin-top:28px">${t('Your data')}</h2><p>${t('Cards and diary entries are kept only in this browser. Anyone who can use this device can open them. Browsers sometimes clear saved data, so keep a backup.')}</p><div class="row">${d.cards.length||d.log.length?`<button data-k="backup:1">${t('Download a backup')}</button>`:''}<label class="file">${t('Restore a backup')}<input id="restore" type="file" accept=".json,application/json"></label>${d.cards.length||d.log.length?del('wipe:1','Delete everything','Tap again to delete everything'):''}</div><p id="said" role="status">${note}</p>
<h2 style="margin-top:28px">${t('Use it like an app')}</h2><p>${t('On an iPhone, open this page in Safari, tap Share, then Add to Home Screen. On Android, open the browser menu and tap Add to Home screen. It then opens without the internet.')}</p>${installer?`<button class="go" data-k="install:1">${t('Install')}</button>`:''}`}
const download=(name,type,text)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)};
// A card being made that isn't saved as it stands. Opening another one over it asks first.
const unsaved=()=>S.list.some(e=>e.sym)&&JSON.stringify(S.list)!==S.kept;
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
 if(view()==='diary'&&!D.sym)D=freshLog(STORE.read().log.at(-1)?.sym||cur()?.sym||'');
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
const PAGES={describe,diary,saved,'picture-test':test,'take-picture-test':take,'picture-results':results};
const view=()=>{const h=location.hash.slice(1);return Object.hasOwn(PAGES,h)?h:'describe'};
const ENGLISH=['picture-test','take-picture-test','picture-results'];
const foot=()=>`<p>${t('Prototype. The questions and warning signs are adapted from MedlinePlus. The pictures, comparisons and medical words have not been checked by a clinician. It describes symptoms and does not diagnose. Your answers stay on this device, and disappear when you close the page unless you save them.')}</p><p><a href="#picture-test" style="color:inherit">${t('Test the pictures')}</a></p>`;
function draw(top){const a=document.activeElement?.dataset?.k;$('#app').innerHTML=PAGES[view()]();
 // Testers must not wander into the pages that show each picture with its word
 const tester=view()==='take-picture-test';$('nav').hidden=$('#lang').hidden=tester;$('footer').innerHTML=tester?'<p>This page sends your answers nowhere. They stay on this device, in the code you choose to send.</p>':foot();
 document.documentElement.lang=LANG==='zh'&&!ENGLISH.includes(view())?'zh-Hans':'en';document.body.classList.toggle('oncard',view()==='describe'&&S.view==='card');document.body.classList.toggle('showing',view()==='describe'&&S.view==='card'&&!!S.show);
 document.querySelectorAll('nav a').forEach(n=>{n.textContent=t(n.dataset.t)});$('#lang').textContent=LANG==='zh'?'English':'中文';$('#lang').lang=LANG==='zh'?'en':'zh-Hans';
 document.querySelectorAll('nav a').forEach(n=>n.hash==='#'+view()?n.setAttribute('aria-current','page'):n.removeAttribute('aria-current'));
 if(top){scrollTo(0,0);$('#app').focus({preventScroll:true})}else if(a)[...document.querySelectorAll('[data-k]')].find(e=>e.dataset.k===a)?.focus({preventScroll:true})}
const flip=(a,v,max=99)=>a.includes(v)?a.filter(x=>x!==v):[...a,v].slice(-max);
// "None" style answers clear the others, and the others clear them
const NONE=/^(None|None of these|Nothing|Nothing I know of|No|Neither|Not sure|Not measured|Not counted)$/;
const flipNone=(a,v)=>{const n=flip(a,v);return NONE.test(v)?n.filter(x=>x===v):n.filter(x=>!NONE.test(x))};
const cardText=()=>S.list.map(e=>`Say this first: ${sentence(e)}\n\n${facts(e).map(f=>f.join(': ')).join('\n')}`).join('\n\n----\n\n')+'\n\nMade by the patient. Not a diagnosis.';
async function copy(kind){const text=kind==='mine'?mine.code:kind==='link'?testerLink():kind==='codes'?codes.join('\n'):kind==='results'?resultsText():kind==='card'?cardText():`Picture test, ${T.people} rounds\n${all.filter(a=>T.seen[a.id]).map(a=>`${a.sym.name}, ${a.word}: ${T.hit[a.id]||0} of ${T.seen[a.id]} (${pct(a.id)}%)`).join('\n')}`;
 try{await navigator.clipboard.writeText(text);$('#said').textContent=t('Copied')}catch{$('#said').textContent=t('Copying was blocked. Select the text by hand.')}}
const DEMO=()=>({...blank(),done:true,sym:'dizzy',feels:['spin'],ans:{'What sets it off?':['Rolling over in bed'],'What comes with it?':['Nausea'],'Were you sick just before it began?':['No']},num:'5',unit:'days',onset:'Suddenly',pat:'bursts',lasts:'Seconds',often:'Many times a day',before:'No, this is new',usual:1,worst:3,worse:['Turning my head'],better:['Sitting still'],also:['ears'],tried:'Resting and drinking more water',worry:'That I’ll fall on the stairs'});
function act(k,v){let top=false;const e=cur(),m=/^ans(\d)$/.exec(k),id=k+':'+v;
 // Deleting, or replacing a card in progress, takes a second tap on the same button
 const ask=sure!==id;sure='';note='';
 if(['droplog','dropcard','wipe'].includes(k)||(['open','logcard'].includes(k)&&unsaved()))if(ask){sure=id;return draw(false)}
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
 else if(k==='check')S.check=!!v;
 else if(k==='show'){S.show=!!v;top=true}
 else if(k==='withdiary')S.list[+v].diary=!S.list[+v].diary;
 else if(k==='save'){const kept=STORE.saveCard(S.cardId,S.list);if(kept){S.cardId=kept;S.kept=JSON.stringify(S.list);navigator.storage?.persist?.()}note=t(kept?'Saved on this device':'This browser is blocking saving')}
 else if(k==='print')return print();
 else if(k==='share')return navigator.share({text:cardText()}).catch(()=>{});
 else if(k==='open'){const c=STORE.read().cards.find(x=>x.id===v);if(c){S={view:'card',i:0,list:c.list,cardId:c.id,kept:JSON.stringify(c.list)};location.hash='#describe'}}
 else if(k==='dropcard'){STORE.drop('cards',v);if(S.cardId===v){delete S.cardId;delete S.kept}}
 else if(k==='droplog')STORE.drop('log',v);
 else if(k==='wipe'){STORE.write({cards:[],log:[]});delete S.cardId;delete S.kept;note=t('Everything was deleted')}
 else if(k==='backup')return download('symptom-sketch-backup.json','application/json',STORE.backup());
 else if(k==='remind')return/^\d\d:\d\d$/.test($('#remind').value)&&download('diary-reminder.ics','text/calendar',STORE.reminder($('#remind').value,t('Diary check-in')));
 else if(k==='install'){installer?.prompt();installer=null}
 else if(k==='level')D.level=D.level===+v?-1:+v;
 else if(k==='during')D.during=flip(D.during,v);
 else if(k==='log'){const at=D.when?new Date(D.when).getTime():Date.now();
  if(D.level<0)note=t('Pick a picture first');else if(!(at<=Date.now()))note=t('That time is in the future');
  else if(STORE.addLog({sym:D.sym,at,level:D.level,during:D.during,note:D.note.trim()})){D=freshLog(D.sym);note=t('Added to your diary');navigator.storage?.persist?.()}else note=t('This browser is blocking saving')}
 else if(k==='logcard'){S={view:'start',i:0,list:[{...blank(),sym:D.sym}]};S.view=seq()[0];location.hash='#describe'}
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
app.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k,i=k.indexOf(':');if(e.detail>1&&sure===k)return;act(k.slice(0,i),k.slice(i+1))});
app.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('part')){e.preventDefault();act('places',e.target.dataset.k.slice(7))}});
app.addEventListener('input',e=>{const t=e.target,c=cur();if(t.id==='find'){find=t.value;$('#picker').innerHTML=picker();return}if(t.id==='group'){group=t.value;return}
 if(t.id==='logsym'){D=freshLog(t.value);sure=note='';draw();return}if(t.id==='lognote'){D.note=t.value;return}if(t.id==='logwhen'){D.when=t.value;return}
 if(!['num','unit','own','tried','worry'].includes(t.id))return;c[t.id]=t.id==='num'?String(Math.max(0,Math.min(99,Math.floor(+t.value||0)))||''):t.value;const l=$('#live');if(l)l.innerHTML=live()});
app.addEventListener('change',async e=>{if(e.target.id!=='restore'||!e.target.files[0])return;const done=STORE.restore(await e.target.files[0].text());
 note=done?t('Restored {0} cards and {1} diary entries','',done.cards,done.log):t(done===null?'That file isn’t a Symptom sketch backup':'This browser is blocking saving');draw()});
$('#lang').addEventListener('click',()=>{LANG=LANG==='zh'?'en':'zh';note='';try{localStorage.setItem(LANGKEY,LANG)}catch{}draw()});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e;if(view()==='saved')draw()});
addEventListener('hashchange',()=>{sure=note='';enter();draw(true)});
// Works without the internet once opened from the web. Opening the file directly has no service worker.
if('serviceWorker'in navigator&&/^http/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
const hot=window.claude?.hot;hot?.snapshot?.(()=>({S,Q}));
// Pages left open on the first version held one symptom in S itself
const boot=d=>{enter();const o=d?.S;if(o?.list?.length)S={...o,list:o.list.map(e=>({...blank(),...e}))};else if(o?.sym&&SYM[o.sym]){const e=blank();for(const k in e)if(k in o)e[k]=o[k];S={view:o.view,i:0,list:[e]}}if(d?.Q?.items?.every(q=>by[q.id]))Q=d.Q;draw()};
hot?.ready?hot.ready(boot):boot(hot?.data);
}
