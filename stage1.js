// Stage 1 of the plan: 20 people who haven't seen the site name the 19 pain and dizziness pictures.
// Each tester's answers become one code they send back. The results page turns the codes into scores.
// A code is one word: PT1, the drawings' fingerprint (4), a random round id (6), one letter or digit per picture, a check (3).
// It holds no name, date or health information.
const STAGE1=(()=>{
 const GOAL={people:20,share:.66,pictures:15},UNSURE='Not sure',MARK='PT1';
 const items=['pain','dizzy'].flatMap(k=>SYM[k].opts.map(o=>({id:o[0],word:o[1],k,words:SYM[k].opts.map(p=>p[1])})));
 // FNV-1a, as a fixed number of base 36 characters
 const hash=(text,size)=>{let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619)>>>0;return h.toString(36).toUpperCase().padStart(size,'0').slice(-size)};
 // Changes when a drawing or its word changes, so answers about an old drawing never count towards a new one
 const print=hash(JSON.stringify(items.map(a=>[a.id,a.word,PIX[a.id]])),4);
 const roundId=()=>Array.from({length:6},()=>Math.floor(Math.random()*36).toString(36)).join('').toUpperCase();
 // answers: {picture id: the word chosen}. Not sure is Z; a word is its place in the symptom's list.
 const encode=(answers,id=roundId())=>{const body=MARK+print+id+items.map(a=>{const n=a.words.indexOf(answers[a.id]);return n<0?'Z':n.toString(36).toUpperCase()}).join('');return body+hash(body,3)};
 // Returns {state:'ok',id,answers}, {state:'old'} for other drawings, or {state:'damaged'}
 const decode=text=>{const c=text.toUpperCase(),body=c.slice(0,-3);
  if(!c.startsWith(MARK)||c.length<20||hash(body,3)!==c.slice(-3))return{state:'damaged'};
  if(c.slice(3,7)!==print)return{state:'old'};
  const marks=body.slice(13);if(marks.length!==items.length)return{state:'damaged'};
  const answers={};
  for(let i=0;i<items.length;i++){const w=marks[i]==='Z'?UNSURE:items[i].words[parseInt(marks[i],36)];if(!w)return{state:'damaged'};answers[items[i].id]=w}
  return{state:'ok',id:c.slice(7,13),answers}};
 // Finds codes anywhere in pasted messages
 const find=text=>(text.match(/\bPT1[0-9A-Z]*/gi)||[]).map(c=>c.toUpperCase());
 // Adds the codes in a pasted text to a list, and says what happened to each
 const add=(codes,text)=>{const out={codes:[...codes],added:0,repeat:0,old:0,damaged:0};
  for(const c of find(text)){const d=decode(c);if(d.state!=='ok')out[d.state]++;else if(out.codes.includes(c))out.repeat++;else{out.codes.push(c);out.added++}}
  return out};
 const tally=codes=>{const rounds=[...new Set(codes)].map(decode).filter(d=>d.state==='ok'),n=rounds.length;
  const pictures=items.map(a=>{const wrong={};let hit=0;
   for(const r of rounds){const w=r.answers[a.id];if(w===a.word)hit++;else wrong[w]=(wrong[w]||0)+1}
   // Compared before rounding, so 65.5% does not count as 66%
   return{...a,hit,wrong:Object.entries(wrong).sort((x,y)=>y[1]-x[1]),reached:n>0&&hit/n>=GOAL.share}});
  const reached=pictures.filter(p=>p.reached).length;
  return{people:n,pictures,reached,done:n>=GOAL.people,passed:n>=GOAL.people&&reached>=GOAL.pictures}};
 return{GOAL,UNSURE,items,print,encode,decode,add,tally};
})();
