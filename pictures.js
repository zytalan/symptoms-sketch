// Every illustration, drawn in a 160 x 120 box. Blue = the person, red = the feeling, dark = objects.
const svg=(d,vb='0 0 160 120')=>`<svg viewBox="${vb}" aria-hidden="true">${d}</svg>`;
const L=(d,c='b',s='')=>`<path class="${c}" d="${d}"${s?` style="${s}"`:''}/>`,C=(x,y,r,c='bf',k='')=>`<circle class="${c} ${k}" cx="${x}" cy="${y}" r="${r}"/>`;
const at=(x,y,s,d)=>`<g transform="translate(${x} ${y}) scale(${s})">${d}</g>`;
const DARK='#05060f',TILE='var(--tile)';
// ---- Body parts
const arm=`<rect class="bf" x="-12" y="58" width="126" height="34" rx="17"/><rect class="bf" x="98" y="50" width="42" height="48" rx="16"/><path class="o" style="stroke:var(--tile);stroke-width:3" d="M126 62h12M126 74h13M126 86h12"/>`;
const stand=(x=80)=>C(x,26,12)+L(`M${x} 46V76M${x} 50l-16 20M${x} 50l16 20M${x} 76l-11 32M${x} 76l11 32`);
const head=C(80,56,42)+C(38,58,8)+C(122,58,8)+`<rect class="bf" x="66" y="88" width="28" height="40"/>`;
const face=head+`<circle cx="66" cy="52" r="4" fill="${TILE}"/><circle cx="94" cy="52" r="4" fill="${TILE}"/>`;
const side=(x=0)=>`<path class="bf" transform="translate(${x} 0)" d="M46 122V88C30 76 26 52 34 34 44 10 82 6 96 28c4 7 5 13 6 20l10 14-10 5v11c0 8-6 10-20 9v35z"/><circle cx="${82+x}" cy="44" r="4" fill="${TILE}"/>`;
const chest=C(80,14,15)+`<path class="bf" d="M26 122V64Q26 38 54 36H106Q134 38 134 64V122z"/>`;
const belly=`<path class="bf" d="M38-4H122Q112 44 128 124H32Q48 44 38-4z"/><ellipse cx="80" cy="96" rx="3" ry="5" fill="${TILE}"/>`;
const knee=L('M-10 44H84L98 134','b','stroke-width:36');
const leg=(x=0)=>L(`M${58+x} -10V84Q${58+x} 98 ${72+x} 98H${104+x}`,'b','stroke-width:28');
const bed=`<path class="o" d="M8 60v52M8 100h144v12"/><rect class="of" x="14" y="78" width="30" height="14" rx="7"/>`+C(40,68,12)+L('M58 86h84');
const heart=(x,y,s,k='')=>at(x,y,s,`<path class="rf ${k}" d="M0 28C-46-2-30-36 0-14 30-36 46-2 0 28z"/>`);
const drop=(x,y,s,c='rf')=>at(x,y,s,`<path ${c[0]==='#'||c[0]==='v'?`fill="${c}"`:`class="${c}"`} d="M0-20C10-4 14 2 14 10a14 14 0 0 1-28 0C-14 2-10-4 0-20z"/>`);
const moon=(x,y)=>L(`M${x} ${y}a14 14 0 1 0 12 21 11 11 0 0 1-12-21z`,'o');
const clock=(x,y,r=15)=>`<circle class="o" cx="${x}" cy="${y}" r="${r}"/>`+L(`M${x} ${y-r+6}V${y}h${r-7}`,'o');
const bladder=`<path class="bf" d="M40 22Q80 4 120 22 134 62 91 80v18H69V80Q26 62 40 22z"/>`;
const skin=`<rect class="bf" x="-4" y="76" width="168" height="50"/>`;
const home=`<path class="bf" d="M44 98V60L78 34l34 26v38z"/><rect x="70" y="72" width="16" height="26" fill="${TILE}"/>`+C(132,28,10)+L('M8 100H152','o');
const note=(x,y)=>L(`M${x} ${y}v-20l14-4v20`,'r','stroke-width:4')+C(x-4,y,5,'rf')+C(x+10,y-4,5,'rf');
const flake=(x,y,r)=>L([0,60,120].map(a=>{const c=Math.cos(a*Math.PI/180)*r,s=Math.sin(a*Math.PI/180)*r;return`M${(x-c).toFixed(1)} ${(y-s).toFixed(1)}L${(x+c).toFixed(1)} ${(y+s).toFixed(1)}`}).join(''),'r','stroke-width:4');
// ---- Feelings, centred on 0,0, placed on any body part
const F={
throb:`<g class="pulse">${C(0,0,11,'rf')}${C(0,0,22,'r')}</g>`+C(0,0,34,'r','blink'),
stab:`<path class="of" d="M-8-62H8v24H-8z"/><path class="o" d="M-16-36H16"/><path class="rf" d="M-9-34H9v26L0 12-9-8z"/>`,
burn:`<g class="pulse"><path class="rf" d="M0-42c4 16 24 22 24 44a24 24 0 0 1-48 0c0-12 8-16 10-26 6 4 8 8 8 12 6-8 8-18 6-30z"/><path d="M0-6c2 8 10 10 10 19a10 10 0 0 1-20 0C-10 5-2 3 0-6z" fill="${TILE}"/></g>`,
elec:`<path class="rf blink" d="M8-42L-20 6H-3L-10 40 22-10H4z"/>`,
press:`<path class="of" d="M-24-40H24L34-2H-34z"/><path class="o" d="M-10-42c0-16 20-16 20 0"/>`,
ache:`<ellipse class="rf" rx="42" ry="30" opacity=".35"/><ellipse class="rf" rx="27" ry="18" opacity=".6"/>`,
cramp:L('M-20-22c-8 14-2 32 6 44M0-24c-10 14-4 34 4 46M20-24c-10 14-6 32 2 44','r')+L('M-46-12h14l-6-7M-32-12l-6 7M46 12H32l6-7M32 12l6 7','r'),
cold:flake(0,0,30)+flake(0,0,12),
split:L('M-4-40l10 16-14 12 14 14-12 14 8 18','r','stroke-width:7')+L('M-24 0h-20l7-7M-44 0l7 7M24 0h20l-7-7M44 0l-7 7','r'),
gnaw:`<path class="rf" d="M-34-26h68l-6 0-5 16-6-16-6 18-6-18-6 18-6-18-6 18-5-18zM-34 26h68l-9 0-5-16-6 16-6-18-6 18-6-18-6 18-5-16z"/>`+L('M-36-27h72M-36 27h72','r'),
band:L('M-62-6Q0 14 62-6','r','stroke-width:12')+L('M-78 22h18l-7-7M-60 22l-7 7M78 22H60l7-7M60 22l7 7','r'),
burst:`<path class="rf pulse" d="M0-44l9 24 24-12-10 25 27 7-27 9 10 25-24-12L0 46l-9-24-24 12 10-25-27-9 27-7-10-25 24 12z"/>`
};
const on=(base,k,x,y,s=1)=>base+at(x,y,s,F[k]);
const finger=(x,y)=>`<g transform="translate(${x} ${y})"><path class="of" d="M-7-46H7V-7a7 7 0 0 1-14 0z"/><path class="of" d="M-12-62h40v24h-40z"/></g>`;
const PIX={
// Pain
throb:arm+`<g class="pulse">${C(58,75,11,'rf')}${C(58,75,22,'r')}</g>`+C(58,75,35,'r','blink'),
stab:arm+`<path class="of" d="M50 8h16v26H50z"/><path class="o" d="M42 36h32"/><path class="rf" d="M49 38h18v24l-9 18-9-18z"/>`,
burn:arm+`<g class="pulse"><path class="rf" d="M58 14c4 16 24 22 24 44a24 24 0 0 1-48 0c0-12 8-16 10-26 6 4 8 8 8 12 6-8 8-18 6-30z"/><path d="M58 50c2 8 10 10 10 19a10 10 0 0 1-20 0c0-8 8-10 10-19z" fill="${TILE}"/></g>`,
shoot:arm+`<path class="r blink" style="stroke-width:8" d="M4 76l26-14 0 20 28-18 0 20 28-18 0 18 30-14"/><path class="rf" d="M110 56l22 10-18 16z"/>`,
press:arm+`<path class="of" d="M34 26h48l10 38H24z"/><path class="o" d="M48 24c0-16 20-16 20 0"/><path class="r" d="M12 34v18M6 46l6 8 6-8M104 28v16M98 38l6 8 6-8"/>`,
cramp:`<path class="bf" d="M0 46c26-6 34 8 48 18s26 8 40-2 40-22 72-16v32c-30-6-42 4-58 14s-34 8-50-4-28-16-52-10z"/><path class="r" d="M62 50c-8 14-2 30 6 42M82 48c-10 14-4 32 4 44M102 44c-10 14-6 30 2 42"/><path class="r" d="M30 24c10-10 24-8 30 2M60 14v13H47M130 104c-10 8-24 6-28-4M101 113v-13h13"/>`,
ache:arm+`<ellipse class="rf" cx="58" cy="75" rx="42" ry="30" opacity=".35"/><ellipse class="rf" cx="58" cy="75" rx="27" ry="18" opacity=".6"/>`,
tingle:arm+`<g class="blink">${[[20,66],[34,82],[46,64],[58,80],[70,66],[84,82],[96,68],[112,84],[118,62],[30,48],[56,46],[82,48],[108,42],[44,102],[72,102],[98,106]].map(p=>C(p[0],p[1],3.6,'rf')).join('')}</g>`,
elec:on(arm,'elec',58,58,1.1),
cold:on(arm,'cold',58,46,.95),
tender:arm+finger(58,62)+L('M34 52l-10-8M82 52l10-8M30 104l-6 8M86 104l6 8','r'),
split:on(arm,'split',58,75,.95),
gnaw:on(arm,'gnaw',58,75,1.15),
touch:arm+`<path class="o" d="M96 10Q60 14 54 54M92 14l-26-2M84 24l-24-2M74 36l-18-2"/>`+L('M34 46l-8-8M50 40l-2-6M74 50l8-6','r')+C(54,64,5,'rf','blink'),
// Headache
h_throb:on(head,'throb',58,46,.8),
h_band:head+at(80,38,.8,F.band),
h_stab:on(head,'stab',80,50,.9),
h_face:face+`<g class="rf" opacity=".85"><ellipse cx="60" cy="68" rx="13" ry="10"/><ellipse cx="100" cy="68" rx="13" ry="10"/><ellipse cx="80" cy="32" rx="24" ry="9"/></g>`+L('M32 78l-14 8 2-10M18 86l10 3M128 78l14 8-2-10M142 86l-10 3','r')+L('M80 50l-5 14h8','o','stroke:var(--tile)'),
h_burst:on(head,'burst',80,50,1),
h_elec:on(head,'elec',102,42,.75)+at(62,66,.5,F.elec),
h_ache:on(head,'ache',80,46,.95),
h_eye:face+at(94,50,.55,F.stab)+L('M108 38l8-8M112 50h12M106 62l8 8','r'),
// Chest feelings
c_press:chest+at(80,86,1.05,F.press)+L('M34 52v16M28 62l6 8 6-8M126 52v16M120 62l6 8 6-8','r'),
c_band:on(chest,'band',80,72,.85),
c_burn:on(chest,'burn',80,82,.9),
c_stab:on(chest,'stab',98,82,.95),
c_tear:on(chest,'split',80,80,.95),
c_ache:on(chest,'ache',80,78,1),
// Joints
j_ache:on(knee,'ache',88,48,.9),
j_stiff:knee+`<rect class="rf" x="66" y="42" width="44" height="34" rx="6"/>`+L('M76 42V30a12 12 0 0 1 24 0v12','r','stroke-width:7')+C(88,58,5,'of'),
j_lock:knee+`<path class="of" d="M62 4h20l10 34-14 6z"/>`+L('M110 24l14-10M116 40h18M44 74l-8 14','r'),
j_give:C(70,16,12)+L('M70 34L66 62M68 40l-24 10M68 40l24 6M66 62l26 14-22 16 4 18M66 62l-8 24-6 24')+L('M104 64q12 8 10 24M106 82l8 8 8-10','r'),
j_grind:knee+`<g class="turn"><path class="r" d="M88 26v40M68 46h40M74 32l28 28M102 32L74 60" style="stroke-width:7"/>${C(88,46,12,'rf')}</g>`,
j_hot:knee+`<ellipse class="rf" cx="90" cy="50" rx="34" ry="32"/>`+L('M44 14q8-8 0-16M70 12q8-8 0-16M124 18q8-8 0-16','r'),
// Dizziness
spin:stand()+`<g class="turn"><path class="r" d="M28 62A52 46 0 0 1 120 34M132 58A52 46 0 0 1 40 94"/><path class="rf" d="M112 24l18 6-10 16zM48 104l-18-6 10-16z"/><circle cx="80" cy="64" r="54" fill="none"/></g>`,
faint:`<path fill-rule="evenodd" fill="${DARK}" opacity=".88" d="M0 0h160v120H0zM80 22a34 42 0 1 0 .1 0z"/>`+C(66,46,11)+L('M70 62l12 20M71 66l-10 20M72 66l18 10M82 82l-14 18M82 82l12 18')+`<path class="r blink" d="M92 40l6-8M98 50l10-3M84 32l2-9"/>`,
unsteady:`<g transform="rotate(16 80 108)">${C(80,28,12)+L('M80 48V78M80 54L48 46M80 54l32-10M80 78l-16 26M80 78l16 26')}</g><path class="o" d="M10 114c14-12 24-12 36 0s24 12 36 0 24-12 36 0 22 10 34 2"/><path class="r" d="M28 38c-7 8-8 18-4 28M136 34c6 8 8 18 4 28"/>`,
float:stand()+`<path class="rf" opacity=".9" d="M46 44a14 14 0 0 1 2-28 20 20 0 0 1 36-6 16 16 0 0 1 28 10 12 12 0 0 1 0 24z"/><path class="r" d="M34 108h20M106 108h20"/>`,
standup:`<path class="o" d="M14 40v72M14 82h36v30"/>`+C(78,26,12)+L('M76 46l-8 30M76 50l20 18M68 76l20 8-4 26M68 76l-8 34')+L('M124 96V34M112 48l12-14 12 14','r','stroke-width:7')+L('M96 12l6-6M100 22h9M54 14l-6-6','r'),
// Breathing
air:C(70,40,24)+L('M70 70v50M70 82l-34 38M70 82l34 38')+`<path class="o" style="stroke-width:3" d="M94 44l52-14M94 50l52-14"/><path class="r blink" d="M152 16l-4 7M157 32h-6M154 48l-5-6"/><circle cx="90" cy="48" r="5" fill="${TILE}"/>`,
tight:C(80,18,14)+`<path class="bf" d="M48 42q32-14 64 0l6 78H42z"/><path class="r" style="stroke-width:11" d="M42 72q38 12 76 0"/><path class="r" d="M8 74h22M22 66l9 8-9 8M152 74h-22M138 66l-9 8 9 8"/>`,
effort:`<path class="o" d="M4 114h36V94h32V74h32V54h50"/>`+C(76,16,11)+L('M72 33L62 56M71 38l18 10M71 38L54 48M62 56l18 12M62 56l-10 30')+`<path class="r blink" d="M96 14q8-4 12 0M96 24q12-2 18 4"/>`,
lying:`<path class="o" d="M8 66v44M8 98h144v12"/><rect class="of" x="14" y="76" width="30" height="14" rx="7"/>`+C(40,66,12)+L('M58 84h84')+`<path class="r" d="M66 44v20M58 56l8 9 8-9M92 44v20M84 56l8 9 8-9"/><path class="o" d="M130 12a16 16 0 1 0 14 24 13 13 0 0 1-14-24z"/>`,
b_wheeze:side(-8)+note(122,70)+note(134,104),
b_night:`<path class="o" d="M8 66v46M8 104h144v8"/>`+C(56,34,12)+L('M54 52L48 88H128M54 58l22 12')+moon(136,14)+L('M76 30q10-6 16 0M78 40q12-4 20 4','r')+clock(26,28,14),
// Heartbeat
hb_race:heart(66,46,1)+L('M6 34h18M2 48h20M8 62h16','r')+L('M12 98h8l5-16 6 28 5-12h8l5-16 6 28 5-12h8l5-16 6 28 5-12h8l5-16 6 28 5-12h12','o','stroke-width:3'),
hb_pound:chest+at(80,82,.75,`<g class="pulse">${heart(0,0,1)}</g>`)+L('M40 62q-10 18 0 38M120 62q10 18 0 38','r'),
hb_flutter:`<g class="pulse">${heart(80,64,.8)}<path class="bf" d="M58 58Q18 14 12 44q-2 24 46 24zM102 58q40-44 46-14 2 24-46 24z"/></g>`+L('M20 88q8-8 16 0t16 0M108 88q8-8 16 0t16 0','r'),
hb_skip:heart(26,40,.55)+heart(62,40,.55)+`<path class="r" stroke-dasharray="6 7" d="M98 55C75 40 83 23 98 34c15-11 23 6 0 21z"/>`+heart(134,40,.55)+L('M6 96h14l5-18 6 30 5-12h20l5-18 6 30 5-12h50l5-18 6 30 5-12h12','o','stroke-width:3'),
hb_uneven:heart(80,34,.8)+L('M4 90h8l5-20 6 36 5-16h34l4-10 5 20 4-10h10l5-30 6 46 5-16h30l4-14 5 24 4-10h12','r','stroke-width:4'),
hb_slow:heart(80,38,.9)+L('M4 94h26l5-20 6 34 5-14h64l5-20 6 34 5-14h30','o','stroke-width:3')+L('M28 30H8M132 30h20','r'),
// Cough
k_dry:side(-14)+L('M112 62l16-8M114 72h20M112 82l16 8','r')+L('M142 52l8-4M146 72h9M142 92l8 4','r'),
k_wet:side(-14)+L('M112 70h10','r')+drop(130,72,.7,'#7c8f1f')+drop(146,92,.5,'#7c8f1f')+drop(118,98,.5,'#7c8f1f')+L('M60 106q6-6 12 0t10 0','r'),
k_bark:side(-26)+`<path class="rf pulse" d="M98 72l12-10-4-16 14 8 8-16 6 16 18-6-8 16 14 8-16 6 6 16-16-6-6 16-8-14-14 6 4-14z"/>`,
k_whistle:side(-20)+L('M100 74q12-8 24 0t24 0','r')+note(118,48)+note(138,110),
k_fits:side(-20)+L('M102 62l10-5M104 72h12M102 82l10 5M120 54l10-5M122 72h12M120 90l10 5M138 46l10-5M140 72h12M138 98l10 5','r'),
k_blood:side(-20)+`<path class="o" d="M104 86l34-14 18 24-30 20z"/>`+drop(124,92,.45)+drop(138,96,.35)+drop(110,72,.4),
// Belly pain
t_cramp:on(belly,'cramp',80,54,1),
t_waves:belly+L('M20 74h14Q46-6 58 74h16Q86-6 98 74h16Q126-6 138 74h14','r','stroke-width:6'),
t_burn:on(belly,'burn',80,50,.95),
t_stab:on(belly,'stab',96,66,.95),
t_ache:on(belly,'ache',80,56,.95),
t_bloat:C(64,12,12)+`<path class="bf" d="M52 28h22q4 14 22 22 26 16 8 46-10 16-28 26H50z"/>`+L('M112 40l12-8M122 60h16M120 82l14 8','r')+L('M78 62q14 10 6 32','r'),
t_gnaw:on(belly,'gnaw',80,56,1),
// Sick to the stomach
n_queasy:belly+L('M80 58c0-8 12-8 12 2s-20 14-24 0 8-26 26-22 22 26 10 38','r','stroke-width:6')+L('M20 26q6-8 0-16M140 26q6-8 0-16','r'),
n_vomit:side(-22)+`<path fill="#7c8f1f" d="M88 70q30-2 38 30l10 20H96q4-30-12-38z"/>`+L('M136 72l10-6M142 88l12-2','r'),
n_heave:side(-22)+L('M92 70q26 0 34 26M94 80q14 4 18 18','r','stroke-dasharray:3 9')+L('M52 118q-10-10 0-20','r'),
n_reflux:side(-10)+L('M54 118V88q0-10 12-12h24M80 66l12 10-11 11','r','stroke-width:7'),
n_full:`<ellipse class="o" cx="50" cy="66" rx="42" ry="30"/><ellipse class="o" cx="50" cy="66" rx="27" ry="18"/>`+`<path class="of" d="M34 60h30a15 13 0 0 1-30 0z"/>`+C(122,22,11)+L('M122 40v34M122 74l-9 34M122 74l9 34M122 46l-14 14 10 8M122 46l14 14-10 8')+C(122,62,9,'rf'),
// Bowel changes: the seven Bristol forms
s1:[[40,46,13],[70,38,11],[100,50,14],[126,40,10],[54,78,12],[86,82,13],[116,80,12]].map(c=>C(c[0],c[1],c[2],'st')).join(''),
s2:[[34,64,18],[56,56,19],[78,66,20],[102,58,19],[124,64,17]].map(c=>C(c[0],c[1],c[2],'st')).join('')+L('M46 50q4 10-1 22M68 52q5 12 0 24M91 50q5 12 0 24M113 50q4 10 0 22','r','stroke:rgba(0,0,0,.45);stroke-width:3'),
s3:`<rect class="st" x="16" y="42" width="128" height="38" rx="19"/>`+L('M40 44l6 10-5 8M66 78l-4-12 6-6M88 43l5 12-6 7M114 78l-5-11 6-7M60 43l3 8M106 43l-3 9','r','stroke:rgba(0,0,0,.5);stroke-width:3'),
s4:L('M22 76Q34 32 66 56T112 62 140 34','st-line'),
s5:[[36,50,20,14],[80,38,18,13],[124,52,20,14],[56,84,20,13],[104,86,21,14]].map(e=>`<ellipse class="st" cx="${e[0]}" cy="${e[1]}" rx="${e[2]}" ry="${e[3]}"/>`).join(''),
s6:`<path class="st" d="M20 66l10-12-2-10 14 2 6-14 12 10 14-12 8 12 16-8 4 14 16-2-2 14 18 4-10 12 8 12-18 2-4 14-14-8-10 12-14-8-14 10-8-12-16 4-2-14-14-4z"/>`+C(18,40,5,'st')+C(142,96,6,'st')+C(26,102,5,'st'),
s7:`<path class="st" d="M10 78q8-18 34-12 14-20 40-10 30-10 38 8 28 0 28 16-6 22-46 18-24 14-46 2-44 4-48-22z"/>`+drop(60,34,.7,'var(--st)')+drop(96,28,.55,'var(--st)'),
// Throat and swallowing
o_raw:side()+L('M52 94l8 18M62 92l8 20M72 94l6 18','r'),
o_glass:side()+`<path class="rf" d="M52 92l12 4-8 12zM68 100l12-10 0 16zM58 112l12-2-2 10z"/>`+L('M94 104l10 4M94 94h12','r'),
o_lump:side()+C(65,102,12,'rf','pulse'),
o_stuck:chest+L('M80 34V72','o','stroke-width:16')+`<rect class="rf" x="68" y="64" width="24" height="22" rx="6"/>`+L('M80 94v16M72 103l8 8 8-8','r','stroke-dasharray:4 6')+L('M66 110l28-14','r'),
o_hoarse:side(-20)+`<path class="o" d="M104 30h44v34h-26l-12 12V64h-6z"/>`+L('M112 47h4M122 41v12M130 45v4M138 43v8','r'),
o_rise:chest+at(80,96,.75,F.burn)+L('M80 58V28M70 38l10-12 10 12','r','stroke-width:7'),
// Skin, seen from the side unless noted
d_flat:skin+`<rect class="rf" x="22" y="76" width="30" height="8"/><rect class="rf" x="66" y="76" width="22" height="8"/><rect class="rf" x="104" y="76" width="36" height="8"/>`+L('M14 60h132','o','stroke-width:2;stroke-dasharray:4 6'),
d_bump:skin+`<path class="rf" d="M22 78a13 16 0 0 1 26 0zM68 78a13 16 0 0 1 26 0zM114 78a13 16 0 0 1 26 0z"/>`,
d_patch:skin+`<path class="rf" d="M24 78q2-20 16-20h80q14 0 16 20z"/>`,
d_blister:skin+`<path class="r" d="M30 76a20 24 0 0 1 40 0M96 76a18 20 0 0 1 36 0"/><path d="M33 76a17 20 0 0 1 34 0zM99 76a15 16 0 0 1 30 0z" fill="#8fd3ff"/>`,
d_pus:skin+`<path class="rf" d="M24 78a18 26 0 0 1 36 0zM96 78a18 26 0 0 1 36 0z"/><path d="M34 62a8 9 0 0 1 16 0zM106 62a8 9 0 0 1 16 0z" fill="#fff"/>`,
d_hive:`<rect class="bf" width="160" height="120"/>`+[[44,40,30,20],[108,34,24,16],[92,84,38,22],[34,92,18,12]].map(e=>`<ellipse class="rf" cx="${e[0]}" cy="${e[1]}" rx="${e[2]}" ry="${e[3]}"/><ellipse cx="${e[0]}" cy="${e[1]}" rx="${e[2]-9}" ry="${e[3]-7}" fill="#ffc9bd"/>`).join(''),
d_scale:skin+`<path class="rf" d="M22 78q4-14 16-14h84q12 0 16 14z"/>`+L('M34 58l14-8M54 60l10-12M74 58l16-8M98 60l8-12M114 58l14-8M40 40l8-3M88 36l8-4','o','stroke-width:5'),
d_open:`<path class="bf" d="M-4 76H46q8 28 34 28t34-28h50v50H-4z"/><path class="rf" d="M46 76q8 28 34 28t34-28h-10q-6 16-24 16T56 76z"/>`,
d_dots:`<rect class="bf" width="160" height="120"/>`+[[24,28],[40,50],[58,24],[70,62],[88,34],[104,58],[120,28],[134,52],[30,80],[52,94],[80,88],[106,92],[130,84],[92,72],[44,70],[66,42],[116,72],[20,54],[146,34]].map(p=>C(p[0],p[1],3,'rf')).join(''),
d_ring:`<rect class="bf" width="160" height="120"/><circle class="r" cx="62" cy="60" r="34" style="stroke-width:11"/><circle class="r" cx="124" cy="40" r="15" style="stroke-width:8"/>`,
// Numbness and weakness
u_numb:`<rect class="bf" x="-12" y="58" width="80" height="34"/><g opacity=".28"><rect class="bf" x="68" y="58" width="46" height="34"/><rect class="bf" x="98" y="50" width="42" height="48" rx="16"/></g>`+L('M68 44v62','r','stroke-dasharray:5 8')+L('M100 22l20 0M110 12v20','r','stroke-dasharray:1 0;transform:rotate(45deg);transform-origin:110px 22px'),
u_pins:leg()+[[40,60],[48,78],[56,96],[76,84],[92,84],[104,96],[72,64]].map(p=>L(`M${p[0]} ${p[1]}l-8-16`,'o','stroke-width:3')+C(p[0]-9,p[1]-18,4,'rf')).join(''),
u_glove:arm+`<path class="rf" opacity=".85" d="M84 52h18q6-6 14-6h14q14 0 14 16v24q0 16-14 16h-14q-8 0-14-6H84z"/>`+L('M84 48v54','r','stroke-width:9')+L('M128 62h12M128 74h13M128 86h12','o','stroke:var(--tile);stroke-width:3'),
u_weak:C(60,18,12)+L('M60 38v38M60 76l-10 34M60 76l10 34M60 42l26 18M60 42L44 66')+L('M86 60v40','b','opacity:.45')+`<path class="of" d="M74 98h26l6 16H68z"/>`+L('M126 40v34M116 62l10 13 10-13','r','stroke-width:7'),
u_drop:`<rect class="bf" x="-12" y="16" width="92" height="28" rx="14"/><rect class="bf" x="68" y="8" width="36" height="42" rx="14"/><g transform="rotate(24 96 92)"><path class="o" d="M80 76h30v28H80zM110 82c14 0 14 14 0 14"/></g>`+L('M84 56v10M98 56v8M112 52v10','r'),
u_shake:arm+L('M104 38q14-12 30-2M96 26q20-16 46-2M104 110q14 12 30 2M110 114','r')+L('M148 60q8 14 0 30','r','')+L('M156 54q8 20 0 42','r'),
// Swelling
w_pit:`<path class="bf" d="M0 58H56Q62 84 72 84T88 58H160V124H0z"/>`+finger(72,78)+L('M34 46q8-10 14 0M98 46q8-10 14 0','r'),
w_one:leg(-46)+`<path class="b" style="stroke-width:46" d="M104-10V78"/>`+L('M104 78Q104 98 120 98H138','b','stroke-width:36')+L('M68 44H54l0 0M140 34l10-6M142 54h12','r'),
w_both:`<path class="b" style="stroke-width:38" d="M38-10V88h20M112-10V88h20"/>`+L('M8 40H-4M8 58l-12 4M66 34l10-6M84 34l-10-6M66 56h18M146 40h12M146 58l12 4','r'),
w_lump:arm+`<path class="rf" d="M34 60a26 30 0 0 1 52 0z"/>`+L('M28 34l-8-8M60 18V8M92 34l8-8','r'),
w_hot:leg()+`<path class="rf" opacity=".85" d="M40 20h38q8 30 0 58H40q-8-28 0-58z"/>`+L('M100 60q8-9 0-18M118 60q8-9 0-18M20 60q8-9 0-18','r'),
// Tiredness
sleepy:C(80,66,38)+`<path d="M56 64q8 8 16 0M88 64q8 8 16 0" fill="none" stroke="${TILE}" stroke-width="5" stroke-linecap="round"/><ellipse cx="80" cy="86" rx="7" ry="9" fill="${TILE}"/><path class="r blink" d="M116 34h12l-12 14h12M134 10h14l-14 16h14"/>`,
empty:stand(46)+`<rect class="o" x="86" y="36" width="54" height="66" rx="8"/><path class="of" d="M102 26h22v10h-22z"/><rect class="rf blink" x="93" y="84" width="40" height="11" rx="2"/>`,
weak:C(50,24,12)+L('M50 44v34M50 78l-10 30M50 78l12 30M50 50l24 24 24 2')+`<path class="o" d="M100 78h26v24h-26zM126 84c12 0 12 12 0 12"/><path class="r blink" d="M113 30v32M103 53l10 11 10-11"/>`,
fog:C(80,60,42)+L('M80 100v24')+`<path class="r" style="stroke-width:4;stroke:var(--tile)" d="M54 60c4-24 30-26 32-8s-24 20-20 4 34-22 40-2-22 28-32 16"/><path class="r" d="M8 40q10-8 20 0t20 0M112 36q10-8 20 0t20 0M4 84q10-8 20 0t18 0M118 82q10-8 20 0t18 0"/>`,
z_crash:C(34,16,10)+L('M34 32l-4 24M33 36l16 10M33 36L20 48M30 56l16 10-2 18M30 56L20 72 6 76')+L('M58 30Q92 26 98 86M88 76l10 13 9-13','r','stroke-width:7')+C(112,88,10)+L('M126 104h28M122 100l6 4','b'),
z_unrested:bed+`<path class="rf" d="M104 46a20 20 0 0 1 40 0z"/>`+L('M124 14v6M98 24l5 5M150 24l-5 5M92 46H84','r')+`<rect class="o" x="60" y="34" width="22" height="30" rx="3"/><rect class="rf" x="64" y="56" width="14" height="4"/>`,
z_awake:bed+clock(124,34,20)+`<circle cx="36" cy="66" r="3" fill="${TILE}"/><circle cx="46" cy="66" r="3" fill="${TILE}"/>`+L('M52 40l6-10M34 40v-12M18 48l-8-8','r'),
// Eyesight: what the person sees
e_blur:[-9,-5,0,5,9].map(x=>`<g opacity=".26" transform="translate(${x} ${x/3})">${home}</g>`).join(''),
e_double:`<g opacity=".6" transform="translate(-16 6)">${home}</g><g opacity=".6" transform="translate(16 -8)">${home}</g>`,
e_float:home+L('M28 30q10-10 18 0t14 8M96 24q-8 12 4 18M118 70q12-6 16 6t-8 12','r','stroke-width:4')+C(60,60,4,'rf')+C(140,52,3,'rf')+C(24,72,4,'rf'),
e_flash:home+`<path class="rf blink" d="M150 4l-26 30h14l-20 34 40-40h-14l16-24zM2 10l24 20-12 2 20 22L0 40z"/>`,
e_curtain:home+`<path fill="${DARK}" d="M160 0H40Q64 50 112 66q36 14 48 54z"/>`,
e_spot:home+`<ellipse cx="78" cy="66" rx="30" ry="26" fill="${DARK}" opacity=".88"/>`,
e_halo:L('M80 120V56','o','stroke-width:6')+C(80,42,12,'of')+`<g class="blink">${C(80,42,24,'r')}${C(80,42,36,'r')}</g>`,
e_tunnel:home+`<path fill="${DARK}" fill-rule="evenodd" d="M0 0h160v120H0zM80 36a32 32 0 1 0 .1 0z"/>`,
e_glare:C(46,64,30)+`<path d="M32 58l16 6M60 58l-4 6" stroke="${TILE}" stroke-width="5" stroke-linecap="round"/>`+C(126,38,14,'rf')+L('M104 46l-16 8M108 58l-12 14M106 30L90 24M122 62v14M126 14V4M146 26l8-6','r'),
// Ears and hearing
...(()=>{const ear=`<path class="b" style="stroke-width:16" d="M46 50C44 14 100 12 100 46c0 20-20 22-22 42-2 22-26 22-30 6"/><path class="b" style="stroke-width:9" d="M64 50c0-14 18-14 18 0 0 8-10 8-12 20"/>`;return{
a_ring:ear+`<path class="rf" d="M112 62q0-22 14-22t14 22l6 8h-40z"/>`+C(126,76,5,'rf')+L('M148 40q8 8 6 18M104 40q-6 8-4 18','r','stroke-width:4'),
a_pulse:ear+at(132,38,.6,`<g class="pulse">${heart(0,0,1)}</g>`)+L('M108 78q8-10 16 0t16 0 14 0M108 92q8-10 16 0t16 0 14 0','r'),
a_muffle:ear+`<path class="rf" opacity=".85" d="M58 46q14-14 28 0 6 22-14 26-20-6-14-26z"/>`+L('M112 50q10 10 0 24','r','opacity:.7')+L('M126 42q16 18 0 40','r','opacity:.45')+L('M140 34q22 26 0 56','r','opacity:.25'),
a_full:ear+`<g class="pulse">${C(72,52,15,'rf')}</g>`+L('M112 52h24l-8-8M136 52l-8 8M32 70H12l8-8M12 70l8 8','r'),
a_pain:ear+at(122,60,.9,F.elec),
a_loud:ear+`<path class="of" d="M152 40v44l-18-14h-14V54h14z"/>`+L('M110 48l-8-6M108 62h-9M110 76l-8 6','r','stroke-width:7'),
a_words:ear+`<path class="o" d="M106 26h48v44h-26l-12 12V70h-10z"/>`+L('M114 40q5-6 10 0t10 0 10 0M114 56q5-6 10 0t10 0','r','stroke-width:4')}})(),
// Peeing
p_burn:bladder+at(80,104,.6,F.burn),
p_urge:C(52,18,11)+L('M50 36L44 62M49 40l18 10M49 40L32 52M44 62l18 8-4 24M44 62L30 82 12 86')+`<rect class="o" x="110" y="24" width="38" height="84"/>`+C(140,68,3,'of')+L('M76 26l10-6M80 40h14M78 54l12 4','r'),
p_often:drop(34,40,.9)+drop(80,40,.9)+drop(126,40,.9)+L('M24 88q56 28 108 0M118 84l16 2-4 16','r'),
p_start:bladder+`<rect class="rf" x="58" y="92" width="44" height="12" rx="4"/>`+clock(140,96,14),
p_weak:bladder+drop(80,106,.35)+drop(80,118,.25)+L('M108 100l10 4M52 100l-10 4','r'),
p_full:`<path class="o" d="M40 14Q80-4 120 14 134 62 91 80v22H69V80Q26 62 40 14z"/><path class="rf" d="M36 46h88Q118 70 91 80v0H69Q42 70 36 46z"/>`,
p_leak:C(80,16,12)+L('M80 36v38M80 42L60 58l14 10M80 42l20 16-14 10M80 74l-6 36M80 74l8 36')+drop(80,96,.4)+drop(104,104,.45)+L('M104 18l12-6M106 28h14','r'),
p_blood:bladder+drop(80,108,.55)+drop(50,104,.35)+drop(110,104,.35),
p_night:bed+moon(132,10)+drop(92,40,.8)+drop(66,44,.5),
// Fever and chills
f_hot:face+`<ellipse class="rf" cx="80" cy="30" rx="30" ry="14" opacity=".8"/>`+drop(34,34,.4)+drop(126,30,.4)+L('M66 76q14-8 28 0','o','stroke:var(--tile)'),
f_shake:stand()+L('M50 34q-8 6 0 12t0 12M36 30q-8 8 0 16t0 16M110 34q8 6 0 12t0 12M124 30q8 8 0 16t0 16','r')+flake(20,96,10)+flake(140,96,10),
f_cold:stand()+flake(32,32,14)+flake(130,40,14)+flake(30,88,10)+flake(128,92,10),
f_sweat:bed+drop(66,58,.5)+drop(88,50,.6)+drop(112,58,.5)+drop(134,50,.6)+moon(26,10),
f_swing:C(80,60,34)+at(28,60,.7,F.burn)+flake(134,58,20)+L('M62 14q18-10 36 0M92 6l7 8-10 5','r'),
// Worry and mood
m_race:C(80,60,46)+`<g class="turn"><path d="M56 60a24 24 0 0 1 44-13M104 60a24 24 0 0 1-44 13" fill="none" stroke="${TILE}" stroke-width="6" stroke-linecap="round"/><path d="M106 36l-2 18-14-10zM54 84l2-18 14 10z" fill="${TILE}"/><circle cx="80" cy="60" r="28" fill="none"/></g>`+L('M22 30l-12-8M138 30l12-8M18 88l-12 6M142 88l12 6','r'),
m_low:`<path class="rf" d="M46 38a14 14 0 0 1 4-27 22 22 0 0 1 40-3 16 16 0 0 1 24 12 10 10 0 0 1-2 18z"/>`+L('M54 48l-4 10M74 48l-4 10M94 48l-4 10M112 46l-4 10','r','stroke-width:4')+C(74,74,11)+L('M64 88Q52 96 56 112H92M68 92l22 4 2 14'),
m_flat:C(56,62,36)+`<path d="M44 54v6M68 54v6M42 80h28" stroke="${TILE}" stroke-width="5" stroke-linecap="round"/>`+`<g opacity=".35">${C(124,36,18)}${L('M124 56q-8 20 2 40','o')}</g>`+L('M104 100l36-80','r','opacity:.9'),
m_panic:face+`<ellipse cx="80" cy="76" rx="9" ry="11" fill="${TILE}"/>`+L('M28 18l12 12M80-2v12M132 18l-12 12M14 56h12M134 56h12M24 98l12-10M136 98l-12-10','r','stroke-width:7'),
m_edge:L('M4 78Q80 96 156 78','o')+C(80,14,11)+L('M80 32v26M80 38L46 30M80 38l34-8M80 58l-8 27M80 58l10 27')+L('M34 14q-8 8 0 18M126 14q8 8 0 18','r')+L('M20 104l6 10 6-10 6 10 6-10 6 10 6-10 6 10 6-10 6 10 6-10 6 10 6-10 6 10 6-10 6 10 6-10 6 10 6-10','r','stroke-width:3'),
m_apart:stand(116)+`<g opacity=".3">${stand(44)}</g>`+L('M80 8v104','r','stroke-dasharray:6 9')
};
const walker=(x,y=0,s=1)=>at(x,y,s,C(0,18,11)+L('M-2 36L-8 62M-3 40l18 12M-3 40l-18 12M-8 62l16 14-2 24M-8 62l-14 18-14 10'));
const SCALE={
run:walker(86,6)+L('M44 34H22M40 52H12M44 70H26','r'),
hill:L('M4 116L156 70','o')+walker(84,8,.85)+L('M108 14q8-4 12 0M108 24q12-2 18 4','r'),
behind:`<g opacity=".4">${walker(126,20,.8)}</g>`+walker(44,6)+L('M8 112H152','o')+L('M66 18q8-4 12 0','r'),
stop:`<path class="o" d="M20 82h52M28 82v28M64 82v28"/>`+C(48,30,11)+L('M46 48Q42 60 44 76h22v32M46 52l16 12')+`<path class="o" d="M122 60v50M100 26h44v32h-44z"/><text x="122" y="48" text-anchor="middle" font-size="13" font-weight="700" fill="var(--obj)">100 m</text>`+L('M68 24q8-4 12 0M68 34q12-2 16 4','r'),
house:`<path class="o" d="M22 112V54L80 12l58 42v58z"/>`+C(80,58,10)+L('M80 74v22M80 80l-12 10M80 80l12 10M80 96l-7 16M80 96l7 16')+L('M100 54q8-4 12 0M100 64q10-2 14 4','r'),
size:r=>`<rect class="bf" width="160" height="120"/>${C(80,60,r,'rf')}`,
sw:c=>drop(80,64,2,c)
};
