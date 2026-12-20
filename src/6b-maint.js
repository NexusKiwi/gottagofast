
/* ================= MAINTENANCE: LOGBOOK, BORESCOPE ================= */
const pct=v=>Math.round(clamp(v,0,9)*100)+'%';
const lifeCol=v=>v>=1?'#ff5a4a':v>=.7?'#e8b923':'#9dffb8';
function egtMargin(){const lm=limEff(d),T=d.tit+wearEff().dT;return Math.round(lm-T)}
function renderMaint(){if(!W)return;const ram_=ram(d.type),we=wearEff();
 const bar=(lbl,v,note)=>`<div class="life"><span>${lbl}</span><div class="lbar"><i style="width:${Math.min(100,v*100)}%;background:${lifeCol(v)}"></i></div><b style="color:${lifeCol(v)}">${pct(v)}</b><small>${note}</small></div>`;
 $('maintBars').innerHTML=ram_?'<p class="note">Ramjets and scramjets have no turning parts to wear. Nothing to inspect here.</p>':
  bar('Hot section life used',W.hot,'Turbine blades and vanes. Wears fast near the temperature limit.')+
  bar('Compressor fouling and erosion',W.comp,'Dirt and sand. A wash gets most of it back.')+
  bar('Fan and front-stage nicks',W.fan,'Birds, ice and debris. Blend them out.');
 const tso=W.hrs-(W.ohH||0);
 $('maintKV').innerHTML=[['Run time',W.hrs.toFixed(2)+' h'],['Start cycles',W.cyc],['Since overhaul',tso.toFixed(2)+' h · '+(W.cyc-(W.ohC||0))+' cycles'],
  ['Temperature margin',ram_?'—':egtMargin()+' °C'],['Thrust lost to wear',ram_?'—':((1-we.thr)*100).toFixed(1)+' %'],['Hot starts · surges · birds',W.hotStarts+' · '+W.surges+' · '+W.birds],
  ['Time over temperature',Math.round(W.overT)+' s'],['Peak turbine temperature',W.peakT4?Math.round(W.peakT4-273)+' °C':'—']].map(([k,v])=>`<li><span>${k}</span><b>${v}</b></li>`).join('');
 $('maintLog').innerHTML=W.log.length?W.log.slice(0,8).map(e=>`<li><span>${e.t}</span><b>${e.h} h · ${e.c} cyc</b></li>`).join(''):'<li><span>No entries yet</span></li>';
 ['bWash','bBlend','bHot','bOH','bBore'].forEach(id=>$(id).disabled=ram_)}
function maint(kind){if(S.lit||S.N>.05){say('Shut the engine down first',2);return}
 if(kind==='wash'){W.comp*=.35;wearNote('Compressor wash');say('Compressor washed — most of the fouling is gone',2.5)}
 if(kind==='blend'){W.fan=W.fan>.8?0:W.fan*.2;wearNote(W.fan?'Fan blades blended':'Fan blades replaced');say('Fan blades dressed',2.5)}
 if(kind==='hot'){W.hot=0;wearNote('Hot section overhaul');say('New turbine blades, vanes and liner',2.5)}
 if(kind==='oh'){W.hot=0;W.comp=0;W.fan=0;W.ohH=W.hrs;W.ohC=W.cyc;wearNote('Full overhaul');say('Engine overhauled — as good as new',2.5)}
 saveWear();renderMaint()}
$('bWash').onclick=()=>maint('wash');$('bBlend').onclick=()=>maint('blend');$('bHot').onclick=()=>maint('hot');$('bOH').onclick=()=>maint('oh');

// borescope: a probe camera between the blades, the rotor turned slowly by hand
function boreSet(on){const g=try3D&&try3D();if(on&&!g){say('The borescope needs the 3D view',2.5);return}
 if(on&&(S.lit||S.N>.05)){say('Shut the engine down before inserting the borescope',2.5);return}
 if(on&&ram(d.type))return;
 if(g){g.bore=g.bore||{on:false,i:0,pan:0};g.bore.on=on;if(on){const b=document.querySelector('[data-v3=normal]');if(b&&view3!=='normal')b.click()}}
 $('boreUI').hidden=!on;$('bay').classList.toggle('bore',on);$('bBore').setAttribute('aria-pressed',on);if(on)$('bay').scrollIntoView({behavior:'smooth',block:'center'})}
$('bBore').onclick=()=>boreSet(!(G3&&G3.bore&&G3.bore.on));$('boreX').onclick=()=>boreSet(false);
$('boreP').onclick=()=>{G3.bore.i--;G3.bore.pan=0};$('boreN').onclick=()=>{G3.bore.i++;G3.bore.pan=0};
$('boreL').onclick=()=>{G3.bore.pan-=.08};$('boreR').onclick=()=>{G3.bore.pan+=.08};
function boreUI(){const b=G3&&G3.bore;if(!b||!b.on)return;if(S.lit||S.starter||S.N>.05){boreSet(false);say('Borescope pulled out — the engine is turning',2.5);return}
 const n=b.name||'',hot=/turbine|Combustor/.test(n),v=hot?W.hot:/Fan|stage 1$/.test(n)?Math.max(W.comp,W.fan):W.comp;
 const verdict=v<.2?'Clean, no findings':v<.5?'Light wear, serviceable':v<.8?'Moderate wear, plan maintenance':v<1?'Heavy wear, near limits':'Beyond limits, remove from service';
 $('boreTxt').textContent=`${n} · ${verdict}`}

/* ================= TEST DATA LOGGER ================= */
// 10 Hz recording of the main parameters, kept for the last 15 minutes, with events marked. Export as CSV.
const LOGMAX=9000;let LOG=[],LOGEV=[],logT0=performance.now(),logWin=60,logPaused=false;
function logEvent(e){const m={light:'Light-off',surge:'Surge',fail:'Damage',bang:null,bird:'Bird strike',fire:'Fire',ab:'Afterburner lit',bottle:'Bottle fired',goal:null,clunk:null}[e];if(m)LOGEV.push({t:(performance.now()-logT0)/1000,m});if(LOGEV.length>300)LOGEV.shift()}
function logTick(){if(logPaused)return;const o=S.out,sh=d.type==='turboshaft';
 LOG.push({t:(performance.now()-logT0)/1000,N1:S.N1*100,N2:S.N*100,T4:S.T4-273,egt:(o.egt||288)-273,thr:sh?(o.shpOut||0):(o.thrust||0)/1e3,ff:(o.fuel||0)*3600,vib:S.vib,oilP:S.oilP,oilT:S.oilT,tl:S.thr*100,h:fc.h,M:fc.M,ab:o.abOn?1:0});
 if(LOG.length>LOGMAX)LOG.shift()}
const lg=$('logC'),lx=lg.getContext('2d');
function drawLog(){if($('logC').offsetParent===null)return;const W_=lg.clientWidth,H=lg.clientHeight,dp=DPR();if(!W_)return;if(lg.width!==Math.round(W_*dp)){lg.width=Math.round(W_*dp);lg.height=Math.round(H*dp)}
 lx.setTransform(dp,0,0,dp,0,0);lx.clearRect(0,0,W_,H);lx.font='12px "Share Tech Mono",monospace';
 const sh=d.type==='turboshaft',lm=limEff(d)-273,dm=designMax(),tNow=LOG.length?LOG[LOG.length-1].t:0,t0=tNow-logWin,X=t=>46+(t-t0)/logWin*(W_-52);
 const lanes=[['Spool speed','%',r=>r.N2,0,120,'#9dffb8',r=>r.N1,null],['Turbine temp','°C',r=>r.T4,0,Math.max(1200,lm+150),'#ffb067',null,lm],[sh?'Shaft power':'Thrust',sh?'hp':'kN',r=>r.thr,0,Math.max(1,sh?dm.shp*1.15:dm.wet/1e3*1.1),'#7fd0ff',null,null],
  ['Fuel flow','kg/h',r=>r.ff,0,null,'#e8b923',null,null],['Vibration','in/s',r=>r.vib,0,5,'#ff8a7a',null,3]];
 const lh=(H-18)/lanes.length,rows=LOG.filter(r=>r.t>=t0);
 lanes.forEach(([name,u,f,lo,hi,col,f2,lim],i)=>{const y0=6+i*lh,yy=v=>y0+lh-4-(v-lo)/(hi-lo)*(lh-14);if(hi==null){hi=Math.max(10,...rows.map(f))*1.15}
  lx.fillStyle='rgba(157,255,184,.04)';lx.fillRect(46,y0,W_-52,lh-2);lx.strokeStyle='rgba(157,255,184,.1)';lx.beginPath();lx.moveTo(46,y0+lh-2);lx.lineTo(W_-6,y0+lh-2);lx.stroke();
  if(lim!=null){lx.strokeStyle='rgba(255,90,74,.6)';lx.setLineDash([4,4]);lx.beginPath();lx.moveTo(46,yy(lim));lx.lineTo(W_-6,yy(lim));lx.stroke();lx.setLineDash([])}
  const line=(g,c,w)=>{lx.strokeStyle=c;lx.lineWidth=w;lx.beginPath();rows.forEach((r,j)=>{const px=X(r.t),py=clamp(yy(g(r)),y0+2,y0+lh-3);j?lx.lineTo(px,py):lx.moveTo(px,py)});lx.stroke()};
  if(f2)line(f2,'rgba(157,255,184,.45)',1.2);line(f,col,1.7);lx.lineWidth=1;
  const last=rows.length?f(rows[rows.length-1]):0;lx.fillStyle=col;lx.fillText(name,50,y0+12);lx.fillStyle='#cfe8d6';lx.textAlign='right';lx.fillText((Math.abs(last)<10?last.toFixed(1):Math.round(last))+' '+u,W_-10,y0+12);
  lx.fillStyle='#6a9d7a';lx.fillText(Math.round(hi),42,y0+12);lx.fillText(lo,42,y0+lh-4);lx.textAlign='left'});
 LOGEV.filter(e=>e.t>=t0).forEach(e=>{const px=X(e.t);lx.strokeStyle='rgba(232,185,35,.55)';lx.beginPath();lx.moveTo(px,4);lx.lineTo(px,H-14);lx.stroke();lx.save();lx.translate(px+3,H-16);lx.rotate(-Math.PI/2);lx.fillStyle='#e8b923';lx.fillText(e.m,0,0);lx.restore()});
 lx.fillStyle='#6a9d7a';for(let k=0;k<=4;k++){const t=t0+logWin*k/4;lx.fillText((t<0?'':'')+fmtT(Math.max(0,t)),X(t)-(k===4?40:k?16:0),H-2)}}
const fmtT=t=>{const m=Math.floor(t/60),s=Math.floor(t%60);return m+':'+String(s).padStart(2,'0')};
$('logWin').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;logWin=+b.dataset.w;$('logWin').querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x===b));drawLog()};
$('logPause').onclick=()=>{logPaused=!logPaused;$('logPause').setAttribute('aria-pressed',logPaused);$('logPause').textContent=logPaused?'Resume':'Pause'};
$('logClr').onclick=()=>{LOG=[];LOGEV=[];logT0=performance.now();drawLog()};
$('logCSV').onclick=()=>{if(!LOG.length){say('Nothing recorded yet',2);return}const sh=d.type==='turboshaft';
 const head=['time_s','N1_pct','N2_pct','turbine_temp_C','exhaust_temp_C',sh?'shaft_power_hp':'thrust_kN','fuel_flow_kg_h','vibration_in_s','oil_press_psi','oil_temp_C','throttle_pct','altitude_km','mach','afterburner','event'];
 let ei=0;const ev=LOGEV.slice();const lines=LOG.map(r=>{let m='';while(ei<ev.length&&ev[ei].t<=r.t){m+=(m?'; ':'')+ev[ei].m;ei++}return[r.t.toFixed(1),r.N1.toFixed(1),r.N2.toFixed(1),r.T4.toFixed(0),r.egt.toFixed(0),r.thr.toFixed(sh?0:2),r.ff.toFixed(0),r.vib.toFixed(2),r.oilP.toFixed(0),r.oilT.toFixed(0),r.tl.toFixed(0),r.h,r.M,r.ab,m].join(',')});
 const csv='# '+d.name.replace(/[\r\n,]/g,' ')+' — test log, '+new Date().toLocaleString()+'\n'+head.join(',')+'\n'+lines.join('\n')+'\n';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=(d.name||'engine').replace(/[^\w-]+/g,'_')+'_test_log.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)};
let maintT=0;function maintFrame(dt){logTick();if((maintT+=dt)>.5){maintT=0;if($('maintBars').offsetParent!==null)renderMaint();boreUI()}drawLog()}
