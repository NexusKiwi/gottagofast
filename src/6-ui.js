
/* ================= UI ================= */
let dmCache=null;
function designMax(){if(dmCache)return dmCache;let dry,wet,sfc,ffMax,shp=0,sfcShaft=0;
 if(ram(d.type)){const f={h:Math.max(fc.h,10),M:Math.max(fc.M,d.type==='scramjet'?6:3),dT:fc.dT},o=ramCycle(d,f,1,true);dry=wet=Math.max(1,o.thrust);sfc=o.fuel/Math.max(1,o.thrust)*1e6;ffMax=o.fuel*1.2}
 else{const N=topN(d),o=cycle(d,N,T4cap(d),false,SL_,S.gear);dry=Math.max(1,o.thrust);sfc=o.fuel/dry*1e6;shp=o.shp;sfcShaft=shp>0?o.fuel/(shp*.7457)*3.6e6:0;const ow=d.ab&&!shaftT(d.type)?cycle(d,N,T4cap(d),true,SL_,S.gear):o;wet=Math.max(1,ow.thrust);ffMax=ow.fuel*1.25}
 return dmCache={dry,wet,sfc,ffMax,shp,sfcShaft}}
const ANN=[['STARTER','a',()=>S.starter],['IGNITION','a',()=>S.ign&&!S.lit],['FUEL','g',()=>S.fuel],['FADEC','g',()=>S.fadec&&d.fadecFit],
 ['REHEAT','g',()=>!!S.out.abOn&&S.lit&&!ram(d.type)],['REVERSER','a',()=>S.rev],['APU AVAIL','g',()=>apuAvail()],['START AIR','g',()=>needAir()&&airOK()],
 ['BLEED VLV','a',()=>S.bleedOpen&&S.N>.1&&!ram(d.type)],['ANTI-ICE','g',()=>S.antiIce],['ICE','a',()=>S.ice>.15],['OIL PRESS','r',()=>S.N>.3&&S.oilP<15&&!ram(d.type)],
 ['FIRE','r',()=>!!S.fire],['SURGE','r',()=>S.surge>0],['OVERTEMP','r',()=>S.over===1||S.over===2||S.over===4],['OVERSPEED','r',()=>S.over===3],
 ['WINDMILL','a',()=>!S.lit&&fc.M>.25&&S.N>.1],['VECTOR','g',()=>tvcOn()&&Math.abs(S.tvcA)>0],['TEST','a',()=>!!test],['DAMAGE',null,()=>stage()>0]];
$('ann').innerHTML=ANN.map((a,i)=>`<div id="an${i}">${a[0]}</div>`).join('');
function updateUI(){const o=S.out,isR=ram(d.type),th=o.thrust||0,w=weight(d),sh=d.type==='turboshaft';
 if(sh){$('bigT').textContent=Math.round(o.shpOut||0).toLocaleString()+' hp';$('bigL').textContent='rotor '+Math.round(S.Np*100)+'% · collective '+Math.round(S.coll*100)+'%'}
 else{$('bigT').textContent=(th/1000).toFixed(Math.abs(th)<1e4?2:1)+' kN';$('bigL').textContent=Math.round(th*.224809).toLocaleString()+' lbf'}
 ANN.forEach((a,i)=>{const on=a[2](),el=$('an'+i);const cls=on?(a[1]||(stage()>=3?'r':'a')):'';if(el.className!==cls)el.className=cls});
 const sfc=th>50&&o.fuel>0?o.fuel/th*1e6:0;
 const rows=[sh?['Shaft SFC',o.shp>1&&o.fuel>0?(o.fuel/(o.shp*.7457)*3.6e6).toFixed(0)+' g/kWh':'—']:['TSFC',sfc?sfc.toFixed(1)+' g/kN·s':'—'],sh?['Available',Math.round(o.shp||0).toLocaleString()+' hp']:['TSFC',sfc?(sfc*.0353).toFixed(3)+' lb/lbf·h':'—'],['EGT',Math.round((o.egt||288)-273)+' °C'],['Comp exit T3',Math.round((o.T3||288)-273)+' °C'],
  ['Airflow',(o.mdot||0).toFixed((o.mdot||0)<10?2:0)+' kg/s'],['Pressure ratio',(o.pr||1).toFixed(1)+' : 1'],['Noise at 100 m',Math.round(S.noise.total)+' dB'],['NOx · CO₂',S.emis.nox>0?(S.emis.nox).toFixed(1)+' g/s · '+S.emis.co2.toFixed(2)+' kg/s':'—'],sh?['Rotor (Np)',Math.round(S.Np*100)+' %']:['Thrust/weight',(th/(w*9.81)).toFixed(2)],d.type==='turboprop'?['Shaft power',Math.round(o.shp||0).toLocaleString()+' hp']:['Jet velocity',Math.round(o.Vj||0)+' m/s']];
 $('lcd').innerHTML=rows.map(([a,b])=>`<span>${a}</span><b>${b}</b>`).join('');
 thrUI();
 let st=S.broken?'Engine destroyed — rebuild it':S.surge>0?'SURGE':S.lit?(isR?'Burning':S.N<d.idle-.02?'Accelerating to idle':o.abOn?'Afterburner lit':S.rev?'Reverse thrust':sh?(S.fadec&&d.fadecFit?'Governor holding rotor':'Manual fuel — watch the rotor'):'Running'):S.N>.02?(S.starter?'Cranking':fc.M>.25?'Windmilling':'Spooling down'):isR?(fc.M>0?'Air supply running — cold':'Cold — ramjets need airflow'):'Cold and dark';
 if(S.msgT>0)st=S.msg;const se=$('status');const txt=st+(stage()&&!S.broken?` · damage ${stage()}/3`:'');if(se.textContent!==txt){se.textContent=txt;se.className='status'+(/SURGE|COOKED|MELTED|BURNED|BURST|Flameout|damage|destroyed|over-limit/i.test(txt)?' bad':'')}
 $('apuLcd').textContent=`APU ${Math.round(S.apuN*100)}%${apuAvail()?' · bleed available':''} · ${needAir()?(airOK()?'start air ready':'start air needed'):'electric starter'}`;
 $('iceLcd').textContent=`Inlet ice ${Math.round(S.ice*100)}% · oil ${Math.round(S.oilP)} psi ${Math.round(S.oilT)} °C${S.leak?' · LEAK':''}`;$('tvcV').textContent=(S.tvcA>0?'+':'')+S.tvcA+'°'+(S.out.side?' · '+(S.out.side/1e3).toFixed(1)+' kN side':'');
 $('bBot1').disabled=S.bottles<2;$('bBot2').disabled=S.bottles<1;$('bHandle').textContent=S.handle?'FIRE handle — pulled':'FIRE handle — pull';
 $('bRepair').hidden=!(S.broken||S.dmg>0);const abl=S.ab&&!S.out.abOn?'Afterburner armed':'Afterburner';if($('bAB').textContent!==abl)$('bAB').textContent=abl;$('bAB').setAttribute('aria-pressed',S.ab||S.thr>1.02)}
function sync(){const isR=ram(d.type),sh=d.type==='turboshaft';[['bStart',S.starter],['bIgn',S.ign],['bFuel',S.fuel],['bAB',S.ab||S.thr>1.02],['bRev',S.rev],['bFadec',S.fadec&&d.fadecFit],['bSnd',snd],['bTherm',thermal],['bNozAuto',!S.noz]].forEach(([id,v])=>$(id).setAttribute('aria-pressed',v));
 $('bStart').disabled=isR;$('bAB').disabled=!d.ab||shaftT(d.type)||isR;$('bRev').disabled=!d.rev||isR;$('bFadec').disabled=!d.fadecFit;$('bFadec').textContent=sh?'Governor':'FADEC';$('bAuto').textContent=isR?'Light up':'Auto start';$('bAB').textContent=S.ab&&!S.out.abOn?'Afterburner armed':'Afterburner';
 $('pitchRow').hidden=!shaftT(d.type);$('pitchLbl').textContent=sh?'Collective':'Prop pitch';$('pitchV').textContent=sh?Math.round(S.coll*100)+'%':S.gear+1;$('nozRow').hidden=isR||shaftT(d.type);$('abGate').style.visibility=d.ab&&!isR?'visible':'hidden';
 $('nozA').disabled=!S.noz;[['bApu',S.apuOn],['bCart',S.cart],['bAnti',S.antiIce],['bMoist',S.moist],['bHandle',S.handle],['bFails',S.fails]].forEach(([id,v])=>$(id).setAttribute('aria-pressed',v));$('tvcRow').hidden=!tvcOn();
 $('ratings').innerHTML=Object.keys(RATINGS).map(k=>`<button data-rt="${k}" aria-pressed="${S.rating===k}" title="${RATINGS[k].n}">${k}</button>`).join('');$('nozV').textContent='×'+(S.noz||d.throat).toFixed(2);
 $('bDyno').textContent=test&&!test.contract?'Abort dyno':'Run dyno';$('engName').textContent=`${d.name||'Custom engine'} · ${TYPES[d.type]}`}
function syncFC(){$('alt').value=fc.h;$('mach').value=fc.M;$('altV').textContent=fc.h.toFixed(1)+' km';$('machV').textContent=fc.M.toFixed(2);const o=[...$('amb').options].find(o=>+o.value===fc.dT);$('amb').value=o?o.value:'0'}
function coldStart(){Object.assign(S,{oilP:0,oilQty:1,leak:false,fire:0,fireT:0,bottles:2,handle:false,ice:0,bearing:0,hung:0,tvcA:0,birdT:0,autoAPU:false,autoFuel:false,dmg:0,broken:false,N:0,N1:0,Np:0,gov:null,lit:false,starter:false,ign:false,fuel:false,thr:0,fa:0,ab:false,rev:false,surge:0,noz:null,T4:atmo(fc.h,fc.dT).T,hist:[],flame:0});S.fadec=d.fadecFit;if(test)endTest('Test aborted — engine changed')}
const specHTML=items=>items.map(([a,b,bad])=>`<div${bad?' class="bad"':''}><small>${a}</small><b>${b}</b></div>`).join('');
$('fcPresets').innerHTML=FCP.map(([n],i)=>`<button data-f="${i}">${n}</button>`).join('');
const enc=o=>{try{return btoa(unescape(encodeURIComponent(JSON.stringify(o))))}catch(e){return ''}},dec=s=>JSON.parse(decodeURIComponent(escape(atob(s.trim()))));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* goals card */
let goalHidden=store.get('ggf-goalhide',false);
function renderGoal(){const el=$('goalCard'),done=GOALS.filter(g=>goals[g[0]]).length,next=GOALS.find(g=>!goals[g[0]]),rank=RANKS[Math.min(RANKS.length-1,Math.floor(done/GOALS.length*(RANKS.length-1)+.001))];
 if(!next){el.hidden=goalHidden;el.innerHTML=`<small><span>${done}/${GOALS.length} · ${rank}</span></small><b>Every goal complete</b>`;return}
 if(goalHidden){el.hidden=true;return}
 el.hidden=false;el.innerHTML=`<small><span>Next goal · ${done}/${GOALS.length} · ${rank}</span><button id="gHide" aria-label="Hide goals">Hide</button></small><b>${next[1]}</b><p>${next[2]}</p>`}
$('goalCard').addEventListener('click',e=>{if(e.target.id==='gHide'){goalHidden=true;store.set('ggf-goalhide',true);renderGoal()}});

/* contracts */
function renderStars(){const tot=Object.values(stars).reduce((a,b)=>a+b,0);$('stars').textContent=`★ ${tot} / ${CONTRACTS.length*3}`}
let crT=0;function renderContracts(){clearTimeout(crT);crT=setTimeout(()=>{if($('p-contracts').hidden)return;
 $('contracts').innerHTML=CONTRACTS.map(c=>{const ev=evalContract(c,predict(c)),best=stars[c.id]||0,f=c.fc;
  return `<div class="plate card"><h4>${esc(c.name)}</h4><p class="cl">${esc(c.client)} · ${f.h} km · Mach ${f.M}${f.dT?` · ${f.dT>0?'hot':'arctic'} day`:''}</p><p>${esc(c.brief)}</p>
  <ul class="req">${ev.rows.map(([l,req,v,ok])=>`<li><span>${l} <small class="note">${req}</small></span><b class="${ok?'ok':'no'}">${v} ${ok?'✓':'✗'}</b></li>`).join('')}</ul>
  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><span class="stars" aria-label="${best} of 3 stars">${'★'.repeat(best)}<i>${'★'.repeat(3-best)}</i></span><span class="note">Predicted: ${ev.stars?'★'.repeat(ev.stars):'fails'}</span><button data-c="${c.id}" class="go">${test&&test.contract===c?'Abort':'Run certification'}</button></div></div>`}).join('')},60)}
$('contracts').onclick=e=>{const b=e.target.closest('[data-c]');if(!b)return;initSound();startTest('cert',CONTRACTS.find(c=>c.id===b.dataset.c));renderContracts()};

/* flight envelope map */
const envC=$('env'),ex=envC.getContext('2d');let envDirty=true,envGrid=null,envMax=1;
const envMm=()=>d.type==='scramjet'?9:d.type==='ramjet'?6:3,envHm=30;
function envCompute(){const ab=$('envAB').checked&&d.ab,NX=48,NY=32,g=[];let mx=1;
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const f={h:(j+.5)/NY*envHm,M:(i+.5)/NX*envMm(),dT:fc.dT};let v,flag=0;
  if(ram(d.type)){if(f.M<minM(d)){flag=1;v=0}else{const o=ramCycle(d,f,1,true);v=o.thrust}}
  else{const o=cycle(d,topN(d),T4cap(d),ab,f,S.gear);v=d.type==='turboshaft'?o.shp:o.thrust;if(o.dl<.045)flag=1;else if(o.T3>T3max(d))flag=2}
  g.push({v,flag});if(!flag&&v>mx)mx=v}
 envGrid={g,NX,NY};envMax=mx;envDirty=false}
function envDraw(){const W=envC.clientWidth,H=envC.clientHeight,dp=DPR();if(!W)return;if(envDirty||!envGrid)envCompute();
 if(envC.width!==Math.round(W*dp)){envC.width=Math.round(W*dp);envC.height=Math.round(H*dp)}ex.setTransform(dp,0,0,dp,0,0);ex.clearRect(0,0,W,H);
 const L=48,B=34,T_=12,Rr=12,pw=W-L-Rr,phh=H-T_-B,{g,NX,NY}=envGrid,cw=pw/NX,chh=phh/NY;
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const c=g[j*NX+i],px=L+i*cw,py=T_+phh-(j+1)*chh;
  if(c.flag===1)ex.fillStyle='#2a2e2c';else if(c.v<=0)ex.fillStyle='#0e100f';else{const t=Math.pow(clamp(c.v/envMax),.6);ex.fillStyle=`rgb(${Math.round(40+215*Math.min(1,t*1.4))},${Math.round(20+200*Math.max(0,t-.35)/.65)},${Math.round(15+60*t)})`}
  ex.fillRect(px,py,cw+.6,chh+.6);
  if(c.flag===2){ex.fillStyle=`rgb(${Math.round(40+180*Math.pow(clamp(c.v/envMax),.6))},30,25)`;ex.fillRect(px,py,cw+.6,chh+.6);ex.strokeStyle='rgba(255,59,47,.7)';ex.lineWidth=1;ex.beginPath();ex.moveTo(px,py+chh);ex.lineTo(px+cw,py);ex.stroke()}}
 ex.fillStyle='#9ba39d';ex.font='12px "Share Tech Mono",monospace';ex.textAlign='center';const Mm=envMm();
 for(let m=0;m<=Mm;m+=Mm>4?1:.5){const px=L+m/Mm*pw;ex.fillText(m.toFixed(Mm>4?0:1),px,H-B+16);ex.strokeStyle='rgba(255,255,255,.08)';ex.beginPath();ex.moveTo(px,T_);ex.lineTo(px,T_+phh);ex.stroke()}
 ex.textAlign='right';for(let h=0;h<=envHm;h+=5){const py=T_+phh-h/envHm*phh;ex.fillText(h+' km',L-6,py+4);ex.strokeStyle='rgba(255,255,255,.08)';ex.beginPath();ex.moveTo(L,py);ex.lineTo(L+pw,py);ex.stroke()}
 ex.textAlign='center';ex.fillText('Mach',L+pw/2,H-4);
 const mx_=L+fc.M/Mm*pw,my=T_+phh-fc.h/envHm*phh;if(fc.M<=Mm){ex.strokeStyle='#e8b923';ex.lineWidth=2;ex.beginPath();ex.moveTo(mx_-12,my);ex.lineTo(mx_+12,my);ex.moveTo(mx_,my-12);ex.lineTo(mx_,my+12);ex.stroke();ex.beginPath();ex.arc(mx_,my,6,0,7);ex.stroke()}
 ex.fillStyle='rgba(10,12,11,.8)';ex.fillRect(L+pw-160,T_+6,154,24);ex.fillStyle='#ffd9a8';ex.textAlign='right';ex.fillText(d.type==='turboshaft'?`peak ${Math.round(envMax).toLocaleString()} hp`:`peak ${(envMax/1e3).toFixed(1)} kN`,L+pw-12,T_+22);
 envC._geo={L,T:T_,pw,phh,Mm}}
function envMark(){if(!$('p-envelope').hidden)envDraw()}
function envPt(e){const r=envC.getBoundingClientRect(),G=envC._geo;if(!G)return null;const M=(e.clientX-r.left-G.L)/G.pw*G.Mm,h=(G.T+G.phh-(e.clientY-r.top))/G.phh*envHm;if(M<0||h<0||M>G.Mm||h>envHm)return null;return {M:Math.round(M*20)/20,h:Math.round(h*2)/2}}
envC.onclick=e=>{const p=envPt(e);if(p){setFC(p);say(`Air supply set to ${p.h} km, Mach ${p.M}`,2)}};
envC.onmousemove=e=>{const p=envPt(e);if(!p){$('envHover').textContent='';return}const f={...p,dT:fc.dT};let txt;
 if(ram(d.type))txt=p.M<minM(d)?"won't light":(ramCycle(d,f,1,true).thrust/1e3).toFixed(1)+' kN';else{const o=cycle(d,topN(d),T4cap(d),$('envAB').checked&&d.ab,f,S.gear);txt=o.dl<.045?'too thin to burn':(d.type==='turboshaft'?Math.round(o.shp)+' hp':(o.thrust/1e3).toFixed(1)+' kN')+(o.T3>T3max(d)?' · compressor too hot':'')}
 $('envHover').textContent=`${p.h} km · M${p.M.toFixed(2)} → ${txt}`};
$('envAB').onchange=()=>{envDirty=true;envDraw()};

/* hangar, runs, records */
let saved=store.get('ggf-engines',[]).map(norm);
function renderSaved(){const el=$('saved');if(!el)return;el.innerHTML=saved.length?saved.map((s,i)=>`<li><span>${esc(s.name)} · ${TYPES[s.type]}</span><button data-l="${i}">Load</button><button data-del="${i}">Delete</button></li>`).join(''):'<li class="note">No saved engines yet. Save as many as you like.</li>'}
function renderRuns(){$('runs').innerHTML=runs.length?runs.slice().reverse().map(r=>`<li><span><b>${esc(r.name)}</b> · ${esc(r.cond)}<br><small class="note">${esc(r.date)}</small></span><span style="font-family:'Share Tech Mono',monospace;color:#ffd9a8">${r.type==='turboshaft'?Math.round(r.shp||0)+' hp':(r.dry/1e3).toFixed(1)+' kN'}${r.wet?` · ${(r.wet/1e3).toFixed(1)} wet`:''}${r.sfc&&r.type!=='turboshaft'?` · ${r.sfc.toFixed(1)} g/kN·s`:''}${r.spool!=null?` · ${r.spool.toFixed(1)} s`:''}</span></li>`).join('')+'<li><button id="bClr">Clear runs</button></li>':'<li class="note">No runs yet.</li>'}
function renderRecords(){$('records').innerHTML=RECS.map(([k,l,u])=>{const r=records[k];return `<li><span>${l}</span><b>${r?(k==='speed'?'Mach '+r.v.toFixed(2):r.v.toFixed(k==='shp'?0:k==='tw'||k==='sfc'||k==='spool'?2:1)+' '+u)+' · '+esc(r.name):'—'}</b></li>`}).join('')+'<li class="note">Online leaderboards need a server, so records stay in this browser.</li>'}

/* tabs */
const TABS=['design','contracts','envelope','dyno'];
function route(){const h=location.hash.slice(1),cur=TABS.includes(h)?h:'design';TABS.forEach(t=>$('p-'+t).hidden=t!==cur);document.querySelectorAll('#tabs a').forEach(a=>a.setAttribute('aria-current',a.getAttribute('href')==='#'+cur?'page':'false'));if(cur==='envelope')requestAnimationFrame(envDraw);if(cur==='contracts')renderContracts();if(cur==='design')renderSheet()}
window.addEventListener('hashchange',route);

/* events */
$('alt').oninput=e=>setFC({h:+e.target.value});$('mach').oninput=e=>setFC({M:+e.target.value});$('amb').onchange=e=>{setFC({dT:+e.target.value});envDirty=true;envMark()};
$('fcPresets').onclick=e=>{const b=e.target.closest('[data-f]');if(b)setFC({...FCP[b.dataset.f][1]})};
/* throttle lever */
const lever=$('lever'),TMAX=120;
$('lticks').innerHTML=Array.from({length:25},(_,i)=>{const v=i*5,y=100-v/TMAX*100,mj=v%25===0||v===100;return `<i class="${mj?'mj':''}" style="top:${y}%"></i>${mj&&v<=100?`<em style="top:${y}%">${v}</em>`:''}`}).join('');
function setThr(v){if(test)return;v=Math.round(v);if(!d.ab||ram(d.type)||shaftT(d.type))v=Math.min(v,100);S.thr=clamp(v,0,TMAX)/100;thrUI()}
function thrUI(){const p=Math.round(S.thr*100),y=100-p/TMAX*100;$('lhandle').style.top=`calc(14px + (100% - 28px) * ${y/100})`;$('lfill').style.height=(p/TMAX*100)+'%';
 $('thrV').textContent=p>100?'RHT '+(p-100)*5+'%':p+'%';lever.setAttribute('aria-valuenow',p);lever.setAttribute('aria-valuetext',p>100?'Reheat':p+'%');
 const ab=d.ab&&!ram(d.type)&&!shaftT(d.type);$('abGate').style.height=(20/TMAX*100)+'%';$('abGate').style.opacity=ab?1:.25;$('detAB').disabled=!ab;
 document.querySelectorAll('#ldet [data-tv]').forEach(b=>b.classList.toggle('on',+b.dataset.tv===p||(b.dataset.tv==='115'&&p>100)))}
function leverAt(e){const r=lever.querySelector('.ltrack').getBoundingClientRect();let v=(r.bottom-e.clientY)/r.height*TMAX;if(Math.abs(v-100)<2)v=100;setThr(v)}
lever.addEventListener('pointerdown',e=>{lever.setPointerCapture(e.pointerId);lever.focus();leverAt(e)});
lever.addEventListener('pointermove',e=>{if(lever.hasPointerCapture(e.pointerId))leverAt(e)});
lever.addEventListener('wheel',e=>{e.preventDefault();setThr(S.thr*100+(e.deltaY<0?1:-1)*(e.shiftKey?5:1))},{passive:false});
$('ldet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tv!=null)setThr(+b.dataset.tv);if(b.dataset.tf)setThr(S.thr*100+(+b.dataset.tf))});
const tog=k=>()=>{initSound();S[k]=!S[k];sync()};
$('bStart').onclick=()=>{if(!S.broken)tog('starter')()};$('bIgn').onclick=tog('ign');$('bFuel').onclick=tog('fuel');$('bFadec').onclick=()=>{if(d.fadecFit)tog('fadec')()};
$('bAB').onclick=()=>{initSound();toggleAB()};$('bRev').onclick=()=>{initSound();toggleRev()};
$('bSnd').onclick=()=>{initAudio();snd=!snd;try{ac&&ac.resume()}catch(e){}sync()};
const togTherm=()=>{thermal=!thermal;const b3=document.querySelector(`[data-v3="${thermal?'thermal':'normal'}"]`);if(window.THREE&&b3)b3.click();sync()};$('bTherm').onclick=togTherm;
$('bNozAuto').onclick=()=>{S.noz=S.noz?null:d.throat;$('nozA').value=Math.round((S.noz||d.throat)*100);sync()};
$('nozA').oninput=e=>{if(S.noz){S.noz=+e.target.value/100;sync()}};
$('bAuto').onclick=()=>{if(!snd){initAudio();snd=true;try{ac&&ac.resume()}catch(e){}}autoStart()};$('bStop').onclick=stop;
$('bRepair').onclick=()=>{const wasBroken=S.broken;coldStart();if(wasBroken){W.hot=W.comp=W.fan=0;W.ohH=W.hrs;W.ohC=W.cyc;wearNote('Rebuilt after failure')}sync();say('Engine rebuilt',2)};
const pitch=dir=>{if(d.type==='turboshaft'){S.coll=clamp(Math.round((S.coll+dir*.1)*10)/10);sync();return}if(d.type!=='turboprop')return;S.gear=clamp(S.gear+dir,0,3);dmCache=null;sync();renderContracts()};
$('bUp').onclick=()=>pitch(1);$('bDn').onclick=()=>pitch(-1);
$('bDyno').onclick=()=>{initSound();startTest('dyno',null)};
$('runs').onclick=e=>{if(e.target.id==='bClr'){runs=[];store.set('ggf-runs',runs);renderRuns()}};
document.addEventListener('keydown',e=>{if(e.target.matches('input[type=text],textarea,select'))return;if(e.target.matches('input[type=range]')&&e.key.startsWith('Arrow'))return;const k=e.key;let h=true;
 if(k==='s'||k==='S'){if(!snd){initAudio();snd=true;try{ac.resume()}catch(_){}}autoStart()}else if(k==='x'||k==='X')stop();
 else if(k==='ArrowUp')setThr(S.thr*100+(e.shiftKey?1:5));else if(k==='ArrowDown')setThr(S.thr*100-(e.shiftKey?1:5));else if(k==='End')setThr(100);else if(k==='Home')setThr(0);
 else if(k==='PageUp'){initSound();toggleAB()}else if(k==='r'||k==='R'){initSound();toggleRev()}else if(k==='t'||k==='T'){togTherm()}
 else if(k==='e'||k==='E')setFC({M:Math.round((fc.M+.1)*100)/100});else if(k==='q'||k==='Q')setFC({M:Math.round((fc.M-.1)*100)/100});
 else if(k==='w'||k==='W')setFC({h:fc.h+.5});else if(k==='a'||k==='A')setFC({h:fc.h-.5});
 else if(k===']')pitch(1);else if(k==='[')pitch(-1);else h=false;
 if(h&&e.target.matches('input[type=range]')&&k.startsWith('Arrow'))return;if(h)e.preventDefault();sync()});

/* systems panel */
$('bApu').onclick=()=>{initSound();S.apuOn=!S.apuOn;sync()};$('bCart').onclick=()=>{S.cart=!S.cart;sync()};
$('bAnti').onclick=()=>{S.antiIce=!S.antiIce;sync()};$('bMoist').onclick=()=>{S.moist=!S.moist;sync()};
$('ratings').onclick=e=>{const b=e.target.closest('[data-rt]');if(b){S.rating=b.dataset.rt;sync()}};
$('flex').oninput=e=>{S.flex=+e.target.value;$('flexV').textContent=S.flex+'%'};
$('tvc').oninput=e=>{S.tvcA=+e.target.value;sync()};
$('bHandle').onclick=()=>{initSound();pullHandle()};$('bBot1').onclick=()=>bottle(1);$('bBot2').onclick=()=>bottle(2);
$('bBird').onclick=()=>{initSound();birdStrike()};$('bFails').onclick=()=>{S.fails=!S.fails;say(S.fails?'Random failures on: oil leaks and fuel-line fires can happen':'Random failures off',2.5);sync()};

/* ================= LOOP ================= */
let last=performance.now(),acc=0,uiAcc=0;
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 try{for(let i=0;i<4;i++)step(dt/4);testStep(dt)}catch(e){console.error(e)}if(S.msgT>0)S.msgT-=dt;
 acc+=dt;if(acc>.1){acc=0;const dm=designMax();S.hist.push(d.type==='turboshaft'?(S.out.shpOut||0)/Math.max(1,dm.shp)*dm.wet:(S.out.thrust||0));if(S.hist.length>300)S.hist.shift();drawChart();try{maintFrame(.1)}catch(e){console.error(e)}}
 uiAcc+=dt;if(uiAcc>.05){uiAcc=0;updateUI()}
 try{const g3=try3D();if(g3)render3D(dt);else draw(dt)}catch(e){console.error(e)}try{drawDials(dt)}catch(e){console.error(e)}try{audio(dt)}catch(e){console.error(e)}
 if(!$('p-design').hidden){try{drawOffice()}catch(e){console.error(e)}}
 requestAnimationFrame(loop)}
