const $=id=>document.getElementById(id),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ================= DATA ================= */
const MATS={steel:{n:'Steel alloy',lim:1250,w:1.15,c:1},nickel:{n:'Nickel superalloy',lim:1500,w:1,c:1.6},sx:{n:'Single-crystal nickel',lim:1750,w:.97,c:2.6},cmc:{n:'Ceramic matrix',lim:2000,w:.82,c:4}};
const ROTORS={al:{n:'Aluminium alloy',lim:1.05,w:.9,c:.85},ti:{n:'Titanium alloy',lim:1.12,w:1,c:1},ni:{n:'Nickel disc',lim:1.2,w:1.12,c:1.3}};
const TYPES={turbojet:'Turbojet',turbofan:'Turbofan',turboprop:'Turboprop',turboshaft:'Turboshaft',ramjet:'Ramjet',scramjet:'Scramjet'};
const TYPEDESC={turbojet:'Pure jet. Simple, loud and fast.',turbofan:'Bypass fan. Low ratio for fighters, high for airliners.',turboprop:'Drives a propeller through a gearbox, with pitch gears.',turboshaft:'Drives a helicopter rotor, held at speed by a governor.',ramjet:'No moving parts. Needs supersonic air to light.',scramjet:'Burns hydrogen in supersonic air. Mach 4.5 and up.'};
const GEARS=[{x:.75,e:.84},{x:.85,e:.81},{x:.92,e:.77},{x:.96,e:.71}];
const AF0={cat:'fighter',S:30,sweep:40,AR:3.2,taper:.3,wpos:.5,L:15,FD:1.5,fuel:3000,mat:'al',eng:1,mount:'body',wingPos:'mid',ttail:false,payload:600,tail:'tail',tailA:20,tailSweep:40,fins:1,finA:16,cant:0};
const DEF={name:'Custom engine',notes:'',type:'turbojet',D:.45,opr:6,tit:1150,bpr:0,fpr:0,prop:2.5,mat:'steel',noz:'conv',ab:false,spools:1,vigv:false,rev:false,cool:0,bleed:0,inlet:'pitot',
 stages:0,ec:.88,dpb:5,tstages:0,et:.9,throat:1,abFuel:28,abOpen:40,rotorMat:'ti',rotorMass:1,idle:.6,map:[0,.25,.5,.75,1],fadecFit:true,chevrons:false,tvc:'none',af:{...AF0}};
const P=o=>({...DEF,...o});
const PRESETS=[
 P({name:'Trainer jet',type:'turbojet',D:.45,opr:6,tit:1150,mat:'steel'}),
 P({name:'1950s turbojet',type:'turbojet',D:.9,opr:5,tit:1100,mat:'steel',ec:.82,et:.86,rotorMat:'al',rotorMass:1.3}),
 P({name:'Hot rod',type:'turbojet',D:.6,opr:9,tit:1450,mat:'nickel',ab:true,noz:'cd',abFuel:26,abOpen:38,cool:6,rotorMat:'ni',rotorMass:.75,map:[0,.35,.65,.9,1.08]}),
 P({name:'Bizjet cruiser',type:'turbofan',D:.9,opr:22,tit:1450,bpr:4.5,mat:'nickel',spools:2,vigv:true,rev:true,bleed:3,cool:4}),
 P({name:'Strike fighter',type:'turbofan',D:.85,opr:26,tit:1700,bpr:.4,mat:'sx',noz:'cd',ab:true,abFuel:26,abOpen:38,spools:2,vigv:true,inlet:'ramp',cool:8,rotorMat:'ni'}),
 P({name:'Interceptor',type:'turbojet',D:1.0,opr:8,tit:1600,mat:'sx',noz:'cd',ab:true,abFuel:21,abOpen:28,inlet:'ramp',cool:6,spools:2,rotorMat:'ni'}),
 P({name:'Widebody fan',type:'turbofan',D:2.9,opr:42,tit:1650,bpr:10,mat:'sx',spools:2,vigv:true,rev:true,bleed:2,cool:10}),
 P({name:'Cargo lifter',type:'turbofan',D:3.3,opr:46,tit:1850,bpr:12,mat:'cmc',spools:3,vigv:true,rev:true,bleed:2,cool:8}),
 P({name:'Commuter prop',type:'turboprop',D:.2,opr:9,tit:1300,prop:2.6,mat:'nickel',vigv:true}),
 P({name:'Rescue helicopter',type:'turboshaft',D:.18,opr:12,tit:1400,mat:'nickel',vigv:true,spools:2,cool:4}),
 P({name:'Micro drone jet',type:'turbojet',D:.11,opr:3.5,tit:1100,mat:'steel',rotorMass:.8}),
 P({name:'Ramjet missile',type:'ramjet',D:.5,mat:'nickel',noz:'cd',inlet:'ramp'}),
 P({name:'Scramjet demonstrator',type:'scramjet',D:.4,mat:'cmc',noz:'cd',cool:10})];
const SL_={h:0,M:0,dT:0};
const CONTRACTS=[
 {id:'trainer',name:'Flight school trainer',client:'Ruahine Flying School',brief:'Cheap, tough and simple to keep running.',fc:SL_,req:{thrust:12e3,weight:330,cost:950}},
 {id:'drone',name:'Target drone',client:'Range services',brief:'A disposable target. Light and dirt cheap.',fc:SL_,req:{thrust:900,weight:25,cost:70}},
 {id:'topdress',name:'Topdressing plane',client:'Rural aviation operator',brief:'Haul fertiliser off short farm strips on a hot day.',fc:{h:0,M:0,dT:25},req:{types:['turboprop'],shp:700,weight:300,cost:900}},
 {id:'rescue',name:'Mountain rescue helicopter',client:'Air ambulance trust',brief:'Hover at 3 km on a hot day with a full crew.',fc:{h:3,M:0,dT:25},req:{types:['turboshaft'],shp:1200,weight:260}},
 {id:'bizjet',name:'Business jet cruise',client:'Corporate jet maker',brief:'Frugal at 12 km and Mach 0.8, with bleed air for the cabin.',fc:{h:12,M:.8,dT:0},req:{types:['turbofan'],thrust:8e3,sfc:19,bleed:3}},
 {id:'hothigh',name:'Hot and high regional',client:'Regional airline',brief:'Full power from a 2 km high airfield at 40 °C. Needs a reverser.',fc:{h:2,M:0,dT:25},req:{thrust:90e3,sfc:11,weight:3500,rev:true}},
 {id:'arctic',name:'Arctic patrol',client:'Polar survey',brief:'Big shaft power and quick response at −40 °C.',fc:{h:0,M:0,dT:-55},req:{types:['turboprop'],shp:3000,spool:8}},
 {id:'widebody',name:'Widebody launch',client:'Long-haul airline',brief:'Big and frugal. Reverser and cabin bleed required.',fc:SL_,req:{thrust:380e3,sfc:8.5,rev:true,bleed:2,spool:14}},
 {id:'intercept',name:'Interceptor',client:'Air force',brief:'Huge reheat thrust at 11 km and Mach 1.6.',fc:{h:11,M:1.6,dT:0},req:{wet:70e3,weight:1800}},
 {id:'supercruise',name:'Supercruise',client:'Air force',brief:'Mach 1.5 at 11 km without lighting the afterburner.',fc:{h:11,M:1.5,dT:0},req:{thrust:45e3,weight:2000}},
 {id:'missile',name:'Ramjet missile',client:'Defence research',brief:'Sustain Mach 3 at 10 km.',fc:{h:10,M:3,dT:0},req:{types:['ramjet'],thrust:18e3,weight:150}},
 {id:'hyper',name:'Hypersonic demonstrator',client:'Space agency',brief:'Real thrust at Mach 6 and 20 km.',fc:{h:20,M:6,dT:0},req:{types:['scramjet'],thrust:5e3,weight:300}},
 {id:'lifter',name:'Heavy airlifter',client:'Cargo airline',brief:'Raw thrust on a budget. Reverser required.',fc:SL_,req:{thrust:450e3,cost:36000,sfc:9,rev:true}},
 {id:'miser',name:'Fuel miser',client:'Green aviation fund',brief:'The lowest fuel burn money can buy.',fc:SL_,req:{thrust:150e3,sfc:6.8}}];
const FCP=[['Ground stand',{h:0,M:0}],['Climb 5 km M0.5',{h:5,M:.5}],['Cruise 11 km M0.8',{h:11,M:.8}],['Supersonic 11 km M1.6',{h:11,M:1.6}],['Ramjet 10 km M3',{h:10,M:3}],['Hypersonic 20 km M6',{h:20,M:6}]];

/* ================= PHYSICS ================= */
const ram=t=>t==='ramjet'||t==='scramjet',shaftT=t=>t==='turboprop'||t==='turboshaft';
function atmo(h,dT){const hm=h*1000;let Ts,p;if(hm<11000){Ts=288.15-.0065*hm;p=101325*Math.pow(Ts/288.15,5.2559)}else{Ts=216.65;p=22632*Math.exp(-(hm-11000)/6341.6)}const T=Math.max(150,Ts+dT);return{T,p,rho:p/(287*T),a:Math.sqrt(401.8*T)}}
function shockRec(M){if(M<=1)return 1;const g=1.4,M2=M*M;return Math.pow((g+1)*M2/((g-1)*M2+2),g/(g-1))*Math.pow((g+1)/(2*g*M2-(g-1)),1/(g-1))}
const inletRec=(d,M)=>M<=1?.98:d.inlet==='ramp'?.98*Math.max(.25,1-.075*Math.pow(M-1,1.35)):.98*shockRec(M);
const mdotD=d=>1.225*Math.PI*d.D*d.D/4*(120+40*Math.min(d.D,1));
const limEff=d=>MATS[d.mat].lim+(d.cool||0)*12;
const T3max=d=>900+(d.mat==='sx'||d.mat==='cmc'?80:0);
const minM=d=>d.type==='scramjet'?4.5:1.2;
// Compressor layout. The fan root of a turbofan and a final centrifugal stage (turboprops and turboshafts) take part of the pressure rise,
// so the axial core needs fewer stages: ~1.3 : 1 each (GE90 3+10 at OPR 42, F100 10 behind its fan, PT6 3 axial + 1 centrifugal).
const fanPRc=d=>d.type!=='turbofan'?1:d.bpr<1.5?(d.fpr>0?d.fpr:clamp(3.2-1.2*d.bpr,2,3.2)):1.4;
const centC=d=>d.type==='turboshaft'||d.type==='turboprop';
const autoStages=d=>{const pr=Math.max(1,d.opr/fanPRc(d)),c=centC(d)?1:0,rest=pr/(c?Math.min(4.5,pr):1);return Math.max(c?1:1,c+(rest>1.05?Math.ceil(Math.log(rest)/Math.log(1.3)):0))};
const nStages=d=>d.stages>0?d.stages:autoStages(d);
// equivalent pressure ratio per axial stage
const stagePR=d=>{const pr=Math.max(1,d.opr/fanPRc(d)),c=centC(d)?1:0,nAx=Math.max(0,nStages(d)-c);return Math.pow(Math.max(1,pr/(c?Math.min(4.5,pr):1)),1/Math.max(1,nAx))};
const rotorLim=d=>ROTORS[d.rotorMat].lim;
function surgeMargin(d,fc){if(ram(d.type))return 1;let s=.3+(d.spools>=2?.15:0)+(d.spools===3?.08:0)+(d.vigv?.1:0)-Math.max(0,d.opr-12)*.012*(d.spools===3?.3:d.spools===2?.45:1);
 s-=Math.max(0,stagePR(d)-1.35)*1.5;if(d.throat<1)s-=(1-d.throat)*.5;if(fc&&fc.M>1.5&&d.inlet!=='ramp')s-=(fc.M-1.5)*.12;return s}
const effC=(d,Nc)=>d.ec-(d.spools===1?Math.max(0,d.opr-16)*.004:0)-Math.max(0,.85-Nc)*(d.vigv?.04:.12)-Math.max(0,stagePR(d)-1.45)*.15;
const tau=d=>(.4+.55*Math.pow(mdotD(d),.25)+(shaftT(d.type)?.6*(d.type==='turboprop'?d.prop/2.5:.6):0))*(d.spools===3?.8:d.spools===2?.88:1)*d.rotorMass;
const AB_LINER=2250,AB_SAFE=2180;
const abNeed=(T7,egt)=>(Math.sqrt(T7/Math.max(egt,300))-1)*100;
function cycle(d,N,T4,ab,fc,gear=2,rev=false,nozA=null,sys=null){
 const cpa=1005,cpg=1150,LHV=43e6,at=atmo(fc.h,fc.dT),V0=fc.M*at.a,tr=1+.2*fc.M*fc.M,Tt2=at.T*tr,Pt2=at.p*Math.pow(tr,3.5)*inletRec(d,fc.M);
 const th=Tt2/288.15,dl=Pt2/101325,Nc=Math.max(.001,N/Math.sqrt(th)),Ncc=Math.min(Nc,1.15);
 const mt=mdotD(d)*Math.pow(Ncc,1.6)*dl/Math.sqrt(th)*(1-.3*((sys&&sys.ice)||0));
 const bpr=d.type==='turbofan'?d.bpr:0,mc=mt/(1+bpr),mtb=mc*(1-(d.bleed||0)/100-(sys&&sys.antiIce?.02:0)-(sys&&sys.bleedOpen?.05*sys.bleedOpen:0));
 const pr=1+(d.opr-1)*Math.pow(Ncc,2.5),ec=effC(d,Nc),T3=Tt2*(1+(Math.pow(pr,.2857)-1)/ec);
 T4=Math.max(T4,T3+30);
 const dTt=cpa*(T3-Tt2)*mc/(cpg*mtb),nT=d.tstages>0?d.tstages:Math.max(1,Math.ceil(dTt/280)),et=d.et-Math.max(0,(dTt/nT-280)/800);
 const T5=T4-dTt,T5s=T4-dTt/Math.max(.6,et);
 const thrA=nozA||d.throat||1;
 const P5r=(Pt2/at.p)*pr*(1-d.dpb/100)*Math.pow(Math.max(T5s,1)/T4,4.03),ne=d.noz==='cd'?.98:(P5r>1.85?.93:.97);
 let KE=P5r>1&&T5>0?cpg*T5*ne*(1-Math.pow(1/P5r,.248)):0;KE*=(1-(d.cool||0)*.006)*clamp(1+(1/thrA-1)*.12,.85,1.08)*(d.chevrons?.994:1);
 let fuel=mtb*cpg*(T4-T3)/(LHV*.98),Vc=Math.sqrt(2*KE),Vb=V0,shp=0,egt=T5,fpr=1,propT=0,Tb=Tt2,abOn=false,starve=false,abChoke=0,T7=0,abHot=false,abTrim=false;
 if(bpr>0){const av=Math.max(0,KE-.5*V0*V0);let bx=0;
  if(d.fpr>0){const wf=cpa*Tt2*(Math.pow(d.fpr,.2857)-1)/.88*Ncc*Ncc;let ex=mc*bpr*wf/(mtb*.9);if(ex>av*.97){starve=N>.8;ex=av*.97}bx=ex;
   const wfa=ex*mtb*.9/(mc*bpr);Vc=Math.sqrt(Math.max(0,2*(KE-ex)));Vb=Math.sqrt(V0*V0+2*wfa*.85);fpr=d.fpr}
  else{const e2=.82;let best=-1e18;for(let i=0;i<=24;i++){const ex=i/25*av,vc=Math.sqrt(Math.max(0,2*(KE-ex))),vb=Math.sqrt(V0*V0+2*e2*ex*mtb/(mc*bpr)),F=mtb*vc+mc*bpr*vb;if(F>best){best=F;bx=ex;Vc=vc;Vb=vb}}
   fpr=Math.pow(1+(Vb*Vb-V0*V0)/(2*cpa*Tt2),3.5)}
  egt=T5-bx/cpg;Tb=Tt2+(Vb*Vb-V0*V0)/(2*cpa*.9)}
 if(d.type==='turboprop'){const g=GEARS[gear],Pw=mtb*KE*g.x;Vc=Math.sqrt(2*KE*(1-g.x));const Ap=Math.PI*d.prop*d.prop/4,Ts=Math.cbrt(2*at.rho*Ap)*Math.pow(g.e*Pw,2/3);
  let ep=.85;if(fc.M>.55)ep*=clamp(1-((fc.M-.55)/.35)**2);propT=V0<1?Ts:(Pw>0?ep*Pw/(V0+ep*Pw/Math.max(Ts,1)):0);shp=Pw/745.7;egt=T5-g.x*KE/cpg}
 if(d.type==='turboshaft'){const Pw=mtb*KE*.97;Vc=Math.sqrt(2*KE*.03);shp=Pw/745.7;egt=T5-.97*KE/cpg}
 if(ab&&d.ab&&!shaftT(d.type)){let abF=d.abFuel;if(sys&&sys.abLim){const cap=Math.max(0,(AB_SAFE-egt)*cpg/(LHV*.9)*1000);if(abF>cap){abF=cap;abTrim=true}}T7=Math.min(2400,egt+abF/1000*LHV*.9/cpg);if(T7>egt+20){abOn=true;abHot=T7>AB_LINER;const need=abNeed(T7,egt),open=nozA?d.abOpen*nozA:d.abOpen;abChoke=Math.max(0,need-open-8);
   const k=(d.noz==='cd'?1.04:1)*(1-Math.max(0,open-need-15)*.004)*(1-abChoke*.006);fuel+=mtb*abF/1000;Vc=Vc*Math.sqrt(T7/Math.max(egt,300))*k;
   if(bpr>0&&bpr<1.5){fuel+=mc*bpr*abF/1000;const Tb7=Math.min(2400,Tb+abF/1000*LHV*.9/1100);Vb=Math.max(V0,Vb)*Math.sqrt(Tb7/Tb)*k}}}
 let gross=mtb*Vc+mc*bpr*Vb+propT;
 if(rev&&d.rev)gross=bpr>0?mtb*Vc-.45*mc*bpr*Vb:-.4*mtb*Vc;
 return {thrust:gross-mt*V0,gross,fuel,mdot:mt,mc,pr,T3,T4,egt,Vj:Vc,Vb,shp,fpr,V0,Tt2,dl,abOn,Nc,starve,abChoke,T7,abHot,abTrim,dTt,nT,et,P3:Pt2*pr,bpr}}
function ramCycle(d,fc,thr,lit){const at=atmo(fc.h,fc.dT),M=fc.M,V0=M*at.a,A=Math.PI*d.D*d.D/4,m=at.rho*V0*A,tr=1+.2*M*M,Tt=at.T*tr,scr=d.type==='scramjet';
 const rec=scr?.275:inletRec(d,M)*(1-d.dpb/100*2),Pr=Math.pow(tr,3.5)*rec,Tmax=Math.max(limEff(d)+(scr?600:450),Tt);
 const T4=lit?Tt+(Tmax-Tt)*thr:Tt,ne=d.noz==='cd'?.96:.9,KE=Pr>1?1150*T4*ne*(1-Math.pow(1/Pr,.248)):0,V=Math.sqrt(2*KE);
 return {thrust:M>0?m*(V-V0):0,fuel:lit?m*1150*(T4-Tt)/((scr?120e6:43e6)*.92):0,mdot:m,mc:m,pr:Pr,T4,T3:Tt,egt:T4,Vj:V,V0,Tt2:Tt,shp:0,lim:Tmax,abOn:lit,dl:1}}
const T4cap=d=>Math.min(d.tit,limEff(d)*.97);
const topN=d=>Math.min(d.map[4]>1?d.map[4]:1,d.fadecFit?rotorLim(d)-.01:9);
function perfMax(d,fc,ab,gear=2){if(ram(d.type))return ramCycle(d,fc,1,fc.M>=minM(d));return cycle(d,Math.max(1,topN(d)),T4cap(d),ab,fc,gear)}
const shaftKW=d=>shaftT(d.type)?cycle(d,1,T4cap(d),false,SL_,2).shp*.7457:0;
function weight(d){const md=mdotD(d),t=d.type;if(ram(t))return (40+220*d.D*d.D)*(d.inlet==='ramp'&&t==='ramjet'?1.15:1)*MATS[d.mat].w*(1+d.cool*.004);
 const mc=md/(1+(t==='turbofan'?d.bpr:0)),sr=nStages(d)/autoStages(d);let w=9*Math.pow(mc,.9)*(1+d.opr/20)*MATS[d.mat].w*(.75+.25*sr)*(.9+.1*d.rotorMass)*ROTORS[d.rotorMat].w;
 if(t==='turbofan')w+=300*Math.pow(d.D,2.5)*Math.min(1,d.bpr/3+.3)*(d.fpr>2.5?1.15:1);if(t==='turboprop')w+=25*d.prop*d.prop+.12*shaftKW(d);if(t==='turboshaft')w+=.08*shaftKW(d);
 if(d.tstages>0)w*=1+(d.tstages-2)*.03;
 return w*(1+(d.tvc==='pitch'?.05:d.tvc==='3d'?.07:0)+(d.chevrons?.01:0)+(d.ab?.25:0)+(d.noz==='cd'?.08:0)+(d.spools===2?.06:d.spools===3?.12:0)+(d.vigv?.03:0)+(d.rev?.1:0)+(d.inlet==='ramp'?.08:0)+d.cool*.004)}
function cost(d){const md=mdotD(d),t=d.type,M=MATS[d.mat];let c;
 if(ram(t))c=(30+150*d.D*d.D)*M.c*(t==='scramjet'?2.5:1);
 else{const mc=md/(1+(t==='turbofan'?d.bpr:0));c=40*Math.pow(mc,.85)*(1+d.opr/25)*M.c*ROTORS[d.rotorMat].c*(1+(1-d.rotorMass)*.6)*(1+Math.max(0,d.ec-.88)*8+Math.max(0,d.et-.9)*6);
  if(t==='turbofan')c+=350*Math.pow(d.D,2.2);if(t==='turboprop')c+=60*d.prop*d.prop+.15*shaftKW(d);if(t==='turboshaft')c+=.12*shaftKW(d)}
 return c*(1+(d.tvc==='pitch'?.1:d.tvc==='3d'?.15:0)+(d.chevrons?.02:0)+(d.ab?.25:0)+(d.noz==='cd'?.08:0)+(d.spools===2?.18:d.spools===3?.35:0)+(d.vigv?.06:0)+(d.rev?.1:0)+(d.inlet==='ramp'?.12:0)+d.cool*.012+(d.fadecFit?.04:0))}
const money=k=>k>=1000?'$'+(k/1000).toFixed(k>=10000?1:2)+'M':'$'+Math.round(k)+'k';
function predSpool(d,fc){const a=clamp(surgeMargin(d,fc)-.04,.03,.35);return 3*tau(d)*Math.sqrt(.35/a)*.75}
const mapAt=(d,t)=>{const m=d.map,i=Math.min(3,Math.floor(t*4)),f=t*4-i;return m[i]+(m[i+1]-m[i])*f};

/* noise at 100 m (simplified Lighthill-style jet law + fan tone term) and emissions */
const dbAdd=(...l)=>10*Math.log10(l.reduce((a,v)=>a+Math.pow(10,v/10),0));
function noiseDB(d,o,lit){if(!o||!o.mdot)return {total:40,jet:0,fan:0};const isR=ram(d.type),Dn=Math.max(.05,(isR?d.D:d.D/Math.sqrt(1+(d.type==='turbofan'?d.bpr:0)))*.75),A=Math.PI*Dn*Dn/4,Vj=lit?Math.max(1,o.Vj||0):1;
 const jet=lit?98+10*Math.log10(A)+60*Math.log10(Vj/340)-(d.chevrons?3:0)+(o.abOn?3:0):0;const Ab=Math.PI*d.D*d.D/4-A,byp=o.Vb>(o.V0||0)+20&&d.type==='turbofan'?96+10*Math.log10(Math.max(.01,Ab))+60*Math.log10((o.Vb)/340)-(d.chevrons?2:0):0;
 const tipM=(o.Nc||0)*450/340,fan=isR?0:70+10*Math.log10(Math.max(.1,o.mdot))+(tipM>1?18*(tipM-1)*4:0)+(d.type==='turboprop'?8:0)+(d.type==='turboshaft'?2:0);
 const parts=[jet,byp,fan].filter(v=>v>0);return {total:parts.length?dbAdd(...parts):40,jet:Math.max(jet,byp),fan}}
function emissions(o){if(!o||!o.fuel)return {nox:0,co2:0,ei:0};const P3=(o.P3||101325)/1e6,ei=32*Math.pow(P3/2.76,.4)*Math.exp(((o.T3||300)-826)/194);return {ei,nox:ei*o.fuel,co2:3.16*o.fuel}}
