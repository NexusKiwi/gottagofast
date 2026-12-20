
/* ================= DRAWING: TEST CELL ================= */
const cv=$('cv');let x=cv.getContext('2d'),VH=400,thermal=false;
let bgC=null,bgKey='',tm=0,ph1=0,ph2=0,phP=0,parts=[],dust=[];
const DPR=()=>Math.min(2,window.devicePixelRatio||1);
function thermCol(T){const t=clamp((T-250)/1500),h=(1-t)*240;return `hsla(${h},90%,${45+10*t}%,.8)`}
function heat(T,a){const t=clamp((T-650)/1500);return `rgba(${Math.round(90+165*Math.min(1,t*2))},${Math.round(18+237*Math.max(0,t-.3)/.7)},${Math.round(12+243*Math.max(0,t-.75)/.25)},${a})`}
function buildBg(W,H){const c=document.createElement('canvas'),dp=DPR();c.width=W*dp;c.height=H*dp;const g=c.getContext('2d');g.scale(dp,dp);
 const fl=H*.82;let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 let gr=g.createLinearGradient(0,0,0,fl);gr.addColorStop(0,'#141615');gr.addColorStop(.55,'#24272500');gr.addColorStop(1,'#2c302d');g.fillStyle='#202321';g.fillRect(0,0,W,fl);g.fillStyle=gr;g.fillRect(0,0,W,fl);
 for(let i=0;i<W*H/700;i++){g.fillStyle=`rgba(0,0,0,${.03+rnd()*.09})`;g.beginPath();g.ellipse(rnd()*W,rnd()*fl,4+rnd()*55,3+rnd()*26,rnd()*3,0,7);g.fill()}
 for(let i=0;i<W*H/2500;i++){g.fillStyle=`rgba(255,255,240,${rnd()*.028})`;g.beginPath();g.ellipse(rnd()*W,rnd()*fl,3+rnd()*40,3+rnd()*18,0,0,7);g.fill()}
 for(let i=0;i<W/30;i++){const sx=rnd()*W,len=30+rnd()*fl*.7,s=g.createLinearGradient(0,0,0,len);s.addColorStop(0,'rgba(0,0,0,.22)');s.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=s;g.fillRect(sx,0,1+rnd()*5,len)}
 for(let px=110;px<W;px+=190){g.fillStyle='rgba(0,0,0,.5)';g.fillRect(px,0,3,fl);g.fillStyle='rgba(255,255,255,.05)';g.fillRect(px+3,0,1,fl)}
 for(let k=1;k<3;k++){const py=fl*k/3;g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,py,W,2);g.fillStyle='rgba(255,255,255,.04)';g.fillRect(0,py+2,W,1)}
 g.fillStyle='rgba(0,0,0,.45)';for(let px=55;px<W;px+=95)for(let k=0;k<3;k++){g.beginPath();g.arc(px,fl*(k+.5)/3,2.5,0,7);g.fill()}
 // overhead cable tray and pipes
 g.fillStyle='#161817';g.fillRect(0,H*.035,W,H*.025);g.fillStyle='rgba(255,255,255,.06)';g.fillRect(0,H*.035,W,1);
 g.strokeStyle='#3a3f3c';g.lineWidth=6;g.beginPath();g.moveTo(0,H*.085);g.lineTo(W,H*.085);g.stroke();g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=1;g.beginPath();g.moveTo(0,H*.085-2);g.lineTo(W,H*.085-2);g.stroke();
 g.fillStyle='#8a2a1c';for(let px=40;px<W;px+=160)g.fillRect(px,H*.085-5,10,10);
 // stencilled wall marks
 g.font=`800 ${Math.round(H*.12)}px "Big Shoulders Stencil Display","Barlow Condensed",sans-serif`;g.fillStyle='rgba(230,222,200,.075)';g.textAlign='left';g.fillText('TEST CELL 3',W*.035,H*.25);
 g.font=`700 ${Math.round(H*.035)}px "Barlow Condensed",sans-serif`;g.fillStyle='rgba(232,185,35,.35)';g.fillText('DANGER — JET BLAST — HEARING PROTECTION REQUIRED',W*.035,H*.31);
 // floor
 gr=g.createLinearGradient(0,fl,0,H);gr.addColorStop(0,'#3a3d3a');gr.addColorStop(1,'#151615');g.fillStyle=gr;g.fillRect(0,fl,W,H-fl);
 for(let i=0;i<W/4;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.18})`;g.beginPath();g.ellipse(rnd()*W,fl+rnd()*(H-fl),8+rnd()*60,1.5+rnd()*6,0,0,7);g.fill()}
 g.fillStyle='rgba(20,14,8,.35)';for(let i=0;i<6;i++){g.beginPath();g.ellipse(rnd()*W,fl+(H-fl)*(.4+rnd()*.5),30+rnd()*80,4+rnd()*8,0,0,7);g.fill()}
 g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=1.5;for(let i=-12;i<=24;i++){const xb=W/2+(i-6)*W/10;g.beginPath();g.moveTo(W/2+(xb-W/2)*.55,fl);g.lineTo(xb,H);g.stroke()}
 g.beginPath();g.moveTo(0,fl+(H-fl)*.45);g.lineTo(W,fl+(H-fl)*.45);g.stroke();
 const hb=Math.max(8,H*.022);g.save();g.beginPath();g.rect(0,fl,W,hb);g.clip();g.fillStyle='#d9ab1f';g.fillRect(0,fl,W,hb);g.fillStyle='#141414';for(let px=-30;px<W+30;px+=26){g.beginPath();g.moveTo(px,fl+hb);g.lineTo(px+13,fl);g.lineTo(px+26,fl);g.lineTo(px+13,fl+hb);g.fill()}
 for(let i=0;i<W/6;i++){g.fillStyle=`rgba(0,0,0,${rnd()*.35})`;g.fillRect(rnd()*W,fl,2+rnd()*14,hb)}g.restore();
 return c}

const PROF={turbojet:[[0,.72],[.06,.8],[.25,.82],[.62,.84],[.82,.78],[1,.6]],turbofan:[[0,1],[.04,1.05],[.32,1.02],[.43,.9],[.46,.6],[.8,.56],[1,.42]],
 turboprop:[[0,.3],[.1,.62],[.6,.64],[.86,.56],[1,.46]],turboshaft:[[0,.34],[.08,.58],[.62,.62],[.84,.6],[1,.52]],ramjet:[[0,.55],[.12,.64],[.84,.64],[.92,.5],[1,.66]]};
const profAt=(p,u)=>{if(u<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(u<=p[i][0]){const a=p[i-1],b=p[i];return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])}return p[p.length-1][1]};
function zones(d){const t=d.type;
 if(t==='turbofan')return {fan:[.03,.1],comp:[.15,.5],comb:[.5,.64],turb:[.64,.8],ab:d.ab?[.8,.97]:null,noz:[.8,1]};
 if(shaftT(t))return {comp:[.13,.46],comb:[.46,.6],turb:[.6,.8],noz:[.8,1]};
 return {comp:[.08,.42],comb:[.42,.58],turb:[.58,.7],ab:d.ab?[.7,.95]:null,noz:[.7,1]}}

function draw(dt){
 const W=cv.clientWidth,H=cv.clientHeight,dp=DPR();if(!W||!H)return;
 if(cv.width!==Math.round(W*dp)||cv.height!==Math.round(H*dp)){cv.width=Math.round(W*dp);cv.height=Math.round(H*dp)}
 const key=W+'x'+H;if(key!==bgKey||!bgC){bgC=buildBg(W,H);bgKey=key}
 x.setTransform(dp,0,0,dp,0,0);x.drawImage(bgC,0,0,W,H);tm+=dt;VH=H;
 const t=d.type,isR=ram(t),fan=t==='turbofan',prop=shaftT(t),o=S.out,fl=H*.82;
 const G=geomFor(W,H),len=G.len,x0=G.x0,cy=G.cy,R=G.R;
 const xe=x0+len,xc=W-Math.max(46,W*.07),alt=fc.h>0||fc.M>0;
 const lit=S.lit,abOn=!!o.abOn&&lit,Vj=o.Vj||0,ht=lit?clamp((o.egt-500)/1200):0;
 const N1=S.N1,N2=S.N;
 // floodlights
 x.save();x.globalCompositeOperation='lighter';
 for(const lx of [W*.3,W*.68]){const g=x.createLinearGradient(0,0,0,fl);g.addColorStop(0,'rgba(255,235,200,.14)');g.addColorStop(1,'rgba(255,235,200,0)');x.fillStyle=g;x.beginPath();x.moveTo(lx-14,H*.1);x.lineTo(lx+14,H*.1);x.lineTo(lx+W*.16,fl);x.lineTo(lx-W*.16,fl);x.fill();
  const pg=x.createRadialGradient(lx,fl+(H-fl)*.35,4,lx,fl+(H-fl)*.35,W*.17);pg.addColorStop(0,'rgba(255,235,200,.12)');pg.addColorStop(1,'rgba(255,235,200,0)');x.fillStyle=pg;x.fillRect(lx-W*.2,fl,W*.4,H-fl)}
 x.restore();
 for(const lx of [W*.3,W*.68]){x.fillStyle='#0d0f0e';x.fillRect(lx-22,H*.06,44,H*.045);x.fillStyle='#fff6dd';x.fillRect(lx-16,H*.1-3,32,4);x.fillStyle='#2b302d';x.fillRect(lx-2,H*.035,4,H*.03)}
 // dust motes in the light
 if(dust.length<40)dust.push({x:Math.random()*W,y:Math.random()*fl,v:Math.random()*6+2});
 x.fillStyle='rgba(255,240,210,.35)';for(const p of dust){p.y+=p.v*dt;p.x+=Math.sin(tm+p.v)*3*dt+(o.thrust>0?clamp(Vj/800)*30*dt:0);if(p.y>fl||p.x>W){p.y=H*.1;p.x=Math.random()*W}x.fillRect(p.x,p.y,1.5,1.5)}
 // intake danger zone on floor
 if(!isR&&!alt){const zy=fl+(H-fl)*.45,zx=Math.max(R*1.2,x0-R*.6);x.save();x.beginPath();x.ellipse(zx,zy,R*1.5,(H-fl)*.3,0,0,7);x.clip();
  x.fillStyle='rgba(190,40,30,.22)';x.fillRect(zx-R*2.3,fl,R*2.3,H-fl);x.strokeStyle='rgba(200,45,35,.45)';x.lineWidth=5;for(let i=-10;i<14;i++){x.beginPath();x.moveTo(zx-R*2.3+i*16,fl);x.lineTo(zx-R*2.3+i*16+40,H);x.stroke()}x.restore();
  x.strokeStyle='rgba(220,60,40,.75)';x.lineWidth=2.5;x.setLineDash([10,7]);x.beginPath();x.ellipse(zx,zy,R*1.5,(H-fl)*.3,0,0,7);x.stroke();x.setLineDash([]);x.fillStyle='rgba(235,90,70,.8)';x.font='700 12px "Barlow Condensed",sans-serif';x.textAlign='center';x.fillText('INTAKE DANGER ZONE',zx,zy+4)}
 // exhaust collector (augmenter tube)
 const cr=Math.min(H*.36,R*1.9);
 x.fillStyle='#1a1c1b';x.fillRect(xc,cy-cr*1.08,W-xc,cr*2.16);
 let g2=x.createLinearGradient(0,cy-cr,0,cy+cr);g2.addColorStop(0,'#5a605c');g2.addColorStop(.4,'#3a3f3c');g2.addColorStop(1,'#141615');x.fillStyle=g2;x.fillRect(xc+cr*.18,cy-cr,W-xc,cr*2);
 for(let px=xc+cr*.18+18;px<W;px+=22){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(px,cy-cr,2,cr*2)}
 x.fillStyle='#070808';x.beginPath();x.ellipse(xc+cr*.18,cy,cr*.2,cr,0,0,7);x.fill();
 x.save();x.beginPath();x.ellipse(xc+cr*.18,cy,cr*.26,cr*1.05,0,0,7);x.ellipse(xc+cr*.18,cy,cr*.2,cr,0,0,7);x.clip('evenodd');x.fillStyle='#d9ab1f';x.fillRect(xc-cr,cy-cr*1.1,cr*2,cr*2.2);x.fillStyle='#141414';for(let k=-12;k<12;k++){x.fillRect(xc-cr,cy+k*cr*.18,cr*2,cr*.09)}x.restore();
 x.fillStyle='#2b2f2d';x.fillRect(xc+cr*.3,cy+cr,cr*.25,fl-cy-cr);x.fillRect(xc+cr*1.2,cy+cr,cr*.25,fl-cy-cr);
 const pipeIn=xc+cr*.05;
 // altitude test chamber: air supply duct into the inlet
 if(alt){const dr=(isR?R*.75:R*1.12),dx1=x0-(isR?len*.12:R*.15);x.fillStyle='#2a2e2c';x.fillRect(0,cy-dr-8,dx1,dr*2+16);
  g2=x.createLinearGradient(0,cy-dr,0,cy+dr);g2.addColorStop(0,'#6b726e');g2.addColorStop(.45,'#3c413e');g2.addColorStop(1,'#151716');x.fillStyle=g2;x.fillRect(0,cy-dr,dx1,dr*2);
  x.fillStyle='#0c0e0d';x.fillRect(0,cy-dr*.88,dx1,dr*.88);
  x.strokeStyle='rgba(170,215,255,.55)';x.lineWidth=1.5;const spd=80+(o.V0||fc.M*300)*.8;for(let i=0;i<10;i++){const yy=cy-dr*.85+i*dr*.085,px=(tm*spd+i*97)%dx1;x.beginPath();x.moveTo(px,yy);x.lineTo(Math.min(dx1,px+18+spd*.05),yy);x.stroke()}
  for(let px=40;px<dx1;px+=70){x.fillStyle='#1d201f';x.fillRect(px,cy-dr-6,8,dr*2+12)}
  x.fillStyle='rgba(232,185,35,.85)';x.font='700 13px "Barlow Condensed",sans-serif';x.textAlign='left';x.fillText(`AIR SUPPLY · ${fc.h.toFixed(1)} KM · MACH ${fc.M.toFixed(2)}`,8,cy+dr+22);
  const at=atmo(fc.h,fc.dT);x.fillStyle='rgba(230,222,200,.5)';x.fillText(`${Math.round(at.T-273)} °C · ${(at.p/1000).toFixed(1)} kPa`,8,cy+dr+38)}
 else if(N1>.05&&!isR){x.strokeStyle='rgba(200,215,225,.25)';x.lineWidth=1.2;const spd=N1*700;for(let i=0;i<14;i++){const yy=cy+((i+.5)/14*2-1)*R*1.05,px=(tm*spd+i*137)%x0;x.beginPath();x.moveTo(px,yy+(cy-yy)*px/x0*.4);x.lineTo(Math.min(x0,px+Math.min(50,spd/12)),yy+(cy-yy)*Math.min(1,(px+20)/x0)*.4);x.stroke()}}
 // stand
 drawStand(x0,len,cy,R,fl,isR);
 if(t==='turboshaft')drawBrake(x0,cy,R,fl);
 if(!isR&&t!=='turboshaft'&&Math.abs(o.thrust)>50){const L=clamp(Math.abs(o.thrust)/Math.max(1,designMax().wet),0,1.3)*len*.35,ay=fl-28,ax=x0+len*.6,dir=o.thrust>0?-1:1;x.strokeStyle='#ff8a3d';x.fillStyle='#ff8a3d';x.lineWidth=4;x.beginPath();x.moveTo(ax,ay);x.lineTo(ax+dir*L,ay);x.stroke();x.beginPath();x.moveTo(ax+dir*(L+12),ay);x.lineTo(ax+dir*L,ay-7);x.lineTo(ax+dir*L,ay+7);x.fill();x.font='700 15px "Share Tech Mono",monospace';x.textAlign='center';x.fillText((o.thrust/1e3).toFixed(Math.abs(o.thrust)<1e4?2:1)+' kN',ax+dir*L/2,ay-10)}
 // plume (behind collector rim)
 drawPlume({x0,len,cy,R,xe,pipeIn,cr,fan,prop,isR,lit,abOn,Vj,o});
 // engine
 if(t==='scramjet')drawScram(x0,len,cy,R,dt);else drawTurbo(x0,len,cy,R,dt);
 // fire glow on the room
 const glow=(abOn?1:0)*(.7+.3*Math.random())+(lit?ht*.35:0)+(S.surge>0?.8:0);
 if(glow>.02){x.save();x.globalCompositeOperation='lighter';const gg=x.createRadialGradient(xe+len*.2,cy,10,xe+len*.2,cy,W*.55);gg.addColorStop(0,`rgba(255,120,40,${.22*glow})`);gg.addColorStop(1,'rgba(255,80,20,0)');x.fillStyle=gg;x.fillRect(0,0,W,H);x.restore()}
 // particles: smoke, sparks
 if(lit&&stage()>0&&Math.random()<.5*stage())parts.push({x:xe,y:cy-R*.2,vx:60+Math.random()*80,vy:-25-Math.random()*30,l:2.5,s:1});
 if(S.broken&&Math.random()<.3)parts.push({x:x0+len*.6,y:cy-R*.6,vx:10+Math.random()*30,vy:-30-Math.random()*20,l:3,s:1});
 if(S.surge>1.05)for(let i=0;i<6;i++){parts.push({x:x0,y:cy+(Math.random()-.5)*R,vx:-120-Math.random()*200,vy:(Math.random()-.5)*160,l:.6,s:0});parts.push({x:xe,y:cy+(Math.random()-.5)*R*.4,vx:200+Math.random()*200,vy:(Math.random()-.5)*120,l:.6,s:0})}
 if(S.flame>0){S.flame-=dt;if(Math.random()<.4)parts.push({x:xe,y:cy,vx:40+Math.random()*40,vy:-10-Math.random()*20,l:2.2,s:2})}
 parts=parts.filter(p=>(p.l-=dt)>0);for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.s===0){x.fillStyle=`rgba(255,${150+Math.random()*80|0},60,${p.l/.6})`;x.fillRect(p.x,p.y,3,3)}
  else{const a=p.l/2.5;x.fillStyle=p.s===2?`rgba(200,200,190,${a*.35})`:`rgba(30,30,30,${a*.55})`;x.beginPath();x.arc(p.x,p.y,Math.max(1,6+(2.5-p.l)*14),0,7);x.fill()}}
 if(S.surge>0){x.save();x.globalCompositeOperation='lighter';const a=S.surge/1.2;const sg=x.createRadialGradient(x0,cy,4,x0,cy,R*1.6);sg.addColorStop(0,`rgba(255,200,90,${a})`);sg.addColorStop(1,'rgba(255,80,20,0)');x.fillStyle=sg;x.beginPath();x.ellipse(x0-R*.3,cy,R*1.4*(1.5-a*.5),R,0,0,7);x.fill();x.restore()}
 // vibration shake on damage/surge
 if(S.vib>1.2){cv.style.transform=`translate(${(Math.random()-.5)*S.vib}px,${(Math.random()-.5)*S.vib}px)`}else if(cv.style.transform)cv.style.transform='';
}
function geomFor(W,H){const t=d.type,fan=t==='turbofan',pr=t==='turboprop',sh=t==='turboshaft',isR=ram(t);const len=Math.min(W*(pr||sh?.46:.5),H*1.75),x0=W*(pr?.2:sh?.24:isR?.15:.12),cy=H*.47;let R=Math.min(H*.23,len*.22);if(fan)R*=Math.min(1.35,.9+d.bpr*.035);if(isR)R*=.85;return {len,x0,cy,R}}
function renderCutaway(ctx,W,H,hl){const sx=x,svh=VH;x=ctx;VH=H;try{const t=d.type,fan=t==='turbofan',sh=shaftT(t),len=Math.min(W*(sh?.66:.8),H*2.6),G={len,x0:(W-len)/2+(sh?W*.1:0)},cy=H*.56;let R=Math.min(H*.3,len*.2);if(fan)R*=Math.min(1.2,.85+d.bpr*.03);if(ram(t))R*=.85;
 if(d.type==='scramjet')drawScram(G.x0,G.len,cy,R,0);else drawTurbo(G.x0,G.len,cy,R,0);
 if(hl){const X=u=>G.x0+u*G.len,a=X(hl[0]),b=X(hl[1]);x.fillStyle='rgba(8,10,9,.62)';x.fillRect(0,0,a,H);x.fillRect(b,0,W-b,H);x.strokeStyle='#e8b923';x.lineWidth=2;x.setLineDash([8,5]);x.strokeRect(a,cy-R*1.25,b-a,R*2.5);x.setLineDash([])}
}finally{x=sx;VH=svh}}
function drawBrake(x0,cy,R,fl){const bx=x0-R*2.1,bw=R*1.3,bh=R*1.5;x.strokeStyle='#8a938f';x.lineWidth=R*.08;x.beginPath();x.moveTo(bx+bw,cy);x.lineTo(x0,cy);x.stroke();
 const g=x.createLinearGradient(0,cy-bh/2,0,cy+bh/2);g.addColorStop(0,'#5d6662');g.addColorStop(1,'#232826');x.fillStyle=g;x.beginPath();x.roundRect(bx,cy-bh/2,bw,bh,6);x.fill();x.fillStyle='#2a2f2d';x.fillRect(bx+bw*.35,cy+bh/2,bw*.3,fl-cy-bh/2);
 x.fillStyle='#d9ab1f';x.fillRect(bx,cy-bh/2,bw,6);x.fillStyle='#08100b';x.fillRect(bx+8,cy-14,bw-16,30);x.fillStyle=S.Np>1.05?'#ff6b5e':'#9dffb8';x.font='13px "Share Tech Mono",monospace';x.textAlign='center';x.fillText('ROTOR '+Math.round(S.Np*100)+'%',bx+bw/2,cy+1);x.fillStyle='#6a9d7a';x.font='10px "Share Tech Mono",monospace';x.fillText(Math.round(S.out.shpOut||0)+' hp',bx+bw/2,cy+13);
 x.fillStyle='rgba(235,232,223,.85)';x.font='600 12px "Barlow Condensed",sans-serif';x.fillText('Water-brake dyno',bx+bw/2,cy-bh/2-8);
 const sp=S.Np*40;x.strokeStyle='rgba(180,220,255,.4)';for(let i=0;i<3;i++){const yy=cy+bh/2-10-i*8;x.beginPath();x.moveTo(bx+6,yy);x.lineTo(bx+6+((tm*sp+i*20)%(bw-12)),yy);x.stroke()}}
function drawStand(x0,len,cy,R,fl,isR){const legs=[.3,.68],top=cy+R*(isR?.5:.62);
 for(const u of legs){const px=x0+len*u;
  x.fillStyle='#454b47';x.beginPath();x.moveTo(px-6,top);x.lineTo(px+6,top);x.lineTo(px+R*.55,fl);x.lineTo(px+R*.55-12,fl);x.lineTo(px,top+14);x.lineTo(px-R*.55+12,fl);x.lineTo(px-R*.55,fl);x.closePath();x.fill();
  x.fillStyle='rgba(255,255,255,.08)';x.fillRect(px-6,top,12,2);
  x.fillStyle='#2a2e2c';x.fillRect(px-R*.7,fl-8,R*1.4,8);x.fillStyle='#d9ab1f';for(let k=0;k<6;k++)x.fillRect(px-R*.7+k*R*.24,fl-8,R*.12,8)}
 x.fillStyle='#3a403c';x.fillRect(x0+len*.24,top-6,len*.5,9);x.fillStyle='rgba(255,255,255,.1)';x.fillRect(x0+len*.24,top-6,len*.5,1.5);
 // load cell
 const lx=x0+len*.76;x.fillStyle='#1d201e';x.fillRect(lx,top-14,R*.5,20);x.fillStyle='#08100b';x.fillRect(lx+4,top-10,R*.5-8,12);
 x.fillStyle='#9dffb8';x.font='10px "Share Tech Mono",monospace';x.textAlign='center';x.fillText((S.out.thrust/1e3).toFixed(1),lx+R*.25,top);
 x.strokeStyle='#111';x.lineWidth=2;x.beginPath();x.moveTo(lx+R*.25,top+6);x.bezierCurveTo(lx+R*.3,fl-30,lx+R*.9,fl-10,lx+R*1.4,fl-2);x.stroke()}

function drawTurbo(x0,len,cy,R,dt){
 const t=d.type,fan=t==='turbofan',prop=t==='turboprop',shaft=t==='turboshaft',isRam=t==='ramjet',pf=PROF[t],z=isRam?null:zones(d),o=S.out,lit=S.lit;
 const X=u=>x0+u*len,rTop=u=>profAt(pf,u)*R;CY=cy;
 const omega1=S.N1*42,omega2=S.N*48;ph1+=omega1*dt;ph2+=omega2*dt;
 const blur=(om,n)=>clamp(om*.016*n/6.283-.25);
 const topPath=()=>{x.beginPath();x.moveTo(X(0),cy);pf.forEach(([u,v])=>x.lineTo(X(u),cy-v*R));x.lineTo(X(1),cy);x.closePath()};
 const botPath=()=>{x.beginPath();x.moveTo(X(0),cy);pf.forEach(([u,v])=>x.lineTo(X(u),cy+v*R));x.lineTo(X(1),cy);x.closePath()};
 // lower half: closed casing
 botPath();let g=x.createLinearGradient(0,cy,0,cy+R*1.05);g.addColorStop(0,'#9aa4a0');g.addColorStop(.35,'#6c7672');g.addColorStop(1,'#262b29');x.fillStyle=g;x.fill();
 x.save();botPath();x.clip();
 const seams=isRam?[.12,.38,.84]:[z.fan?z.fan[1]+.03:null,z.comp[0],z.comp[1],z.comb[1],z.turb[1],z.ab?z.ab[0]:null].filter(v=>v!=null);
 for(const u of seams){x.fillStyle='rgba(0,0,0,.45)';x.fillRect(X(u)-3,cy,6,R*1.1);x.fillStyle='rgba(255,255,255,.12)';x.fillRect(X(u)-3,cy,1.5,R*1.1);
  x.fillStyle='rgba(20,20,20,.7)';for(let k=1;k<6;k++)x.fillRect(X(u)+5,cy+k*R*.16,2,2)}
 x.fillStyle='rgba(0,0,0,.18)';for(let k=0;k<3;k++)x.fillRect(x0,cy+R*(.3+k*.18),len,1);
 if(thermal&&!isRam){const tg=x.createLinearGradient(X(0),0,X(1),0),Tt2=o.Tt2||288,T3=o.T3||Tt2,T4=S.T4,eg=o.egt||Tt2;const st=[[0,Tt2],[z.comp[1],T3],[(z.comb[0]+z.comb[1])/2,T4],[z.turb[1],eg],[1,o.abOn?2000:eg]];st.forEach(([u,T])=>tg.addColorStop(clamp(u),thermCol(T)));x.fillStyle=tg;x.fillRect(x0,cy,len,R*1.1)}
 if(lit){const hg=x.createLinearGradient(X(isRam?.4:z.comb[0]),0,X(1),0);hg.addColorStop(0,'rgba(255,90,30,0)');hg.addColorStop(1,heat(S.T4-500,.25*(o.abOn?1:.5)));x.fillStyle=hg;x.fillRect(x0,cy,len,R*1.1)}
 x.restore();
 // accessory gearbox + fuel line under the engine
 if(!isRam){const gx=X(fan?.5:.2),gw=len*.16,gy=cy+rTop(fan?.5:.2)*.9;x.fillStyle='#4a524e';x.beginPath();x.roundRect(gx,gy,gw,R*.22,4);x.fill();x.fillStyle='rgba(255,255,255,.1)';x.fillRect(gx,gy,gw,1.5);
  x.fillStyle='#2a2f2d';for(let k=0;k<3;k++){x.beginPath();x.arc(gx+gw*(.2+k*.3),gy+R*.22,R*.06,0,7);x.fill()}
  x.strokeStyle='#b0742a';x.lineWidth=3;x.beginPath();x.moveTo(gx+gw,gy+R*.08);x.bezierCurveTo(X(z.comb[0]),gy+R*.1,X(z.comb[0]),cy+rTop(z.comb[0])*.95,X((z.comb[0]+z.comb[1])/2),cy+rTop(z.comb[1])*.9);x.stroke()}
 // upper half: cutaway interior
 topPath();g=x.createLinearGradient(0,cy-R,0,cy);g.addColorStop(0,'#0b0d0c');g.addColorStop(1,'#1d2220');x.fillStyle=g;x.fill();
 x.save();topPath();x.clip();
 if(isRam)drawRamInside(X,rTop,cy,R,len);
 else{
  // shaft(s)
  x.fillStyle='#59615d';x.fillRect(X(.04),cy-R*.07,X(z.turb[1])-X(.04),R*.07);if(d.spools>=2||fan){x.fillStyle='#7d8682';x.fillRect(X(z.comp[0]+.1),cy-R*.12,X(z.turb[0]+.06)-X(z.comp[0]+.1),R*.05)}
  // drum / hub
  const hubAt=u=>{if(u<.07)return R*.3*u/.07;if(fan&&u<z.comp[0])return R*.3;if(u<z.comp[1])return R*(fan?.2:.3)+R*.12*(u-z.comp[0])/(z.comp[1]-z.comp[0]);if(u<z.turb[1])return R*.36;return Math.max(0,R*.36*(1-(u-z.turb[1])/.2))};
  x.fillStyle='#343b38';x.beginPath();x.moveTo(X(0),cy);for(let u=0;u<=1.001;u+=.01)x.lineTo(X(u),cy-hubAt(u));x.lineTo(X(1),cy);x.fill();
  x.fillStyle='rgba(255,255,255,.08)';x.beginPath();for(let u=0;u<=1.001;u+=.01)x.lineTo(X(u),cy-hubAt(u));x.lineTo(X(1),cy-hubAt(1)+1.5);for(let u=1;u>=0;u-=.01)x.lineTo(X(u),cy-hubAt(u)+1.5);x.fill();
  // spinner
  g=x.createLinearGradient(0,cy-R*.35,0,cy);g.addColorStop(0,'#c7cfcc');g.addColorStop(1,'#5f6865');x.fillStyle=g;x.beginPath();x.moveTo(X(-.02),cy);x.quadraticCurveTo(X(.02),cy-R*.32,X(.08),cy-R*.3);x.lineTo(X(.08),cy);x.fill();
  const coreTop=u=>fan&&u>.12?Math.min(rTop(u),R*.56)*.93:rTop(u)*.93;
  // fan + bypass duct
  if(fan){const fu=(z.fan[0]+z.fan[1])/2;row(X(fu),R*.3,rTop(fu)*.96,18,len*.05,ph1,'#c9d2cf','#7a8581',blur(omega1,18));
   x.fillStyle='#4b5450';x.beginPath();x.moveTo(X(.12),cy-R*.5);x.lineTo(X(.46),cy-R*.56);x.lineTo(X(.46),cy-R*.6);x.lineTo(X(.13),cy-R*.54);x.fill();
   for(let k=0;k<9;k++){x.fillStyle='#565f5b';x.fillRect(X(.16)+k*2,cy-rTop(.16)*.95,1.5,rTop(.16)*.95-R*.56)}
   const fl1=S.N1;if(fl1>.05){x.strokeStyle=`rgba(170,215,255,${.15+.3*fl1})`;x.lineWidth=1.5;const sp=fl1*len*1.4;for(let i=0;i<6;i++){const yy=cy-R*(.62+i*.06),px=X(.12)+((tm*sp+i*53)%(len*.34));x.beginPath();x.moveTo(px,yy);x.lineTo(px+12+fl1*14,yy);x.stroke()}}
   if(S.rev){x.fillStyle='#d9ab1f';x.fillRect(X(.3),cy-rTop(.3)-2,len*.06,6)}}
  // compressor stages
  const nC=clamp(nStages(d),2,20),cw=(z.comp[1]-z.comp[0])/nC;
  for(let i=0;i<nC;i++){const u=z.comp[0]+cw*(i+.35),lp=d.spools>=2&&i<nC*.38,rt=coreTop(u),rh=hubAt(u);
   x.fillStyle='#3c4441';x.fillRect(X(u+cw*.42),cy-rt,Math.max(1.5,len*cw*.12),rt-rh);
   row(X(u),rh,rt,lp?16:22,Math.max(3,len*cw*.42),lp?ph1:ph2,lp?'#a9bccb':'#b4bfbb','#68736f',blur(lp?omega1:omega2,lp?16:22))}
  if(d.vigv){x.fillStyle='#d9ab1f';const u=z.comp[0]-.012;x.fillRect(X(u),cy-coreTop(u),3,coreTop(u)-hubAt(u))}
  // combustor
  const c0=X(z.comb[0]),c1=X(z.comb[1]),cmid=(z.comb[0]+z.comb[1])/2,rO=coreTop(cmid)*.86,rI=Math.max(hubAt(cmid)+R*.06,coreTop(cmid)*.48);
  x.fillStyle='#4a524e';const cr2=Math.max(0,(rO-rI)/2);x.beginPath();x.roundRect(c0,cy-rO,c1-c0,Math.max(1,rO-rI),cr2);x.fill();
  const fg=x.createLinearGradient(c0,0,c1,0),T4=lit?S.T4:400;fg.addColorStop(0,heat(T4+250,lit?.95:.1));fg.addColorStop(.6,heat(T4,lit?.9:.08));fg.addColorStop(1,heat(T4-200,lit?.6:.05));
  x.fillStyle=fg;if(rO-rI>10){x.beginPath();x.roundRect(c0+4,cy-rO+4,c1-c0-8,rO-rI-8,Math.max(0,cr2-4));x.fill()}
  if(lit){x.save();x.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const fx=c0+(c1-c0)*(.18+.15*i)+Math.sin(tm*25+i)*3,fy=cy-(rO+rI)/2+Math.sin(tm*31+i*2)*(rO-rI)*.15;const rg=x.createRadialGradient(fx,fy,1,fx,fy,(rO-rI)*.45);rg.addColorStop(0,heat(T4+400,.9));rg.addColorStop(1,heat(T4,0));x.fillStyle=rg;x.beginPath();x.arc(fx,fy,(rO-rI)*.45,0,7);x.fill()}x.restore()}
  x.fillStyle='#1b1f1d';for(let k=0;k<4;k++){x.beginPath();x.arc(c0+(c1-c0)*(.3+k*.16),cy-rO+3,1.6,0,7);x.fill();x.beginPath();x.arc(c0+(c1-c0)*(.3+k*.16),cy-rI-3,1.6,0,7);x.fill()}
  x.fillStyle='#8f9894';x.fillRect(c0-6,cy-(rO+rI)/2-2,10,4);x.fillRect(c0-6,cy-coreTop(z.comb[0]),3,coreTop(z.comb[0])-(rO+rI)/2);
  if(S.ign&&!lit&&Math.random()<.35){x.fillStyle='#bfe6ff';x.beginPath();x.arc(c0+6,cy-(rO+rI)/2,3,0,7);x.fill()}
  // turbine stages, glowing with temperature
  const nT=d.tstages>0?d.tstages:Math.round(fan?clamp(2+d.bpr*.35,2,6):(prop||shaft)?3:clamp(1+d.opr/12,1,3)),tw=(z.turb[1]-z.turb[0])/nT;
  for(let i=0;i<nT;i++){const u=z.turb[0]+tw*(i+.4),lp=(d.spools>=2||fan||prop||shaft)&&i>=Math.ceil(nT*.35),rt=coreTop(u),rh=hubAt(u),Tb=(lit?S.T4:S.T4)-i*120;
   x.fillStyle=heat(Tb-250,.9);x.fillRect(X(u-tw*.38),cy-rt,Math.max(1.5,len*tw*.14),rt-rh);
   row(X(u),rh,rt,lp?26:30,Math.max(3,len*tw*.36),lp?ph1:ph2,Tb>900?heat(Tb,1):'#9aa29e','#5c6460',blur(lp?omega1:omega2,lp?26:30))}
  // afterburner: spray bars, V-gutter flameholders, flame
  if(z.ab){const a0=X(z.ab[0]),a1=X(z.ab[1]),rr=coreTop(z.ab[0]+.03);x.fillStyle='#5a625e';x.fillRect(a0+6,cy-rr,2,rr);
   for(const f of [.25,.55,.8]){const gy=cy-rr*f;x.strokeStyle='#8a938f';x.lineWidth=2;x.beginPath();x.moveTo(a0+20,gy-5);x.lineTo(a0+12,gy);x.lineTo(a0+20,gy+5);x.stroke()}
   if(o.abOn){const ag=x.createLinearGradient(a0,0,a1+len*.05,0);ag.addColorStop(0,'rgba(255,140,50,.15)');ag.addColorStop(.3,'rgba(255,160,70,.75)');ag.addColorStop(1,'rgba(255,230,170,.95)');x.fillStyle=ag;x.fillRect(a0+16,cy-rr,a1-a0+len*.05,rr)}
   x.fillStyle='rgba(0,0,0,.25)';for(let k=0;k<30;k++)x.fillRect(a0+((k*13)%(a1-a0)),cy-rr+2+((k*7)%6),1.5,1.5)}
  // tail cone + nozzle petals
  if(!z.ab){x.fillStyle='#3d4542';x.beginPath();x.moveTo(X(z.turb[1]),cy-hubAt(z.turb[1]));x.lineTo(X(z.turb[1]+.18),cy);x.lineTo(X(z.turb[1]),cy);x.fill()}
  if(d.noz==='cd'){const n0=X(.9),n1=X(1);x.strokeStyle='#7c8581';x.lineWidth=3;x.beginPath();x.moveTo(n0,cy-rTop(.9)*.95);x.lineTo(X(.95),cy-rTop(1)*.75);x.lineTo(n1,cy-rTop(1)*.95);x.stroke()}
 }
 x.restore();
 // cut face of the casing (classic red cutaway paint) + outline
 x.strokeStyle='#a8321f';x.lineWidth=5;x.beginPath();pf.forEach(([u,v],i)=>i?x.lineTo(X(u),cy-v*R+2):x.moveTo(X(u),cy-v*R+2));x.stroke();
 x.strokeStyle='rgba(255,210,190,.35)';x.lineWidth=1;x.beginPath();pf.forEach(([u,v],i)=>i?x.lineTo(X(u),cy-v*R):x.moveTo(X(u),cy-v*R));x.stroke();
 botPath();x.strokeStyle='#121413';x.lineWidth=1.5;x.stroke();
 if(isRam){x.fillStyle='#b5bfbb';x.beginPath();x.moveTo(X(-.12),cy);x.lineTo(X(.22),cy-R*.3);x.lineTo(X(.22),cy+R*.3);x.closePath();x.fill();x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.moveTo(X(-.12),cy);x.lineTo(X(.22),cy);x.lineTo(X(.22),cy+R*.3);x.fill()}
 // turbojet clamshell reverser
 if(S.rev&&!fan){x.fillStyle='#d9ab1f';x.save();x.translate(X(1),cy);for(const sg of [-1,1]){x.save();x.scale(1,sg);x.rotate(.7);x.fillRect(0,-4,R*.5,5);x.restore()}x.restore()}
 // propeller (in front of the casing)
 if(prop){const px=X(.02),pr=Math.min(VH*.4,R*d.prop/.75);phP+=S.N1*30*dt;const bl=clamp(S.N1*1.6-.35);
  if(bl>.05){x.fillStyle=`rgba(170,180,175,${.08+.3*bl})`;x.beginPath();x.ellipse(px,cy,pr*.13,pr,0,0,7);x.fill();x.strokeStyle=`rgba(232,185,35,${.5*bl})`;x.lineWidth=2;x.beginPath();x.ellipse(px,cy,pr*.13,pr,0,0,7);x.stroke()}
  for(let b=0;b<4;b++){const th=phP+b*1.5708,c=Math.cos(th),s=Math.sin(th);x.globalAlpha=1-bl*.8;x.fillStyle=s>0?'#8a9490':'#5b6461';const w=6+pr*.12*Math.abs(s);x.beginPath();x.moveTo(px-w/2,cy);x.lineTo(px+w/2,cy);x.lineTo(px+w*.3,cy-pr*c);x.lineTo(px-w*.3,cy-pr*c);x.fill();
   if(Math.abs(c)>.3){x.fillStyle='#d9ab1f';x.fillRect(px-w*.3,cy-pr*c*.97-(c>0?0:-4),w*.6,4*Math.sign(c))}}x.globalAlpha=1}
 if(prop){const px=X(.02);const sg=x.createLinearGradient(0,cy-R*.3,0,cy+R*.3);sg.addColorStop(0,'#d0d8d5');sg.addColorStop(1,'#4d5653');x.fillStyle=sg;x.beginPath();x.ellipse(px+R*.05,cy,R*.22,R*.26,0,Math.PI*.5,Math.PI*1.5);x.fill()}
 // labels
 const lab=isRam?[['Inlet spike',.05],['Flameholders',.4],['Combustor',.62],['Nozzle',.94]]:[...(fan?[['Fan',(z.fan[0]+z.fan[1])/2]]:[]),[d.spools===3?'LP / IP / HP compressor':d.spools===2?'LP / HP compressor':'Compressor',(z.comp[0]+z.comp[1])/2],['Combustor',(z.comb[0]+z.comb[1])/2],['Turbine',(z.turb[0]+z.turb[1])/2],...(z.ab?[['Afterburner',(z.ab[0]+z.ab[1])/2]]:[['Nozzle',.92]])];
 x.font='600 12px "Barlow Condensed",sans-serif';x.textAlign='center';let re=-1e9,rowY=0;const ly=cy-R*(fan?1.12:1.0)-12;
 if(len>240)for(const [n,u] of lab){const lx=X(u),hw=x.measureText(n).width/2;rowY=lx-hw<re+6?1-rowY:0;const yy=ly-rowY*14;x.strokeStyle='rgba(232,185,35,.45)';x.lineWidth=1;x.beginPath();x.moveTo(lx,yy+3);x.lineTo(lx,cy-rTop(u)+2);x.stroke();x.fillStyle='rgba(235,232,223,.9)';x.fillText(n,lx,yy);re=lx+hw}
}
function row(X0,rh,rt,n,ch,ph,cNear,cFar,bl){if(rt-rh<3)return;
 if(bl>.05){x.fillStyle=cFar;x.globalAlpha=.15+.35*bl;x.fillRect(X0-ch/2,CY-rt,ch,rt-rh);x.globalAlpha=1}
 for(let i=0;i<n;i++){const th=ph+i*6.2832/n,c=Math.cos(th);if(rt*c<rh+2)continue;const s=Math.sin(th),w=Math.max(1.2,ch*(.25+.75*Math.abs(s))),sk=ch*.3*c*Math.sign(s||1);
  x.globalAlpha=(1-bl*.85)*(s>0?1:.6);x.fillStyle=s>0?cNear:cFar;x.beginPath();x.moveTo(X0-w/2,CY-rh);x.lineTo(X0+w/2,CY-rh);x.lineTo(X0+w/2+sk,CY-rt*c);x.lineTo(X0-w/2+sk,CY-rt*c);x.fill()}
 x.globalAlpha=1}
let CY=0;
function drawRamInside(X,rTop,cy,R,len){const o=S.out,lit=S.lit;
 if(fc.M>0){x.strokeStyle='rgba(170,215,255,.55)';x.lineWidth=1.5;x.beginPath();x.moveTo(X(-.12),cy);x.lineTo(X(.12),cy-rTop(.12));x.stroke();x.beginPath();x.moveTo(X(.12),cy-rTop(.12));x.lineTo(X(.3),cy-R*.15);x.stroke()}
 for(const f of [.3,.55,.8]){const gy=cy-rTop(.4)*f;x.strokeStyle='#8a938f';x.lineWidth=2;x.beginPath();x.moveTo(X(.4)+8,gy-5);x.lineTo(X(.4),gy);x.lineTo(X(.4)+8,gy+5);x.stroke()}
 if(lit){const T=S.T4,fg=x.createLinearGradient(X(.4),0,X(1),0);fg.addColorStop(0,heat(T,.3));fg.addColorStop(.4,heat(T+200,.85));fg.addColorStop(1,heat(T+300,.95));x.fillStyle=fg;x.fillRect(X(.41),cy-rTop(.5)*.95,X(1)-X(.41),rTop(.5)*.95);
  x.save();x.globalCompositeOperation='lighter';for(let i=0;i<6;i++){const fx=X(.45+i*.07)+Math.sin(tm*30+i)*4,fy=cy-rTop(.5)*(.3+.4*Math.abs(Math.sin(tm*20+i)));const rg=x.createRadialGradient(fx,fy,1,fx,fy,R*.25);rg.addColorStop(0,heat(T+500,.8));rg.addColorStop(1,heat(T,0));x.fillStyle=rg;x.beginPath();x.arc(fx,fy,R*.25,0,7);x.fill()}x.restore()}}
function drawScram(x0,len,cy,R,dt){const X=u=>x0+u*len,lit=S.lit,o=S.out;
 const top=[[-.08,0],[.3,-.35],[.8,-.38],[1,-.6]],lip=.32,cowlY=.45;
 const g=x.createLinearGradient(0,cy-R*.6,0,cy+R*.6);g.addColorStop(0,'#9aa4a0');g.addColorStop(1,'#353b38');
 x.fillStyle=g;x.beginPath();x.moveTo(X(-.08),cy);x.lineTo(X(.3),cy-R*.35);x.lineTo(X(.8),cy-R*.38);x.lineTo(X(1),cy-R*.55);x.lineTo(X(1),cy+R*.1);x.lineTo(X(.78),cy+R*.22);x.lineTo(X(.32),cy+R*.22);x.closePath();x.fill();
 x.fillStyle='#0c0e0d';x.beginPath();x.moveTo(X(lip),cy+R*.22);x.lineTo(X(.78),cy+R*.22);x.lineTo(X(.78),cy+R*cowlY);x.lineTo(X(lip),cy+R*cowlY);x.fill();
 x.fillStyle='#5d6662';x.beginPath();x.moveTo(X(lip-.02),cy+R*cowlY);x.lineTo(X(.78),cy+R*cowlY);x.lineTo(X(.82),cy+R*(cowlY+.12));x.lineTo(X(lip+.04),cy+R*(cowlY+.12));x.closePath();x.fill();
 if(fc.M>0){x.strokeStyle='rgba(170,215,255,.6)';x.lineWidth=1.5;x.beginPath();x.moveTo(X(-.08),cy);x.lineTo(X(lip),cy+R*cowlY);x.lineTo(X(.42),cy+R*.22);x.lineTo(X(.52),cy+R*cowlY);x.stroke()}
 if(lit){const fg=x.createLinearGradient(X(.45),0,X(.8),0);fg.addColorStop(0,heat(S.T4,.4));fg.addColorStop(1,heat(S.T4+300,.95));x.fillStyle=fg;x.fillRect(X(.45),cy+R*.22,X(.78)-X(.45),R*(cowlY-.22))}
 x.strokeStyle='#a8321f';x.lineWidth=3;x.beginPath();x.moveTo(X(lip),cy+R*.22);x.lineTo(X(.78),cy+R*.22);x.stroke();
 x.font='600 12px "Barlow Condensed",sans-serif';x.fillStyle='rgba(235,232,223,.9)';x.textAlign='center';[['Compression ramp',.12,-.5],['Supersonic combustor',.6,.9],['Expansion ramp',.92,-.75]].forEach(([n,u,v])=>x.fillText(n,X(u),cy+R*v))}
function drawPlume(p){const {x0,len,cy,R,xe,pipeIn,cr,fan,prop,isR,lit,abOn,Vj,o}=p;const t=d.type,maxL=pipeIn-xe;if(maxL<10)return;
 const scr=t==='scramjet',ox=scr?x0+.78*len:xe,oy=scr?cy+R*.34:cy,rn=scr?R*.12:R*(fan?.42*.95:isR?.66:prop?.46:.6);
 const spread=1+fc.h/18;
 // turbofan bypass stream
 if(fan&&S.N1>.1&&!S.rev){const fx=x0+.43*len,a=clamp((o.Vb||0)/420)*.12;const gb=x.createLinearGradient(fx,0,pipeIn,0);gb.addColorStop(0,`rgba(200,220,235,${a})`);gb.addColorStop(1,'rgba(200,220,235,0)');x.fillStyle=gb;
  x.beginPath();x.moveTo(fx,cy-R*.9);x.lineTo(pipeIn,cy-R*1.1*spread);x.lineTo(pipeIn,cy+R*1.1*spread);x.lineTo(fx,cy+R*.9);x.lineTo(fx,cy+R*.6);x.lineTo(xe,cy+R*.45);x.lineTo(xe,cy-R*.45);x.lineTo(fx,cy-R*.6);x.fill()}
 if(S.rev&&lit){const rx=fan?x0+.33*len:xe,ry=fan?R*.98:rn;x.fillStyle=`rgba(210,225,235,${.12+.2*clamp(S.N1)})`;for(const sg of [-1,1]){x.beginPath();x.moveTo(rx,cy+sg*ry);x.lineTo(rx-R*1.4,cy+sg*(ry+R*1.2));x.lineTo(rx-R*.6,cy+sg*(ry+R*1.5));x.closePath();x.fill()}if(!fan)return}
 if(!lit||Vj<30)return;
 const L=Math.min(maxL,Math.max(0,(Vj-(o.V0||0)*.4)/1400)*len*(abOn?1.2:.85)+rn);
 const g=x.createLinearGradient(ox,0,ox+L,0);
 if(abOn){g.addColorStop(0,'rgba(255,250,235,.95)');g.addColorStop(.25,'rgba(255,170,70,.85)');g.addColorStop(.7,'rgba(255,90,40,.45)');g.addColorStop(1,'rgba(255,60,20,0)')}
 else{const hc=clamp((o.egt-950)/600);g.addColorStop(0,`rgba(255,${Math.round(205-90*hc)},${Math.round(170-120*hc)},${.1+.3*hc})`);g.addColorStop(.45,'rgba(225,215,200,.07)');g.addColorStop(1,'rgba(200,200,200,0)')}
 x.save();x.globalCompositeOperation=abOn?'lighter':'source-over';x.fillStyle=g;
 for(let k=0;k<(abOn?3:1);k++){const j=abOn?(Math.random()-.5)*rn*.25:0;x.beginPath();x.moveTo(ox,oy-rn*.92);x.quadraticCurveTo(ox+L*.5,oy-rn*(1.15+.25*spread)+j,ox+L,oy-rn*1.6*spread+j);x.lineTo(ox+L,oy+rn*1.6*spread+j);x.quadraticCurveTo(ox+L*.5,oy+rn*(1.15+.25*spread)+j,ox,oy+rn*.92);x.fill()}
 if((abOn||isR||d.noz==='cd')&&Vj>650){const fl=.75+.25*Math.sin(tm*45),sp=rn*1.75*Math.min(2,spread);for(let k=1;k<7;k++){const px=ox+k*sp;if(px>ox+L*.75)break;const a=(abOn?.75:.35)*fl/Math.sqrt(k);x.fillStyle=`rgba(${abOn?'255,190,225':'200,230,255'},${a})`;x.beginPath();x.ellipse(px,oy,rn*.28,rn*.55,0,0,7);x.fill()}}
 x.restore();
 // heat shimmer above the plume
 x.strokeStyle=`rgba(255,255,255,${.035+.05*clamp(Vj/900)})`;x.lineWidth=1;for(let k=0;k<5;k++){x.beginPath();for(let px=ox;px<ox+L;px+=6){const yy=oy-rn*(1.3+k*.28)*spread-k*2+Math.sin(px*.06+tm*9+k)*2.5;px===ox?x.moveTo(px,yy):x.lineTo(px,yy)}x.stroke()}
}

/* ================= DIALS ================= */
const DIALS=[{k:'n1',l:'N1',u:'%'},{k:'n2',l:'N2',u:'%'},{k:'tit',l:'TIT',u:'°C'},{k:'ff',l:'FUEL FLOW',u:'kg/h'},{k:'thr',l:'THRUST',u:'kN'},{k:'vib',l:'VIBRATION',u:'ips'},{k:'oilp',l:'OIL PRESS',u:'psi'},{k:'oilt',l:'OIL TEMP',u:'°C'},{k:'db',l:'NOISE',u:'dB'}];
$('dials').innerHTML=DIALS.map(g=>`<canvas id="d_${g.k}" aria-label="${g.l}"></canvas>`).join('');
const dialV={};
function dial(id,v,min,max,red,label,unit,txt){const c=$(id),W=c.clientWidth;if(!W)return;const dp=DPR();if(c.width!==Math.round(W*dp)){c.width=Math.round(W*dp);c.height=Math.round(W*dp)}
 const g=c.getContext('2d');g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,W,W);const r=W/2,cx=r,cy=r;
 let gr=g.createRadialGradient(cx-r*.3,cy-r*.3,r*.1,cx,cy,r);gr.addColorStop(0,'#5d6461');gr.addColorStop(1,'#141615');g.fillStyle=gr;g.beginPath();g.arc(cx,cy,r-1,0,7);g.fill();
 g.fillStyle='#0b0d0c';g.beginPath();g.arc(cx,cy,r*.86,0,7);g.fill();
 const a0=Math.PI*.75,a1=Math.PI*2.25,ang=v=>a0+(a1-a0)*clamp((v-min)/(max-min));
 if(red!=null&&red<max){g.strokeStyle='#d8352a';g.lineWidth=r*.09;g.beginPath();g.arc(cx,cy,r*.72,ang(red),a1);g.stroke()}
 g.strokeStyle='#d9d6cc';g.fillStyle='#bdbab0';g.font=`600 ${Math.max(9,r*.15)}px "Barlow Condensed",sans-serif`;g.textAlign='center';g.textBaseline='middle';
 for(let i=0;i<=10;i++){const a=a0+(a1-a0)*i/10,maj=i%2===0;g.lineWidth=maj?2:1;g.beginPath();g.moveTo(cx+Math.cos(a)*r*.8,cy+Math.sin(a)*r*.8);g.lineTo(cx+Math.cos(a)*r*(maj?.66:.72),cy+Math.sin(a)*r*(maj?.66:.72));g.stroke();
  if(maj&&r>45&&i>0&&i<10){const val=min+(max-min)*i/10;g.fillText(Math.abs(val)>=1000?(val/1000).toFixed(val%1000?1:0)+'k':Math.round(val),cx+Math.cos(a)*r*.52,cy+Math.sin(a)*r*.52)}}
 g.fillStyle='#e8b923';g.font=`700 ${Math.max(10,r*.17)}px "Barlow Condensed",sans-serif`;g.fillText(label,cx,cy+r*.24);
 g.fillStyle='#ffd9a8';g.font=`${Math.max(11,r*.2)}px "Share Tech Mono",monospace`;g.fillText(txt,cx,cy+r*.47);g.fillStyle='#8a918d';g.font=`${Math.max(9,r*.13)}px "Barlow Condensed",sans-serif`;g.fillText(unit,cx,cy+r*.66);
 const a=ang(v);g.save();g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=4;g.shadowOffsetY=2;g.strokeStyle='#ff7a2e';g.lineWidth=Math.max(2,r*.05);g.lineCap='round';g.beginPath();g.moveTo(cx-Math.cos(a)*r*.15,cy-Math.sin(a)*r*.15);g.lineTo(cx+Math.cos(a)*r*.74,cy+Math.sin(a)*r*.74);g.stroke();g.restore();
 g.fillStyle='#2b302d';g.beginPath();g.arc(cx,cy,r*.09,0,7);g.fill();g.fillStyle='rgba(255,255,255,.07)';g.beginPath();g.ellipse(cx,cy-r*.45,r*.55,r*.25,0,0,7);g.fill()}
function drawDials(dt){const o=S.out,isR=ram(d.type),dm=designMax(),mx=Math.max(1,dm.wet)/1e3,ffm=Math.max(.01,dm.ffMax)*3600;
 const sh=d.type==='turboshaft',tv={n1:isR?fc.M:sh?S.Np*100:S.N1*100,n2:isR?(o.mdot||0):S.N*100,tit:S.T4-273,ff:(o.fuel||0)*3600,thr:sh?(o.shpOut||0):(o.thrust||0)/1e3,vib:S.vib,oilp:S.oilP,oilt:S.oilT,db:S.noise.total};
 for(const k in tv){dialV[k]=dialV[k]==null?tv[k]:dialV[k]+(tv[k]-dialV[k])*Math.min(1,dt*7)}
 const v=dialV,lm=(isR?(o.lim||limEff(d)+450):limEff(d))-273;
 dial('d_n1',v.n1,0,isR?8:sh?120:Math.max(110,rotorLim(d)*100+5),isR?null:sh?110:rotorLim(d)*100,isR?'MACH':sh?'ROTOR NP':'N1',isR?'flight':'% rpm',isR?v.n1.toFixed(2):v.n1.toFixed(1));
 dial('d_n2',v.n2,0,isR?Math.max(10,mdotD(d)*3):Math.max(110,rotorLim(d)*100+5),isR?null:rotorLim(d)*100,isR?'AIRFLOW':sh?'GAS GEN NG':(d.spools>=2?'N2 (HP)':'N2 = N1'),isR?'kg/s':'% rpm',isR?v.n2.toFixed(1):v.n2.toFixed(1));
 dial('d_tit',v.tit,0,2400,lm,'TIT','°C',Math.round(v.tit)+'');
 dial('d_ff',v.ff,0,Math.ceil(ffm/100)*100,null,'FUEL FLOW','kg/h',Math.round(v.ff).toLocaleString());
 if(sh)dial('d_thr',v.thr,0,Math.max(100,dm.shp*1.2),null,'SHAFT POWER','hp',Math.round(v.thr).toLocaleString());else dial('d_thr',v.thr,-.3*mx,1.1*mx,null,'THRUST','kN',v.thr.toFixed(mx<10?2:1));
 dial('d_vib',v.vib,0,5,3,'VIBRATION','in/s',v.vib.toFixed(2));
 dial('d_oilp',v.oilp,0,100,null,'OIL PRESS','psi',Math.round(v.oilp)+'');dial('d_oilt',v.oilt,-40,160,130,'OIL TEMP','°C',Math.round(v.oilt)+'');dial('d_db',v.db,40,160,140,'NOISE 100 m','dB',Math.round(v.db)+'')}

/* thrust strip chart */
const ch=$('chart'),cx2=ch.getContext('2d');
function drawChart(){const W=ch.clientWidth,H=ch.clientHeight,dp=DPR();if(!W)return;if(ch.width!==Math.round(W*dp)){ch.width=Math.round(W*dp);ch.height=Math.round(H*dp)}
 cx2.setTransform(dp,0,0,dp,0,0);cx2.clearRect(0,0,W,H);const h=S.hist,mx=Math.max(1,...h.map(Math.abs),designMax().wet);
 cx2.strokeStyle='rgba(157,255,184,.12)';for(let i=1;i<4;i++){cx2.beginPath();cx2.moveTo(0,H*i/4);cx2.lineTo(W,H*i/4);cx2.stroke()}
 cx2.fillStyle='#6a9d7a';cx2.font='12px "Share Tech Mono",monospace';cx2.fillText('THRUST · 30 s',6,13);
 cx2.strokeStyle='#9dffb8';cx2.lineWidth=1.8;cx2.beginPath();h.forEach((v,j)=>{const px=j/299*W,py=H-4-(v/mx)*(H-20);j?cx2.lineTo(px,py):cx2.moveTo(px,py)});cx2.stroke()}
