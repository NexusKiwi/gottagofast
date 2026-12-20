
/* ================= SOUND =================
   Built from the sources a real engine makes, mixed on three buses so the tones aren't buried:
   - jet bus: two-scale jet mixing noise (Strouhal-pitched), core rumble, afterburner roar + crackle.
     A dynamic notch carves space around the fan tones (like a mix engineer's ducking).
   - tone bus: fan blade-pass tone with harmonics and "haystack" noise, buzz-saw engine orders,
     HP compressor whine with stage-interaction beating, LP turbine whistle, prop/rotor drone.
   - mech bus: starter, ignitors, APU, fuel pump, reverser hydraulics, fire bell, events.
   Directivity: fan tones and buzz-saw radiate forward; jet roar radiates aft. The 3D camera angle
   sets the balance, just like walking from the front of an engine to behind it.
   Optional recordings: clips in sounds/ listed in sounds/manifest.json ({file, role, refN, gain}); sources in sounds/CREDITS.md. */
let ac=null,A=null,snd=false,tickT=0,bellT=0,prevAudio={};
function initAudio(){if(ac)return;try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 const sr=ac.sampleRate,mkBuf=kind=>{const len=sr*4,b=ac.createBuffer(1,len,sr),c=b.getChannelData(0);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,br=0;
  for(let i=0;i<len;i++){const w=Math.random()*2-1;if(kind==='white'){c[i]=w;continue}if(kind==='brown'){br=(br+.02*w)/1.02;c[i]=br*3.5;continue}
   b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;c[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}
  const f=2048;for(let i=0;i<f;i++){const k=i/f;c[len-f+i]=c[len-f+i]*(1-k)+c[i]*k}return b};
 A={white:mkBuf('white'),pink:mkBuf('pink'),brown:mkBuf('brown')};
 const F=(type,f,Q,gain)=>{const n=ac.createBiquadFilter();n.type=type;n.frequency.value=f;if(Q!=null)n.Q.value=Q;if(gain!=null)n.gain.value=gain;return n},G=(v=0)=>{const g=ac.createGain();g.gain.value=v;return g};
 const loop=buf=>{const s=ac.createBufferSource();s.buffer=buf;s.loop=true;s.start(0,Math.random()*3);return s};
 const chain=(...n)=>{for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1]};
 const pw=h=>{const re=new Float32Array(h.length+1),im=new Float32Array(h.length+1);h.forEach((v,i)=>im[i+1]=v);return ac.createPeriodicWave(re,im)};
 const osc=(wave,f)=>{const o=ac.createOscillator();if(typeof wave==='string')o.type=wave;else o.setPeriodicWave(wave);o.frequency.value=f;o.start();return o};
 A.out=ac.createDynamicsCompressor();A.out.threshold.value=-14;A.out.knee.value=8;A.out.ratio.value=6;A.out.attack.value=.004;A.out.release.value=.18;A.out.connect(ac.destination);
 A.master=G(0);A.master.connect(A.out);
 const len=sr*2.6,ir=ac.createBuffer(2,len,sr);for(let ch=0;ch<2;ch++){const c=ir.getChannelData(ch);for(let i=0;i<len;i++){const t=i/sr;c[i]=(Math.random()*2-1)*Math.pow(1-t/2.6,3.4)*(t<.025?.15:1)*((i%Math.round(sr*(.043+ch*.006)))<50?2.6:1)}}
 A.conv=ac.createConvolver();A.conv.buffer=ir;A.wet=G(.24);chain(A.master,A.conv,A.wet,A.out);
 const shaper=ac.createWaveShaper(),cv=new Float32Array(2048);for(let i=0;i<2048;i++){const x=i/1024-1;cv[i]=Math.tanh(1.8*x)}shaper.curve=cv;
 A.jetBus=G(1);A.notch1=F('peaking',1000,4,0);A.notch2=F('peaking',3000,3,0);chain(A.jetBus,A.notch1,A.notch2,shaper,A.master);
 A.toneBus=G(1);A.toneLP=F('lowpass',14000,.7);A.tonePan=ac.createStereoPanner?ac.createStereoPanner():G(1);chain(A.toneBus,A.toneLP,A.tonePan,A.master);
 A.mechBus=G(1);A.mechBus.connect(A.master);
 A.lsF=F('bandpass',200,.5);A.lsG=G();chain(loop(A.pink),A.lsF,A.lsG,A.jetBus);
 A.fsF=F('bandpass',900,.9);A.fsG=G();chain(loop(A.pink),A.fsF,A.fsG,A.jetBus);
 A.tearF=F('highpass',3000,.7);A.tearG=G();chain(loop(A.white),A.tearF,A.tearG,A.jetBus);
 A.rumF=F('lowpass',120,.8);A.rumG=G();chain(loop(A.brown),A.rumF,A.rumG,A.jetBus);
 A.abF=F('lowpass',300,.7);A.abG=G();chain(loop(A.brown),A.abF,A.abG,A.jetBus);
 A.abHiF=F('bandpass',700,.6);A.abHiG=G();chain(loop(A.pink),A.abHiF,A.abHiG,A.jetBus);
 A.flutF=F('lowpass',6,.5);A.flutG=G(0);chain(loop(A.white),A.flutF,A.flutG,A.lsG.gain);
 A.fan=osc(pw([1,.55,.3,.16,.08]),200);A.fanG=G();chain(A.fan,A.fanG,A.toneBus);
 A.fanJit=osc('sine',3.1);A.fanJitG=G(4);chain(A.fanJit,A.fanJitG,A.fan.detune);
 A.hayF=F('bandpass',200,28);A.hayG=G();chain(loop(A.white),A.hayF,A.hayG,A.toneBus);
 const eo=[];for(let n=1;n<=48;n++)eo.push((.25+Math.random()*.75)/Math.pow(n,.55)*(n<4?.3:1));
 A.buzz=osc(pw(eo),40);A.buzzHP=F('highpass',260,.7);A.buzzPk=F('peaking',900,1,6);A.buzzG=G();chain(A.buzz,A.buzzHP,A.buzzPk,A.buzzG,A.toneBus);
 A.comp=osc(pw([1,.25,.1]),3000);A.compG=G();chain(A.comp,A.compG,A.toneBus);
 A.comp2=osc('sine',3300);A.comp2G=G();chain(A.comp2,A.comp2G,A.toneBus);
 A.turb=osc(pw([1,.4]),6000);A.turbG=G();chain(A.turb,A.turbG,A.toneBus);
 A.prop=osc(pw([1,.8,.6,.45,.32,.22,.15,.1,.07]),100);A.propF=F('lowpass',1200,.7);A.propG=G();chain(A.prop,A.propF,A.propG,A.toneBus);
 A.lfo=osc('sine',20);A.lfoG=G(0);chain(A.lfo,A.lfoG,A.propG.gain);
 A.gbox=osc('triangle',900);A.gboxG=G();chain(A.gbox,A.gboxG,A.toneBus);
 A.st=osc('sawtooth',300);A.stF=F('bandpass',2400,1.2);A.stG=G();chain(A.st,A.stF,A.stG,A.mechBus);
 A.airF=F('bandpass',1600,.8);A.airG=G();chain(loop(A.pink),A.airF,A.airG,A.mechBus);
 A.apu=osc(pw([1,.4,.2,.1]),380);A.apuG=G();chain(A.apu,A.apuG,A.mechBus);A.apuNF=F('bandpass',2200,.8);A.apuNG=G();chain(loop(A.pink),A.apuNF,A.apuNG,A.mechBus);
 A.pump=osc('triangle',140);A.pumpG=G();chain(A.pump,A.pumpG,A.mechBus);
 A.hyd=osc('sawtooth',520);A.hydF=F('bandpass',1200,3);A.hydG=G();chain(A.hyd,A.hydF,A.hydG,A.mechBus);
 A.grind=osc('sawtooth',61);A.grindF=F('bandpass',1800,2);A.grindG=G();chain(A.grind,A.grindF,A.grindG,A.mechBus);
 A.F=F;A.G=G;
 startEngineSynth();loadRecordings();
}
/* ---- physical engine synthesiser (runs on the audio thread) ----
   Buzz-saw: one revolution of uneven blade shocks (strength and spacing vary blade to blade), summed as shaft orders.
   Blade tones: carriers with random amplitude and phase modulation, which smears them into the "haystacks" real engines make.
   Jet roar: 20 half-octave bands shaped to the large-scale (aft) and fine-scale (sideline) jet noise spectra, each breathing on its own.
   Afterburner: low roar with flame flicker and crackle (random shock pulses). Ground reflection: a slowly drifting delayed copy. */
function engineWorkletSrc(){
 class Eng extends AudioWorkletProcessor{
  constructor(o){super();const P=(o&&o.processorOptions)||{};this.sr=sampleRate;
   this.p=Object.assign({stF:0,stL:0,on:0,f1:0,nb:22,fanL:0,hay:.7,bz:0,f2:0,compL:0,turbL:0,jl:0,bl:0,fL:200,fF:600,fB:150,combL:0,fComb:400,abL:0,fAB:120,crack:0,front:.5,rear:.5,gain:1},P.init||{});
   this.s=Object.assign({},this.p);this.port.onmessage=e=>Object.assign(this.p,e.data);
   let x=(P.seed||987654321)>>>0||1;this.rnd=()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/2147483648-1};
   // half-octave noise bank
   this.nB=20;this.fc=[];this.co=[];this.st=new Float64Array(this.nB*4);this.am=new Float64Array(this.nB);this.amA=[];this.g=new Float64Array(this.nB);
   for(let j=0;j<this.nB;j++){const f=25*Math.pow(2,j/2);this.fc.push(f);const w=2*Math.PI*Math.min(f,this.sr*.45)/this.sr,al=Math.sin(w)/(2*2.87),a0=1+al;this.co.push([al/a0,-al/a0,-2*Math.cos(w)/a0,(1-al)/a0]);this.amA.push(1-Math.exp(-2*Math.PI*Math.min(40,Math.max(1.2,f/45))/this.sr))}
   // tones: fan h1-4, HP compressor BPF + interaction tone, LP turbine
   this.T=[];for(let i=0;i<9;i++)this.T.push({ph:Math.random()*6.28,zr:0,zi:0,f:0,A:0});
   // buzz-saw orders
   this.K=72;this.cr=new Float64Array(this.K+1);this.ci=new Float64Array(this.K+1);this.er=new Float64Array(this.K+1);this.ei=new Float64Array(this.K+1);this.om=new Float64Array(this.K+1);this.nbB=0;this.th=0;this.bzAm=0;this.bzAm2=0;
   // crackle, combustion flicker, ground reflection
   this.ck=0;this.ckh=0;this.ckp=0;this.dl=new Float32Array(4096);this.dr=new Float32Array(4096);this.dw=0;this.gd=0;this.gdT=.5;this.fl=0;this.fl2=0;this.lastF1=0;this.lastF2=0}
  shocks(B){// Fourier series of a sawtooth train with uneven shocks: c_k = sum_i s_i e^{-ik th_i} / (i k)
   const s=[],th=[];for(let i=0;i<B;i++){s.push(1+.32*this.rnd()+.12*this.rnd());th.push((i+.1*this.rnd())/B*2*Math.PI)}
   let pw=0;for(let k=1;k<=this.K;k++){let re=0,im=0;for(let i=0;i<B;i++){re+=s[i]*Math.cos(k*th[i]);im-=s[i]*Math.sin(k*th[i])}
    // nonlinear propagation erodes the blade-passing harmonics and feeds the shaft orders below them
    const bp=k%B===0?.45:1,lo=1-Math.exp(-Math.pow(k/3.5,2)),w=bp*lo/k;this.cr[k]=im*w;this.ci[k]=-re*w;pw+=(re*re+im*im)*w*w}
   const nrm=1/Math.sqrt(pw/2+1e-9);for(let k=1;k<=this.K;k++){this.cr[k]*=nrm;this.ci[k]*=nrm}this.nbB=B}
  shape(u,lo,hi,w){const k=u<0?lo:hi;return -k*(Math.sqrt(1+(u/w)*(u/w))-1)*w}
  process(inp,out){const o=out[0],L=o[0],R=o[1]||o[0],n=L.length,sr=this.sr,p=this.p,s=this.s,rnd=this.rnd;
   const kS=1-Math.exp(-n/(sr*.05));for(const k in p)if(typeof p[k]==='number')s[k]+=(p[k]-s[k])*(k==='f1'||k==='f2'?Math.min(1,kS*2):kS);
   if(s.on<1e-4&&p.on===0){L.fill(0);if(R!==L)R.fill(0);return true}
   const B=Math.max(2,Math.round(p.nb));if(B!==this.nbB)this.shocks(B);
   // band gains from the target spectra (band power -> per-band gain for white input)
   const lg=Math.log10,rear=s.rear,front=s.front;
   for(let j=0;j<this.nB;j++){const f=this.fc[j];if(f>sr*.45){this.g[j]=0;continue}
    let P=0;const db=x=>Math.pow(10,x/10);
    if(s.jl>1e-4){P+=s.jl*((.08+1.5*rear*rear*rear)*db(this.shape(lg(f/s.fL),42,34,.22))+.55*db(this.shape(lg(f/s.fF),26,17,.32)))}
    if(s.bl>1e-4)P+=s.bl*.6*db(this.shape(lg(f/s.fB),26,18,.3));
    if(s.combL>1e-4)P+=s.combL*s.combL*.09*(.4+.6*rear)*db(this.shape(lg(f/s.fComb),30,30,.25));
    if(s.abL>1e-4)P+=s.abL*s.abL*.3*(.55+.8*rear)*(db(this.shape(lg(f/s.fAB),14,24,.3))+.35*db(this.shape(lg(f/(s.fAB*5)),10,22,.3)));
    this.g[j]=Math.sqrt(P*20/f)*7.2}
   // tone targets
   const T=this.T,f1a=this.lastF1,f1b=s.f1,f2b=s.f2,fanW=.1+1.1*Math.pow(front,1.5),bpf=B*f1b,hayBw=Math.max(3,.012*bpf)*(.5+s.hay);
   const tf=[[bpf,1],[2*bpf,.55],[3*bpf,.3],[4*bpf,.16]];
   tf.forEach(([f,a],i)=>{T[i].f=f;T[i].A=f<sr*.45?s.fanL*a*fanW*.1:0;T[i].bw=hayBw*(1+i*.4)});
   T[4].f=38*f2b;T[4].A=T[4].f<sr*.45?s.compL*(.5+.6*front)*.02:0;T[4].bw=Math.max(4,.006*T[4].f);
   T[5].f=41*f2b;T[5].A=T[5].f<sr*.45?s.compL*.45*(.5+.6*front)*.02:0;T[5].bw=Math.max(4,.008*T[5].f);
   T[6].f=64*f1b;T[6].A=T[6].f<sr*.45?s.turbL*(.3+.9*rear)*.03:0;T[6].bw=Math.max(3,.005*T[6].f);
   T[7].f=s.stF;T[7].A=s.stF>0&&s.stF<sr*.45?s.stL*.09:0;T[7].bw=Math.max(5,.01*s.stF);T[8].f=2*s.stF;T[8].A=2*s.stF<sr*.45?s.stL*.03:0;T[8].bw=Math.max(8,.015*s.stF);
   T.forEach(t=>{t.a=1-Math.exp(-2*Math.PI*t.bw/sr);t.nz=Math.sqrt(2/t.a)*.62;t.dph=2*Math.PI*t.f/sr});
   const kmax=Math.min(this.K,Math.floor(sr*.42/Math.max(1,f1b))),bzA=s.bz*(.05+1.3*front*front)*.14;
   for(let k=1;k<=this.K;k++){this.om[k]+=.06*(rnd()*6.9-this.om[k]);const m=Math.max(0,1+.5*this.om[k]);this.er[k]=this.cr[k]*m;this.ei[k]=this.ci[k]*m}
   const ckRate=s.crack/sr,dTh0=2*Math.PI*f1a/sr,dTh1=2*Math.PI*f1b/sr,gR=.42;
   for(let i=0;i<n;i++){const fr=i/n;let mono=0,side=0;
    this.fl+=.0009*(rnd()-this.fl);const flk=1+(s.abL>0?.5*s.abL*this.fl*30:0);
    // noise bank, stereo-decorrelated
    const w1=rnd(),w2=rnd(),inL=w1,inR=.72*w1+.69*w2;let jL=0,jR=0;
    for(let j=0;j<this.nB;j++){const g=this.g[j];if(g===0)continue;const c=this.co[j],q=j*4;
     let y=c[0]*inL+this.st[q];this.st[q]=-c[2]*y+this.st[q+1];this.st[q+1]=c[1]*inL-c[3]*y;
     let yr=c[0]*inR+this.st[q+2];this.st[q+2]=-c[2]*yr+this.st[q+3];this.st[q+3]=c[1]*inR-c[3]*yr;
     this.am[j]+=this.amA[j]*(rnd()-this.am[j]);const m=Math.max(0,1+.33*this.am[j]*Math.sqrt(2/this.amA[j])*.58)*(this.fc[j]<400?flk:1);jL+=g*m*y;jR+=g*m*yr}
    // crackle: sparse shock pulses
    if(rnd()*.5+.5<ckRate){this.ck+=(.4+Math.pow(rnd()*.5+.5,3)*2.2)*(rnd()>0?1:.6)}
    const ckv=this.ck;this.ck*=.86;const hp=ckv-this.ckp;this.ckp=ckv;this.ckh=.7*this.ckh+hp;side+=this.ckh*.045*(.2+rear);
    // blade tones with haystack modulation
    for(let k=0;k<9;k++){const t=T[k];if(t.A<1e-6)continue;t.ph+=t.dph;if(t.ph>6.283185307)t.ph-=6.283185307;
     t.zr+=t.a*(rnd()-t.zr);t.zi+=t.a*(rnd()-t.zi);const zr=t.zr*t.nz,zi=t.zi*t.nz,h=.55+.35*s.hay;mono+=t.A*((1-h*.4+h*zr)*Math.cos(t.ph)+h*zi*Math.sin(t.ph))}
    // buzz-saw: shaft orders of the shock pattern
    if(bzA>1e-5){this.th+=dTh0+(dTh1-dTh0)*fr;if(this.th>6.283185307)this.th-=6.283185307;const wr=Math.cos(this.th),wi=Math.sin(this.th);let zr=wr,zi=wi,acc=0;
     for(let k=1;k<=kmax;k++){const ed=k>kmax-4?(kmax-k+1)/5:1;acc+=(this.er[k]*zr-this.ei[k]*zi)*ed;const t2=zr*wr-zi*wi;zi=zr*wi+zi*wr;zr=t2}
     this.bzAm+=.00012*(rnd()-this.bzAm);this.bzAm2+=.002*(rnd()-this.bzAm2);mono+=acc*bzA*(1+this.bzAm*40+this.bzAm2*3)}
    // ground reflection: delayed copy with a slowly wandering path difference
    let l=(jL*.5+mono+side)*s.gain,r=(jR*.5+mono+side)*s.gain;
    if(i===0){this.gdT+=(rnd()*.02);this.gdT=Math.min(1,Math.max(0,this.gdT));}this.gd+=(this.gdT-this.gd)*2e-5;
    const dS=(2.2+2.6*this.gd)*sr/1000,dw=this.dw;this.dl[dw]=l;this.dr[dw]=r;
    const rp=(dw-dS+4096)%4096,i0=Math.floor(rp),fr2=rp-i0,i1=(i0+1)%4096,rp2=(dw-dS*1.13+4096)%4096,j0=Math.floor(rp2),fr3=rp2-j0,j1=(j0+1)%4096;
    l+=gR*(this.dl[i0]*(1-fr2)+this.dl[i1]*fr2);r+=gR*(this.dr[j0]*(1-fr3)+this.dr[j1]*fr3);this.dw=(dw+1)%4096;
    L[i]=l*s.on;R[i]=r*s.on}
   this.lastF1=f1b;this.lastF2=f2b;return true}}
 registerProcessor('eng',Eng)}
function startEngineSynth(){if(!ac.audioWorklet||A.engTried)return;A.engTried=true;
 const url=URL.createObjectURL(new Blob(['('+engineWorkletSrc.toString()+')()'],{type:'application/javascript'}));
 ac.audioWorklet.addModule(url).then(()=>{A.eng=new AudioWorkletNode(ac,'eng',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{seed:(Math.random()*4e9)>>>0}});A.engG=A.G(1);A.engHP=A.F('highpass',32,.6);A.engLP=A.F('lowpass',9000,.5);A.eng.connect(A.engHP).connect(A.engLP).connect(A.engG).connect(A.master)}).catch(()=>{A.eng=null})}
function burst(dur,type,f,vol,attack=.002,Q,bus){if(!ac||!snd)return;const t=ac.currentTime,s=ac.createBufferSource();s.buffer=Math.random()<.5?A.white:A.pink;const fl=A.F(type,f,Q),g=A.G(0);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.0005,t+dur);s.connect(fl).connect(g).connect(bus||A.master);s.start(t,Math.random()*3);s.stop(t+dur+.05)}
function ping(f,dur,vol,f2,type='sine',delay=0){if(!ac||!snd)return;const t=ac.currentTime+delay,o=ac.createOscillator(),g=A.G(0);o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.connect(g).connect(A.master);o.start(t);o.stop(t+dur+.02)}
function soundEvents(){for(const e of S.ev){
 if(e==='bang'){burst(1,'lowpass',420,1.6,.003);burst(.3,'bandpass',1400,.9,.002,.6);ping(150,.7,.55,32);setTimeout(()=>{burst(.6,'lowpass',380,1,.003);ping(120,.4,.3,40)},180)}
 if(e==='light'){burst(1.2,'lowpass',240,1.4,.1);burst(.6,'bandpass',650,.4,.05);ping(70,.8,.35,45)}
 if(e==='goal'){ping(880,.25,.12,null,'triangle');ping(1320,.35,.1,null,'triangle',.12)}
 if(e==='bird'){burst(.18,'lowpass',300,1.4,.002);for(let i=0;i<6;i++)setTimeout(()=>burst(.03,'highpass',2500+Math.random()*3000,.6,.001),60+i*45)}
 if(e==='bottle'){burst(2.2,'bandpass',900,1,.05,.5);burst(2.4,'lowpass',300,.6,.1)}
 if(e==='fire')bellT=0;
 if(e==='ab'){burst(.8,'lowpass',160,1.3,.02);ping(55,.6,.5,35)}
 if(e==='clunk'){burst(.12,'lowpass',500,.9,.002);ping(110,.15,.3,70,'square')}}S.ev.length=0}
function audio(dt){if(!ac)return;const t=ac.currentTime,o=S.out,isR=ram(d.type),on=snd?1:0,set=(p,v,tc=.08)=>p.setTargetAtTime(v,t,tc);
 const abNow=!!o.abOn&&S.lit;if(abNow&&!prevAudio.ab)S.ev.push('ab');if(prevAudio.rev!=null&&S.rev!==prevAudio.rev){S.ev.push('clunk');prevAudio.hydT=2.2}prevAudio.ab=abNow;prevAudio.rev=S.rev;
 soundEvents();set(A.master.gain,on*.9,.15);if(!snd)return;
 const N2=S.N,N1=S.N1,fan=d.type==='turbofan',prop=d.type==='turboprop',shaft=d.type==='turboshaft',lit=S.lit,D=d.D,rear=S.camRear==null?.5:S.camRear,front=1-rear;
 const dc=D/Math.sqrt(1+(fan?d.bpr:0)),dn=Math.max(.06,dc*.6),Vj=lit?(o.Vj||0):0,Vb=fan&&lit?Math.max(0,(o.Vb||0)-(o.V0||0)):0;
 const rpm1=450/(Math.PI*D)*60*N1,rpm2=430/(Math.PI*Math.max(.08,dc*.75))*60*N2,size=clamp(Math.sqrt(D),.35,1.6);
 set(A.jetBus.gain,.5+.8*rear);set(A.toneBus.gain,1.35-.85*rear);set(A.toneLP.frequency,14000-9000*rear);if(A.tonePan.pan)set(A.tonePan.pan,(front-.5)*.3);
 const jl=clamp(Math.pow(Vj/650,3)*size,0,1.4),bl=clamp(Math.pow(Vb/320,2.2)*size*.6,0,.9),fPk=clamp(.2*Vj/dn,40,2400);
 set(A.lsF.frequency,clamp(fPk*.45,30,900));set(A.lsG.gain,(.55*jl+.32*bl)*1.1);set(A.flutG.gain,.25*jl);
 set(A.fsF.frequency,clamp(fPk*1.6,120,4000));set(A.fsG.gain,.3*jl+.12*bl);
 set(A.tearG.gain,.07*clamp((Vj-450)/500)*(o.abOn?1.8:1));
 set(A.rumF.frequency,60+80*S.fa);set(A.rumG.gain,lit?.22+.35*S.fa:0);
 const abl=abNow?(isR?.6+.4*S.fa:1):0;set(A.abG.gain,1.1*abl);set(A.abHiG.gain,.35*abl);set(A.abF.frequency,isR?420:300);
 const crack=abNow?(isR?20:38):Math.max(0,(Vj-720)/12);if(!A.eng&&Math.random()<crack*dt)burst(.01+Math.random()*.02,'highpass',1300+Math.random()*2800,(.25+Math.random()*.7)*(.5+rear),.001,null,A.jetBus);
 set(A.pumpG.gain,(S.fuel&&S.N>.05?.03+.03*N2:0));set(A.pump.frequency,110+80*N2);
 set(A.apu.frequency,120+420*S.apuN);set(A.apuG.gain,.05*S.apuN);set(A.apuNG.gain,.05*S.apuN);
 set(A.airG.gain,(S.starter&&needAir()&&airOK())?.07:0,.15);set(A.airF.frequency,1200+1000*clamp(N2/.3));
 prevAudio.hydT=Math.max(0,(prevAudio.hydT||0)-dt);set(A.hydG.gain,prevAudio.hydT>0?.05:0,.05);
 set(A.grindG.gain,S.bearing&&S.N>.05?.12*N2:0);set(A.grind.frequency,30+80*N2);
 if(S.fire){bellT-=dt;if(bellT<=0){bellT=.5;ping(1180,.4,.14,null,'triangle');ping(1580,.3,.08,null,'triangle',.02)}}
 if(isR){['fanG','hayG','buzzG','compG','comp2G','turbG','propG','gboxG','stG'].forEach(k=>set(A[k].gain,0));set(A.lfoG.gain,0);engSynth({f1:0,f2:0,fanL:0,bz:0,compL:0,turbL:0,jl,bl:0,fL:clamp(.12*Vj/dn,25,3000),fF:clamp(.35*Vj/dn,60,8000),combL:lit?.3+.4*S.fa:0,fComb:250,abL:abl,fAB:90,crack,front,rear});recordings(dt,{N:0,jl,abl,lit});return}
 const nf=fan?22:prop||shaft?14:18,bpf1=Math.min(rpm1/60*nf,9000),mask=1-.45*clamp(jl);
 set(A.fan.frequency,bpf1);set(A.fanG.gain,N1*(fan?.075:.045)*mask);set(A.hayF.frequency,Math.max(60,bpf1));set(A.hayG.gain,N1*(fan?.22:.12)*mask);
 const tipM=N1*450/340,bz=fan&&D>.7?clamp((tipM-1)*3.5)*(.1+.1*clamp(D/2)):fan?clamp((tipM-1)*3)*.04:0;
 set(A.buzz.frequency,Math.max(15,rpm1/60));set(A.buzzPk.frequency,500+900*N1);set(A.buzzG.gain,bz*(.6+.8*front));
 const bpf2=Math.min(rpm2/60*38,11000);set(A.comp.frequency,bpf2);set(A.comp2.frequency,Math.min(rpm2/60*41,12500));
 set(A.compG.gain,N2>.05?(.028+.03*N2)*mask:0);set(A.comp2G.gain,N2>.05?.012*N2*mask:0);
 set(A.turb.frequency,Math.min(rpm1/60*64,14000));set(A.turbG.gain,lit?.012*N1*(.4+rear):0);
 set(A.notch1.frequency,clamp(bpf1,80,9000));set(A.notch1.gain,-9*clamp(N1*1.2));set(A.notch2.frequency,clamp(500+900*N1,300,2500));set(A.notch2.gain,-6*clamp(bz*8));
 if(shaft){const pr=330*S.Np,bpfP=pr/60*4;set(A.prop.frequency,Math.max(5,bpfP*2));set(A.propG.gain,clamp(S.Np)*.34*(.5+.5*S.coll));set(A.lfo.frequency,Math.max(1,bpfP));set(A.lfoG.gain,.24*clamp(S.Np));set(A.gbox.frequency,Math.max(50,6000*S.Np));set(A.gboxG.gain,.008*S.Np)}
 else if(prop){const pr=1700*N1*(1-.04*(S.gear-2)),bpfP=pr/60*4;set(A.prop.frequency,Math.max(10,bpfP));set(A.propG.gain,clamp(N1*1.1)*.32*(.7+.15*S.gear));set(A.lfo.frequency,Math.max(1,pr/60));set(A.lfoG.gain,.08*N1);set(A.gbox.frequency,Math.max(50,Math.min(9000,rpm2/60*3)));set(A.gboxG.gain,.01*N1)}
 else{set(A.propG.gain,0);set(A.lfoG.gain,0);set(A.gboxG.gain,0)}
 set(A.st.frequency,250+3500*clamp(N2/.3));set(A.stG.gain,S.starter?(needAir()?.06:.09):0,.2);
 if(S.ign&&!S.lit&&!S.broken&&(S.starter||S.N>.05)){tickT-=dt;if(tickT<=0){tickT=.55;burst(.006,'highpass',3800,.8,.0005,null,A.mechBus);ping(2600,.03,.07)}}
 if(A.eng)engSynth({f1:rpm1/60,nb:nf,fanL:Math.pow(N1,1.4)*(fan?1:.6),hay:fc.h>0||fc.M>0?.25:.75,bz:fan?clamp((tipM-1)*3.5)*clamp((d.bpr-.3)/4,.15,1)*(D>.7?1:.5):0,f2:rpm2/60,compL:N2>.05?.35+.65*N2:0,turbL:lit?N1:0,
  jl,bl,fL:clamp(.15*Vj/dn,25,3000),fF:clamp(.5*Vj/dn,60,8000),fB:clamp(.25*Vb/(D*.12),60,4000),combL:lit?.25+.4*S.fa:0,fComb:clamp(380/size,150,900),abL:abl,fAB:clamp(.06*Vj/dn,40,300),crack,front,rear});
 recordings(dt,{N:N1,N2,jl,abl,lit,bz})}
// hand the noise and tone sources to the worklet and silence their node-graph stand-ins
function engSynth(q){if(!A.eng)return;const t=ac.currentTime;q.stF=S.starter?250+3500*clamp(S.N/.3):0;q.stL=S.starter?(needAir()?.8:1):0;['stG','lsG','fsG','tearG','rumG','abG','abHiG','fanG','hayG','buzzG','compG','comp2G','turbG'].forEach(k=>A[k].gain.setTargetAtTime(0,t,.05));
 q.on=1;q.gain=ENG_GAIN;A.lastQ=q;A.eng.port.postMessage(q)}
const ENG_GAIN=1;

/* optional recordings: sounds/manifest.json → {"clips":[{file, role:'idle'|'fan'|'core'|'buzzsaw'|'ab'|'start'|'apu'|'jet', refN:0.6, gain:1}]} */
let REC=[];
// each clip is re-entered at a random point every few seconds with an equal-power crossfade, so there is no loop to recognise
function recVoice(r,t,xf){const s=ac.createBufferSource();s.buffer=r.buf;s.loop=true;s.playbackRate.value=r.rate||1;const vg=A.G(0);s.connect(vg).connect(r.g);
 s.start(t,Math.random()*(r.buf.duration-1));vg.gain.setValueCurveAtTime(new Float32Array([0,.38,.71,.92,1]),t,xf);
 r.voices.forEach(o=>{try{o.vg.gain.cancelScheduledValues(t);o.vg.gain.setValueCurveAtTime(new Float32Array([1,.92,.71,.38,0]),t,xf)}catch(e){o.vg.gain.setTargetAtTime(0,t,xf/3)}try{o.s.stop(t+xf+.05)}catch(e){}});r.voices=[{s,vg}];r.next=t+xf+1.8+Math.random()*3.2}
function loadRecordings(){if(!window.fetch||location.protocol==='file:')return;fetch('sounds/manifest.json').then(r=>r.ok?r.json():null).then(m=>{if(!m||!Array.isArray(m.clips))return;
 m.clips.forEach(c=>fetch('sounds/'+c.file).then(r=>r.arrayBuffer()).then(b=>ac.decodeAudioData(b)).then(buf=>{const g=A.G(0);g.connect(c.role==='jet'||c.role==='ab'||c.role==='core'?A.jetBus:c.role==='start'||c.role==='apu'?A.mechBus:A.toneBus);
  const r={...c,buf,g,voices:[],next:0,rate:1,ph:Math.random()*99};recVoice(r,ac.currentTime+.05,.05);REC.push(r)}).catch(()=>{}))}).catch(()=>{})}
function recordings(dt,v){if(!REC.length)return;const t=ac.currentTime;REC.forEach(r=>{const ref=r.refN||.6,N=r.role==='core'?(v.N2||v.N):r.role==='apu'?S.apuN:v.N;let lv=0;
 if(r.role==='idle')lv=S.lit?clamp(1-Math.abs(N-ref)*3):0;else if(r.role==='fan'||r.role==='core')lv=clamp((N-.5)/.35);else if(r.role==='buzzsaw')lv=clamp((v.bz||0)*8);else if(r.role==='ab')lv=v.abl;else if(r.role==='jet')lv=clamp(v.jl);else if(r.role==='start')lv=S.starter?1:0;else if(r.role==='apu')lv=S.apuN;
 r.ph+=dt;const wob=1+.006*Math.sin(r.ph*.71)+.004*Math.sin(r.ph*1.93);
 r.g.gain.setTargetAtTime(lv*(r.gain||1)*(1+.08*Math.sin(r.ph*.37)),t,.1);r.rate=r.role!=='ab'&&r.role!=='jet'?clamp(N/ref,.5,1.8)*wob:1;
 r.voices.forEach(o=>o.s.playbackRate.setTargetAtTime(r.rate,t,.1));if(t>=r.next&&lv>.001)recVoice(r,t+.02,.9)})}
