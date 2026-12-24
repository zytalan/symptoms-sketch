// Languages. Answers are always kept as the English text in symptoms.js, and translated only when shown.
// So a person can answer in Chinese and the card still reads in English for the doctor.
const I18N=(()=>{
 const missing=new Set(),table={},zip=(ctx,en,zh)=>{table[ctx]=Object.fromEntries(en.map((s,i)=>[s,zh?.[i]]))};
 for(const k in SYM){const y=SYM[k],z=ZH_SYM[k];
  zip(k+'.name',[y.name,y.where,y.pick],[z.name,z.where,z.pick]);zip(k+'.now',y.now[1],z.now);
  zip(k+'.opt',y.opts.map(o=>o[1]),z.opts.map(o=>o[0]));zip(k+'.desc',y.opts.map(o=>o[2]),z.opts.map(o=>o[1]));
  y.cmp.forEach((c,i)=>zip(`${k}.cmp${i}`,c.slice(2),z.cmp[i]));
  if(y.scale){zip(k+'.scaleq',[y.scale[0]],[z.scale[0]]);zip(k+'.scale',y.scale[1].map(s=>s[0]),z.scale[1])}
  zip(k+'.q',y.ask.map(q=>q[0]),z.ask.map(q=>q[0]));y.ask.forEach((q,i)=>zip(`${k}.ask${i}`,q[1],z.ask[i][1]));
  zip(k+'.worse',y.worse,z.worse);zip(k+'.better',y.better,z.better)}
 table.nav={Back:'返回'};
 // ctx says where the text comes from, because one English word can need different Chinese: "Cold" is a feeling or an ice pack.
 const tr=(lang,s,ctx,...fill)=>{let out=s;
  if(lang==='zh'){const z=(ctx&&table[ctx]?.[s])||ZH[s];if(z)out=z;else missing.add((ctx?ctx+': ':'')+s)}
  return out.replace(/\{(\d)\}/g,(_,i)=>fill[i])};
 const place=(lang,p)=>{if(lang!=='zh')return p;const m=/^(Left|Right) (.+)$/.exec(p);return m?(m[1]==='Left'?'左':'右')+tr(lang,m[2]):tr(lang,p)};
 return{tr,place,missing};
})();
