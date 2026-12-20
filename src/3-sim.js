
/* ================= STATE ================= */
const norm=o=>{const d={...DEF,...o};['D','opr','tit','bpr','prop','cool','bleed','ec','dpb','et','throat','abFuel','abOpen','rotorMass','idle','fpr','stages','tstages'].forEach(k=>{d[k]=+d[k];if(!isFinite(d[k]))d[k]=DEF[k]});
 d.spools=[1,2,3].includes(+d.spools)?+d.spools:1;['ab','vigv','rev','fadecFit','chevrons'].forEach(k=>d[k]=!!d[k]);if(!['none','pitch','3d'].includes(d.tvc))d.tvc='none';if(!TYPES[d.type])d.type='turbojet';if(!MATS[d.mat])d.mat='steel';if(!ROTORS[d.rotorMat])d.rotorMat='ti';
 d.map=Array.isArray(d.map)&&d.map.length===5?d.map.map(v=>clamp(+v||0,0,1.2)):[...DEF.map];d.af={...AF0,...(d.af||{})};d.af.eng=clamp(Math.round(+d.af.eng||1),1,4);d.name=String(d.name||'Custom engine').slice(0,40);d.notes=String(d.notes||'').slice(0,300);return d};
let d=norm(PRESETS[0]);
const fc={h:0,M:0,dT:0};
const DMG=[0,.05,.15,1];
const S={N:0,N1:0,Np:0,coll:.5,lit:false,litT:0,starter:false,ign:false,fuel:false,thr:0,fa:0,ab:false,rev:false,fadec:true,dmg:0,broken:false,surge:0,gear:2,T4:288,noz:null,
 out:{thrust:0,fuel:0,Vj:0,egt:288,T3:288,mdot:0,pr:1,shp:0},hist:[],msg:'',msgT:0,flame:0,over:0,ev:[],vib:0,cause:'',
 oilP:0,oilT:15,oilQty:1,leak:false,fire:0,fireT:0,bottles:2,handle:false,apuN:0,apuOn:false,cart:false,antiIce:false,moist:false,ice:0,rating:'TOGA',flex:0,tvcA:0,bleedOpen:true,fails:false,hung:0,birdT:0,noise:{total:40},emis:{nox:0,co2:0}};
const RATINGS={TOGA:{n:'Take-off / go-around',k:1},MCT:{n:'Max continuous',k:.97},CLB:{n:'Climb',k:.94},CRZ:{n:'Cruise',k:.88}};
const needAir=()=>!ram(d.type)&&!shaftT(d.type)&&mdotD(d)>12,apuAvail=()=>S.apuN>.95,airOK=()=>!needAir()||apuAvail()||S.cart;
function birdStrike(){if(ram(d.type)||S.N<.2){say('Nothing to hit — the engine must be turning');return}S.dmg+=1.1;W.fan+=.3;W.birds++;wearNote('Bird strike');S.birdT=1.5;S.cause='bird';emit('bird');if(S.N>.7&&S.lit){S.surge=1.2;S.N-=.05}if(Math.random()<.15)startFire('bird strike');say('BIRD STRIKE — fan blades damaged',3)}
function startFire(why){if(S.fire)return;S.fire=1;S.fireT=0;emit('fire');say('ENGINE FIRE'+(why?' — '+why:''),4)}
function pullHandle(){if(S.handle&&S.fire){say('Can\'t stow the handle while the fire is burning',2);return}S.handle=!S.handle;if(S.handle){S.fuel=false;S.starter=false;S.ab=false;S.autoFuel=false;S.autoAPU=false;say(S.fire?'Fire handle pulled — fuel and bleed shut off, bottles armed':'Fire handle pulled',2.5)}sync()}
function bottle(i){if(!S.handle){say('Pull the fire handle first to arm the bottles',2);return}if(S.bottles<=0){say('Both bottles are empty',2);return}S.bottles--;emit('bottle');if(S.fire&&Math.random()<(S.bottles===1?.75:.9)){S.fire=0;say('Fire out',3);goal('firefight')}else if(S.fire)say('Fire still burning'+(S.bottles?' — fire the second bottle':''),3);sync()}

/* ================= WEAR ================= */
// Every engine on the stand keeps a logbook: run time, start cycles, and wear of the hot section, compressor and fan.
// Wear is slow and permanent until maintenance: the hot section creeps and oxidises (steeply with turbine temperature),
// the compressor erodes and fouls, the fan collects nicks from birds and ice. It costs thrust, temperature margin and surge margin.
let wearAll=store.get('ggf-wear',{}),W=null,wearT=0;
const W0=()=>({hrs:0,cyc:0,hot:0,comp:0,fan:0,hotStarts:0,surges:0,overT:0,birds:0,peakT4:0,log:[]});
const wearKey=()=>d.type+'|'+d.name;
function loadWear(){const k=wearKey();W={...W0(),...(wearAll[k]||{}),_k:k}}
function saveWear(){const{_k,...w}=W;wearAll[_k||wearKey()]=w;store.set('ggf-wear',wearAll)}
function wearNote(t){W.log.unshift({t,h:+W.hrs.toFixed(2),c:W.cyc,d:new Date().toLocaleDateString()});if(W.log.length>40)W.log.length=40;saveWear()}
const wearEff=()=>ram(d.type)?{dT:0,thr:1,sm:0,vib:0}:{dT:W.hot*70+W.comp*30,thr:1-.05*Math.min(1.5,W.hot)-.04*Math.min(1.5,W.comp)-.03*Math.min(1.5,W.fan),sm:Math.min(1.5,W.comp)*.07,vib:Math.min(2,W.fan)*1.3+Math.max(0,W.hot-1)*1.5};
function wearStep(dt,lm){if(ram(d.type))return;
 if(S.lit){W.hrs+=dt/3600;W.hot+=Math.exp((S.T4-lm)/90)*dt/5400;W.comp+=S.N*S.N*dt/21600*(fc.h<1?1.5:1);if(S.T4>lm)W.overT+=dt;W.peakT4=Math.max(W.peakT4,S.T4);
  if(W.hot>1&&!S.broken){S.dmg+=dt*(W.hot-1)*.25;S.cause='turbine';if(S.msgT<=0&&Math.random()<dt*.2)say('Hot section past its life limit — blades failing. Overhaul it.',3)}}
 if((wearT+=dt)>5){wearT=0;saveWear()}}
loadWear();

const stage=()=>S.dmg>=4?3:S.dmg>=2.5?2:S.dmg>=1?1:0;
function say(m,t=3){S.msg=m;S.msgT=t}
const emit=e=>{S.ev.push(e);logEvent(e)};
const tvcOn=()=>d.tvc!=='none'&&d.noz==='cd'&&!ram(d.type)&&!shaftT(d.type);
const abReq=()=>d.ab&&!shaftT(d.type)&&!ram(d.type)&&(S.thr>1.02||(S.ab&&S.thr>=.995));

/* ================= GOALS ================= */
const GOALS=[
 ['light','First light','Auto start (S) or do it by hand: Starter, then Ignition, then Fuel once the spool passes about 20%.'],
 ['full','Full power','Push the throttle all the way to 100% and let the spool settle.'],
 ['surge','Surge survivor','Turn FADEC off and slam the throttle from idle. Keep the engine alive through the bang.'],
 ['ab','Light the burner','Pick an engine with an afterburner and push the throttle past the 100% gate.'],
 ['kn100','100 kN club','Make 100 kN of thrust on the ground stand.'],
 ['rev','Reverse thrust','With a reverser fitted, pull to idle, press R, then add power.'],
 ['airstart','Windmill airstart','Shut down at altitude with Mach 0.5 or more, then relight without the starter.'],
 ['ramlit','Ramjet light-off','Light a ramjet in supersonic air.'],
 ['shaft','Hold the rotor','Run a turboshaft with the governor holding the rotor at 100% while you raise the collective.'],
 ['cert','Certified','Pass any contract.'],
 ['flight','Wheels up','Design an airframe and complete a flight test.'],
 ['stars10','Chief engineer','Earn 10 contract stars.'],
 ['scram','Hypersonic','Make positive thrust with a scramjet at Mach 6.'],
 ['apu','APU start','Start a big engine (more than 12 kg/s of air) using bleed air from the APU.'],
 ['firefight','Fire drill','Put out an engine fire: pull the fire handle, then fire the bottles.'],
 ['tvc','Vectored','Fit a vectoring nozzle (Nozzle sheet) and deflect full-power thrust 15° or more.']];
let goals=store.get('ggf-goals',{});
function goal(id){if(goals[id])return;goals[id]=1;store.set('ggf-goals',goals);const g=GOALS.find(g=>g[0]===id);if(g){say('Goal complete — '+g[1],3);emit('goal')}renderGoal()}
const RANKS=['Bay hand','Technician','Test engineer','Senior engineer','Chief engineer','Legend'];

/* FADEC compressor-exit temperature limiter: the spool speed at which T3 reaches its limit (9 = no limit) */
function t3LimN(sys){const lim=T3max(d)-8,f=N=>cycle(d,N,1000,false,fc,S.gear,false,null,sys).T3;if(f(1.25)<lim)return 9;let a=.3,b=1.25;for(let i=0;i<14;i++){const m=(a+b)/2;if(f(m)>lim)b=m;else a=m}return a}

/* ================= SIM STEP ================= */
function step(dt){
 const isR=ram(d.type),lm=limEff(d);
 if(isR){
  const mm=minM(d);
  if(S.lit&&(!S.fuel||fc.M<mm)){S.lit=false;S.flame=3;say(fc.M<mm?'Flameout — airflow too slow':'Fuel off');}
  if(!S.lit&&S.ign&&S.fuel&&!S.broken&&S.thr>.04){if(fc.M>=mm){S.lit=true;emit('light');say('Light-off',1.5);goal('ramlit')}else if(S.msgT<=0)say(`Needs Mach ${mm}+ to light`,1.5)}
  S.fa+=(Math.min(1,S.thr)-S.fa)*Math.min(1,dt*(S.fadec?3:12));
  let o=ramCycle(d,fc,S.fa,S.lit);
  if(S.fadec&&o.T4>o.lim-15)S.fa*=.99;
  if(o.T4>o.lim){S.dmg+=(o.T4-o.lim)/150*dt;S.over=1}else S.over=0;
  o=ramCycle(d,fc,S.fa,S.lit);S.T4=o.T4;S.N=0;S.N1=0;
  if(stage()>=3&&!S.broken){S.broken=true;S.lit=false;S.fuel=false;say('COMBUSTOR BURNED THROUGH',6);emit('bang')}
  o.thrust*=1-DMG[stage()];S.out=o;S.vib=.1+(S.lit?.3*S.fa:0)+stage()*.6;
  if(d.type==='scramjet'&&S.lit&&o.thrust>0&&fc.M>=5.9)goal('scram');return}
 const prot=S.fadec&&d.fadecFit,idle=d.idle,span=1-idle,nozA=S.noz||d.throat;
 S.apuN+=((S.apuOn?1:0)-S.apuN)*dt/(S.apuOn?1.8:2.5);if(S.autoAPU&&apuAvail()&&!S.handle){S.autoAPU=false;S.starter=true;S.ign=true;S.autoFuel=true;S.apuStart=true;say('APU bleed available — cranking',2);sync()}
 S.bleedF=clamp((.84-S.N)/.08);S.bleedOpen=S.bleedF>.5;const sys={antiIce:S.antiIce&&S.N>.3,bleedOpen:S.lit?S.bleedF:0,ice:S.ice,abLim:prot};
 const we=wearEff(),sm=surgeMargin(d,fc)-we.sm-(S.out.abChoke||0)*.01+.08*S.bleedF-S.ice*.2,m=Math.max(0,(S.N-idle)/span),mc=Math.min(1,m),tg=tau(d);
 const base=cycle(d,Math.max(S.N,.05),300,false,fc,S.gear,false,nozA,sys);
 if(S.lit){
  if(!S.fuel){S.lit=false;say('Fuel cut — spooling down')}
  else if(base.dl<.045){S.lit=false;S.flame=3;say('Flameout — air too thin to burn');}
 }
 let shaftLoad=0;
 if(S.lit){
  let target=mapAt(d,clamp(S.thr));if(S.rev)target=Math.min(target,.8);
  if(d.type==='turboshaft'){if(prot){S.gov=(S.gov==null?.5:S.gov)+(1-S.Np)*2.5*dt-(S.Np-(S.NpL||S.Np))*1.5;S.gov=clamp(S.gov,0,mapAt(d,clamp(S.thr)));target=clamp(S.gov-(S.Np-1)*14,0,mapAt(d,clamp(S.thr)))}S.NpL=S.Np}
  const nMax=prot?(rotorLim(d)-.01-idle)/span:9;target=Math.min(target,nMax);
  if(prot){const rk=RATINGS[S.rating].k*(1-S.flex/100*.45),nR=topN(d)*rk;target=Math.min(target,(nR-idle)/span);
   if((S.t3T=(S.t3T||0)-dt)<=0){S.t3T=.25;S.nT3=t3LimN(sys)}if(S.nT3<9&&(S.nT3-idle)/span<target){target=Math.max(0,(S.nT3-idle)/span);if(!S.t3Said&&S.N>S.nT3-.03){S.t3Said=1;say('FADEC limiting spool speed — compressor exit temperature',2.5)}}else S.t3Said=0}
  if(prot){const npOver=d.type==='turboshaft'&&S.Np>1.015,up=Math.min(target,mc+clamp(sm-.04,.03,.35)),dn=Math.max(up,mc-(npOver?.55:.3));S.fa+=(dn-S.fa)*Math.min(1,dt*4);S.fa=Math.min(S.fa,m+Math.max(.02,sm-.03))}else S.fa=target;
  const T3=base.T3,match=T3+(d.tit-T3)*(.45+.55*m)+(1/nozA-1)*380+we.dT;let e=S.fa-m;
  if(prot){const room=(lm*.97-match)/650;if(e>room){e=room;S.fa=m+e}}
  const hot=Math.max(0,idle*.53-S.N)*2600*(prot?.25:1);
  if(S.N<idle-.04&&S.T4>lm-40&&!S.hotSaid){S.hotSaid=1;W.hotStarts++;W.hot+=.03;wearNote('Hot start, '+Math.round(S.T4-273)+' °C');say('HOT START — turbine temperature spiked during light-off',3)}
  const hung=!S.starter&&S.N<.33&&S.N>.08;S.hung=hung?S.hung+dt:0;
  const T4=match+e*650+hot+(S.surge>0?280:0)+(S.out.abChoke||0)*6+(S.hung>1?Math.min(400,S.hung*60):0)+(S.antiIce?15:0)+S.ice*60;
  if(S.hung>1.5&&S.msgT<=0)say('HUNG START — starter cut too early. Shut down and re-crank',2);
  if(S.surge<=0&&S.N<.97&&e>sm+(prot?0:.1)){S.surge=1.2;S.N-=.07;say('COMPRESSOR SURGE',2.5);emit('bang');S.surged=1;W.surges++;W.comp+=.01;W.fan+=.01;logEvent('surge')}
  if(e<-.5&&!(prot&&e>-.6)){S.lit=false;S.flame=3;say('Flameout — throttle chopped too fast')}
  S.T4+=(T4-S.T4)*Math.min(1,dt*5);
  let Nss=idle+span*Math.max(0,S.fa)-(S.surge>0?.15:0)-(d.type==='turboprop'?(S.gear-1.5)*.02:0);if(S.hung>0)Nss=Math.min(Nss,S.N+.001);if(S.bearing)Nss=Math.min(Nss,.2);
  S.N+=(Nss-S.N)*dt/(S.N<idle?1.6:tg);
  if(S.starter&&S.N>idle-.05){S.starter=false;sync()}
  if(S.surged&&S.surge<=0&&S.lit){S.surged=0;goal('surge')}
 }else{
  S.fa=0;S.T4+=(base.Tt2+(S.N>.05?40:0)-S.T4)*Math.min(1,dt*.8);
  if(S.starter&&!airOK()){S.starter=false;say('No start air — start the APU or connect the ground cart',3);sync()}
  const wind=fc.M>.25?Math.min(.32,fc.M*.3):0,tgt=Math.max(S.starter&&!S.broken?.25:0,wind)*(S.bearing?.3:1);
  S.N+=(tgt-S.N)*dt/(S.starter?2.4:3.2);
  if(S.ign&&S.fuel&&S.N>=.12&&!S.broken&&base.dl>.05){S.litT+=dt;if(S.litT>.5){S.lit=true;S.litT=0;S.T4=Math.max(S.T4,700);W.cyc++;W.hot+=.002;S.hotSaid=0;
   if(!S.starter&&wind>.12){say('Airstart — relit on windmill',2);goal('airstart')}else say('Light-off',1.5);emit('light');goal('light');if(S.apuStart&&needAir()){goal('apu')}S.apuStart=false}}else S.litT=0;
 }
 S.N=Math.max(0,S.N);if(S.surge>0)S.surge-=dt;if(S.autoFuel&&S.N>=.22&&!S.broken){S.autoFuel=false;S.fuel=true;sync()}if(S.autoFuel&&!S.starter)S.autoFuel=false;
 S.N1=d.spools>=2?S.N1+(S.N-S.N1)*Math.min(1,dt/(tg*.7)):S.N;
 const o=cycle(d,Math.max(S.N,.001),S.T4,abReq()&&S.lit&&S.N>.85,fc,S.gear,S.rev,nozA,sys);
 if(S.moist&&o.Tt2>253&&o.Tt2<280&&S.N>.2){S.ice=S.antiIce?Math.max(0,S.ice-dt*.05):Math.min(1,S.ice+dt*.012*S.N);if(S.ice>.5&&Math.random()<dt*.15){S.dmg+=.4;W.fan+=.08;S.birdT=.8;S.ice=.08;S.cause='bird';say('Ice shed into the fan',2.5);emit('bird')}}else S.ice=Math.max(0,S.ice-dt*.03);
 {const tq=S.oilQty>.25?1:S.oilQty/.25,tP=S.N>.05?(12+58*Math.min(1.1,S.N))*tq:0;S.oilP+=(tP-S.oilP)*Math.min(1,dt*1.5);const tT=fc.dT+15+(S.N>.05?60*S.N+30:0)+(S.fire?70:0)+(tq<1?40:0)+stage()*8;S.oilT+=(tT-S.oilT)*Math.min(1,dt/18);
  if(S.leak)S.oilQty=Math.max(0,S.oilQty-dt*.015);if(S.N>.4&&S.oilP<12&&!S.broken){S.dmg+=dt*.35;S.cause='bearing';if(S.dmg>3.2&&!S.bearing){S.bearing=1;say('BEARING SEIZED — spool slowing',4);emit('bang')}}
  if(S.fails&&!S.leak&&Math.random()<dt*.0006){S.leak=true;say('Oil leak — watch oil pressure',3)}}
 if(!S.fire&&!S.broken){if(S.lit&&stage()>=2&&Math.random()<dt*.05)startFire('from damage');else if(S.leak&&S.oilT>110&&Math.random()<dt*.03)startFire('oil leak');else if(o.abHot&&o.abOn&&Math.random()<dt*.1)startFire('afterburner liner');else if(S.fails&&S.lit&&Math.random()<dt*.0004)startFire('fuel line')}
 if(S.fire){S.fireT+=dt;S.dmg+=dt*(S.fuel?.22:.07);S.cause='fire';if(!S.fuel&&S.fireT>28&&Math.random()<dt*.2){S.fire=0;say('Fire burned itself out',3)}}
 S.over=0;const before=stage();
 if(S.T4>lm){S.dmg+=(S.T4-lm)/120*dt;S.over=1;S.cause='turbine'}
 if(o.T3>T3max(d)&&S.N>.3){S.dmg+=(o.T3-T3max(d))/150*dt;S.over=2;S.cause='compressor'}
 if(S.N>rotorLim(d)||S.N1>rotorLim(d)){S.dmg+=(Math.max(S.N,S.N1)-rotorLim(d))*60*dt;S.over=3;S.cause='rotor'}
 if(o.abHot&&o.abOn){S.dmg+=.35*dt;S.over=4;S.cause='afterburner'}
 // turboshaft rotor (power turbine) speed and load
 if(d.type==='turboshaft'){const Pr=Math.max(1,designMax().shp)*745.7,Pav=S.lit?o.shp*745.7*(1-DMG[stage()]):0,Pl=Pr*(.12+.88*S.coll)*Math.pow(Math.max(S.Np,0),3);
  S.Np+=(Pav-Pl)/(Pr*4)*dt;S.Np=Math.max(0,S.Np);shaftLoad=Pl;
  if(S.Np>1.1){S.dmg+=(S.Np-1.1)*40*dt;S.over=3;S.cause='rotor'}
  if(prot&&S.lit&&Math.abs(S.Np-1)<.02&&S.coll>.75)goal('shaft')}
 const st=stage();
 if(st>before){const nm={turbine:'TURBINE COOKED',compressor:'COMPRESSOR MELTED',rotor:'ROTOR OVERSPEED — DISC BURST',afterburner:'AFTERBURNER LINER BURNED THROUGH',bearing:'BEARING FAILURE',fire:'FIRE DAMAGE',bird:'FAN DESTROYED BY BIRD STRIKE'}[S.cause]||'ENGINE FAILED';
  logEvent('fail');if(st>=3){S.broken=true;S.lit=false;S.fuel=false;S.starter=false;S.ab=false;say(nm+' — engine destroyed',6);emit('bang');sync()}else say(`${S.cause[0].toUpperCase()+S.cause.slice(1)} over-limit — damage stage ${st}`,3)}
 wearStep(dt,lm);const k=S.lit?(1-DMG[stage()])*(S.surge>0?.35:1)*we.thr:0;
 if(!S.lit){o.thrust=fc.M>0?-o.mdot*o.V0*.12:Math.max(0,o.thrust)*.05*S.N;o.fuel=0;o.shp=0;o.egt=S.T4;o.abOn=false;o.Vj=0}
 else{o.thrust*=k;o.shp*=k}
 if(d.type==='turboshaft')o.shpOut=shaftLoad/745.7;
 if(S.birdT>0)S.birdT-=dt;
 S.vib=.12+S.N*.25+stage()*.7+(S.surge>0?2.5:0)+(S.rev?.15:0)+Math.max(0,S.N-1)*8+(o.abChoke||0)*.05+(S.birdT>0?2:0)+S.ice*.8+(S.bearing?2.5:0)+(S.oilP<12&&S.N>.4?1:0)+we.vib*Math.min(1,S.N*1.3);
 if(tvcOn()&&S.tvcA){const a=S.tvcA*Math.PI/180;o.side=o.thrust*Math.sin(a);o.thrust*=Math.cos(a);if(S.lit&&S.N>.95&&Math.abs(S.tvcA)>=15)goal('tvc')}else o.side=0;
 if(o.abTrim&&o.abOn&&!S.abTrimSaid){S.abTrimSaid=1;say('FADEC trimming afterburner fuel to protect the liner',3)}else if(!o.abOn)S.abTrimSaid=0;
 S.out=o;S.noise=noiseDB(d,o,S.lit);S.emis=emissions(S.lit?o:null);
 if(S.lit){if(S.N>.97&&S.thr>=.99)goal('full');if(o.abOn)goal('ab');if(o.thrust>=1e5&&fc.h===0&&fc.M===0)goal('kn100');if(S.rev&&o.thrust<-1000)goal('rev')}
}

/* ================= CONTROLS ================= */
function initSound(){initAudio()}
function autoStart(){initSound();if(S.broken){say('Rebuild the engine first');return}
 if(ram(d.type)){if(fc.M<minM(d)){setFC({M:d.type==='scramjet'?6:3,h:Math.max(fc.h,d.type==='scramjet'?20:10)});say('Air supply brought up to light-off speed',2)}S.ign=true;S.fuel=true;S.thr=Math.max(S.thr,.6);sync();return}
 if(S.handle){if(S.fire){say('Engine fire — put it out first',2);return}S.handle=false}
 S.thr=0;S.ign=true;if(d.type==='turboshaft')S.thr=1;
 if(!S.lit&&!airOK()){S.apuOn=true;S.autoAPU=true;say('Starting the APU for start air…',3);sync();return}
 S.starter=!S.lit;if(S.lit||S.N>=.22)S.fuel=true;else{S.fuel=false;S.autoFuel=true}sync()}
function stop(){S.autoFuel=false;S.autoAPU=false;S.fuel=false;S.ab=false;S.starter=false;S.rev=false;S.thr=0;if(test)endTest('Test aborted — engine shut down');sync()}
function setFC(o){Object.assign(fc,o);fc.h=clamp(fc.h,0,30);fc.M=clamp(fc.M,0,8);syncFC();envMark();renderContracts()}
function toggleRev(){if(!d.rev){say('No reverser fitted');return}if(!S.rev&&S.N>.75&&S.lit){say('Reverser locked — pull back to idle first',2);return}S.rev=!S.rev;sync()}
function toggleAB(){if(!d.ab||shaftT(d.type)||ram(d.type))return;S.ab=!S.ab;if(S.ab&&S.thr<.995)say('Afterburner armed — it lights at full power',2.5);sync()}

/* ================= TEST RUNNER (dyno + certification) ================= */
let test=null;
function startTest(kind,contract){
 if(test){endTest('Test aborted');return}
 if(S.broken){say('Rebuild the engine first');return}
 if(contract){const r=contract.req;if(r.types&&!r.types.includes(d.type)){$('certMsg').textContent=`${contract.name}: needs a ${r.types.map(t=>TYPES[t].toLowerCase()).join(' or ')}.`;return}setFC({...contract.fc})}
 test={kind,contract,t:0,ph:0,t0:0,dry:0,wet:0,best:Infinity,sfcMax:null,spool:null,shp:0,target:0};
 S.rev=false;S.ab=false;S.noz=null;if(!S.lit)autoStart();
 $('testBadge').hidden=false;sync();
 location.hash=contract?'contracts':'dyno';
}
function testMsg(m){$('testBadge').textContent=(test&&test.contract?'CERTIFYING · ':'DYNO · ')+m;(test&&test.contract?$('certMsg'):$('dynoMsg')).textContent=m}
function testStep(dt){
 if(!test)return;const T=test,o=S.out,isR=ram(d.type),sh=d.type==='turboshaft';T.t+=dt;
 const pwr=()=>sh?(o.shp||0):o.shp;
 const rec=()=>{if(!abReq()&&o.thrust>T.dry)T.dry=o.thrust;if(o.thrust>.05*Math.max(T.dry,1)&&o.fuel>0&&!abReq())T.best=Math.min(T.best,o.fuel/o.thrust*1e6);if(pwr()>T.shp)T.shp=pwr()};
 if(T.ph===0){testMsg('Starting engine…');S.thr=isR?.6:sh?1:0;if(sh)S.coll=.3;
  if(S.lit&&(isR||S.N>d.idle-.02)){T.ph=1;T.t0=T.t}else if(T.t>35){endTest('Failed — the engine would not start at this condition');}return}
 if(!S.lit){endTest('Failed — the engine went out during the test');return}
 const el=T.t-T.t0;
 if(isR){S.thr=.2+.8*clamp(el/6);rec();testMsg('Fuel sweep…');if(el>7){T.sfcMax=o.fuel/Math.max(1,o.thrust)*1e6;finishTest()}return}
 if(sh){S.fadec=true;S.thr=1;S.coll=clamp(.3+el/5);rec();testMsg('Raising collective…');if(T.spool==null&&S.N>.95*topN(d))T.spool=el;if(el>9){finishTest()}return}
 if(T.ph===1){S.thr=0;testMsg('Idle hold…');if(el>2){T.ph=2;T.t0=T.t;T.target=cycle(d,topN(d),Math.min(d.tit,limEff(d)*.97),false,fc,S.gear).thrust*(1-DMG[stage()])}}
 else if(T.ph===2){S.thr=1;testMsg('Full power — timing spool-up…');rec();if(T.spool==null&&o.thrust>=.95*T.target)T.spool=el;
  if(el>Math.max(5,(T.spool||0)+2.5)||el>40){T.sfcMax=o.fuel/Math.max(1,o.thrust)*1e6;T.ph=3;T.t0=T.t}}
 else if(T.ph===3){S.thr=1-.7*clamp(el/6);testMsg('Economy sweep…');rec();if(el>6.5){T.ph=d.ab?4:5;T.t0=T.t}}
 else if(T.ph===4){S.thr=1;if(!S.ab&&S.N>.88){S.ab=true;sync()}testMsg('Afterburner…');if(o.abOn&&o.thrust>T.wet)T.wet=o.thrust;if(el>6){S.ab=false;sync();T.ph=5}}
 else finishTest();
}
function endTest(msg){if(!test)return;const c=test.contract;test=null;$('testBadge').hidden=true;S.ab=false;(c?$('certMsg'):$('dynoMsg')).textContent=msg;sync()}
function finishTest(){const T=test;S.thr=d.type==='turboshaft'?1:.15;S.ab=false;if(d.type==='turboshaft')S.coll=.4;
 const res={dry:T.dry,wet:T.wet,sfc:T.sfcMax,best:isFinite(T.best)?T.best:null,spool:T.spool,shp:T.shp};
 const r={name:d.name||'Custom engine',type:d.type,cond:condLabel(),date:new Date().toLocaleString(),...res};
 runs.push(r);if(runs.length>60)runs.shift();store.set('ggf-runs',runs);updateRecords(r);
 if(T.contract){const ev=evalContract(T.contract,res);const c=T.contract;
  const prev=stars[c.id]||0;if(ev.stars>prev){stars[c.id]=ev.stars;store.set('ggf-stars',stars)}
  test=null;$('testBadge').hidden=true;if(ev.stars){goal('cert');if(Object.values(stars).reduce((a,b)=>a+b,0)>=10)goal('stars10')}
  $('certMsg').textContent=ev.stars?`${c.name}: certified ${'★'.repeat(ev.stars)}${ev.stars>prev?' — new best!':''}`:`${c.name}: failed — ${ev.fails.join(', ')}`;
  renderContracts();renderStars()}
 else{test=null;$('testBadge').hidden=true;$('dynoMsg').textContent='Run complete';
  $('dynoRes').innerHTML=specHTML([['Max thrust (dry)',(res.dry/1e3).toFixed(1)+' kN'],['Afterburner',res.wet?(res.wet/1e3).toFixed(1)+' kN':'–'],['TSFC at max',res.sfc?res.sfc.toFixed(1)+' g/kN·s':'–'],['Best TSFC',res.best?res.best.toFixed(1)+' g/kN·s':'–'],['Spool-up',res.spool!=null?res.spool.toFixed(1)+' s':'–'],['Shaft power',res.shp?Math.round(res.shp).toLocaleString()+' hp':'–']])}
 renderRuns();sync()}
const condLabel=()=>`${fc.h.toFixed(1)} km · M${fc.M.toFixed(2)}${fc.dT?` · ${fc.dT>0?'+':''}${fc.dT} °C`:''}`;

/* records (kept on this device) */
let records=store.get('ggf-records',{});
const RECS=[['thrust','Most thrust','kN',r=>Math.max(r.dry,r.wet||0)/1e3,1],['tw','Best thrust/weight','',r=>Math.max(r.dry,r.wet||0)/(weight(d)*9.81),1],['sfc','Lowest TSFC','g/kN·s',r=>r.sfc,-1],['spool','Quickest spool-up','s',r=>r.spool,-1],['shp','Most shaft power','hp',r=>r.shp,1],['speed','Fastest flight test','Mach',null,1]];
function updateRecords(r){RECS.forEach(([k,,,f,dir])=>{if(!f)return;const v=f(r);if(v==null||!isFinite(v)||v<=0)return;const cur=records[k];if(!cur||(dir>0?v>cur.v:v<cur.v))records[k]={v,name:r.name,date:r.date}});store.set('ggf-records',records);renderRecords&&renderRecords()}

/* contract evaluation */
let stars=store.get('ggf-stars',{}),runs=store.get('ggf-runs',[]);
const REQ={thrust:['Dry thrust','≥',v=>(v/1e3).toFixed(1)+' kN',r=>r.dry],wet:['Reheat thrust','≥',v=>(v/1e3).toFixed(1)+' kN',r=>r.wet],sfc:['TSFC at max','≤',v=>v==null?'–':v.toFixed(1)+' g/kN·s',r=>r.sfc],
 weight:['Weight','≤',v=>Math.round(v).toLocaleString()+' kg',()=>weight(d)],cost:['Build cost','≤',v=>money(v),()=>cost(d)],shp:['Shaft power','≥',v=>Math.round(v).toLocaleString()+' hp',r=>r.shp],
 spool:['Spool-up','≤',v=>v==null?'–':v.toFixed(1)+' s',r=>r.spool],bleed:['Cabin bleed','≥',v=>v.toFixed(1)+' %',()=>d.bleed]};
function evalContract(c,res){const rows=[],fails=[];let mn=Infinity;
 if(c.req.types){const ok=c.req.types.includes(d.type);rows.push(['Engine type',c.req.types.map(t=>TYPES[t]).join('/'),TYPES[d.type],ok]);if(!ok)fails.push('wrong engine type')}
 for(const k in REQ){if(c.req[k]==null)continue;const [lab,op,f,get]=REQ[k],req=c.req[k],v=get(res);let ok=false,mg=-1;
  if(v!=null&&isFinite(v)){mg=op==='≥'?(v-req)/req:(req-v)/req;ok=mg>=0}
  if(k!=='bleed')mn=Math.min(mn,mg);rows.push([lab,op+' '+f(req),v==null?'–':f(v),ok]);if(!ok)fails.push(lab.toLowerCase())}
 if(c.req.rev){rows.push(['Thrust reverser','fitted',d.rev?'fitted':'none',d.rev]);if(!d.rev)fails.push('no reverser')}
 const st=fails.length?0:mn>=.15?3:mn>=.05?2:1;return {rows,fails,stars:st}}
function predict(c){const o=perfMax(d,c.fc,false,S.gear),w=d.ab&&!ram(d.type)?perfMax(d,c.fc,true,S.gear).thrust:0;return {dry:o.thrust,wet:w,sfc:o.thrust>1?o.fuel/o.thrust*1e6:null,spool:ram(d.type)?null:predSpool(d,c.fc),shp:o.shp}}
