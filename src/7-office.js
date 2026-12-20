
/* ================= DESIGN OFFICE (step by step) ================= */
const STEPS=[{id:'id',n:'Identity'},{id:'layout',n:'Layout'},{id:'comp',n:'Compressor',hl:z=>z.comp,turbo:1},{id:'fan',n:'Fan · prop',hl:z=>z.fan||[-.08,.1],turbo:1},
 {id:'comb',n:'Combustor',hl:z=>z.comb},{id:'turb',n:'Turbine',hl:z=>z.turb,turbo:1},{id:'noz',n:'Nozzle',hl:z=>z.noz},{id:'ab',n:'Afterburner',hl:z=>z.ab||[.7,1],jet:1},
 {id:'rotor',n:'Rotor',hl:z=>[z.comp[0],z.turb[1]],turbo:1},{id:'fadec',n:'FADEC'},{id:'cond',n:'Conditions'},{id:'af',n:'Airframe'},{id:'review',n:'Review'}];
let stepI=0;const FMT={};
const fx=(n,u='')=>v=>(+v).toFixed(n)+(u?' '+u:'');
const getK=k=>k==='fprAuto'?d.fpr===0:k.startsWith('af.')?d.af[k.slice(3)]:k.startsWith('fc.')?fc[k.slice(3)]:d[k];
function setK(k,v){if(k.startsWith('af.'))d.af[k.slice(3)]=v;else if(k.startsWith('fc.'))setFC({[k.slice(3)]:v});else d[k]=v;designChanged(k)}
function sld(k,l,min,max,st,fmt,help){FMT[k]={fmt,min,max,st};const v=getK(k);return `<div class="ctl"><div class="cl"><span>${l}</span><b id="v_${k.replace('.','_')}">${fmt(v)}</b></div><div class="sr"><button class="nud" data-n="${k}" data-d="-1" aria-label="Decrease ${l}">−</button><input type="range" data-k="${k}" min="${min}" max="${max}" step="${st}" value="${v}" aria-label="${l}"><button class="nud" data-n="${k}" data-d="1" aria-label="Increase ${l}">+</button></div>${help?`<p class="help">${help}</p>`:''}</div>`}
function picks(k,opts){const cur=getK(k);return `<div class="picks">${opts.map(o=>`<button class="pick" data-pk="${k}" data-pv="${o.v}" aria-pressed="${String(cur)===String(o.v)}"><b>${o.l}</b><small>${o.d||''}</small></button>`).join('')}</div>`}
function togK(k,l,help){return `<label class="tg"><input type="checkbox" data-tk="${k}" ${getK(k)?'checked':''}> <span>${l}</span></label>${help?`<p class="help">${help}</p>`:''}`}
const sec=(n,t)=>`<h5>${n} · ${t}</h5>`;
const na=t=>`<div class="na">${t}</div>`;
function stepApplies(s){const t=d.type;if(s.turbo&&ram(t))return false;if(s.jet&&!(t==='turbojet'||t==='turbofan'))return false;if(s.id==='fan'&&t==='turbojet')return true;return true}
function plate(){const s=STEPS[stepI].id,t=d.type;
 switch(s){case 'id':return ['Engine',d.name||'Custom engine',''];case 'layout':return ['Inlet diameter',d.D.toFixed(2),'m'];case 'comp':return ram(t)?['Ram compression','Mach '+minM(d)+'+','']:['Pressure ratio',d.opr.toFixed(1),': 1'];
  case 'fan':return t==='turbofan'?['Bypass ratio',d.bpr.toFixed(1),': 1']:t==='turboprop'?['Propeller',d.prop.toFixed(2),'m']:t==='turboshaft'?['Rated shaft power',Math.round(designMax().shp).toLocaleString(),'hp']:['Bypass','None','pure jet'];
  case 'comb':return ram(t)?['Liner limit',Math.round(limEff(d)+(t==='scramjet'?600:450)),'K']:['Turbine inlet',Math.round(d.tit),'K'];case 'turb':return ['Blade limit',Math.round(limEff(d)),'K'];
  case 'noz':return ['Throat area','× '+d.throat.toFixed(2),''];case 'ab':return d.ab?['Afterburner fuel',Math.round(d.abFuel),'g/kg']:['Afterburner','Not fitted',''];
  case 'rotor':return ['Speed limit',Math.round(rotorLim(d)*100),'% N · '+['','single','twin','triple'][d.spools]+' spool'];case 'fadec':return [d.fadecFit?'FADEC fitted · idle':'No FADEC · idle',Math.round(d.idle*100),'% N'];
  case 'cond':return ['Altitude',fc.h.toFixed(1),'km · Mach '+fc.M.toFixed(2)];case 'af':return ['Take-off mass',Math.round(airframe().TOW).toLocaleString(),'kg'];
  case 'review':{const m=designMax();return [shaftT(t)&&t==='turboshaft'?'Rated shaft power':'Max thrust',t==='turboshaft'?Math.round(m.shp).toLocaleString():(m.wet/1e3).toFixed(1),t==='turboshaft'?'hp':'kN']}}}
function sheetHTML(){const s=STEPS[stepI].id,t=d.type,isR=ram(t);
 switch(s){
 case 'id':return `<p class="lead">Every engine starts with a name. It shows in the test cell, the hangar and your runs. Start from scratch or from one of the presets.</p>
  ${sec('1.1','Name')}<input type="text" id="ofName" class="bigname" value="${esc(d.name)}" maxlength="40" aria-label="Engine name">
  ${sec('1.2','Notes · optional')}<textarea id="ofNotes" placeholder="What is it for? What makes it special?" maxlength="300">${esc(d.notes||'')}</textarea>
  ${sec('1.3','Start from a preset')}<div class="picks">${PRESETS.map((p,i)=>`<button class="pick" data-preset="${i}"><b>${p.name}</b><small>${TYPES[p.type]}</small></button>`).join('')}</div>
  ${sec('1.4','Hangar')}<ul class="list" id="saved"></ul>
  ${sec('1.5','Build code')}<textarea id="code" aria-label="Build code">${enc(d)}</textarea><div class="seg" style="margin-top:8px"><button id="bCopy">Copy code</button><button id="bLoadCode">Load code</button><span class="note" id="codeMsg" style="align-self:center"></span></div>`;
 case 'layout':return `<p class="lead">Pick the kind of engine, then size its inlet. More inlet area swallows more air: more thrust, more weight and more cost.</p>
  ${sec('2.1','Engine type')}${picks('type',Object.keys(TYPES).map(k=>({v:k,l:TYPES[k],d:TYPEDESC[k]})))}
  ${sec('2.2','Inlet diameter')}${sld('D','Inlet / fan diameter',.08,3.6,.005,fx(3,'m'),'Airflow grows with the square of the diameter. Fans can be huge; small jets and turboshafts are a fraction of a metre.')}
  ${t!=='scramjet'?sec('2.3','Inlet type')+picks('inlet',[{v:'pitot',l:'Fixed pitot',d:'Simple and light. Loses a lot to shock waves above Mach 1.5.'},{v:'ramp',l:'Variable ramp',d:'Heavier, costly. Keeps pressure recovery high at supersonic speed.'}]):''}`;
 case 'comp':if(isR)return na('Ramjets and scramjets have no compressor: the inlet compresses the air using flight speed alone. That is why they need Mach '+minM(d)+' or more to light.');
  return `<p class="lead">The compressor squeezes the air before it burns. A higher pressure ratio saves fuel. More stages share the work, so each blade row is less likely to stall.</p>
  ${sld('stages','Compressor stages',0,20,1,v=>+v?String(v):'Auto ('+autoStages(d)+')','Leave on auto for a sensible count. Fewer stages are lighter, but each one works harder and the surge margin shrinks.')}
  ${sld('opr','Overall pressure ratio',2,55,.1,fx(1,': 1'),'Higher ratio saves fuel and makes more power, but heats the air and needs more stages.')}
  ${sld('ec','Compressor efficiency',.78,.92,.005,v=>(v*100).toFixed(1)+' %','Better blades waste less work. Each point above 88% costs more to make.')}
  ${sld('bleed','Customer bleed air',0,10,.5,fx(1,'%'),'Air taken off for the cabin and anti-ice. It costs thrust; some contracts need it.')}
  ${togK('vigv','Variable inlet guide vanes','Adjustable vanes ahead of the first stage. They add stall margin and keep part-power efficiency up.')}`;
 case 'fan':if(isR)return na('No fan or propeller: ramjets push all their air through the burner.');
  if(t==='turbojet')return na('A pure turbojet sends all its air through the core. Switch to a turbofan on the Layout sheet to add a fan.')+`<button class="go" id="toFan" style="margin-top:12px">Make it a turbofan</button>`;
  if(t==='turboprop')return `<p class="lead">The turbine drives a propeller through a reduction gearbox. A bigger prop moves more air gently: more static thrust per horsepower.</p>${sld('prop','Propeller diameter',1,5,.05,fx(2,'m'),'Static thrust grows with prop disc area. Pitch gears in the test cell trade grip for power absorbed.')}`;
  if(t==='turboshaft')return `<p class="lead">A free power turbine drives the helicopter rotor through a gearbox. The governor in the FADEC holds the rotor at 100% while the pilot moves the collective.</p>${na('Rated shaft power comes from the core. Raise the pressure ratio, turbine temperature or inlet size to get more.')}`;
  return `<p class="lead">Bypass air goes around the core. A little bypass makes a fighter engine; a lot makes a quiet, frugal airliner engine.</p>
  ${sld('bpr','Bypass ratio',.1,14,.01,fx(2,': 1'),'Around 0.5 is a fighter, 5 a business jet, 10 or more an airliner.')}
  ${togK('fprAuto','Auto-match fan pressure ratio','Picks the fan pressure ratio that gives the most thrust for this core.')}
  ${d.fpr>0?sld('fpr','Fan pressure ratio',1.15,4,.01,fx(2,': 1'),'Low ratios move a lot of air gently and use little fuel. High ratios make a fast, loud stream — and too high starves the core.'):''}`;
 case 'comb':if(isR)return `<p class="lead">The burner adds heat to the rammed air. The liner material sets how hot it can run.</p>${sld('cool','Liner cooling air',0,20,1,fx(0,'%'),'Each percent buys about 12 K of extra liner temperature.')}${sld('dpb','Burner pressure loss',2,10,.5,fx(1,'%'),'Flameholders and mixing cost pressure. Less loss, more thrust.')}`;
  return `<p class="lead">Hotter gas makes more thrust from every kilo of air, until the turbine metal gives up. Cooling air lets the blades live hotter, at a cost in efficiency.</p>
  ${sld('tit','Turbine inlet temperature',1000,2100,5,v=>Math.round(v)+' K · '+Math.round(v-273)+' °C','Set it above the blade limit and the FADEC will hold the engine back — or, with no FADEC, cook the turbine.')}
  ${sld('dpb','Combustor pressure loss',2,10,.5,fx(1,'%'),'A shorter, rougher burner is lighter but wastes pressure.')}
  ${sld('cool','Blade cooling air',0,20,1,fx(0,'%'),'Each percent lets the blades live about 12 K hotter.')}`;
 case 'turb':if(isR)return `<p class="lead">No turbine, but the material still sets how hot the burner liner can run.</p>${sec('6.1','Hot-section material')}${matPicks()}`;
  return `<p class="lead">The turbine drives the compressor${t==='turbofan'?' and fan':shaftT(t)?' and the output shaft':''}. Better alloys survive hotter gas. More stages share the load, at the cost of weight.</p>
  ${sec('6.1','Hot-section material')}${matPicks()}
  ${sld('tstages','Turbine stages',0,8,1,v=>+v?String(v):'Auto','Fewer stages are lighter, but each is heavily loaded and less efficient.')}
  ${sld('et','Turbine efficiency',.82,.94,.005,v=>(v*100).toFixed(1)+' %','Better aerodynamics extract more work. Above 90% costs extra.')}`;
 case 'noz':return `<p class="lead">The nozzle turns hot pressure into speed. The throat sets the back-pressure: smaller squeezes out more thrust but heats the turbine; larger runs cool and gives some thrust up.</p>
  ${sec('7.1','Nozzle shape')}${picks('noz',[{v:'conv',l:'Convergent',d:'Simple cone. Fine below about Mach 1.5.'},{v:'cd',l:'Convergent–divergent',d:'Expands the jet past sonic. Heavier, better when fast or with a burner.'}])}
  ${isR?'':sld('throat','Nozzle throat area',.7,1.3,.01,v=>'× '+(+v).toFixed(2),'Smaller raises back-pressure and turbine temperature and eats surge margin. Larger gives up thrust.')}
  ${(t==='turbojet'||t==='turbofan')?togK('rev','Thrust reverser',t==='turbofan'?'Cascade reverser on the fan duct. The sleeve slides back to uncover the cascades and turn bypass air forward.':'Clamshell buckets swing shut behind the nozzle.'):''}${(t==='turbojet'||t==='turbofan')?togK('chevrons','Noise-reducing chevrons','Saw-tooth edges on the nozzle mix the jet more gently: about 3 dB quieter for about half a percent of thrust.'):''}${(t==='turbojet'||t==='turbofan')&&d.noz==='cd'?sec('7.2','Thrust vectoring')+picks('tvc',[{v:'none',l:'Fixed nozzle',d:'Thrust goes straight back.'},{v:'pitch',l:'2D pitch vectoring',d:'Nozzle tilts up and down, F-22 style. Adds weight and cost.'},{v:'3d',l:'3D vectoring',d:'Axisymmetric nozzle that tilts any way, Su-35 and Su-47 style. Heaviest.'}]):(t==='turbojet'||t==='turbofan')?'<p class="help">Thrust vectoring needs a convergent–divergent nozzle.</p>':''}`;
 case 'ab':if(!(t==='turbojet'||t==='turbofan'))return na('Afterburners only fit turbojets and turbofans.');
  return `<p class="lead">Burn extra fuel behind the turbine for a big kick. Too rich and the liner burns through; too little nozzle opening and it chokes the turbine.</p>
  ${togK('ab','Afterburner fitted','Adds about a quarter to the weight. Light it in the test cell by pushing the throttle past the 100% gate.')}
  ${d.ab?sld('abFuel','Afterburner fuel rate',10,50,1,fx(0,'g/kg'),'Grams of fuel per kilo of core air. Hotter means more thrust, until the liner burns.')+sld('abOpen','Nozzle opening on afterburner',0,80,1,v=>'+ '+Math.round(v)+' %','The hot gas needs a bigger nozzle. Too little chokes the turbine; too much wastes thrust.')+`<div class="lcdline" id="abNeedLine"></div>`:''}`;
 case 'rotor':if(isR)return na('No rotating parts at all — that is the whole point of a ramjet.');
  return `<p class="lead">How many shafts the engine has, and what the discs are made of. Stronger discs raise the speed limit; a lighter rotor spools faster but costs more.</p>
  ${sec('9.1','Spool arrangement')}${picks('spools',[{v:1,l:'Single spool',d:'Light and cheap. Stalls easily at high pressure ratio.'},{v:2,l:'Twin spool',d:'The standard. Much more surge margin.'},{v:3,l:'Triple spool',d:'Most margin and quickest response. Heavy and costly.'}])}
  ${sec('9.2','Disc material')}${picks('rotorMat',Object.entries(ROTORS).map(([k,r])=>({v:k,l:r.n,d:Math.round(r.lim*100)+'% speed limit'})))}
  ${sld('rotorMass','Rotor mass',.6,1.5,.05,v=>'× '+(+v).toFixed(2),'Heavy rotors spool slowly. Light ones respond quickly but cost more to make.')}`;
 case 'fadec':return `<p class="lead">The engine computer. It schedules fuel, protects against surge, over-temperature and overspeed, and maps the throttle lever to spool speed. Drag the points on the map.</p>
  ${togK('fadecFit','FADEC fitted','Without it you get raw fuel control: slam the throttle and the engine will surge, cook or overspeed.')}
  ${isR?'':sld('idle','Idle speed',.4,.75,.01,v=>Math.round(v*100)+' % N','Higher idle spools up faster but burns more fuel on the ground.')}
  ${isR?'':`<button id="mapReset" class="wide">Reset throttle map</button><p class="help">The top point can ask for more than 100%. With protections on the FADEC stops at the disc limit (${Math.round(rotorLim(d)*100)}%).</p>`}`;
 case 'cond':return `<p class="lead">Where the test cell pretends to be. Thin cold air at altitude, ram air at speed. This is the same air supply as the console in the test cell.</p>
  ${sld('fc.h','Altitude',0,30,.5,fx(1,'km'),'')}${sld('fc.M','Flight speed',0,8,.05,v=>'Mach '+(+v).toFixed(2),'Ram air raises inlet pressure but adds drag against the thrust.')}${sld('fc.dT','Ambient temperature offset',-55,40,1,v=>(v>0?'+':'')+Math.round(v)+' °C','Hot days thin the air and rob thrust.')}`;
 case 'af':return airframeHTML();
 case 'review':return reviewHTML();}}
const matPicks=()=>picks('mat',Object.entries(MATS).map(([k,m])=>({v:k,l:m.n,d:m.lim+' K'})));
function problems(){const p=[],t=d.type;if(ram(t)){if(d.inlet!=='ramp'&&t==='ramjet')p.push(['warn','A fixed pitot inlet loses most of its pressure at Mach 3. Fit a variable ramp.']);return p}
 const o=cycle(d,1,T4cap(d),d.ab,SL_,S.gear),sm=surgeMargin(d,SL_);
 if(d.tit>limEff(d))p.push([d.fadecFit?'warn':'bad',`Turbine inlet ${Math.round(d.tit)} K is above the ${Math.round(limEff(d))} K blade limit. ${d.fadecFit?'The FADEC will hold it back':'Without a FADEC it will cook the turbine'} — add cooling air or a better material.`]);
 if(sm<.08)p.push([sm<.03?'bad':'warn',`Surge margin is only ${Math.round(sm*100)}%. Add stages, a second spool or inlet guide vanes, or lower the pressure ratio.`]);
 if(stagePR(d)>1.45)p.push(['warn',`Each compressor stage is doing ${stagePR(d).toFixed(2)} : 1. Add stages to spread the work.`]);
 if(o.dTt/o.nT>280)p.push(['warn',`Each turbine stage drops ${Math.round(o.dTt/o.nT)} K, which is heavily loaded. Add a turbine stage.`]);
 if(o.T3>T3max(d))p.push(['bad',`Air leaves the compressor at ${Math.round(o.T3)} K, hotter than the blades can take (${T3max(d)} K). Lower the pressure ratio.`]);
 if(o.starve)p.push(['bad','The fan pressure ratio is too high for this core: the core runs out of energy. Lower it or auto-match.']);
 if(d.ab&&o.abOn){const need=abNeed(o.T7,cycle(d,1,T4cap(d),false,SL_).egt);if(o.abChoke>0)p.push(['bad',`The afterburner needs about ${Math.round(need)}% more nozzle area; you open ${Math.round(d.abOpen)}%. It will choke the turbine.`]);if(o.abHot)p.push(['bad','Afterburner fuel rate is so rich the liner would burn through. A FADEC trims it back and loses you thrust; without one the liner burns. Lower it.'])}
 if(!d.fadecFit&&d.map[4]>rotorLim(d))p.push(['bad',`The throttle map asks for ${Math.round(d.map[4]*100)}% but the discs are only good for ${Math.round(rotorLim(d)*100)}%, and there's no FADEC to stop it.`]);
 if(!d.fadecFit)p.push(['info','No FADEC fitted: you manage surges, over-temperatures and overspeed yourself.']);
 if(o.thrust<=0&&t!=='turboshaft')p.push(['bad','This engine makes no positive thrust on the ground stand.']);
 const a=airframe();a.fits.forEach(f=>{if(!f[2])p.push(['warn','Airframe: '+f[0]+' does not fit ('+f[1]+').'])});
 return p}
function reviewHTML(){const m=designMax(),w=weight(d),c=cost(d),t=d.type,sh=t==='turboshaft';const pr=problems();
 return `<p class="lead">Check the numbers and fix any problems before you save. You can always come back to any sheet.</p>
  <div class="spec">${specHTML([[sh?'Shaft power':'Thrust, dry',sh?Math.round(m.shp).toLocaleString()+' hp':(m.dry/1e3).toFixed(1)+' kN'],['Afterburner',d.ab?(m.wet/1e3).toFixed(1)+' kN':'—'],['Weight',Math.round(w).toLocaleString()+' kg'],['Thrust/weight',sh?'—':(m.wet/(w*9.81)).toFixed(2)],['Fuel use',sh?(m.sfcShaft?m.sfcShaft.toFixed(0)+' g/kWh':'—'):m.sfc.toFixed(1)+' g/kN·s'],['Build cost',money(c)],['Spool-up ≈',ram(t)?'—':predSpool(d,SL_).toFixed(1)+' s'],['Surge margin',ram(t)?'—':Math.round(surgeMargin(d,SL_)*100)+' %']])}</div>
  ${sec('13.1','Problems')}<ul class="probs">${pr.length?pr.map(([k,txt])=>`<li class="${k}">${txt}</li>`).join(''):'<li class="ok">No problems found. This engine is ready to save and test.</li>'}</ul>
  <div class="seg" style="margin-top:12px"><button class="go" id="ofSave">Save to hangar</button><a class="btnlink" href="#contracts">Try a contract</a></div><span class="note" id="ofSaved"></span>`}
function renderSteps(){$('steps').innerHTML=STEPS.map((s,i)=>`<button data-step="${i}" aria-current="${i===stepI?'step':'false'}" class="${stepApplies(s)?'':'dim'}"><small>${String(i+1).padStart(2,'0')}</small>${s.n}</button>`).join('')}
function renderSheet(){const s=STEPS[stepI];renderSteps();const [l,v,u]=plate();
 $('sheet').innerHTML=`<div class="sheethd"><span class="sheettag">Sheet ${stepI+1} / ${STEPS.length}</span><h4>${s.n}</h4></div>
  <div class="plateD"><small>Data plate · ${l}</small><b id="plateV">${esc(String(v))}</b><span id="plateU">${u}</span></div>${sheetHTML()}
  <div class="seg navb"><button id="stPrev" ${stepI?'':'disabled'}>Back</button><button id="stNext" class="go">${stepI<STEPS.length-1?'Next: '+STEPS[stepI+1].n:'Done'}</button></div>`;
 $('office').classList.toggle('wide',s.id==='af');
 if(s.id==='id')renderSaved();if(s.id==='ab')abLine();
 $('tbTitle').textContent=d.name||'Custom engine';$('tbType').textContent=TYPES[d.type];$('tbSheet').textContent=`${stepI+1} of ${STEPS.length}`}
function updatePlate(){const [l,v,u]=plate();if($('plateV')){$('plateV').textContent=v;$('plateU').textContent=u}if(STEPS[stepI].id==='ab')abLine()}
function abLine(){const el=$('abNeedLine');if(!el)return;const o=cycle(d,1,T4cap(d),false,SL_),T7=Math.min(2400,o.egt+d.abFuel/1000*43e6*.9/1150),need=abNeed(T7,o.egt);
 el.innerHTML=`Gas ${Math.round(o.egt)} K → ${Math.round(T7)} K · needs about +${Math.round(need)}% opening · you open +${Math.round(d.abOpen)}%${d.abOpen<need-8?' — <span class="bad">will choke</span>':d.abOpen>need+15?' — <span class="warnc">wasting thrust</span>':' — <span class="okc">matched</span>'}${T7>AB_LINER?' · <span class="bad">liner too hot</span>':''}`}
function renderChips(){const m=designMax(),sh=d.type==='turboshaft';$('chipCost').textContent=money(cost(d));$('chipW').textContent=Math.round(weight(d)).toLocaleString()+' kg';
 $('chipT').textContent=sh?Math.round(m.shp).toLocaleString()+' hp':(m.wet/1e3).toFixed(1)+' kN';const pr=problems().filter(p=>p[0]==='bad').length;$('chipP').textContent=pr?pr+' problem'+(pr>1?'s':''):'OK';$('chipP').className=pr?'chip bad':'chip ok'}
function designChanged(k){dmCache=null;if(W)saveWear();loadWear();envDirty=true;if(k==='type'){if(d.type!=='turbofan'&&d.type!=='turbojet'){d.ab=false;d.rev=false}if(ram(d.type)){d.vigv=false;d.spools=1;d.bleed=0}if(d.type==='scramjet')d.inlet='ramp';coldStart()}
 if(!d.ab)S.ab=false;if(!d.rev)S.rev=false;if(!d.fadecFit)S.fadec=false;
 renderChips();updatePlate();renderContracts();sync();const c=$('code');if(c)c.value=enc(d)}
const office=$('office');
office.addEventListener('input',e=>{const el=e.target;
 if(el.dataset.k){const k=el.dataset.k;setK(k,+el.value);const f=FMT[k];const lab=$('v_'+k.replace('.','_'));if(lab&&f)lab.textContent=f.fmt(getK(k));if(k==='abFuel'||k==='abOpen')abLine();return}
 if(el.id==='ofName'){d.name=el.value.slice(0,40);$('tbTitle').textContent=d.name;updatePlate();sync()}if(el.id==='ofNotes')d.notes=el.value.slice(0,300)});
office.addEventListener('change',e=>{const el=e.target;if(el.dataset.tk){const k=el.dataset.tk;if(k==='fprAuto'){d.fpr=el.checked?0:Math.max(1.3,Math.round(cycle(d,1,T4cap(d),false,SL_).fpr*20)/20);designChanged('fpr')}else setK(k,el.checked);renderSheet()}});
office.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;
 if(b.dataset.step!=null){stepI=+b.dataset.step;renderSheet();return}
 if(b.id==='stPrev'){stepI=Math.max(0,stepI-1);renderSheet();return}if(b.id==='stNext'){if(stepI<STEPS.length-1){stepI++;renderSheet()}else location.hash='contracts';return}
 if(b.dataset.n){const k=b.dataset.n,f=FMT[k],v=clamp(+getK(k)+(+b.dataset.d)*f.st,f.min,f.max);setK(k,+(Math.round(v/f.st)*f.st).toFixed(4));renderSheet();return}
 if(b.dataset.pk){const k=b.dataset.pk,cur=getK(k),v=typeof cur==='number'?+b.dataset.pv:typeof cur==='boolean'?b.dataset.pv==='true':b.dataset.pv;if(k==='af.cat'&&v!==d.af.cat){const f=FRAMES.find(f=>f.af.cat===v);d.af={...AF0,...(f?f.af:{}),cat:v};designChanged('af');renderSheet();return}if(k==='type'&&v!==d.type){const base=PRESETS.find(p=>p.type===v);d=norm({...base,name:d.name,notes:d.notes,af:d.af});designChanged('type')}else setK(k,v);renderSheet();return}
 if(b.dataset.preset!=null){d=norm(PRESETS[b.dataset.preset]);designChanged('type');S.gear=2;if(ram(d.type)&&fc.M<minM(d))setFC({M:d.type==='scramjet'?6:3,h:d.type==='scramjet'?20:10});renderSheet();return}
 if(b.id==='toFan'){d=norm({...PRESETS.find(p=>p.name==='Bizjet cruiser'),name:d.name,notes:d.notes,af:d.af});designChanged('type');renderSheet();return}
 if(b.id==='mapReset'){d.map=[...DEF.map];designChanged('map');return}
 if(b.id==='ofSave'||b.id==='bSave'){saveEngine();if($('ofSaved'))$('ofSaved').textContent=' Saved to the hangar.';return}
 if(b.dataset.l!=null){d=norm(saved[b.dataset.l]);designChanged('type');renderSheet();return}
 if(b.dataset.del!=null){saved.splice(b.dataset.del,1);store.set('ggf-engines',saved);renderSaved();return}
 if(b.id==='bCopy'){const t=$('code');navigator.clipboard.writeText(t.value).then(()=>$('codeMsg').textContent='Copied',()=>{t.select();$('codeMsg').textContent='Selected — press Ctrl+C'});return}
 if(b.id==='bLoadCode'){try{const nd=dec($('code').value);if(!TYPES[nd.type])throw 0;d=norm(nd);designChanged('type');renderSheet();$('codeMsg').textContent='Loaded'}catch(_){$('codeMsg').textContent='That code is not valid'}return}
 if(b.dataset.frame!=null){d.af={...AF0,...FRAMES[b.dataset.frame].af};designChanged('af');renderSheet();return}
 if(b.id==='ftRun'){runFlightTest();return}if(b.id==='afReset'){d.af={...AF0};designChanged('af');renderSheet();return}
});
function saveEngine(){const n=(d.name||'Custom engine').trim();d.name=n;const i=saved.findIndex(s=>s.name===n);if(i>=0)saved[i]=JSON.parse(JSON.stringify(d));else saved.push(JSON.parse(JSON.stringify(d)));store.set('ggf-engines',saved);renderSaved();sync()}

/* ---------- drawing panel ---------- */
const ofCut=$('ofCut'),ofDia=$('ofDia');
function fitC(c){const W=c.clientWidth,H=c.clientHeight,dp=DPR();if(!W||!H)return null;if(c.width!==Math.round(W*dp)||c.height!==Math.round(H*dp)){c.width=Math.round(W*dp);c.height=Math.round(H*dp)}const g=c.getContext('2d');g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,W,H);return {g,W,H}}
function drawOffice(){const s=STEPS[stepI];
 if(s.id==='af'){const a=fitC(ofCut);if(a){if(ft&&ft.anim)drawFlight(a.g,a.W,a.H);else drawPlan(a.g,a.W,a.H)}const b=fitC(ofDia);if(b)drawDrag(b.g,b.W,b.H);return}
 const a=fitC(ofCut);if(a){a.g.fillStyle='#0f1311';a.g.fillRect(0,0,a.W,a.H);grid(a.g,a.W,a.H);const hl=s.hl&&!ram(d.type)?s.hl(zones(d)):null;renderCutaway(a.g,a.W,a.H,hl)}
 const b=fitC(ofDia);if(b){b.g.fillStyle='#0f1311';b.g.fillRect(0,0,b.W,b.H);grid(b.g,b.W,b.H);dia(b.g,b.W,b.H,s.id)}}
function grid(g,W,H){g.strokeStyle='rgba(232,185,35,.06)';g.lineWidth=1;for(let i=0;i<W;i+=24){g.beginPath();g.moveTo(i,0);g.lineTo(i,H);g.stroke()}for(let j=0;j<H;j+=24){g.beginPath();g.moveTo(0,j);g.lineTo(W,j);g.stroke()}}
const T=(g,txt,x_,y,sz=14,col='#ebe8df',al='center',f='"Share Tech Mono",monospace')=>{g.fillStyle=col;g.font=`${sz}px ${f}`;g.textAlign=al;g.fillText(txt,x_,y)};
function bars(g,W,H,vals,cols,labels,top,redAt,mid){const n=vals.length,pad=30,bw=Math.min(70,(W-pad*2)/n*.7),gap=(W-pad*2-bw*n)/Math.max(1,n-1||1),mx=Math.max(...vals,redAt||0)*1.15||1,bh=H-70;
 vals.forEach((v,i)=>{const px=pad+i*(bw+(n>1?gap:0))+(n===1?(W-pad*2-bw)/2:0),h=bh*v/mx,y0=mid?(H+4)/2-h/2:H-36-h;g.fillStyle=cols[i]||cols[0];g.beginPath();g.roundRect(px,y0,bw,h,4);g.fill();if(labels)T(g,labels[i],px+bw/2,H-16,12,'#9ba39d')});
 if(redAt){const y=H-36-bh*redAt/mx;g.strokeStyle='#ff3b2f';g.setLineDash([8,6]);g.lineWidth=2;g.beginPath();g.moveTo(pad-10,y);g.lineTo(W-pad+10,y);g.stroke();g.setLineDash([])}if(top)T(g,top,W/2,22,15,'#e8b923')}
function dia(g,W,H,id){const t=d.type,o=ram(t)?null:cycle(d,1,T4cap(d),false,SL_,S.gear);
 if(id==='id'||id==='review'){T(g,`${(designMax().wet/1e3).toFixed(1)} kN · ${Math.round(weight(d)).toLocaleString()} kg · ${money(cost(d))}`,W/2,H/2+5,18,'#ffd9a8');T(g,TYPES[t]+(d.ab?' · afterburner':'')+(d.rev?' · reverser':''),W/2,H/2+30,13,'#9ba39d');return}
 if(id==='layout'){const sc=(H-60)/Math.max(1.9,d.D*1.15),px=W*.62,cy=H/2+5,r=d.D/2*sc;g.strokeStyle='#8fb6d8';g.lineWidth=3;g.beginPath();g.arc(px,cy,r,0,7);g.stroke();g.fillStyle='rgba(143,182,216,.12)';g.fill();
  const ph=1.8*sc,mx_=W*.2,base=cy+Math.max(r,ph/2);g.fillStyle='#e8b923';g.beginPath();g.arc(mx_,base-ph+ph*.07,ph*.07,0,7);g.fill();g.fillRect(mx_-ph*.06,base-ph*.86,ph*.12,ph*.45);g.fillRect(mx_-ph*.05,base-ph*.42,ph*.04,ph*.42);g.fillRect(mx_+ph*.01,base-ph*.42,ph*.04,ph*.42);
  T(g,'1.8 m person',mx_,base+16,12,'#9ba39d');T(g,d.D.toFixed(2)+' m inlet · '+mdotD(d).toFixed(mdotD(d)<10?1:0)+' kg/s',px,Math.min(H-8,cy+r+20),14,'#ffd9a8');return}
 if(id==='comp'){if(!o)return dia(g,W,H,'id');const n=clamp(nStages(d),1,20),spr=stagePR(d),vals=Array.from({length:n},(_,i)=>1-.45*i/n);const lp=d.spools>=2?Math.round(n*.38):0;bars(g,W,H,vals,vals.map((_,i)=>i<lp?'#a9bccb':'#7fa6c8'),null,`${spr.toFixed(2)} : 1 per stage · surge margin ${Math.round(surgeMargin(d,SL_)*100)}%${lp?' · LP / HP':''}`,0,1);return}
 if(id==='fan'){if(t==='turbofan'){const tot=mdotD(d),core=tot/(1+d.bpr),byp=tot-core,w=W-60;g.fillStyle='#d9862a';g.fillRect(30,H/2-18,w*core/tot,36);g.fillStyle='#8fb6d8';g.fillRect(30+w*core/tot,H/2-18,w*byp/tot,36);
   T(g,`Core ${core.toFixed(0)} kg/s`,30,H/2-30,13,'#ffb36b','left');T(g,`Bypass ${byp.toFixed(0)} kg/s`,W-30,H/2-30,13,'#8fb6d8','right');T(g,`Fan pressure ratio ${o.fpr.toFixed(2)}${d.fpr>0?'':' (auto)'}${o.starve?' · core starved':''}`,W/2,H/2+44,14,o.starve?'#ff6b5e':'#ffd9a8');return}
  if(t==='turboprop'){const r=Math.min(H*.4,d.prop/5*H*.45);g.strokeStyle='#8fb6d8';g.lineWidth=2;g.beginPath();g.ellipse(W/2,H/2,r*.15,r,0,0,7);g.stroke();T(g,`${Math.round(o.shp).toLocaleString()} hp · ${(o.thrust/1e3).toFixed(1)} kN static`,W/2,H-12,14,'#ffd9a8');return}
  if(t==='turboshaft'){T(g,`${Math.round(o.shp).toLocaleString()} hp to the rotor`,W/2,H/2,18,'#ffd9a8');T(g,`${(o.fuel/Math.max(1,o.shp*.7457)*3.6e6).toFixed(0)} g/kWh`,W/2,H/2+26,13,'#9ba39d');return}
  T(g,'All air goes through the core',W/2,H/2,16,'#9ba39d');return}
 if(id==='comb'){const gas=ram(t)?limEff(d)+(t==='scramjet'?600:450):d.tit,lim=ram(t)?gas:limEff(d);bars(g,W,H,[gas,lim],[gas>lim?'#ff6b3d':'#d9862a','#8fb6d8'],[`Gas ${Math.round(gas)} K`,`Blades ${Math.round(lim)} K`],null,lim);return}
 if(id==='turb'){if(!o)return dia(g,W,H,'comb');const n=o.nT,ld=o.dTt/n;bars(g,W,H,Array(n).fill(ld),[ld>280?'#ff6b3d':'#d9862a'],Array(n).fill(Math.round(ld)+' K'),`${MATS[d.mat].n} · ${n} stage${n>1?'s':''} · ${(o.et*100).toFixed(1)}% eff`,280);return}
 if(id==='noz'){const cy=H/2,th=(H*.22)*Math.sqrt(d.throat),inR=H*.36,x1=W*.15,x2=W*.55,x3=W*.85,exR=d.noz==='cd'?th*1.35:th;g.strokeStyle='#bcd3e6';g.lineWidth=4;
  for(const s of[-1,1]){g.beginPath();g.moveTo(x1,cy+s*inR);g.lineTo(x2,cy+s*th);g.lineTo(x3,cy+s*exR);g.stroke()}g.strokeStyle='#ff3b2f';g.setLineDash([7,6]);g.beginPath();g.moveTo(x2,cy-th);g.lineTo(x2,cy+th);g.stroke();g.setLineDash([]);T(g,'Throat × '+d.throat.toFixed(2),W/2,H-10,14,'#ffd9a8');return}
 if(id==='ab'){if(!d.ab||!o){T(g,'No afterburner',W/2,H/2,16,'#9ba39d');return}const T7=Math.min(2400,o.egt+d.abFuel/1000*43e6*.9/1150),need=abNeed(T7,o.egt),cy=H/2,r0=H*.25,open=r0*Math.sqrt(1+d.abOpen/100),rn=r0*Math.sqrt(1+need/100);
  g.fillStyle='rgba(255,140,50,.85)';g.beginPath();g.moveTo(W*.45,cy-r0*.7);g.lineTo(W*.98,cy);g.lineTo(W*.45,cy+r0*.7);g.fill();g.strokeStyle='#bcd3e6';g.lineWidth=4;for(const s of[-1,1]){g.beginPath();g.moveTo(W*.1,cy+s*r0*1.3);g.lineTo(W*.55,cy+s*r0*1.3);g.lineTo(W*.72,cy+s*open);g.stroke()}
  g.strokeStyle='#e8b923';g.setLineDash([5,5]);g.lineWidth=1.5;g.beginPath();g.moveTo(W*.72,cy-rn);g.lineTo(W*.72,cy+rn);g.stroke();g.setLineDash([]);T(g,`needs +${Math.round(need)}% · set +${Math.round(d.abOpen)}%`,W/2,H-10,14,d.abOpen<need-8?'#ff6b5e':'#ffd9a8');return}
 if(id==='rotor'){if(!o)return;const tg=tau(d),Tm=Math.max(6,predSpool(d,SL_)*1.6),pts=[],pts1=[];let n=d.idle,n1=d.idle;const a=clamp(surgeMargin(d,SL_)-.04,.03,.35);let fa=0;
  for(let t_=0;t_<=Tm;t_+=Tm/120){const m_=(n-d.idle)/(1-d.idle);fa=Math.min(1,m_+a);n+=((d.idle+(1-d.idle)*fa)-n)*(Tm/120)/tg;n1+=(n-n1)*Math.min(1,(Tm/120)/(tg*.7));pts.push([t_,n]);pts1.push([t_,d.spools>=2?n1:n])}
  const X=t_=>30+t_/Tm*(W-60),Y=v=>H-40-(v-.3)/(1.25-.3)*(H-70);const lim=rotorLim(d);g.strokeStyle='#ff3b2f';g.setLineDash([8,6]);g.beginPath();g.moveTo(30,Y(lim));g.lineTo(W-30,Y(lim));g.stroke();g.setLineDash([]);T(g,'Limit '+Math.round(lim*100)+'%',W-30,Y(lim)-6,12,'#ff8d84','right');
  g.lineWidth=2.5;g.strokeStyle='#8fb6d8';g.beginPath();pts.forEach(([a_,b_],i)=>i?g.lineTo(X(a_),Y(b_)):g.moveTo(X(a_),Y(b_)));g.stroke();if(d.spools>=2){g.setLineDash([6,4]);g.strokeStyle='#c9d8e6';g.beginPath();pts1.forEach(([a_,b_],i)=>i?g.lineTo(X(a_),Y(b_)):g.moveTo(X(a_),Y(b_)));g.stroke();g.setLineDash([])}
  const t90=(pts.find(p=>p[1]>=d.idle+(1-d.idle)*.9)||[Tm])[0];T(g,`${d.spools>=2?'Solid HP, dashed LP · ':''}90% in ${t90.toFixed(1)} s`,W/2,H-12,13,'#ffd9a8');return}
 if(id==='fadec'){mapEditor(g,W,H);return}
 if(id==='cond'){const X=T_=>40+(T_-150)/(330-150)*(W-70),Y=h=>H-30-h/30*(H-50);g.strokeStyle='#8fb6d8';g.lineWidth=2;g.beginPath();for(let h=0;h<=30;h+=.5){const a=atmo(h,fc.dT);h?g.lineTo(X(a.T),Y(h)):g.moveTo(X(a.T),Y(h))}g.stroke();
  const a=atmo(fc.h,fc.dT);g.fillStyle='#e8b923';g.beginPath();g.arc(X(a.T),Y(fc.h),7,0,7);g.fill();T(g,`${Math.round(a.T-273)} °C · ${(a.p/1000).toFixed(1)} kPa · Mach ${fc.M.toFixed(2)}`,W/2,16,13,'#ffd9a8');T(g,'0 km',8,H-30,11,'#9ba39d','left');T(g,'30 km',8,Y(30)+10,11,'#9ba39d','left');return}}
/* draggable throttle map */
let mapDrag=-1;
const mapGeo=(W,H)=>({X:i=>40+i/4*(W-70),Y:v=>H-34-v/1.2*(H-60),inv:y=>clamp((H-34-y)/(H-60)*1.2,0,1.2)});
function mapEditor(g,W,H){if(ram(d.type)){T(g,'Ramjets: the throttle sets fuel directly',W/2,H/2,14,'#9ba39d');return}const G=mapGeo(W,H);
 g.strokeStyle='rgba(255,255,255,.08)';for(let i=0;i<5;i++){g.beginPath();g.moveTo(G.X(i),G.Y(0));g.lineTo(G.X(i),G.Y(1.2));g.stroke();T(g,i*25+'%',G.X(i),H-14,12,'#9ba39d')}
 const lim=(rotorLim(d)-d.idle)/(1-d.idle);g.strokeStyle='#ff3b2f';g.setLineDash([6,5]);g.beginPath();g.moveTo(G.X(0),G.Y(Math.min(1.2,lim)));g.lineTo(G.X(4),G.Y(Math.min(1.2,lim)));g.stroke();g.setLineDash([]);
 g.strokeStyle='#8fb6d8';g.lineWidth=3;g.beginPath();d.map.forEach((v,i)=>i?g.lineTo(G.X(i),G.Y(v)):g.moveTo(G.X(i),G.Y(v)));g.stroke();
 d.map.forEach((v,i)=>{g.fillStyle=i===mapDrag?'#e8b923':'#bcd3e6';g.beginPath();g.arc(G.X(i),G.Y(v),i===0?6:11,0,7);g.fill()});
 T(g,'Speed asked for',40,18,13,'#9ba39d','left');T(g,'Throttle lever',W-30,H-30,12,'#9ba39d','right')}
ofDia.addEventListener('pointerdown',e=>{if(STEPS[stepI].id!=='fadec'||ram(d.type))return;const r=ofDia.getBoundingClientRect(),G=mapGeo(r.width,r.height),px=e.clientX-r.left,py=e.clientY-r.top;
 let best=-1,bd=30;d.map.forEach((v,i)=>{if(!i)return;const dd=Math.hypot(G.X(i)-px,G.Y(v)-py);if(dd<bd){bd=dd;best=i}});mapDrag=best;if(best>0)ofDia.setPointerCapture(e.pointerId)});
ofDia.addEventListener('pointermove',e=>{if(mapDrag<1)return;const r=ofDia.getBoundingClientRect(),G=mapGeo(r.width,r.height);let v=G.inv(e.clientY-r.top);const lo=d.map[mapDrag-1],hi=mapDrag<4?d.map[mapDrag+1]:1.2;d.map[mapDrag]=Math.round(clamp(v,lo,hi)*100)/100});
ofDia.addEventListener('pointerup',()=>{if(mapDrag>0){mapDrag=-1;designChanged('map')}});
