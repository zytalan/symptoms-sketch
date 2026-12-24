// What a person chooses to keep: finished cards and diary entries, in this browser only. Nothing is saved until they ask.
// Also the diary's summary, the calendar reminder and the backup file. No drawing here.
const STORE=(()=>{
 const KEY='symptom-sketch-saved-v1';
 const UNITS=['hours','days','weeks','months','years'],LASTS=['Seconds','Minutes','Hours','Days','It never stops'],OFTEN=['Once so far','Now and then','Most days','Every day','Many times a day'],BEFORE=['No, this is new','Yes, just like this','Yes, but this is different'],PATTERNS=['steady','waves','bursts','rising','falling'];
 const MID={front:['Face or head','Throat','Chest','Upper belly','Lower belly'],back:['Back of head','Back of neck','Upper back','Middle back','Lower back']};
 const SIDE={front:['shoulder','upper arm','elbow','forearm','hand or wrist','hip or groin','thigh','knee','shin','foot or ankle'],back:['shoulder','upper arm','elbow','forearm','hand or wrist','buttock','back of thigh','back of knee','calf','heel or ankle']};
 const PLACES=new Set(['front','back'].flatMap(f=>[...MID[f],...SIDE[f].flatMap(p=>['Left '+p,'Right '+p])]));
 const blank=()=>({sym:'',side:'front',places:[],feels:[],own:'',ans:{},scale:-1,num:'',unit:'days',onset:'',pat:'',lasts:'',often:'',before:'',usual:-1,worst:-1,worse:[],better:[],also:[],worry:'',tried:'',done:false,diary:true});
 const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
 // A backup file can hold anything, so only answers the app itself offers are let through.
 const text=(v,max)=>typeof v==='string'?v.slice(0,max):'',one=(v,list,none='')=>list.includes(v)?v:none,some=(v,list)=>Array.isArray(v)?[...new Set(v)].filter(x=>list.includes(x)):[],level=(v,n)=>Number.isInteger(v)&&v>=0&&v<n?v:-1;
 const cleanEntry=e=>{const y=e&&Object.hasOwn(SYM,e.sym)&&SYM[e.sym];if(!y)return null;
  const ans={};for(const[q,list]of y.ask){const a=some(e.ans?.[q],list);if(a.length)ans[q]=a}
  return{...blank(),sym:e.sym,side:one(e.side,['front','back'],'front'),places:some(e.places,[...PLACES]),feels:some(e.feels,y.opts.map(o=>o[0])).slice(-3),own:text(e.own,200),ans,scale:level(e.scale,y.scale?y.scale[1].length:0),
   num:/^[1-9]\d?$/.test(e.num)?String(e.num):'',unit:one(e.unit,UNITS,'days'),onset:one(e.onset,['Suddenly','Slowly']),pat:one(e.pat,PATTERNS),lasts:one(e.lasts,LASTS),often:one(e.often,OFTEN),before:one(e.before,BEFORE),usual:level(e.usual,5),worst:level(e.worst,5),
   worse:some(e.worse,y.worse),better:some(e.better,y.better),also:some(e.also,Object.keys(SYM)),worry:text(e.worry,300),tried:text(e.tried,300),done:true,diary:e.diary!==false}};
 const safeId=v=>typeof v==='string'&&/^[a-z0-9]{1,30}$/.test(v)?v:id(),time=v=>Number.isFinite(v)&&v>0&&v<4e12;
 const clean=d=>({v:1,
  cards:(Array.isArray(d?.cards)?d.cards:[]).filter(c=>time(c?.at)).map(c=>({id:safeId(c.id),at:c.at,list:(Array.isArray(c.list)?c.list:[]).map(cleanEntry).filter(Boolean).slice(0,4)})).filter(c=>c.list.length),
  log:(Array.isArray(d?.log)?d.log:[]).filter(x=>x&&Object.hasOwn(SYM,x.sym)&&time(x.at)&&level(x.level,5)>=0).map(x=>({id:safeId(x.id),sym:x.sym,at:x.at,level:x.level,during:some(x.during,SYM[x.sym].worse),note:text(x.note,200)}))});
 const read=()=>{try{return clean(JSON.parse(localStorage.getItem(KEY)))}catch{return clean(null)}};
 // Returns false when the browser refuses, so the page never says "saved" when it isn't
 const write=d=>{try{if(d.cards.length||d.log.length)localStorage.setItem(KEY,JSON.stringify(d));else localStorage.removeItem(KEY);return true}catch{return false}};
 const saveCard=(cardId,list,at=Date.now())=>{const d=read(),old=d.cards.find(c=>c.id===cardId),copy=JSON.parse(JSON.stringify(list));
  if(old){old.list=copy;old.at=at}else{cardId=id();d.cards.push({id:cardId,at,list:copy})}
  return write(d)?cardId:null};
 const addLog=x=>{const d=read();d.log.push({id:id(),...x});return write(d)};
 const drop=(kind,itemId)=>{const d=read();d[kind]=d[kind].filter(x=>x.id!==itemId);return write(d)};
 const entries=sym=>read().log.filter(x=>x.sym===sym).sort((a,b)=>a.at-b.at);
 // Counts only. It says how often each level was noted, never whether that is good or bad.
 const summary=list=>{if(list.length<2)return null;const n=[0,0,0,0,0];list.forEach(x=>n[x.level]++);
  const worst=n.findLastIndex(c=>c>0),most=n.lastIndexOf(Math.max(...n));
  return{count:list.length,from:list[0].at,to:list.at(-1).at,worst,worstCount:n[worst],most,mostCount:n[most]}};
 const backup=()=>JSON.stringify({app:'symptom-sketch',...read()},null,1);
 // Adds to what is here. An item with the same id is replaced, so restoring twice changes nothing.
 const restore=file=>{let d;try{d=JSON.parse(file)}catch{return null}if(d?.app!=='symptom-sketch')return null;
  const add=clean(d),now=read(),join=(a,b)=>[...new Map([...a,...b].map(x=>[x.id,x])).values()];
  return write({v:1,cards:join(now.cards,add.cards),log:join(now.log,add.log)})?{cards:add.cards.length,log:add.log.length}:false};
 // A daily calendar event at the phone's own local time. The title stays neutral because calendars are often shared.
 const reminder=(hhmm,title,now=new Date())=>{const[h,m]=hhmm.split(':').map(Number),two=n=>String(n).padStart(2,'0'),start=new Date(now.getFullYear(),now.getMonth(),now.getDate(),h,m);
  if(start<=now)start.setDate(start.getDate()+1);
  return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Symptom sketch//EN','BEGIN:VEVENT',`UID:${id()}@symptom-sketch`,`DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g,'')}`,`DTSTART:${start.getFullYear()}${two(start.getMonth()+1)}${two(start.getDate())}T${two(h)}${two(m)}00`,'DURATION:PT5M','RRULE:FREQ=DAILY;COUNT=30',`SUMMARY:${title}`,'BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${title}`,'TRIGGER:PT0M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')};
 return{KEY,UNITS,LASTS,OFTEN,BEFORE,MID,SIDE,blank,read,write,saveCard,addLog,drop,entries,summary,backup,restore,reminder};
})();
