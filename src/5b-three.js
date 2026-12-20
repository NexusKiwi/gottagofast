
/* ================= 3D TEST CELL (three.js) =================
   The engine is generated from the current design. Inside the "ax" group the engine axis is local +Y
   (inlet at -Y). ax is rotated so the engine points along world +X (inlet at -X, exhaust at +X):
   local -X is world up, local +X is world down and local Z is world Z.
   Lathe angle phi: x = r sin(phi), z = r cos(phi), so phi = 3pi/2 is the top of the engine.
   Every part is sized from flow-path curves (wall and hub radius against axial position u = 0..1):
   blades span hub to wall with a running gap and dressings sit outside the casing, so nothing pokes
   through a shell. */
let G3=null,view3='normal';
const VIEWS3=[['normal','Normal'],['shell','Shell-less'],['half','Half cutaway'],['thermal','Thermal']];
const AXY=2.1,LEN3=6,TOP3=Math.PI*1.5,BOT3=Math.PI*.5;
function try3D(){if(G3!==null)return G3;if(!window.THREE)return null;try{G3=init3D()}catch(e){console.error(e);G3=false;$('cv').style.display=''}return G3}
function canvasTex(w,h,fn,rep,linear){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(!linear)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
const rng3=seed=>{let s=seed;return()=>(s=(s*16807)%2147483647)/2147483647};
// monotone cubic through [u,v] points: smooth curves without overshoot, so walls never dip into blades
function mono3(pts){const n=pts.length,x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),dl=[],m=[];for(let i=0;i<n-1;i++)dl.push((y[i+1]-y[i])/(x[i+1]-x[i]));m[0]=dl[0];m[n-1]=dl[n-2];for(let i=1;i<n-1;i++)m[i]=dl[i-1]*dl[i]<=0?0:2/(1/dl[i-1]+1/dl[i]);
 return u=>{if(u<=x[0])return y[0];if(u>=x[n-1])return y[n-1];let i=0;while(x[i+1]<u)i++;const h=x[i+1]-x[i],t=(u-x[i])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*y[i]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*y[i+1]+(t3-t2)*h*m[i+1]}}

/* ---- shared textures ---- */
function mkTextures3(){const T=THREE,X={};
 const concrete=(g,w,h,seed,base)=>{const r=rng3(seed);g.fillStyle=base||'#3b3e3b';g.fillRect(0,0,w,h);for(let i=0;i<w*h/60;i++){const v=r();g.fillStyle=`rgba(${v>.5?255:0},${v>.5?250:0},${v>.5?240:0},${r()*.05})`;g.fillRect(r()*w,r()*h,1+r()*2.5,1+r()*2.5)}
  for(let i=0;i<70;i++){g.fillStyle=`rgba(0,0,0,${.03+r()*.07})`;g.beginPath();g.ellipse(r()*w,r()*h,10+r()*110,6+r()*50,r()*3,0,7);g.fill()}
  g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;for(let i=0;i<14;i++){g.beginPath();let x_=r()*w,y=r()*h;g.moveTo(x_,y);for(let k=0;k<8;k++){x_+=(r()-.5)*60;y+=(r()-.5)*60;g.lineTo(x_,y)}g.stroke()}};
 X.concrete=concrete;
 X.floor=canvasTex(1024,1024,(g,w,h)=>{concrete(g,w,h,7);g.strokeStyle='rgba(0,0,0,.6)';g.lineWidth=3;for(let i=0;i<=2;i++){g.beginPath();g.moveTo(i*w/2,0);g.lineTo(i*w/2,h);g.stroke();g.beginPath();g.moveTo(0,i*h/2);g.lineTo(w,i*h/2);g.stroke()}
  const r=rng3(11);g.fillStyle='rgba(25,18,10,.22)';for(let i=0;i<10;i++){g.beginPath();g.ellipse(r()*w,r()*h,30+r()*90,12+r()*30,r()*3,0,7);g.fill()}},[10,10]);
 X.floorRough=canvasTex(512,512,(g,w,h)=>{const r=rng3(5);g.fillStyle='#d8d8d8';g.fillRect(0,0,w,h);for(let i=0;i<18;i++){const x_=r()*w,y=r()*h,rr=20+r()*80,gr=g.createRadialGradient(x_,y,0,x_,y,rr);gr.addColorStop(0,'rgba(40,40,40,.9)');gr.addColorStop(1,'rgba(40,40,40,0)');g.fillStyle=gr;g.beginPath();g.ellipse(x_,y,rr,rr*.6,r()*3,0,7);g.fill()}},[3,3],true);
 X.wall=canvasTex(2048,512,(g,w,h)=>{concrete(g,w,h,3,'#363936');
  // lower half: perforated acoustic panels
  const ph=h*.56,y0=h-ph;for(let x_=0;x_<w;x_+=128){g.fillStyle='#4a4e4b';g.fillRect(x_+3,y0+3,122,ph-6);g.fillStyle='rgba(0,0,0,.28)';for(let yy=y0+10;yy<h-8;yy+=7)for(let xx=x_+10;xx<x_+120;xx+=7)g.fillRect(xx,yy,2,2);g.fillStyle='rgba(255,255,255,.06)';g.fillRect(x_+3,y0+3,122,3);g.fillStyle='rgba(0,0,0,.5)';[[x_+8,y0+8],[x_+118,y0+8],[x_+8,h-10],[x_+118,h-10]].forEach(([a,b])=>{g.beginPath();g.arc(a,b,2.5,0,7);g.fill()})}
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,y0-6,w,6);
  g.font='800 120px "Big Shoulders Stencil Display","Barlow Condensed",sans-serif';g.fillStyle='rgba(225,218,196,.17)';g.fillText('TEST CELL 3',90,150);
  g.font='700 38px "Barlow Condensed",sans-serif';g.fillStyle='rgba(232,185,35,.55)';g.fillText('DANGER — JET BLAST — HEARING PROTECTION REQUIRED',94,205)});
 X.hz=canvasTex(512,64,(g,w,h)=>{g.fillStyle='#d9ab1f';g.fillRect(0,0,w,h);g.fillStyle='#141414';for(let x_=-64;x_<w+64;x_+=64){g.beginPath();g.moveTo(x_,h);g.lineTo(x_+32,0);g.lineTo(x_+64,0);g.lineTo(x_+32,h);g.fill()}const r=rng3(9);for(let i=0;i<260;i++){g.fillStyle=`rgba(0,0,0,${r()*.25})`;g.fillRect(r()*w,r()*h,2+r()*10,2+r()*6)}},[8,1]);
 X.zone=canvasTex(512,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.save();g.beginPath();g.arc(w/2,h/2,w/2-10,0,7);g.clip();g.strokeStyle='rgba(205,45,35,.5)';g.lineWidth=18;for(let i=-w;i<w*2;i+=48){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke()}g.restore();g.strokeStyle='rgba(220,60,40,.85)';g.lineWidth=10;g.setLineDash([36,22]);g.beginPath();g.arc(w/2,h/2,w/2-12,0,7);g.stroke();g.font='700 46px "Barlow Condensed",sans-serif';g.fillStyle='rgba(240,90,70,.95)';g.textAlign='center';g.fillText('INTAKE DANGER ZONE',w/2,h/2+16)});
 X.dot=canvasTex(64,64,(g)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)});
 X.smoke=canvasTex(128,128,(g,w,h)=>{const r=rng3(21);for(let i=0;i<26;i++){const a=r()*6.28,d_=r()*26,x_=64+Math.cos(a)*d_,y=64+Math.sin(a)*d_,rr=18+r()*26,gr=g.createRadialGradient(x_,y,0,x_,y,rr);gr.addColorStop(0,`rgba(255,255,255,${.22+r()*.2})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}
  const id=g.getImageData(0,0,w,h),p=id.data;for(let i=0;i<p.length;i+=4){const x_=(i/4)%w-64,y=Math.floor(i/4/w)-64,f=Math.max(0,1-Math.sqrt(x_*x_+y*y)/64);p[i+3]*=Math.min(1,f*1.6)}g.putImageData(id,0,0)});
 // tileable value noise (periodic lattice, several octaves) for surface finish maps
 const vnoise=(w,seed,oct)=>{const out=new Float32Array(w*w),r=rng3(seed);let amp=1,tot=0;for(const p of oct){const L=new Float32Array(p*p).map(()=>r());const c=w/p,sm=t=>t*t*(3-2*t);
   for(let y=0;y<w;y++){const gy=y/c,j=Math.floor(gy),fy=sm(gy-j);for(let x_=0;x_<w;x_++){const gx=x_/c,i=Math.floor(gx),fx=sm(gx-i),i1=(i+1)%p,j1=(j+1)%p,a=L[i%p+(j%p)*p],b=L[i1+(j%p)*p],cc=L[i%p+j1*p],dd=L[i1+j1*p];
    out[x_+y*w]+=amp*(a+(b-a)*fx+(cc-a)*fy+(a-b-cc+dd)*fx*fy)}}tot+=amp;amp*=.55}for(let i=0;i<out.length;i++)out[i]/=tot;return out};
 const fromNoise=(w,fn,rep,lin)=>canvasTex(w,w,(g)=>{const id=g.createImageData(w,w),p=id.data;for(let i=0;i<w*w;i++){const c=fn(i%w,(i/w)|0,i);p[i*4]=c[0];p[i*4+1]=c[1];p[i*4+2]=c[2];p[i*4+3]=255}g.putImageData(id,0,0)},rep,lin);
 {const w=256,n=vnoise(w,11,[4,8,16,32,64]),sp=vnoise(w,12,[8,32,128]),r=rng3(13),scr=new Float32Array(w*w);
  for(let k=0;k<70;k++){let x_=r()*w,y=r()*w;const a=r()*6.28,l=6+r()*40,dx=Math.cos(a),dy=Math.sin(a),v=.25+r()*.5;for(let t=0;t<l;t++){scr[((x_+dx*t+w)%w|0)+((y+dy*t+w)%w|0)*w]=v}}
  // roughness: smudges and handling marks, fine scratches catch the light
  X.grime=fromNoise(w,(x_,y,i)=>{const v=clamp(.6+.45*(n[i]-.5)+.25*Math.max(0,sp[i]-.62)-scr[i]*.12,.2,1)*255|0;return[v,v,v]},[3,3],true);
  // colour: faint dirt and oil staining in the low spots
  X.grimeC=fromNoise(w,(x_,y,i)=>{const dirt=clamp((n[i]-.5)*1.3+Math.max(0,sp[i]-.7)*1.2),v=255-dirt*30;return[v|0,(v-dirt*4)|0,(v-dirt*9)|0]},[3,3]);
  // cast or forged relief: fine pitting over a gentle waviness
  const pit=vnoise(w,14,[64,128]);X.cast=fromNoise(w,(x_,y,i)=>{const v=clamp(.5+.25*(n[i]-.5)+.5*(pit[i]-.5))*255|0;return[v,v,v]},[4,4],true);
  X.bump=fromNoise(w,(x_,y,i)=>{const v=clamp(.5+.7*(n[i]-.5))*255|0;return[v,v,v]},[3,3],true)}
 // blades (u across the chord from the leading edge, v from root to tip): soot towards the root, eroded leading edge, polishing marks along the span
 {const w=128,n=vnoise(w,21,[4,8,32]),r=rng3(22);const st=new Float32Array(w);for(let i=0;i<w;i++)st[i]=r();
  X.bladeC=fromNoise(w,(x_,y,i)=>{const u=x_/w,v=1-y/w,root=clamp(1-v*3.5)*.35,le=clamp(1-u*14)*.22,m=(n[i]-.5)*.18,k=1-root+le*.6+m+(st[x_]-.5)*.05,c=clamp(k)*255;return[c|0,(c*.99)|0,(c*.96)|0]},[1,1]);
  X.bladeR=fromNoise(w,(x_,y,i)=>{const u=x_/w,v=1-y/w,le=clamp(1-u*14),c=clamp(.62+.35*(n[i]-.5)+.3*le+.25*clamp(1-v*3)+(st[x_]-.5)*.12)*255|0;return[c,c,c]},[1,1],true);
  // thermal barrier coating on turbine vanes and blades: mottled, burnt towards the tip and trailing edge
  X.tbc=fromNoise(w,(x_,y,i)=>{const u=x_/w,v=1-y/w,burn=clamp((n[i]-.35)*1.6)*clamp(v*1.4)*.5+clamp(u-.75)*.6,c=[236-burn*120,226-burn*140,206-burn*150];return c.map(q=>clamp(q,0,255)|0)},[1,1])}
 X.brushed=canvasTex(256,256,(g,w,h)=>{const r=rng3(4);g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){const v=110+r()*60|0;g.fillStyle=`rgba(${v},${v},${v},.35)`;g.fillRect(0,r()*h,w,1+r()*1.5)}},[1,1],true);
 X.liner=canvasTex(256,128,(g,w,h)=>{g.fillStyle='#9a9a92';g.fillRect(0,0,w,h);const r=rng3(8);for(let i=0;i<40;i++){g.fillStyle=`rgba(${120+r()*60|0},${80+r()*30|0},40,.12)`;g.fillRect(r()*w,0,6+r()*30,h)}g.fillStyle='rgba(20,18,15,.75)';for(let y=6;y<h;y+=10)for(let x_=(y/10%2)*5;x_<w;x_+=10)g.fillRect(x_,y,2,2)},[16,3]);
 X.swirl=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#2b2e31';g.fillRect(0,0,w,h);const id=g.getImageData(0,0,w,h),p=id.data;for(let y=0;y<h;y++)for(let x_=0;x_<w;x_++){const v=1-y/h,u=x_/w,s=((u-v*.95)%1+1)%1,on=(s<.09&&v>.08)||v<.07;if(on){const i=(y*w+x_)*4;p[i]=p[i+1]=p[i+2]=235}}g.putImageData(id,0,0)});
 X.screen=canvasTex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(200,205,200,.9)';g.lineWidth=2;for(let i=0;i<=w;i+=8){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke()}},[10,6]);
 X.grate=canvasTex(256,64,(g,w,h)=>{g.fillStyle='#050606';g.fillRect(0,0,w,h);g.fillStyle='#3d413e';for(let x_=0;x_<w;x_+=8)g.fillRect(x_,0,4,h);g.fillRect(0,0,w,4);g.fillRect(0,h-4,w,4)},[10,1]);
 X.window=canvasTex(512,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#16232b');gr.addColorStop(1,'#0b1216');g.fillStyle=gr;g.fillRect(0,0,w,h);
  [[40,120,90,60,'#3fdc8a'],[150,110,80,55,'#e8b923'],[250,118,100,62,'#3fdc8a'],[370,112,90,58,'#6fb4ff']].forEach(([x_,y,ww,hh,c])=>{g.fillStyle=c;g.globalAlpha=.75;g.fillRect(x_,y,ww,hh);g.globalAlpha=.25;g.fillRect(x_-8,y-8,ww+16,hh+16);g.globalAlpha=1;g.fillStyle='rgba(0,0,0,.5)';for(let k=0;k<5;k++)g.fillRect(x_+6,y+8+k*9,ww*(.3+.6*((k*7)%5)/5),3)});
  g.fillStyle='#090c0d';g.fillRect(0,h-50,w,50);g.fillStyle='#0d1113';g.beginPath();g.ellipse(205,h-40,26,34,0,0,7);g.fill();g.beginPath();g.arc(205,h-86,16,0,7);g.fill();
  g.strokeStyle='#26292a';g.lineWidth=14;g.strokeRect(0,0,w,h);g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.stroke()});
 return X}

/* ---- scene ---- */
function init3D(){const T=THREE,bay=$('bay'),canvas=document.createElement('canvas');canvas.id='c3';canvas.setAttribute('aria-label','3D test cell. Drag to orbit, scroll to zoom, double-click to reset.');bay.insertBefore(canvas,bay.firstChild);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.localClippingEnabled=true;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1;renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene();scene.background=new T.Color(0x0a0c0b);scene.fog=new T.FogExp2(0x0a0c0b,.017);
 const TX=mkTextures3();
 // environment map for metal reflections: a dim hall with strip lights overhead
 {const env=new T.Scene();env.add(new T.Mesh(new T.BoxGeometry(40,16,30),new T.MeshBasicMaterial({color:0x3a3f3c,side:T.BackSide})));const lm=new T.MeshBasicMaterial({color:0xfff2dc});
  for(let i=-2;i<=2;i++){const s=new T.Mesh(new T.BoxGeometry(5,.3,.7),lm);s.position.set(i*7,7.6,-2);env.add(s)}
  const w1=new T.Mesh(new T.BoxGeometry(22,6,.2),new T.MeshBasicMaterial({color:0x8a918c}));w1.position.set(0,1.5,-14.8);env.add(w1);const w2=w1.clone();w2.position.z=14.8;w2.material=new T.MeshBasicMaterial({color:0x3b403d});env.add(w2);
  const fl=new T.Mesh(new T.BoxGeometry(40,.1,30),new T.MeshBasicMaterial({color:0x55574f}));fl.position.y=-7.9;env.add(fl);for(const zz of[-14.7,14.7])for(let i=-1;i<=1;i++){const p=new T.Mesh(new T.BoxGeometry(4,1.2,.1),lm);p.position.set(i*10,4,zz);env.add(p)}
  const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(env,.03).texture;scene.environmentIntensity=1;pm.dispose()}
 const cam=new T.PerspectiveCamera(38,2,.05,400);
 scene.add(new T.HemisphereLight(0xc4cfca,0x2a241c,.85));const fill=new T.DirectionalLight(0xe8eef2,.35);scene.add(fill,fill.target);
 const spots=[];[[-5,12,6],[6,12,3.5]].forEach(([x_,y,z])=>{const s=new T.SpotLight(0xffe8c4,700,0,.62,.55,1.65);s.position.set(x_,y,z);s.target.position.set(x_*.25,1.4,0);s.castShadow=true;s.shadow.mapSize.set(2048,2048);s.shadow.bias=-.0003;s.shadow.normalBias=.02;scene.add(s,s.target);spots.push(s);
  const lamp=new T.Mesh(new T.BoxGeometry(1.4,.4,.9),new T.MeshStandardMaterial({color:0x151716,roughness:.6,metalness:.4}));lamp.position.copy(s.position);scene.add(lamp);
  const lens=new T.Mesh(new T.PlaneGeometry(1.2,.7),new T.MeshBasicMaterial({color:0xfff6e0}));lens.rotation.x=Math.PI/2;lens.position.set(x_,y-.21,z);scene.add(lens);
  const cone=new T.Mesh(new T.ConeGeometry(5,11.4,40,1,true),new T.MeshBasicMaterial({color:0xffe6bf,transparent:true,opacity:.028,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));cone.position.set(x_*.62,y-5.7,z*.6);cone.lookAt(x_*.25,1.4,0);cone.rotateX(-Math.PI/2);scene.add(cone)});
 const rim=new T.DirectionalLight(0xa6bccf,.9);rim.position.set(10,7,-12);scene.add(rim);
 const fireLight=new T.PointLight(0xff7a2a,0,34,1.5);scene.add(fireLight);const flash=new T.PointLight(0xffd8a0,0,40,1.4);scene.add(flash);
 // ---- floor ----
 const floor=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({map:TX.floor,roughnessMap:TX.floorRough,roughness:1,metalness:0,envMapIntensity:.5}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const lineM=new T.MeshStandardMaterial({color:0xd9ab1f,roughness:.7,transparent:true,opacity:.75,depthWrite:false});[[-1,10.5,.12],[1,10.5,.12]].forEach(([s,l,w])=>{const p=new T.Mesh(new T.PlaneGeometry(l,w),lineM);p.rotation.x=-Math.PI/2;p.position.set(.5,.006,s*4.2);p.receiveShadow=true;scene.add(p)});
 [-4.75,5.75].forEach(x_=>{const p=new T.Mesh(new T.PlaneGeometry(.12,8.4),lineM);p.rotation.x=-Math.PI/2;p.position.set(x_,.006,0);scene.add(p)});
 const grate=new T.Mesh(new T.PlaneGeometry(9,1.1),new T.MeshStandardMaterial({map:TX.grate,roughness:.6,metalness:.6}));grate.rotation.x=-Math.PI/2;grate.position.set(.5,.008,0);grate.receiveShadow=true;scene.add(grate);
 // ---- walls ----
 const wall=new T.Mesh(new T.PlaneGeometry(64,16),new T.MeshStandardMaterial({map:TX.wall,roughness:.95}));wall.position.set(0,8,-9);wall.receiveShadow=true;scene.add(wall);
 const win=new T.Mesh(new T.PlaneGeometry(4.2,2.1),new T.MeshBasicMaterial({map:TX.window,toneMapped:false}));win.position.set(-7.5,3.1,-8.95);scene.add(win);
 const winF=new T.Mesh(new T.BoxGeometry(4.5,2.4,.12),new T.MeshStandardMaterial({color:0x1e2220,metalness:.6,roughness:.5}));winF.position.set(-7.5,3.1,-9.02);scene.add(winF);
 for(let i=0;i<4;i++){const s=new T.Mesh(new T.BoxGeometry(2.6,.1,.18),new T.MeshBasicMaterial({color:0xfff1d8}));s.position.set(-12+i*8,9.4,-8.9);scene.add(s)}
 const kerb=new T.Mesh(new T.BoxGeometry(64,.25,.5),new T.MeshStandardMaterial({map:TX.hz,roughness:.7}));kerb.position.set(0,.12,-8.7);kerb.receiveShadow=true;scene.add(kerb);
 {const back=new T.Mesh(new T.PlaneGeometry(30,16),new T.MeshStandardMaterial({color:0x101211,roughness:1}));back.rotation.y=Math.PI/2;back.position.set(-19,8,0);scene.add(back);
  const sl=new T.InstancedMesh(new T.BoxGeometry(1.5,13,.14),new T.MeshStandardMaterial({color:0x3d423f,roughness:.75,metalness:.3}),26),m4=new T.Matrix4();for(let i=0;i<26;i++){m4.makeTranslation(-18.3,6.5,-9+i*.7);sl.setMatrixAt(i,m4)}sl.receiveShadow=true;scene.add(sl)}
 const zone=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({map:TX.zone,transparent:true,roughness:.8,depthWrite:false}));zone.rotation.x=-Math.PI/2;zone.position.y=.012;scene.add(zone);
 // ---- exhaust collector (augmenter tube) ----
 const coll=new T.Group(),collMat=new T.MeshStandardMaterial({color:0x50564f,metalness:.7,roughness:.5,side:T.DoubleSide,map:TX.liner});collMat.map=null;
 {const prof=[];for(let i=0;i<=12;i++){const a=i/12*Math.PI/2;prof.push(new T.Vector2(2.4+.9*(1-Math.sin(a)),-.9*Math.cos(a)))}prof.push(new T.Vector2(2.4,14));const tube=new T.Mesh(new T.LatheGeometry(prof,64),collMat);tube.rotation.z=-Math.PI/2;tube.position.set(7.4,2.6,0);tube.castShadow=tube.receiveShadow=true;coll.add(tube);
  const ring=new T.Mesh(new T.TorusGeometry(3.32,.1,10,64),new T.MeshStandardMaterial({map:TX.hz,roughness:.6}));ring.rotation.y=Math.PI/2;ring.position.set(6.5,2.6,0);coll.add(ring);
  const inner=new T.Mesh(new T.CircleGeometry(2.38,48),new T.MeshBasicMaterial({color:0x030404}));inner.rotation.y=-Math.PI/2;inner.position.set(18,2.6,0);coll.add(inner);
  [9.5,14,18.5].forEach(x_=>{const p=new T.Mesh(new T.BoxGeometry(.7,.5,4.2),new T.MeshStandardMaterial({color:0x2b2f2d,roughness:.7,metalness:.4}));p.position.set(x_,.25,0);p.castShadow=true;coll.add(p);const c=new T.Mesh(new T.TorusGeometry(2.5,.07,8,48),collMat);c.rotation.y=Math.PI/2;c.position.set(x_,2.6,0);coll.add(c)});scene.add(coll)}
 // air-supply duct for altitude and Mach testing
 const duct=new T.Group(),dm=new T.MeshStandardMaterial({color:0x5c625e,metalness:.6,roughness:.45,side:T.DoubleSide});const dtube=new T.Mesh(new T.CylinderGeometry(1,1,12,48,1,true),dm);dtube.rotation.z=Math.PI/2;dtube.position.x=-6;dtube.castShadow=true;duct.add(dtube);
 const dring=new T.Mesh(new T.TorusGeometry(1.02,.06,10,48),new T.MeshStandardMaterial({map:TX.hz}));dring.rotation.y=Math.PI/2;duct.add(dring);for(let i=1;i<4;i++){const f=new T.Mesh(new T.TorusGeometry(1.01,.035,8,48),dm);f.rotation.y=Math.PI/2;f.position.x=-i*3;duct.add(f)}scene.add(duct);
 // scale bar
 const person=new T.Group();const sbar=new T.Mesh(new T.BoxGeometry(1,.03,.12),new T.MeshStandardMaterial({color:0xd9ab1f,roughness:.6}));sbar.position.y=.02;person.add(sbar);const slab=new T.Mesh(new T.PlaneGeometry(1.6,.4),new T.MeshBasicMaterial({transparent:true,depthWrite:false}));slab.rotation.x=-Math.PI/2;slab.position.set(0,.03,.35);person.add(slab);person.userData={sbar,slab};scene.add(person);
 // particles: soft sprites with per-particle size, colour, alpha and spin
 const PVS='attribute float size;attribute vec4 col;attribute float rot;uniform float scale;varying vec4 vC;varying float vR;void main(){vC=col;vR=rot;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(512.,size*scale/max(.05,-mv.z));gl_Position=projectionMatrix*mv;}';
 const PFS='uniform sampler2D map;varying vec4 vC;varying float vR;void main(){vec2 p=gl_PointCoord-.5;float c=cos(vR),s=sin(vR);p=mat2(c,-s,s,c)*p+.5;vec4 t=texture2D(map,p);gl_FragColor=vec4(vC.rgb*t.rgb,vC.a*t.a);}';
 const mkSys=(n,tex,blend,order)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('col',new T.BufferAttribute(new Float32Array(n*4),4));g.setAttribute('size',new T.BufferAttribute(new Float32Array(n),1));g.setAttribute('rot',new T.BufferAttribute(new Float32Array(n),1));
  const m=new T.ShaderMaterial({uniforms:{map:{value:tex},scale:{value:500}},vertexShader:PVS,fragmentShader:PFS,transparent:true,depthWrite:false,blending:blend});const p=new T.Points(g,m);p.frustumCulled=false;p.renderOrder=order||3;scene.add(p);return{p,n,parts:[]}};
 const P3={smoke:mkSys(360,TX.smoke,T.NormalBlending,4),vap:mkSys(320,TX.smoke,T.NormalBlending,5),fire:mkSys(320,TX.smoke,T.AdditiveBlending,6),spark:mkSys(200,TX.dot,T.AdditiveBlending,7),flow:mkSys(180,TX.dot,T.AdditiveBlending,7),dust:mkSys(120,TX.dot,T.AdditiveBlending,7)};
 // labels overlay and view bar
 const lbl=document.createElement('div');lbl.className='lbl3';bay.appendChild(lbl);
 const bar=document.createElement('div');bar.className='viewbar';bar.innerHTML=VIEWS3.map(([k,n])=>`<button data-v3="${k}" aria-pressed="${k===view3}">${n}</button>`).join('')+'<span class="vsep"></span><button data-cam="side">Side</button><button data-cam="front">Front ¾</button><button data-cam="rear">Rear ¾</button>';bay.appendChild(bar);
 bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v3){view3=b.dataset.v3;thermal=view3==='thermal';bar.querySelectorAll('[data-v3]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v3===view3));applyView()}if(b.dataset.cam)camTo(b.dataset.cam)});
 // heat haze: the finished frame is copied, then haze meshes redraw it with a moving distortion
 const hazeScene=new T.Scene(),hazeU={tex:{value:null},res:{value:new T.Vector2(1,1)},t:{value:0},amt:{value:0}};
 const hazeMat=new T.ShaderMaterial({uniforms:hazeU,transparent:false,depthWrite:false,side:T.FrontSide,
  vertexShader:'varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform sampler2D tex;uniform vec2 res;uniform float t;uniform float amt;varying vec2 vUv;varying vec3 vN;varying vec3 vV;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float s=1.-vUv.y;float e=pow(abs(dot(vN,vV)),1.3);float f=amt*e*smoothstep(0.,.06,s)*pow(1.-s,1.2);vec2 q=vec2(vUv.x*14.,s*18.-t*11.);vec2 o=vec2(n2(q),n2(q+vec2(5.2,1.3)))-.5;o+=.5*(vec2(n2(q*2.3+3.),n2(q*2.3+9.))-.5);gl_FragColor=vec4(texture2D(tex,gl_FragCoord.xy/res+o*f*.022).rgb,1.);}'});
 const haze=new T.Mesh(new T.CylinderGeometry(1,1.9,1,40,12,true).translate(0,-.5,0),hazeMat);haze.frustumCulled=false;hazeScene.add(haze);
 const st={renderer,scene,cam,spots,fill,fireLight,flash,floor,zone,coll,duct,person,P3,lbl,canvas,TX,hazeScene,haze,hazeU,fbTex:null,hazeOK:true,eng:null,key:'',orb:{az:-.62,el:.2,dist:13,tx:0,ty:1.9,taz:-.62,tel:.2,tdist:13},t:0,clip:new T.Plane(new T.Vector3(0,0,-1),0),thermMat:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),prev:{}};
 // orbit controls (mouse, touch and pinch)
 const ptrs=new Map();let pinch=0;canvas.addEventListener('pointerdown',e=>{ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);pinch=0});
 canvas.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const o=st.orb;if(ptrs.size===2){const [a,b]=[...ptrs.values()];const d0=Math.hypot(a.x-b.x,a.y-b.y);p.x=e.clientX;p.y=e.clientY;const d1=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)o.tdist=clamp(o.tdist*d0/Math.max(1,d1),3,40);pinch=1;return}
  o.taz-=(e.clientX-p.x)*.006;o.tel=clamp(o.tel+(e.clientY-p.y)*.005,-.12,1.3);p.x=e.clientX;p.y=e.clientY});
 const up=e=>ptrs.delete(e.pointerId);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
 canvas.addEventListener('wheel',e=>{e.preventDefault();st.orb.tdist=clamp(st.orb.tdist*(e.deltaY>0?1.1:.9),3,40)},{passive:false});
 canvas.addEventListener('dblclick',()=>camTo('front'));
 $('cv').style.display='none';bay.classList.add('is3d');
 new ResizeObserver(()=>{const W=bay.clientWidth,H=bay.clientHeight;if(!W||!H)return;renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();const sc=renderer.getPixelRatio()*H/(2*Math.tan(cam.fov*Math.PI/360));for(const k in P3)P3[k].p.material.uniforms.scale.value=sc}).observe(bay);
 return st}
function camTo(k){const o=G3.orb;if(k==='side'){o.taz=0;o.tel=.08}else if(k==='front'){o.taz=-.62;o.tel=.2}else{o.taz=.72;o.tel=.24}o.tdist=k==='rear'?11.5:13}

/* ---- engine model ---- */
function engineKey(){return JSON.stringify([d.type,d.D,d.bpr,d.opr,d.ab,d.noz,d.rev,d.tvc,d.spools,d.stages,d.tstages,d.prop,d.inlet,d.chevrons,d.vigv,d.mat])}
function cutMat(o,phys){const m=phys?new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,...o}):new THREE.MeshStandardMaterial({side:THREE.DoubleSide,...o});m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n if(!gl_FrontFacing) diffuseColor.rgb=vec3(.58,.14,.08);')};return m}
// airfoil blade: span along +X from the root, chord along the engine axis (Y), thickness along Z
function bladeGeo(o){const ns=o.ns||6,nc=o.nc||7,pos=[],idx=[],row=2*(nc+1);
 const uv=[];for(let i=0;i<=ns;i++){const f=i/ns,x_=o.span*f,c=o.c0+(o.c1-o.c0)*f,st=o.s0+(o.s1-o.s0)*Math.pow(f,o.tp||1),sw=(o.sweep||0)*f*f,ln=(o.lean||0)*f*f,cs=Math.cos(st),sn=Math.sin(st),cam=(o.cam0!=null?o.cam0+(o.cam1-o.cam0)*f:(o.cam||0));
  for(let s=0;s<2;s++)for(let j=0;j<=nc;j++){const xc=(1-Math.cos(j/nc*Math.PI))/2,tk=5*o.th*(.2969*Math.sqrt(xc)-.126*xc-.3516*xc*xc+.2843*xc*xc*xc-.1036*xc*xc*xc*xc),cm=cam*4*xc*(1-xc),zz=(cm+(s?-tk:tk))*c,yy=(xc-.5)*c;
   pos.push(x_,yy*cs-zz*sn+sw,yy*sn+zz*cs+ln);uv.push(xc,f)}}
 for(let i=0;i<ns;i++)for(let s=0;s<2;s++)for(let j=0;j<nc;j++){const a=i*row+s*(nc+1)+j,b=a+row;if(s)idx.push(a,a+1,b,a+1,b+1,b);else idx.push(a,b,a+1,b,b+1,a+1)}
 const tb=ns*row;for(let j=0;j<nc;j++){const a=tb+j,b=tb+nc+1+j;idx.push(a,b,a+1,a+1,b,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}

function buildEngine(){const T=THREE,t=d.type,fan=t==='turbofan',hb=fan&&d.bpr>=1.5,lbf=fan&&!hb,isR=ram(t),scr=t==='scramjet',sh=t==='turboshaft',tp=t==='turboprop',shaft=sh||tp;
 const kL=isR?(scr?6:7):hb?2.2:lbf?3.8:tp?4.2:sh?3.6:3.1,Lreal=d.D*kL,k=LEN3/Lreal,R=d.D/2*k,y0=-LEN3/2,Y=u=>y0+u*LEN3,du=l=>l/LEN3;
 const root=new T.Group(),ax=new T.Group();ax.rotation.z=-Math.PI/2;root.add(ax);
 const parts={rows:[],shell:[],rot1:[],rot2:[],therm:[],hot:[],labels:[],mats:[],texs:[]};
 const F=pts=>{const f=mono3(pts);return u=>R*f(u)};
 const P=(r,u,ph)=>new T.Vector3(r*Math.sin(ph),Y(u),r*Math.cos(ph));
 // ---- materials ----
 const mk=m=>{parts.mats.push(m);return m};
 const z=isR?null:hb?{fan:[.1,.16],comp:[.22,.51],comb:[.52,.6],turb:[.6,.8],ab:null,noz:[.8,1]}:lbf?{fan:[.02,.1],comp:[.12,.46],comb:[.46,.58],turb:[.58,.7],ab:d.ab?[.7,.93]:null,noz:[.7,1]}:zones(d);
 // casing heat staining by axial position: straw and bronze over the hot section, blued tailpipe
 const heatTex=canvasTex(8,512,(g,w,h)=>{for(let y=0;y<h;y++){const u=1-y/h;let c=[176,182,184],tt=0;if(isR)tt=clamp((u-.35)/.5);else if(z){if(u>z.comb[0]-.02)tt=clamp((u-z.comb[0]+.02)/.08)*.55;if(u>z.turb[0])tt=.75;if(u>z.turb[1])tt=z.ab?.9:.8}
  const pal=[[176,182,184],[189,176,140],[160,118,80],[96,92,124],[78,72,70]],q=tt*(pal.length-1),i=Math.min(pal.length-2,Math.floor(q)),f=q-i;c=pal[i].map((v,j)=>v+(pal[i+1][j]-v)*f);g.fillStyle=`rgb(${c.map(v=>v|0)})`;g.fillRect(0,y,w,1)}});parts.texs.push(heatTex);
 const mat={
  paint:mk(cutMat({color:0xe6e8e9,metalness:.05,roughness:.34,clearcoat:.6,clearcoatRoughness:.25},1)),paintGrey:mk(cutMat({color:0x9ea4a6,metalness:.1,roughness:.42,clearcoat:.4},1)),
  lip:mk(cutMat({color:0xd9dde0,metalness:1,roughness:.16})),barrel:mk(cutMat({color:0xa2a8ab,metalness:.35,roughness:.55})),
  ti:mk(cutMat({color:0xa3a9ab,metalness:.9,roughness:.36,roughnessMap:G3.TX.brushed})),casing:mk(cutMat({color:0xffffff,map:heatTex,metalness:.85,roughness:.42,roughnessMap:G3.TX.brushed})),
  dark:mk(cutMat({color:0x2b302f,metalness:.7,roughness:.5})),hub:mk(new T.MeshStandardMaterial({color:0x737b7b,metalness:.9,roughness:.33,side:T.DoubleSide})),
  spin:mk(new T.MeshPhysicalMaterial({color:0xffffff,map:G3.TX.swirl,metalness:.3,roughness:.3,clearcoat:.8})),
  fanB:mk(new T.MeshStandardMaterial({color:d.bpr>=8?0x30363b:0x9fa7ab,metalness:d.bpr>=8?.35:.95,roughness:d.bpr>=8?.38:.22,side:T.DoubleSide})),
  blade:mk(new T.MeshStandardMaterial({color:0xc2c8c9,metalness:.95,roughness:.26,side:T.DoubleSide})),bladeLP:mk(new T.MeshStandardMaterial({color:0xaab5bd,metalness:.9,roughness:.3,side:T.DoubleSide})),
  stator:mk(new T.MeshStandardMaterial({color:0x6b7472,metalness:.85,roughness:.4,side:T.DoubleSide})),ngv:mk(new T.MeshStandardMaterial({color:0xcfc6b2,metalness:.15,roughness:.7,side:T.DoubleSide})),
  liner:mk(cutMat({color:0xffffff,map:G3.TX.liner,metalness:.6,roughness:.5,emissive:0x000000})),turb:new T.MeshStandardMaterial({color:0xb19a72,metalness:.8,roughness:.38,side:T.DoubleSide,emissive:0x000000}),
  flame:mk(new T.MeshBasicMaterial({color:0xff8a3d,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})),abFlame:mk(new T.MeshBasicMaterial({color:0xff9a4d,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})),
  pipe:mk(new T.MeshStandardMaterial({color:0xb9b7ae,metalness:.9,roughness:.3})),copper:mk(new T.MeshStandardMaterial({color:0xb4773f,metalness:.85,roughness:.35})),harness:mk(new T.MeshStandardMaterial({color:0x7a5431,metalness:.1,roughness:.85})),
  gear:mk(cutMat({color:0x5c6359,metalness:.5,roughness:.55})),bolt:mk(new T.MeshStandardMaterial({color:0x8d9294,metalness:.9,roughness:.35})),
  petal:mk(new T.MeshStandardMaterial({color:0x5b5650,metalness:.85,roughness:.45,side:T.DoubleSide})),flap:mk(new T.MeshStandardMaterial({color:0x7d8079,metalness:.85,roughness:.4,side:T.DoubleSide})),
  tiP:mk(new T.MeshStandardMaterial({color:0xa3a9ab,metalness:.9,roughness:.36,side:T.DoubleSide})),gearP:mk(new T.MeshStandardMaterial({color:0x5c6359,metalness:.5,roughness:.55,side:T.DoubleSide,flatShading:true})),
  paintGreyP:mk(new T.MeshStandardMaterial({color:0x9ea4a6,metalness:.1,roughness:.42,side:T.DoubleSide})),darkP:mk(new T.MeshStandardMaterial({color:0x2b302f,metalness:.7,roughness:.5,side:T.DoubleSide})),hz:mk(new T.MeshStandardMaterial({color:0xd9ab1f,roughness:.6})),
  screen:mk(new T.MeshStandardMaterial({color:0xc8ccc8,metalness:.8,roughness:.4,map:G3.TX.screen,transparent:true,alphaTest:.3,side:T.DoubleSide,depthWrite:false})),
  propB:mk(new T.MeshStandardMaterial({color:0x26292a,metalness:.3,roughness:.5,side:T.DoubleSide}))};
 parts.mats.push(mat.turb);
 const fin=(m,o={})=>{if(!m)return;const X=G3.TX;if(!m.roughnessMap)m.roughnessMap=o.rm||X.grime;if(!m.map&&o.col!==false)m.map=o.col||X.grimeC;m.bumpMap=o.bump||X.bump;m.bumpScale=o.bs!=null?o.bs:.2;
  m.roughness=Math.min(1,m.roughness*(o.rk||1.5));if(o.met!=null)m.metalness=o.met;if(m.envMapIntensity!=null)m.envMapIntensity=o.env||.85;m.needsUpdate=true};
 fin(mat.lip,{col:false,rk:1.4,bs:.08});['ti','tiP','barrel','dark','darkP','hub','pipe','bolt','petal','flap','stator'].forEach(k=>fin(mat[k]));
 fin(mat.casing,{bump:G3.TX.cast,bs:.12,rk:1.25});fin(mat.gear,{bump:G3.TX.cast,bs:.45,rk:1.3});fin(mat.gearP,{bump:G3.TX.cast,bs:.45,rk:1.3});fin(mat.copper,{rk:1.4});
 ['paint','paintGrey','paintGreyP'].forEach(k=>fin(mat[k],{bs:.12,rk:1.2}));fin(mat.liner,{bump:G3.TX.cast,bs:.3,rk:1.2});
 ['blade','bladeLP','fanB'].forEach(k=>fin(mat[k],{col:G3.TX.bladeC,rm:G3.TX.bladeR,bump:G3.TX.bladeR,bs:.15,rk:1.35}));
 fin(mat.turb,{col:G3.TX.bladeC,rm:G3.TX.bladeR,bump:G3.TX.bladeR,bs:.2,rk:1.3});fin(mat.ngv,{col:G3.TX.tbc,rm:G3.TX.bladeR,bs:.25,rk:1.1});
 fin(mat.propB,{col:G3.TX.bladeC,rm:G3.TX.bladeR,bs:.1,rk:1.2});
 const add=(mesh,kind,opt={})=>{mesh.castShadow=mesh.receiveShadow=true;(opt.parent||ax).add(mesh);mesh.userData={kind,...(opt.ud||{})};if(kind==='shell')parts.shell.push(mesh);if(opt.therm!==false)parts.therm.push(mesh);return mesh};
 // lathe from [r,u] points; v of the uv runs along the engine axis so axial textures line up
 const lathe=(pts,seg=72)=>{const g=new T.LatheGeometry(pts.map(([r,u])=>new T.Vector2(Math.max(.0005,r),Y(u))),seg),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setY(i,(p.getY(i)-y0)/LEN3);return g};
 // closed wall between two radius curves (outer runs forward, inner back, so front faces point out of the solid)
 const wall=(rO,rI,u0,u1,steps=48,seg=72)=>{const o=[],i=[];for(let s=0;s<=steps;s++){const u=u0+(u1-u0)*s/steps;o.push([rO(u),u]);i.push([Math.max(.001,rI(u)),u])}return lathe([...o,...i.reverse(),o[0]],seg)};
 const surf=(rF,u0,u1,steps=48,seg=72,rev)=>{const o=[];for(let s=0;s<=steps;s++){const u=u0+(u1-u0)*s/steps;o.push([rF(u),u])}return lathe(rev?o.reverse():o,seg)};
 const torus=(r,tube,u,m,kind='part',seg=72)=>add(new T.Mesh(new T.TorusGeometry(r,tube,8,seg).rotateX(Math.PI/2).translate(0,Y(u),0),m),kind);
 // curved block between radii r0..r1, axial u0..u1, centred on angle phC with width phW
 const sector=(r0,r1,u0,u1,phC,phW,seg=10)=>{const pos=[],idx=[],ph=i=>phC-phW/2+phW*i/seg,Q=(r,u,p)=>[r*Math.sin(p),Y(u),r*Math.cos(p)];for(let i=0;i<=seg;i++){const p=ph(i);pos.push(...Q(r1,u0,p),...Q(r1,u1,p),...Q(r0,u1,p),...Q(r0,u0,p))}
  for(let i=0;i<seg;i++)for(let q=0;q<4;q++){const a=i*4+q,b=i*4+(q+1)%4;idx.push(a,a+4,b,b,a+4,b+4)}const n1=seg*4;idx.push(0,1,2,0,2,3,n1,n1+2,n1+1,n1,n1+3,n1+2);
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g=g.toNonIndexed();g.computeVertexNormals();return g};
 // a fairing that follows two walls (struts, bifurcations): thickness th, radial from rIn(u) to rOut(u)
 const fairing=(rIn,rOut,u0,u1,ph,th,steps=16)=>{const pos=[],idx=[];for(let s=0;s<=steps;s++){const u=u0+(u1-u0)*s/steps,e=Math.sin(Math.PI*s/steps),w=th*(.25+.75*Math.sqrt(e)),ri=rIn(u)-.002*R,ro=rOut(u)+.002*R,cs=Math.cos(ph),sn=Math.sin(ph),tx=cs,tz=-sn;
   [[ro,w],[ro,-w],[ri,-w],[ri,w]].forEach(([r,o])=>pos.push(r*sn+tx*o,Y(u),r*cs+tz*o))}
  for(let s=0;s<steps;s++)for(let q=0;q<4;q++){const a=s*4+q,b=s*4+(q+1)%4;idx.push(a,b,a+4,b,b+4,a+4)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g=g.toNonIndexed();g.computeVertexNormals();return g};
 // blade row sized from the walls over the whole chord, so tips and roots never cross a wall
 const bladeRow=(u,hubF,tipF,n,o,m,grp,kind='blade')=>{const cmax=Math.max(o.c0,o.c1),hu=du(cmax*.55+Math.abs(o.sweep||0));let rh=0,rt=1e9;for(let s=0;s<=6;s++){const uu=u-hu+2*hu*s/6;rh=Math.max(rh,hubF(uu));rt=Math.min(rt,tipF(uu))}rh+=R*.006;rt-=R*.008;if(rt-rh<R*.01)return null;
  const g=bladeGeo({...o,span:rt-rh}),im=new T.InstancedMesh(g,m,n),mx=new T.Matrix4();for(let i=0;i<n;i++){const a=i/n*Math.PI*2+(o.phase||0);mx.makeRotationY(a);mx.setPosition(Math.cos(a)*rh,Y(u),-Math.sin(a)*rh);im.setMatrixAt(i,mx)}
  im.castShadow=im.receiveShadow=true;im.userData={kind,u0:u,u1:u};parts.therm.push(im);
  // rotor rows turn on their own, so each can be held below the speed where its blades would strobe; past that a blur band fades in
  if(grp===sp1||grp===sp2||grp===sp3){const rg=new T.Group(),bm=new T.MeshBasicMaterial({color:m.color.clone().multiplyScalar(.85),transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide});parts.mats.push(bm);
   const bl=new T.Mesh(lathe([[rh,u-hu*.8],[rt,u-hu*.8],[rt,u+hu*.8],[rh,u+hu*.8],[rh,u-hu*.8]],Math.max(48,n*2)),bm);bl.visible=false;bl.userData={kind:'blur',u0:u,u1:u};rg.add(im,bl);ax.add(rg);parts.rows.push({g:rg,n,sp:grp===sp1?1:grp===sp3?3:2,bl,a:0,u,y:Y(u),rh,rt,hot:parts.hot.some(h=>h[0]===m),hu});return im}
  (grp||ax).add(im);return im};
 const ring=(n,geo,m,place,kind='part',u=.5)=>{const im=new T.InstancedMesh(geo,m,n),mx=new T.Matrix4();for(let i=0;i<n;i++){place(mx,i);im.setMatrixAt(i,mx)}im.castShadow=true;im.receiveShadow=true;ax.add(im);im.userData={kind,u0:u,u1:u};parts.therm.push(im);if(kind==='shell')parts.shell.push(im);return im};
 const boltRing=(r,u,n,size=R*.012,kind='shell')=>ring(n,new T.CylinderGeometry(size,size,size*1.4,6),mat.bolt,(mx,i)=>{const a=i/n*Math.PI*2;mx.makeTranslation(r*Math.sin(a),Y(u),r*Math.cos(a))},kind,u);
 const flange=(r,u,kind='shell')=>{torus(r+R*.004,R*.011,u,mat.ti,kind);boltRing(r+R*.012,u,Math.round(clamp(r/R*60,24,72)),R*.009,kind)};
 const pipe=(pts,rad,m,kind='shell')=>add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),Math.max(16,pts.length*6),rad,8),m),kind);
 const along=(rF,u0,u1,ph,off,n=14,wob=0)=>{const a=[];for(let i=0;i<=n;i++){const u=u0+(u1-u0)*i/n;a.push(P(rF(u)+off,u,ph+wob*Math.sin(i*1.7)))}return a};
 const sp1=new T.Group(),sp2=new T.Group(),sp3=new T.Group();ax.add(sp1,sp2,sp3);parts.rot1.push(sp1);parts.rot2.push(sp2);
 // turbine stages per spool (2 = HP, 3 = IP, 1 = LP or free power turbine), after real layouts:
 // CFM56 1+4, GE90 2+6, Trent 1+1+5, F110 1+2, J79 3, T700 2+2, PT6 1+2
 const tPlan=(()=>{if(d.tstages>0){const n=d.tstages,h=d.spools>=2||fan||shaft?Math.max(1,Math.round(n*(fan?.3:.4))):n;return Array.from({length:n},(_,i)=>i<h?2:1)}
  let h,ip=0,l;if(shaft){h=d.opr>=11?2:1;l=2}else if(fan&&d.bpr>=1.5){if(d.spools===3){h=1;ip=1;l=clamp(Math.round(d.bpr*.45),3,6)}else{h=d.opr>30?2:1;l=clamp(Math.round(1+d.bpr*.5),2,7)}}
  else if(fan){h=1;l=2}else if(d.spools>=2){h=1;l=d.opr<10?1:2}else{h=d.opr<7?1:d.opr<12?2:3;l=0}
  return[...Array(h).fill(2),...Array(ip).fill(3),...Array(l).fill(1)]})(),nT=tPlan.length;
 let outerR=u=>R*.8,nozR=R*.5,nozU=1,bypR=0,bypU=0,inR=R,maxR=R;const L3=[];
 // ---- compressor, combustor and turbine shared by all gas turbines ----
 const core=(fo,hub,zc,opt={})=>{const cent=opt.cent,nC=clamp(nStages(d),cent?1:2,20),nAx=cent?nC-1:nC,nIP=d.spools===3?Math.round(nAx*.55):0,nLP=d.spools===3?(opt.nLP3||0):opt.nLP!=null?opt.nLP:(d.spools>=2?Math.max(1,Math.round(nC*.38)):0),c0=zc.comp[0],c1=cent?zc.comp[1]-.07:zc.comp[1],cw=(c1-c0)/Math.max(1,nAx);
  // rotor blades: aspect ratio falls from ~2.6 at the front to ~1.3 at the back; count from a solidity of ~1.25 (CFM56 HPC: 38 blades at stage 1, ~76 at the back)
  for(let i=0;i<nAx;i++){const u=c0+cw*(i+.3),f=nAx>1?i/(nAx-1):0,lp=i<nLP,ip=!lp&&i<nLP+nIP,span=fo(u)-hub(u),ar=2.6-1.3*f,ch=Math.min(LEN3*cw*.6,span/ar),rm=(fo(u)+hub(u))/2,nb=Math.round(clamp(2*Math.PI*rm*1.25/ch,14,140));
   bladeRow(u,hub,fo,nb,{c0:ch,c1:ch*.85,th:.07,s0:.45,s1:.8,cam:.05,ns:4,nc:6},lp||ip?mat.bladeLP:mat.blade,lp?sp1:ip?sp3:sp2);
   bladeRow(u+cw*.5,hub,fo,Math.round(nb*1.2),{c0:ch*.75,c1:ch*.7,th:.06,s0:-.25,s1:-.35,cam:.06,ns:3,nc:5},mat.stator,null,'stator')}
  if(d.vigv){const u=c0-.012;bladeRow(u,hub,fo,28,{c0:LEN3*.012,c1:LEN3*.012,th:.1,s0:.15,s1:.25,ns:3,nc:5},mat.stator,null,'stator')}
  // variable vanes (inlet guide vanes and the first HP stators): each vane spindle comes through the casing to a lever, all levers on a stage share a unison ring
  if(d.vigv&&opt.vsv!==false){const hw=opt.hw||'shell',st=[[c0-.012,28]];for(let i=nLP+nIP;i<Math.min(nAx,nLP+nIP+3);i++){const u=c0+cw*(i+.3)+cw*.5,span=fo(u)-hub(u),ar=2.6-1.3*(nAx>1?i/(nAx-1):0),ch=Math.min(LEN3*cw*.6,span/ar);st.push([u,Math.round(clamp(2*Math.PI*(fo(u)+hub(u))/2*1.25/ch,14,140)*1.2)])}
   let ua_=null,ub_=null;st.forEach(([u,n])=>{const r0=opt.casingR(u);if(!(r0>0))return;ua_=ua_==null?u:Math.min(ua_,u);ub_=ub_==null?u:Math.max(ub_,u);
    ring(n,new T.CylinderGeometry(R*.005,R*.005,R*.026,5).rotateZ(Math.PI/2).translate(r0+R*.013,0,0),mat.ti,(mx,j)=>{mx.makeRotationY(j/n*Math.PI*2);mx.setPosition(0,Y(u),0)},hw,u);
    ring(n,new T.BoxGeometry(R*.007,LEN3*.012,R*.006).translate(r0+R*.026,-LEN3*.006,0),mat.lip,(mx,j)=>{mx.makeRotationY(j/n*Math.PI*2);mx.setPosition(0,Y(u),0)},hw,u);
    torus(r0+R*.03,R*.006,u-.012,mat.tiP,hw,96)});
   if(ua_!=null&&ub_>ua_){const ph=TOP3+1.05,ra=opt.casingR((ua_+ub_)/2)+R*.05,act=new T.Mesh(new T.CylinderGeometry(R*.018,R*.018,LEN3*(ub_-ua_+.02),10),mat.gear);act.position.copy(P(ra,(ua_+ub_)/2,ph));add(act,hw)}}
  if(cent){// centrifugal last stage: impeller sweeps the flow outward into a diffuser
   const ua=c1+.005,ub=zc.comp[1],imp=lathe([[hub(ua),ua],[hub(ua)*1.05,ua+(ub-ua)*.4],[fo(ub)*.86,ub-.012],[fo(ub)*.88,ub],[hub(ub)*.6,ub+.005]],64);add(new T.Mesh(imp,mat.blade),'part',{parent:sp2});
   const vg=[];for(let i=0;i<17;i++){const a=i/17*Math.PI*2,pts=[];for(let s=0;s<=6;s++){const f=s/6,u=ua+(ub-ua)*f,r=hub(ua)*1.06+(fo(ub)*.87-hub(ua)*1.06)*f*f;pts.push(new T.Vector3(r*Math.sin(a+f*.5),Y(u),r*Math.cos(a+f*.5)))}vg.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts),12,R*.012,4))}
   for(let i=0;i<17;i++){const a=(i+.5)/17*Math.PI*2,pts=[];for(let s=0;s<=4;s++){const f=.45+.55*s/4,u=ua+(ub-ua)*f,r=hub(ua)*1.06+(fo(ub)*.87-hub(ua)*1.06)*f*f;pts.push(new T.Vector3(r*Math.sin(a+f*.5),Y(u),r*Math.cos(a+f*.5)))}vg.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts),8,R*.009,4))}
   vg.forEach(g=>add(new T.Mesh(g,mat.blade),'blade',{parent:sp2}));
   // vaned radial diffuser round the impeller tip, slowing the flow before it turns back towards the combustor
   const ud=ub+.006,d0=fo(ub)*.9,d1=Math.min(fo(ud),fo(ub))*.985;if(d1>d0+R*.02)ring(24,new T.BoxGeometry(d1-d0,LEN3*.01,R*.012).rotateY(.45).translate((d0+d1)/2,0,0),mat.stator,(mx,i)=>{mx.makeRotationY(i/24*Math.PI*2);mx.setPosition(0,Y(ud),0)},'stator',ud)}
  // combustor: annular liner with a rounded dome, fuel nozzles and igniters
  const cb0=zc.comb[0]+.008,cb1=zc.comb[1]-.006,cm=(cb0+cb1)/2,rO=fo(cm)-R*.035,rI=hub(cm)+R*.035,rM=(rO+rI)/2,hh=(rO-rI)/2,lp_=[];
  for(let s=0;s<=14;s++){const a=Math.PI/2+s/14*Math.PI;lp_.push([rM+Math.sin(a)*hh*-1,cb0+du(hh)*.9+Math.cos(a)*du(hh)*.9])}
  const tO=Math.min(fo(cb1)-R*.02,rO),tI=Math.max(hub(cb1)+R*.02,rI);lp_.push([tO,cb1],[tI,cb1],lp_[0]);
  add(new T.Mesh(lathe(lp_,64),mat.liner),'liner');parts.comb={y:Y(cm),r:rM,h:hh};
  {const nH=Math.round(clamp(2*Math.PI*rO/(R*.07),16,64));[.45,.7].forEach((f,k)=>{const uh=cb0+(cb1-cb0)*f,rr=rO+(tO-rO)*f;ring(nH,new T.CylinderGeometry(R*(k?.011:.015),R*(k?.011:.015),R*.008,10).rotateZ(Math.PI/2).translate(rr+R*.001,0,0),mat.dark,(mx,j)=>{mx.makeRotationY((j+k*.5)/nH*Math.PI*2);mx.setPosition(0,Y(uh),0)},'liner',uh)})}
  const fl=new T.Mesh(lathe([[rM,cb0+du(hh)*.6],[rO*.97,cb0+du(hh)*1.8],[tO*.96,cb1],[tI*1.04,cb1],[rI*1.03,cb0+du(hh)*1.8],[rM,cb0+du(hh)*.6]],48),mat.flame);add(fl,'flame',{therm:false});parts.flame=fl;
  const nN=Math.round(clamp(rM/R*40,12,30)),stemL=opt.casingR(cb0)-rM;
  ring(nN,new T.CylinderGeometry(R*.012,R*.012,stemL,6).rotateZ(Math.PI/2).translate(rM+stemL/2,0,0),mat.copper,(mx,i)=>{const a=i/nN*Math.PI*2;mx.makeRotationY(a);mx.setPosition(0,Y(cb0+du(hh)*.3),0)},'part',cb0);
  ring(nN,new T.CylinderGeometry(R*.022,R*.014,R*.05,8).translate(rM,0,0),mat.pipe,(mx,i)=>{const a=i/nN*Math.PI*2;mx.makeRotationY(a);mx.setPosition(0,Y(cb0+du(hh)*.3)+R*.02,0)},'part',cb0);
  [TOP3+.7,TOP3-.7].forEach(a=>{const ig=new T.Mesh(new T.CylinderGeometry(R*.014,R*.014,opt.casingR(cm)-rO+R*.06,6).rotateZ(Math.PI/2),mat.bolt);ig.position.copy(P((opt.casingR(cm)+rO)/2,cm,a));ig.rotation.y=a-Math.PI/2;add(ig,'part')});
  // turbine: coated nozzle guide vanes, hot HP blades, longer LP blades
  // HP blades are short and stubby (aspect ratio ~1.6, ~60-90 per row); LP blades are long and slender (~4.5, 100+ per row)
  const tw=(zc.turb[1]-zc.turb[0])/nT;
  for(let i=0;i<nT;i++){const sp=tPlan[i],u=zc.turb[0]+tw*(i+.55),lp=sp!==2,span=fo(u)-hub(u),ar=sp===2?1.6:sp===3?2.6:hb?4.2:2.4,ch=Math.min(LEN3*tw*.5,span/ar),rm=(fo(u)+hub(u))/2,nb=Math.round(clamp(2*Math.PI*rm*(lp?1.1:1.35)/ch,20,160));
   bladeRow(u-tw*.42,hub,fo,Math.round(nb*.55),{c0:ch*.9,c1:ch*.9,th:.16,s0:.75,s1:.8,cam:.16,ns:3,nc:6,phase:.1},mat.ngv,null,'stator');
   const tm=mat.turb.clone();tm.color.set(lp?0x9fa2a0:0xb19a72);parts.mats.push(tm);parts.hot.push([tm,i]);bladeRow(u,hub,fo,nb,{c0:ch,c1:ch*.92,th:lp?.1:.13,s0:-.6,s1:-.85,cam:-.14,ns:4,nc:6},tm,sp===1?sp1:sp===3?sp3:sp2)}
  // spool shafts
  const s0=opt.shaft0!=null?opt.shaft0:zc.comp[0],sf=new T.Mesh(new T.CylinderGeometry(R*.05,R*.05,LEN3*(zc.turb[1]-s0),16).translate(0,Y((zc.turb[1]+s0)/2),0),mat.hub);add(sf,'part',{parent:sp1});
  return {nC}};
 // ================= HIGH-BYPASS TURBOFAN =================
 if(hb){
  const Ln=clamp(.68-.022*d.bpr,.44,.62),fu=.13,us=Ln*.62;
  const nIn=F([[0,.928],[.05,.956],[fu-.02,.968],[fu+.06,.968],[.3,.955],[Ln*.85,.9],[Ln,.85]]),nOut=F([[0,.99],[.035,1.045],[.12,1.078],[.3,1.09],[Ln*.8,1.025],[Ln,.885]]);
  const cfo=F([[.2,.47],[.24,.45],[.3,.41],[.36,.385],[.51,.31],[.53,.36],[.59,.36],[.605,.33],[.64,.335],[.8,.44],[.84,.43],[.9,.385]]);
  const cco=F([[.2,.475],[.24,.52],[.3,.555],[.42,.575],[.55,.575],[.66,.55],[.76,.52],[.84,.48],[.9,.42]]);
  const hub=F([[fu-.02,.29],[fu+.03,.3],[.2,.295],[.24,.27],[.3,.25],[.36,.235],[.51,.255],[.525,.2],[.59,.2],[.6,.25],[.64,.255],[.8,.275],[.84,.25],[.9,.215],[.96,.12],[1,.02]]);
  const caseO=u=>cfo(u)+R*.02;
  // nacelle: polished lip, painted cowl, grey acoustic inner barrel, translating sleeve
  {const o0=nOut(0),i0=nIn(0),rc=(o0+i0)/2,rr=(o0-i0)/2;
   const lipPts=[];for(let s=0;s<=16;s++){const a=s/16*Math.PI;lipPts.push([rc+rr*Math.cos(a)*-1,-du(rr)*1.2*Math.sin(a)])}
   // inner(0) -> front -> outer(0), then a short run aft on the outside
   const lp=[];for(let s=0;s<=10;s++){const u=.03*(1-s/10);lp.push([nIn(u),u])}lipPts.forEach(p=>lp.push(p));for(let s=0;s<=10;s++){const u=.03*s/10;lp.push([nOut(u),u])}
   add(new T.Mesh(lathe(lp,96),mat.lip),'shell',{ud:{cold:1}});
   add(new T.Mesh(surf(nOut,.03,us,40,96),mat.paint),'shell',{ud:{cold:1}});add(new T.Mesh(surf(nIn,.03,us,40,96,1),mat.barrel),'shell',{ud:{cold:1}});
   const sl=new T.Group();ax.add(sl);parts.sleeve=sl;const sO=new T.Mesh(surf(nOut,us,Ln,30,96),mat.paint),sI=new T.Mesh(surf(nIn,us,Ln,30,96,1),mat.barrel),te=new T.Mesh(lathe([[nOut(Ln),Ln],[nIn(Ln),Ln]],96),mat.ti),fr=new T.Mesh(lathe([[nIn(us),us],[nOut(us),us]],96),mat.dark);
   [sO,sI,te,fr].forEach(m=>add(m,'shell',{parent:sl,ud:{cold:1}}));
   // fixed cowl aft face (torque box) that the sleeve closes against
   add(new T.Mesh(lathe([[nOut(us),us],[nIn(us),us]],96),mat.dark),'shell',{ud:{cold:1}});
   // blocker doors: hinged at the sleeve's forward inner edge; drag links anchored on the core cowl pull them down across the bypass duct as the sleeve slides aft
   if(d.rev){const SH=.12,nb=16,uh=us+.012,rh=nIn(uh)-R*.004,th0=Math.atan2(nIn(uh)-nIn(uh+.06),.06*LEN3),thD=1.45,Yh=Y(uh);
    let dl=R*.3;for(let it=0;it<8;it++){const ut=uh+SH+dl*Math.cos(thD)/LEN3;dl=(rh-cco(ut)-R*.03)/Math.sin(thD)}
    const la=dl*.62,Dp=(th,sh)=>[rh-la*Math.sin(th),Yh+sh+la*Math.cos(th)],Ds=Dp(th0,0),Dd=Dp(thD,SH*LEN3);
    let ua=uh,bestE=1e9;for(let k=0;k<=400;k++){const u=uh-.15+(SH+.35)*k/400,A=[cco(u)+R*.012,Y(u)],e=Math.abs(Math.hypot(Ds[0]-A[0],Ds[1]-A[1])-Math.hypot(Dd[0]-A[0],Dd[1]-A[1]));if(e<bestE){bestE=e;ua=u}}
    const rA=cco(ua)+R*.012,YA=Y(ua),Lk=Math.hypot(Ds[0]-rA,Ds[1]-YA),bif=[TOP3,BOT3],near=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<1e-6,ex=r=>R*.065/r;
    const rt=rh-dl*Math.sin(thD),doors=[],links=[],lg=new T.CylinderGeometry(R*.008,R*.008,1,8),hg0=new T.CylinderGeometry(R*.014,R*.014,1,8).rotateZ(Math.PI/2);
    for(let i=0;i<nb;i++){let p0=i/nb*Math.PI*2,p1=(i+1)/nb*Math.PI*2;const pc=(p0+p1)/2,g0=.005;
     const e0h=bif.some(b=>near(p0,b))?ex(rh):g0,e1h=bif.some(b=>near(p1,b))?ex(rh):g0,e0t=bif.some(b=>near(p0,b))?ex(rt):g0,e1t=bif.some(b=>near(p1,b))?ex(rt):g0;
     const sh=new T.Shape();sh.moveTo(rh*(p0+e0h-pc),0);sh.lineTo(rh*(p1-e1h-pc),0);sh.lineTo(rt*(p1-e1t-pc),dl);sh.lineTo(rt*(p0+e0t-pc),dl);sh.closePath();
     const piv=new T.Group();piv.position.copy(P(rh,uh,pc));piv.rotation.order='YXZ';piv.rotation.y=pc;piv.rotation.x=-th0;sl.add(piv);
     const door=new T.Mesh(new T.ExtrudeGeometry(sh,{depth:R*.014,bevelEnabled:false}).translate(0,0,-R*.014),mat.barrel);door.userData={kind:'part'};door.castShadow=true;piv.add(door);
     const rib=new T.Mesh(new T.BoxGeometry(R*.012,dl*.9,R*.02).translate(0,dl*.5,-R*.024),mat.darkP);rib.userData={kind:'part'};piv.add(rib);
     const hp=new T.Mesh(hg0,mat.tiP);hp.scale.x=rh*(p1-p0)*.5;hp.userData={kind:'part'};piv.add(hp);doors.push(piv);
     const lk=new T.Mesh(lg,mat.tiP);lk.userData={kind:'part'};lk.castShadow=true;ax.add(lk);links.push([lk,pc])}
    parts.rev={SH,rh,la,Yh,rA,YA,Lk,th0,thD,doors,links,th:th0};parts.blockers=doors}}
  if(d.rev){const SH=.12,c0u=us+.008,c1u=us+SH*.92;let ri=0,ro=1e9;for(let q=0;q<=12;q++){const u=c0u+(c1u-c0u)*q/12;ri=Math.max(ri,nIn(u));ro=Math.min(ro,nOut(u))}ri+=R*.016;ro-=R*.022;
   const beta=.62,ch=(ro-ri)/Math.cos(beta)*.9,spanW=(c1u-c0u)*LEN3,nr=Math.max(5,Math.round(spanW/(ch*.5))),n=48,rc=(ri+ro)/2,actA=[.25,.75,1.25,1.75].map(k=>k*Math.PI),gap=a=>actA.some(b=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<.075)||[TOP3,BOT3].some(b=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))<.09);
   const vane=new T.BoxGeometry(2*Math.PI*rc/n*.9,R*.007,ch).rotateX(beta),list=[];for(let r=0;r<nr;r++)for(let j=0;j<n;j++){const a=(j+.5)/n*Math.PI*2;if(!gap(a))list.push([a,c0u+(c1u-c0u)*(r+.5)/nr])}
   const m4=new T.Matrix4(),cas=new T.InstancedMesh(vane,mat.darkP,list.length);list.forEach(([a,u],i)=>{m4.makeRotationY(a).setPosition(rc*Math.sin(a),Y(u),rc*Math.cos(a));cas.setMatrixAt(i,m4)});add(cas,'part');parts.cascade=cas;cas.userData.u0=us;
   const sbG=new T.BoxGeometry(R*.012,spanW,ro-ri),sbl=[];for(let j=0;j<n;j+=4){const a=j/n*Math.PI*2;if(!gap(a))sbl.push(a)}const sb=new T.InstancedMesh(sbG,mat.darkP,sbl.length);sbl.forEach((a,i)=>{m4.makeRotationY(a).setPosition(rc*Math.sin(a),Y((c0u+c1u)/2),rc*Math.cos(a));sb.setMatrixAt(i,m4)});add(sb,'part');
   [c0u-.004,c1u+.004].forEach(u=>add(new T.Mesh(wall(()=>ro,()=>ri,u-.003,u+.003,1,96),mat.tiP),'part'));
   // sleeve actuators: bodies fixed in the cowl, rods ride on the sleeve and slide out as it moves aft
   let ra0=0,ra1=1e9;for(let q=0;q<=10;q++){const u=us-.15+.15*q/10;ra0=Math.max(ra0,nIn(u)+(u<.3?R*.062:R*.01));ra1=Math.min(ra1,nOut(u))}const rb=Math.min((ra0+ra1)/2,ra1-R*.03);
   actA.forEach(a=>{const bL=.15*LEN3,body=new T.Mesh(new T.CylinderGeometry(R*.02,R*.02,bL,12),mat.gear);body.position.copy(P(rb,us-.075,a));add(body,'shell');
    const rod=new T.Mesh(new T.CylinderGeometry(R*.009,R*.009,.14*LEN3,10),mat.lip);rod.position.copy(P(rb,us-.07,a));add(rod,'part',{parent:parts.sleeve})})}
  // fan case (metal, inside the cowl) with the accessory gearbox slung underneath
  add(new T.Mesh(wall(u=>nIn(u)+R*.05,u=>nIn(u)+R*.006,.06,.3,30,96),mat.ti),'shell',{ud:{cold:1}});[.08,.2,.29].forEach(u=>torus(nIn(u)+R*.052,R*.008,u,mat.ti,'shell'));
  const gbR=nIn(.24)+R*.052;add(new T.Mesh(sector(gbR,gbR+R*.04,.17,.29,BOT3-.35,.55),mat.gearP),'shell');
  [.19,.23,.27].forEach((u,i)=>{const c=new T.Mesh(new T.CylinderGeometry(R*.03,R*.03,LEN3*.025,12),mat.gear);c.position.copy(P(gbR+R*.03,u,BOT3-.6+i*.25));add(c,'shell')});
  pipe(along(u=>nIn(u)+R*.05,.1,.3,TOP3+.5,R*.012,8),R*.008,mat.pipe);pipe(along(u=>nIn(u)+R*.05,.08,.3,TOP3-.9,R*.014,8),R*.01,mat.harness);
  // spinner with the painted spiral, fan, outlet guide vanes, bifurcations
  const spn=[];for(let s=0;s<=18;s++){const f=s/18,u=fu-.085+.115*f;spn.push([R*.3*Math.pow(Math.sin(f*Math.PI/2),.85),u])}add(new T.Mesh(lathe(spn,64),mat.spin),'part',{parent:sp1});
  const nf=Math.round(clamp(30-d.bpr*1.1,16,26)),fch=R*clamp(.42*20/nf,.26,.5);
  bladeRow(fu,hub,nIn,nf,{c0:fch*.68,c1:fch,th:.075,s0:.32,s1:1.08,cam0:.08,cam1:.03,sweep:R*.05,lean:R*.03,tp:.8,ns:12,nc:8},mat.fanB,sp1);
  torus(nIn(fu)+R*.002,R*.006,fu,mat.ti,'part');
  bladeRow(.255,cco,nIn,Math.round(nf*2.1),{c0:LEN3*.03,c1:LEN3*.035,th:.07,s0:-.15,s1:-.2,cam:.1,ns:4,nc:6},mat.stator,null,'stator');
  [TOP3,BOT3].forEach(ph=>add(new T.Mesh(fairing(cco,nIn,.3,Ln-.02,ph,R*.05),mat.paintGreyP),'shell'));
  // splitter lip, core cowl and the metal core casing underneath it
  add(new T.Mesh(wall(cco,cfo,.2,.235,8),mat.ti),'part');add(new T.Mesh(wall(cco,u=>cco(u)-R*.012,.235,.9,40),mat.paintGrey),'shell');
  add(new T.Mesh(wall(caseO,cfo,.235,.9,48),mat.casing),'part');  [.33,.51,.6,.64,.8].forEach(u=>flange(caseO(u),u,'part'));for(let i=0;i<5;i++)torus(caseO(.62+i*.035)+R*.012,R*.005,.62+i*.035,mat.pipe,'part');
  torus(caseO(.53)+R*.02,R*.009,.53,mat.copper,'part');
  pipe(along(caseO,.3,.52,TOP3+.4,R*.02,10),R*.007,mat.pipe,'part');pipe(along(caseO,.32,.78,BOT3+.5,R*.018,14),R*.009,mat.harness,'part');pipe(along(caseO,.28,.6,BOT3-.4,R*.02,10),R*.007,mat.copper,'part');
  // booster (LP) + HP compressor, combustor, turbines
  const nb=clamp(Math.round(1+d.bpr*.25),1,4);core(cfo,hub,{comp:z.comp,comb:z.comb,turb:z.turb},{nLP:nb,casingR:caseO,shaft0:fu,hw:'part'});
  // turbine rear frame struts, core nozzle and plug
  bladeRow(.82,hub,cfo,12,{c0:LEN3*.035,c1:LEN3*.035,th:.18,s0:0,s1:0,ns:2,nc:6},mat.ti,null,'stator');
  add(new T.Mesh(lathe([[hub(.8),.8],[hub(.84),.84],[hub(.9),.9],[hub(.96),.96],[.001,1]]),mat.casing),'part');
  // hub drum (the bit you see between blade rows in the cutaway)
  {const hp=[];for(let s=0;s<=80;s++){const u=fu-.02+(.8-fu+.02)*s/80;hp.push([hub(u)-R*.002,u])}add(new T.Mesh(lathe(hp,64),mat.hub),'part')}
  outerR=u=>u<=Ln?nOut(u):cco(u);nozR=cfo(.9);nozU=.9;bypR=nIn(Ln);bypU=Ln;inR=nOut(0);maxR=nOut(.3);parts.Ln=Ln;parts.us=us;
  if(d.chevrons){const n=12,rn=cco(.9);for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=new T.Mesh(new T.ConeGeometry(rn*.15,LEN3*.03,3),mat.casing);c.position.copy(P(rn*.99,.9+.012,a));c.rotation.y=a;add(c,'part')}
   const rb=nIn(Ln);for(let i=0;i<16;i++){const a=i/16*Math.PI*2,c=new T.Mesh(new T.ConeGeometry(rb*.11,LEN3*.03,3),mat.paint);c.position.copy(P(rb+R*.015,Ln+.012,a));c.rotation.y=a;add(c,'shell',{parent:parts.sleeve})}}
  L3.push(['Fan',fu],['Booster',.27],['HP compressor',.43],['Combustor',.56],['HP turbine',.62],['LP turbine',.72],['Core nozzle',.9],['Bypass duct',Ln*.8]);if(d.rev)L3.push(['Reverser cascades',us+.05])}
 // ================= TURBOJET, LOW-BYPASS FAN, TURBOPROP, TURBOSHAFT =================
 else if(!isR){
  const abz=z.ab,cd=d.noz==='cd';let fo,hub,cc=null,cf=null;
  if(lbf){const foP=[[0,.86],[.1,.865],[.3,.855],[.68,.84]];if(abz)foP.push([.73,.8],[abz[1],.8],[1,.78]);else if(cd)foP.push([.8,.7],[.92,.56],[1,.62]);else foP.push([.82,.68],[1,.55]);fo=F(foP);
   cc=F([[.11,.6],[.2,.585],[.46,.52],[.48,.565],[.58,.575],[.62,.55],[.7,.5]]);cf=u=>cc(u)-R*.035;
   hub=F([[0,.05],[.02,.26],[.1,.33],[.12,.3],[.46,.4],[.48,.33],[.58,.33],[.6,.38],[.7,.4],[.76,.25],[.82,.03],[.84,.01]])}
  else if(shaft){const c0s=Math.max(.13,.39-Math.max(0,nStages(d)-1)*.06);z.comp[0]=c0s;fo=F([[0,.5],[.06,.55],[c0s,.56],[.37,.43],[.4,.45],[.46,.56],[.5,.6],[.6,.6],[.62,.46],[.8,.56],[.86,.58],[1,.58]]);
   hub=F([[0,.2],[.06,.24],[c0s,.27],[.37,.32],[.46,.34],[.48,.26],[.6,.26],[.62,.3],[.8,.36],[.85,.2],[.9,.03],[.92,.01]])}
  else{const foP=[[0,.78],[.08,.78],[z.comp[1],.6],[z.comp[1]+.03,.74],[z.comb[1]-.03,.76],[z.comb[1],.66],[z.turb[1],.72]];if(abz)foP.push([abz[0]+.03,.78],[abz[1],.78],[1,.76]);else if(cd)foP.push([.84,.66],[.93,.5],[1,.6]);else foP.push([.86,.64],[1,.5]);fo=F(foP);
   hub=F([[-.03,.0],[-.02,.06],[.0,.14],[.04,.25],[.08,.3],[z.comp[1],.48],[z.comp[1]+.03,.38],[z.comb[1]-.02,.38],[z.comb[1],.45],[z.turb[1],.48],[z.turb[1]+.07,.28],[z.turb[1]+.13,.03],[z.turb[1]+.15,.01]])}
  const coreFo=lbf?cf:fo,co=u=>fo(u)+R*.045;
  // outer casing, flanges, bolt rings
  add(new T.Mesh(wall(co,fo,0,1,96,96),mat.casing),'shell');
  const fl=[z.comp[0],(z.comp[0]+z.comp[1])/2,z.comb[0],z.comb[1],z.turb[1]];if(abz)fl.push(abz[0]+.08,abz[1]);fl.forEach(u=>flange(co(u),u));
  // inlet: bellmouth with an FOD guard for ground runs (hidden when the air-supply duct is connected)
  if(!tp){const bg=new T.Group();ax.add(bg);parts.bell=bg;const r0=fo(0),rr=r0*.45,bp=[];for(let s=0;s<=20;s++){const a=s/20*Math.PI*.5;bp.push([r0+rr*(1-Math.cos(a)),-du(rr)*Math.sin(a)*1.4])}
   const off=bp.slice().reverse().map(([r,u])=>[r+R*.03,u]),lp=[...off,[co(0),0],...bp,off[0]];add(new T.Mesh(lathe(lp,72),mat.lip),'shell',{parent:bg,ud:{cold:1}});
   const Rs=(r0+rr+R*.03)/.988,dome=new T.Mesh(new T.SphereGeometry(Rs,40,12,0,Math.PI*2,0,Math.PI*.45).rotateX(Math.PI).scale(1,.45,1).translate(0,Y(0)-rr*1.4+Rs*.07,0),mat.screen);add(dome,'shell',{parent:bg,therm:false});dome.userData.cold=1}
  // nose: spinner or bullet, front frame struts
  if(lbf){const spn=[];for(let s=0;s<=14;s++){const f=s/14;spn.push([hub(.02)*Math.pow(Math.sin(f*Math.PI/2),.8),-.05+.07*f])}add(new T.Mesh(lathe(spn,48),mat.spin),'part',{parent:sp1})}
  else if(!tp)bladeRow(.035,hub,fo,shaft?6:8,{c0:LEN3*.04,c1:LEN3*.04,th:.16,s0:0,s1:0,ns:2,nc:6},mat.ti,null,'stator');
  // fan stages (low bypass), splitter, core casing, bypass duct, lobed mixer
  if(lbf){const nfs=d.bpr<.6?3:2,fw=(z.fan[1]-z.fan[0])/nfs;for(let i=0;i<nfs;i++){const u=z.fan[0]+fw*(i+.35);bladeRow(u,hub,fo,Math.round(30+i*6),{c0:LEN3*fw*.5,c1:LEN3*fw*.55,th:.06,s0:.4,s1:.95,cam:.05,sweep:R*.02,ns:8,nc:7},mat.fanB,sp1);bladeRow(u+fw*.52,hub,fo,Math.round(40+i*6),{c0:LEN3*fw*.32,c1:LEN3*fw*.3,th:.06,s0:-.25,s1:-.3,cam:.06,ns:3,nc:5},mat.stator,null,'stator')}
   add(new T.Mesh(wall(cc,cf,.11,.7,60),mat.ti),'part');[.2,.46,.58].forEach(u=>flange(cc(u),u,'part'));
   const mx=lathe([[cc(.64),.64],[cc(.7)*1.02,.7],[cf(.7)*.98,.7],[cf(.64),.64],[cc(.64),.64]],96),p=mx.attributes.position;for(let i=0;i<p.count;i++){const x_=p.getX(i),z_=p.getZ(i),r=Math.hypot(x_,z_),a=Math.atan2(x_,z_),u=(p.getY(i)-y0)/LEN3,f=clamp((u-.64)/.06),r2=r*(1+.14*Math.sin(a*12)*f);p.setXYZ(i,r2*Math.sin(a),p.getY(i),r2*Math.cos(a))}mx.computeVertexNormals();add(new T.Mesh(mx,mat.casing),'part');
   pipe(along(cc,.15,.6,TOP3+.3,R*.01,10),R*.006,mat.pipe,'part')}
  // hub drum
  {const hp=[];const ue=abz||!lbf&&!shaft?z.turb[1]+.15:shaft?.92:.84;for(let s=0;s<=90;s++){const u=(lbf?.0:-.03)+(ue+.03)*s/90;hp.push([Math.max(.001,hub(u)-R*.002),u])}add(new T.Mesh(lathe(hp,64),mat.hub),'part')}
  core(coreFo,hub,{comp:z.comp,comb:z.comb,turb:z.turb},{casingR:lbf?cc:co,cent:shaft,nLP:shaft||lbf?0:undefined,vsv:!lbf});
  // afterburner: spray rings, V-gutter flameholders, perforated screech liner, flame
  if(abz){const a0=abz[0]+.04,lr=u=>fo(u)-R*.01;mat.abLiner=mk(mat.liner.clone());mat.abLiner.onBeforeCompile=mat.liner.onBeforeCompile;add(new T.Mesh(wall(lr,u=>lr(u)-R*.01,a0,abz[1],30),mat.abLiner),'liner');
   [.32,.58,.82].forEach((f,i)=>{const r=hub(a0)+(fo(a0)-hub(a0))*f*(i?1:1.2),uu=a0+.025,vg=lathe([[r+R*.03,uu+.012],[r,uu-.012],[r-R*.03,uu+.012]],64);add(new T.Mesh(vg,mat.tiP),'part');torus(r,R*.006,uu-.025,mat.copper)});
   ring(8,new T.BoxGeometry(fo(a0)*.8,LEN3*.02,R*.04).translate(fo(a0)*.5,0,0),mat.ti,(mx,i)=>{const a=i/8*Math.PI*2;mx.makeRotationY(a);mx.setPosition(0,Y(a0+.025),0)},'part',a0);
   const af=new T.Mesh(lathe([[R*.15,a0+.03],[fo(a0)*.8,a0+.06],[fo(abz[1])*.9,abz[1]],[fo(1)*.85,1],[R*.1,1.02]],48),mat.abFlame);add(af,'flame',{therm:false});parts.abFlame=af}
  // accessory gearbox, pumps, pipes and harness along the casing
  const gu=(z.comp[0]+z.comp[1])/2,gr=co(gu);add(new T.Mesh(sector(gr+R*.02,gr+R*.12,gu-.09,gu+.09,BOT3,.7),mat.gearP),'shell');
  [-.3,0,.3].forEach((o,i)=>{const c=new T.Mesh(new T.CylinderGeometry(R*.045,R*.045,LEN3*.04,12),mat.gear);c.position.copy(P(gr+R*.16,gu-.05+i*.05,BOT3+o));add(c,'shell')});
  pipe([P(gr+R*.12,gu+.06,BOT3+.2),...along(co,gu+.1,z.comb[0],BOT3+.45,R*.03,8)],R*.012,mat.copper);torus(co(z.comb[0]+.01)+R*.03,R*.01,z.comb[0]+.01,mat.copper,'shell');
  pipe(along(co,z.comp[0]+.02,z.turb[1],TOP3+.35,R*.025,16),R*.009,mat.pipe);pipe(along(co,z.comp[0]+.05,z.turb[1]-.05,BOT3-.6,R*.03,16),R*.012,mat.harness);pipe(along(co,gu,abz?abz[1]:z.turb[1],TOP3-.5,R*.02,14),R*.007,mat.pipe);
  [z.comp[0]+.1,z.turb[0]].forEach(u=>{const lug=new T.Mesh(new T.BoxGeometry(R*.08,LEN3*.03,R*.12),mat.ti);lug.position.copy(P(co(u)+R*.04,u,TOP3));add(lug,'shell')});
  // propeller and reduction gearbox (turboprop), output shaft and water brake (turboshaft)
  if(tp){const gb=lathe([[.001,-.17],[R*.32,-.16],[R*.56,-.11],[R*.6,-.05],[R*.52,-.01],[fo(0)*.9,0]],64);add(new T.Mesh(gb,mat.gear),'shell');
   add(new T.Mesh(new T.CylinderGeometry(fo(.03)+R*.03,fo(.03)+R*.03,LEN3*.05,48,1,true).translate(0,Y(.015),0),mat.screen),'shell',{therm:false});
   const pg=new T.Group();pg.position.y=Y(-.21);ax.add(pg);parts.prop=pg;const pr=Math.min(d.prop/2*k,1.95),rh=R*.3;
   add(new T.Mesh(new T.LatheGeometry([[.001,-R*.95],[rh*.55,-R*.7],[rh*.92,-R*.3],[rh*1.05,R*.05],[rh*1.05,R*.22]].map(([r,y])=>new T.Vector2(r,y)),48),mat.spin),'part',{parent:pg});
   const nbp=d.prop>3?6:4;for(let b=0;b<nbp;b++){const g2=new T.Group();g2.rotation.y=b*Math.PI*2/nbp;pg.add(g2);const bl=new T.Mesh(bladeGeo({span:pr-rh,c0:pr*.17,c1:pr*.1,th:.09,s0:1.0,s1:1.38,cam:.05,sweep:-R*.08,lean:R*.06,ns:12,nc:7}),mat.propB);bl.position.x=rh;g2.add(bl);bl.castShadow=true;
    const tip=new T.Mesh(new T.BoxGeometry((pr-rh)*.06,pr*.105,pr*.015),mat.hz);tip.position.x=pr-(pr-rh)*.03;tip.rotation.x=1.38;g2.add(tip)}
   const disc=new T.Mesh(new T.RingGeometry(rh,pr,64).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0x9aa29e,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));pg.add(disc);parts.disc=disc;parts.mats.push(disc.material);maxR=Math.max(maxR,pr)}
  if(sh){const so=new T.Mesh(new T.CylinderGeometry(R*.07,R*.07,LEN3*.35,16).translate(0,Y(-.17),0),mat.pipe);add(so,'part');add(new T.Mesh(lathe([[R*.07,-.06],[hub(0)*.9,-.01],[hub(0),0]]),mat.gear),'part');
   const brake=new T.Group();brake.position.y=Y(-.45);ax.add(brake);parts.brake=brake;const bm=mk(new T.MeshStandardMaterial({color:0x3e5b74,metalness:.5,roughness:.5}));
   const body=new T.Mesh(new T.CylinderGeometry(R*1.1,R*1.1,LEN3*.16,40),bm);brake.add(body);const ft=new T.Mesh(new T.BoxGeometry(R*.5,LEN3*.2,R*2.6),bm);ft.position.x=R*1.1;brake.add(ft);
   for(const s of[-1,1]){const h=new T.Mesh(new T.TorusGeometry(R*.5,R*.06,8,24,Math.PI),mat.harness);h.position.set(-R*.6,0,s*R*.9);h.rotation.y=Math.PI/2;brake.add(h)}brake.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.userData={kind:'part'}}})}
  outerR=co;nozR=fo(1)*.97;nozU=1;inR=co(0);maxR=Math.max(maxR,co(.5)+R*.18);
  if(lbf)L3.push([d.bpr<.6?'3-stage fan':'2-stage fan',(z.fan[0]+z.fan[1])/2],['Bypass duct',.3]);
  L3.push([shaft?'Axial compressor':d.spools===3?'LP / IP / HP compressor':d.spools===2?'LP / HP compressor':'Compressor',(z.comp[0]+z.comp[1])/2],['Combustor',(z.comb[0]+z.comb[1])/2],['Turbine',(z.turb[0]+z.turb[1])/2]);
  if(abz)L3.push(['Afterburner',(abz[0]+abz[1])/2]);else L3.push(['Nozzle',.95]);if(shaft)L3.push(['Centrifugal stage',z.comp[1]-.03]);if(tp)L3.push(['Reduction gearbox',-.08]);if(sh)L3.push(['Water brake',-.42]);if(!tp&&!lbf)L3.push(['Gearbox',(z.comp[0]+z.comp[1])/2+.06])}
 // ================= RAMJET =================
 else if(!scr){const cd=d.noz==='cd',fo=F(cd?[[0,.56],[.1,.6],[.2,.64],[.84,.64],[.92,.47],[1,.62]]:[[0,.56],[.1,.6],[.2,.64],[.84,.64],[1,.5]]),co=F([[0,.575],[.08,.66],[.2,.7],[.84,.7],[1,cd?.68:.58]]);
  add(new T.Mesh(wall(co,fo,0,1,80,96),mat.casing),'shell');[.2,.4,.86].forEach(u=>flange(co(u),u));
  add(new T.Mesh(lathe([[.001,-.16],[R*.2,.0],[R*.33,.12],[R*.34,.18],[R*.28,.26],[R*.12,.32],[.001,.35]],64),mat.lip),'part');
  bladeRow(.17,u=>R*.3,fo,4,{c0:LEN3*.06,c1:LEN3*.05,th:.12,s0:0,s1:0,ns:2,nc:6},mat.ti,null,'stator');
  [.44,.62,.8].forEach((f,i)=>{const r=fo(.44)*f,u=.44,vg=lathe([[r+R*.035,u+.015],[r,u-.015],[r-R*.035,u+.015]],64);add(new T.Mesh(vg,mat.tiP),'part');torus(r,R*.007,u-.03,mat.copper)});
  ring(6,new T.BoxGeometry(fo(.44)*.85,LEN3*.018,R*.035).translate(fo(.44)*.45,0,0),mat.ti,(mx,i)=>{const a=i/6*Math.PI*2;mx.makeRotationY(a);mx.setPosition(0,Y(.445),0)},'part',.44);
  add(new T.Mesh(wall(u=>fo(u)-R*.01,u=>fo(u)-R*.02,.4,.86,30),mat.liner),'liner');
  const fl=new T.Mesh(lathe([[R*.05,.46],[fo(.5)*.85,.52],[fo(.84)*.9,.84],[fo(.95)*.85,.95],[R*.05,1.02]]),mat.flame);add(fl,'flame',{therm:false});parts.flame=fl;
  pipe(along(co,.1,.85,TOP3+.3,R*.025,14),R*.01,mat.pipe);pipe(along(co,.25,.6,BOT3,R*.03,10),R*.014,mat.copper);
  outerR=co;nozR=fo(1)*.95;nozU=1;inR=co(0);maxR=co(.5)+R*.05;
  L3.push(['Inlet spike',.08],['Flameholders',.44],['Combustor',.65],['Nozzle',.95])}
 // ================= SCRAMJET =================
 else{const L=LEN3,h=R*1.2,s2=new T.Shape();s2.moveTo(-L/2,0);s2.lineTo(-L*.2,h*.55);s2.lineTo(L*.3,h*.58);s2.lineTo(L/2,h*.9);s2.lineTo(L/2,h*.1);s2.lineTo(L*.28,-h*.18);s2.lineTo(-L*.18,-h*.18);s2.lineTo(-L/2,0);
  const body=new T.Mesh(new T.ExtrudeGeometry(s2,{depth:R*1.6,bevelEnabled:true,bevelSize:R*.02,bevelThickness:R*.02,bevelSegments:2}).translate(0,0,-R*.8),mat.casing);body.userData={kind:'shell'};root.add(body);parts.shell.push(body);parts.therm.push(body);
  const cw2=new T.Shape();cw2.moveTo(-L*.18,-h*.42);cw2.lineTo(L*.28,-h*.42);cw2.lineTo(L*.34,-h*.55);cw2.lineTo(-L*.14,-h*.55);const cowl=new T.Mesh(new T.ExtrudeGeometry(cw2,{depth:R*1.6,bevelEnabled:false}).translate(0,0,-R*.8),mat.casing);cowl.userData={kind:'shell'};root.add(cowl);parts.shell.push(cowl);parts.therm.push(cowl);
  for(const s of[-1,1]){const side=new T.Mesh(new T.BoxGeometry(L*.48,h*.26,R*.04),mat.ti);side.position.set(L*.05,-h*.3,s*R*.8);side.userData={kind:'shell'};root.add(side);parts.shell.push(side)}
  for(let i=0;i<6;i++){const inj=new T.Mesh(new T.CylinderGeometry(R*.02,R*.02,R*1.5,6),mat.copper);inj.rotation.x=Math.PI/2;inj.position.set(-L*.12+i*.02,-h*.2,0);inj.userData={kind:'part'};root.add(inj)}
  const fl=new T.Mesh(new T.BoxGeometry(L*.42,h*.2,R*1.5),mat.flame);fl.position.set(L*.05,-h*.3,0);root.add(fl);parts.flame=fl;root.userData.scram=1;nozR=R*.35;nozU=1;inR=R*.6;maxR=R;outerR=()=>R*.8;
  L3.push(['Compression ramp',.15],['Supersonic combustor',.55],['Expansion ramp',.92])}
 // ---- exhaust nozzle: CD petals and flaps, clamshell reverser, chevrons, vectoring group ----
 const nozG=new T.Group();nozG.position.y=Y(1);ax.add(nozG);parts.noz=nozG;
 if(!isR&&!hb&&!shaft&&(d.noz==='cd'||d.ab)){
  // variable nozzle: convergent flaps set the throat, divergent flaps the exit, seals cover the gaps, external flaps cover the lot;
  // four actuators drive a sync ring whose links position the convergent flaps
  const n=16,rh=nozR/.97,cd=d.noz==='cd',Lc=LEN3*.06,Ld=LEN3*(cd?.07:.03),t=R*.014,pitch=r=>2*Math.PI*r/n,rtMax=rh*.95,rtMin=rh*.64,reMax=rtMax*(cd?1.26:1.02);let rc=0;for(let u=.95;u<=1.0001;u+=.005)rc=Math.max(rc,outerR(u));const ro=rc+R*.045,yo=LEN3*.008,rr=rc+R*.022,ra=rc+R*.03,ys0=-LEN3*.05;
  const plate=(w0,w1,len,th,m)=>{const sh=new T.Shape();sh.moveTo(-w0/2,0);sh.lineTo(w0/2,0);sh.lineTo(w1/2,len);sh.lineTo(-w1/2,len);sh.closePath();return new T.Mesh(new T.ExtrudeGeometry(sh,{depth:th,bevelEnabled:false}).translate(0,0,-th),m)};
  const ribbed=(w0,w1,len,m)=>{const g2=new T.Group(),pl=plate(w0,w1,len,t,m);g2.add(pl);[-.27,.27].forEach(f=>{const rb=new T.Mesh(new T.BoxGeometry(R*.008,len*.92,R*.016).translate(f*(w0+w1)/2,len*.5,R*.008),mat.petal);g2.add(rb)});
   const pin=new T.Mesh(new T.CylinderGeometry(R*.01,R*.01,w0*.8,8).rotateZ(Math.PI/2),mat.tiP);g2.add(pin);return g2};
  const tag=(o,kind)=>o.traverse(m=>{if(m.isMesh){m.userData={kind,u0:1,u1:1.1};m.castShadow=true;parts.therm.push(m);if(kind==='shell')parts.shell.push(m)}});
  const cn={conv:[],div:[],cs:[],ds:[],outer:[],links:[],acts:[],struts:[],n,rh,Lc,Ld,t,ro,yo,rr,ra,ys0,rtMax,rtMin,cd,rt:rh*.74,re:rh*.8};
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2;
   for(const seal of[0,1]){const ga=new T.Group();ga.rotation.y=a+(seal?Math.PI/n:0);nozG.add(ga);const r0=seal?rh-t:rh,k=seal?.58:.6;
    const ch=new T.Group();ch.position.z=r0;ga.add(ch);const cf=ribbed(k*pitch(r0),k*pitch(rtMax-(seal?t:0)),Lc,seal?mat.flap:mat.petal);ch.add(cf);tag(cf,'part');
    const dh=new T.Group();dh.position.y=Lc;ch.add(dh);const df=ribbed(k*pitch(rtMax),k*pitch(reMax),Ld,seal?mat.flap:mat.petal);dh.add(df);tag(df,'part');
    (seal?cn.cs:cn.conv).push(ch);(seal?cn.ds:cn.div).push(dh)}
   // external flaps: alternate narrow (under) and wide (over) so they shingle as the nozzle closes
   const odd=i%2,go=new T.Group();go.rotation.y=a;nozG.add(go);const oh=new T.Group();oh.position.set(0,yo,ro+(odd?t*1.3:0));oh.rotation.order='YXZ';go.add(oh);
   const of=plate(pitch(ro)*(odd?1.16:.9),pitch((reMax+rtMin)/2+R*.05)*(odd?1.2:.92),1,t*.8,mat.flap);oh.add(of);tag(of,'shell');cn.outer.push(oh);
   // sync-ring link down to the back of the convergent flap
   const lk=new T.Mesh(new T.CylinderGeometry(R*.006,R*.006,1,6),mat.tiP);nozG.add(lk);tag(lk,'part');cn.links.push([lk,a]);
   const st=new T.Mesh(new T.CylinderGeometry(R*.007,R*.007,1,6),mat.tiP);nozG.add(st);tag(st,'part');cn.struts.push([st,a])}
  const ring=new T.Mesh(new T.TorusGeometry(rr,R*.009,8,64).rotateX(Math.PI/2),mat.tiP);nozG.add(ring);tag(ring,'part');cn.ring=ring;
  const sup=new T.Mesh(new T.LatheGeometry([[rc-R*.004,ys0],[ro,ys0+R*.03],[ro,yo],[rc,yo+R*.01]].map(([r,y])=>new T.Vector2(r,y)),64),mat.casing);sup.material=mat.tiP;nozG.add(sup);tag(sup,'shell');
  [0,1,2,3,4].forEach(k=>{const a=(k+.5)/5*Math.PI*2,bL=LEN3*.065,body=new T.Mesh(new T.CylinderGeometry(R*.022,R*.022,bL,12),mat.gear);body.position.set(ra*Math.sin(a),ys0-bL/2,ra*Math.cos(a));nozG.add(body);tag(body,'shell');
   const rod=new T.Mesh(new T.CylinderGeometry(R*.011,R*.011,1,10),mat.lip);nozG.add(rod);tag(rod,'part');cn.acts.push([rod,a])});
  torus(rh+R*.03,R*.02,.995,mat.ti,'shell');parts.cdn=cn;parts.petals=cn}
 if(d.chevrons&&!isR&&!hb&&!scr){const n=12,rn=nozR/.97;for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=new T.Mesh(new T.ConeGeometry(rn*.14,LEN3*.035,3),mat.casing);c.position.set(rn*Math.sin(a),LEN3*.012,rn*Math.cos(a));c.rotation.y=a;nozG.add(c)}}
 if(d.rev&&!hb&&!isR){const rn=nozR/.97+R*.05,bk=[];for(const s of[-1,1]){const piv=new T.Group();piv.position.set(rn*s,0,0);nozG.add(piv);const b=new T.Mesh(new T.LatheGeometry([new T.Vector2(rn*1.02,-LEN3*.05),new T.Vector2(rn*1.06,LEN3*.06),new T.Vector2(rn*.9,LEN3*.09)],32,s>0?0:Math.PI,Math.PI),mat.flap);b.position.x=-rn*s;piv.add(b);b.castShadow=true;b.userData={kind:'shell'};parts.shell.push(b);bk.push([piv,s])}parts.buckets=bk}
 root.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=true});
 // vertex u (axial fraction) for thermal colouring
 root.updateMatrixWorld(true);const v=new T.Vector3();
 parts.therm.forEach(m=>{if(m.isInstancedMesh){m.userData.mat0=m.material;return}const g=m.geometry,p=g.attributes.position,us=new Float32Array(p.count);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);us[i]=(v.x+LEN3/2)/LEN3}m.userData.us=us;if(!g.attributes.color)g.setAttribute('color',new T.BufferAttribute(new Float32Array(p.count*3),3));m.userData.mat0=m.material});
 parts.labels=L3.map(([n,u])=>({n,u,r:isR||scr?R*.8:outerR(clamp(u,0,1))}));
 Object.assign(parts,{mat,z,R,k,Lreal,hb,prof:outerR,nozR,nozU,bypR,bypU,inR,maxR});
 return {root,parts}}
function applyView(){if(!G3||!G3.eng)return;const P=G3.eng.parts,half=view3==='half'||view3==='thermal',th=view3==='thermal';
 P.shell.forEach(m=>{m.visible=view3!=='shell'});
 const clip=half?[G3.clip]:null;G3.eng.root.traverse(o=>{if(!o.isMesh)return;const m0=o.userData.mat0||o.material;
  if(th&&o.userData.mat0){if(o.isInstancedMesh){o.material=G3.instTherm||(G3.instTherm=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}))}else o.material=G3.thermMat}else if(o.userData.mat0)o.material=m0;
  {const m=o.material;if(m.clippingPlanes!==clip){m.clippingPlanes=clip;m.clipShadows=true;m.needsUpdate=true}if(m.isMeshStandardMaterial&&o.userData.kind!=='shell'&&!m.transparent){m.envMapIntensity=view3==='normal'?1:2.4}}
  if(!th&&o.isInstancedMesh&&o.instanceColor){const w=new THREE.Color(1,1,1);for(let i=0;i<o.count;i++)o.setColorAt(i,w);o.instanceColor.needsUpdate=true}});
 G3.thermMat.clippingPlanes=clip;G3.thermMat.needsUpdate=true;if(G3.instTherm){G3.instTherm.clippingPlanes=clip;G3.instTherm.needsUpdate=true}G3.lbl.style.display=view3==='normal'?'none':''}
function tempAt(u){const o=S.out,Tt2=o.Tt2||atmo(fc.h,fc.dT).T;if(ram(d.type)){return u<.4?Tt2:u<.95?Tt2+(S.T4-Tt2)*clamp((u-.4)/.2):S.T4}const z=G3.eng.parts.z;if(!z)return Tt2;const T3=o.T3||Tt2,T4=S.lit?S.T4:Math.max(Tt2,S.T4),eg=o.egt||Tt2;
 if(u<z.comp[0])return Tt2+(z.fan?((o.fpr||1)-1)*20:0);if(u<z.comp[1])return Tt2+(T3-Tt2)*(u-z.comp[0])/(z.comp[1]-z.comp[0]);if(u<z.comb[0])return T3;if(u<z.comb[1])return T3+(T4-T3)*Math.min(1,(u-z.comb[0])/((z.comb[1]-z.comb[0])*.5));if(u<z.turb[1])return T4+(eg-T4)*(u-z.comb[1])/(z.turb[1]-z.comb[1]);return o.abOn?Math.max(eg,o.T7||1900):eg}
function thermRGB(T,c){const t=clamp((T-250)/1500);c.setHSL((1-t)*.66,.9,.38+.22*t);return c}
function updateThermal(){const P=G3.eng.parts,c=new THREE.Color(),cold=tempAt(.05);P.therm.forEach(m=>{if(!m.parent||!m.visible)return;if(m.isInstancedMesh){const T_=tempAt(m.userData.u0!=null?m.userData.u0:.5);thermRGB(T_,c);for(let i=0;i<m.count;i++)m.setColorAt(i,c);if(m.instanceColor)m.instanceColor.needsUpdate=true;return}
 const us=m.userData.us;if(!us)return;const col=m.geometry.attributes.color;for(let i=0;i<us.length;i++){const T_=m.userData.cold?cold:tempAt(clamp(us[i],-.1,1.1));thermRGB(T_,c);col.setXYZ(i,c.r,c.g,c.b)}col.needsUpdate=true})}

/* ---- per-frame 3D update ---- */
const R3o=c=>c.t*2.2;
// ---- borescope: stations along the gas path, camera between the vanes looking at the blade leading edges ----
function boreStations(){const P=G3&&G3.eng&&G3.eng.parts;if(!P||!P.rows.length)return[];const rows=P.rows.slice().sort((a,b)=>a.u-b.u),cp=rows.filter(r=>!r.hot),tb=rows.filter(r=>r.hot),st=[];
 const nm=r=>r===cp[0]&&(d.type==='turbofan')?'Fan':'Compressor stage '+(cp.indexOf(r)+1-(d.type==='turbofan'?1:0));
 if(cp.length){st.push({row:cp[0],name:nm(cp[0])});if(cp.length>2)st.push({row:cp[Math.floor(cp.length/2)],name:nm(cp[Math.floor(cp.length/2)])});if(cp.length>1)st.push({row:cp[cp.length-1],name:nm(cp[cp.length-1])})}
 if(P.comb)st.push({comb:P.comb,name:'Combustor liner'});
 if(tb.length){st.push({row:tb[0],name:'HP turbine stage 1'});if(tb.length>1)st.push({row:tb[tb.length-1],name:'Last turbine stage'})}return st}
function boreCam(g,P){const b=g.bore,st=boreStations();if(!st.length)return;b.i=(b.i+st.length)%st.length;const s=st[b.i],ax=g.eng.root.children[0],ph=TOP3+.35+b.pan;b.name=s.name;
 let pos,tgt,reach;if(s.row){const r=s.row,span=r.rt-r.rh,rm=r.rh+span*.62,gap=Math.min(span*.8,r.hu*LEN3*2.3);pos=new THREE.Vector3(rm*Math.sin(ph),r.y-gap,rm*Math.cos(ph));const pt=ph+span*.7/rm;tgt=new THREE.Vector3((r.rh+span*.45)*Math.sin(pt),r.y+gap*.2,(r.rh+span*.45)*Math.cos(pt));reach=span*2.5}
 else{const c=s.comb;pos=new THREE.Vector3(c.r*Math.sin(ph),c.y+c.h*1.2,c.r*Math.cos(ph));const pt=ph+.25;tgt=new THREE.Vector3(c.r*1.05*Math.sin(pt),c.y-c.h*.6,c.r*1.05*Math.cos(pt));reach=c.h*10}
 ax.localToWorld(pos);ax.localToWorld(tgt);g.cam.position.copy(pos);g.cam.lookAt(tgt);if(g.cam.near!==.002){g.cam.near=.002;g.cam.fov=72;g.cam.updateProjectionMatrix()}
 if(!g.boreL){g.boreL=new THREE.PointLight(0xfff2dc,0,0,2);g.scene.add(g.boreL)}g.boreL.visible=true;g.boreL.position.copy(pos);g.boreL.intensity=.35*reach*reach;g.boreL.distance=reach*3}
function render3D(dt){const g=G3,T=THREE;g.t+=dt;const key=engineKey();
 if(key!==g.key){if(g.eng){g.scene.remove(g.eng.root);g.eng.root.traverse(o=>{if(o.geometry)o.geometry.dispose()});g.eng.parts.mats.forEach(m=>m.dispose());g.eng.parts.texs.forEach(x=>x.dispose())}
  g.eng=buildEngine();g.eng.root.position.y=AXY;g.scene.add(g.eng.root);g.key=key;
  const P=g.eng.parts;{const gm=new T.MeshBasicMaterial({color:0xff5a1e,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});P.mats.push(gm);
   const gg=P.hb?new T.RingGeometry(P.R*.24,P.nozR*.98,48):new T.CircleGeometry(P.nozR*.98,48);const gl=new T.Mesh(gg.rotateX(-Math.PI/2).translate(0,-LEN3/2+(P.nozU-.025)*LEN3,0),gm);g.eng.root.children[0].add(gl);P.glow=gl}
  applyView();
  g.zone.scale.set(P.inR*5,P.inR*5,1);g.zone.position.set(-LEN3/2-P.inR*2.2,.012,0);{const unit=P.k>4?.1:P.k<.6?5:1,L=unit*P.k,ud=g.person.userData;ud.sbar.scale.x=L;ud.sbar.position.x=L/2;ud.slab.position.x=L/2;if(ud.slab.material.map)ud.slab.material.map.dispose();ud.slab.material.map=canvasTex(256,64,(c,w,h)=>{c.font='700 40px "Share Tech Mono",monospace';c.fillStyle='#e8b923';c.textAlign='center';c.fillText(unit<1?'10 cm':unit+' m',w/2,46)});ud.slab.material.needsUpdate=true;g.person.position.set(-LEN3/2,0,P.maxR+1.3)}
  if(g.stand){g.scene.remove(g.stand);g.stand.traverse(o=>{if(o.geometry)o.geometry.dispose()})}g.stand=buildStand(P);g.scene.add(g.stand)}
 const P=g.eng.parts,o=S.out,isR=ram(d.type),lit=S.lit,M=P.mat;
 // spools (shown slower than life so the blades read as turning rather than strobing)
 // real shaft speed from tip speed and diameter, shown in slow motion; each blade row is held under a third of a blade pitch per frame
 const vis=w=>10*(1-Math.exp(-w/10)),SLOW=.05,dc3=d.D/Math.sqrt(1+(d.type==='turbofan'?d.bpr:0)),w1=SLOW*2*Math.PI*450/(Math.PI*d.D)*S.N1,w2=SLOW*2*Math.PI*430/(Math.PI*Math.max(.08,dc3*.75))*S.N;
 P.rot1.forEach(r=>r.rotation.y+=Math.min(w1*dt,.33*2*Math.PI/12));P.rot2.forEach(r=>r.rotation.y+=Math.min(w2*dt,.33*2*Math.PI/17));
 const w3=Math.sqrt(w1*w2);P.rows.forEach(r=>{const want=(r.sp===1?w1:r.sp===3?w3:w2)*dt,cap=.33*2*Math.PI/r.n,b=clamp(Math.log2(Math.max(1,want/cap))/3);r.a+=Math.min(want,cap)+(G3.bore&&G3.bore.on&&S.N<.02?dt*.25*30/r.n:0);r.g.rotation.y=r.a;r.bl.material.opacity=.38*b;r.bl.visible=b>.01&&view3!=='thermal'});
 if(P.prop){P.prop.rotation.y+=vis(S.N1*24)*dt;const bl=clamp(S.N1*1.6-.3);P.prop.children.forEach(c=>{if(c.isGroup)c.visible=bl<.92});if(P.disc){P.disc.material.opacity=.05+.2*bl;P.disc.visible=bl>.05}}
 // flames: combustor, afterburner
 if(P.flame){const col=new T.Color();thermRGB((lit?S.T4:300)+300,col);P.flame.material.color.copy(col);P.flame.material.opacity=lit?.55+.25*Math.sin(g.t*40)+.1*Math.random():0;P.flame.visible=lit&&view3!=='thermal'}
 const abOn=!!o.abOn&&lit&&!isR;if(P.abFlame){P.abFlame.visible=abOn&&view3!=='thermal';P.abFlame.material.opacity=abOn?.5+.2*Math.sin(g.t*33)+.15*Math.random():0}
 if(M&&M.liner){const e=lit?clamp((S.T4-1000)/900)*.25+(isR?.7:0):0;M.liner.emissive.setRGB(1,.35,.1).multiplyScalar(e)}if(M&&M.abLiner){g.abG=(g.abG||0)+((abOn?.9:0)-(g.abG||0))*Math.min(1,dt*(abOn?3:.6));M.abLiner.emissive.setRGB(1,.33,.08).multiplyScalar(g.abG)}
 if(W&&(g.wearT=(g.wearT||0)-dt)<=0){g.wearT=.5;const burnt=new T.Color(0x3a2a22),dull=new T.Color(0x8a8578);
  P.hot.forEach(([m,i])=>{if(!m.userData.c0)m.userData.c0=m.color.clone();m.color.copy(m.userData.c0).lerp(burnt,clamp(W.hot*(i?.45:.8)));m.roughness=.35+.4*clamp(W.hot)});
  [P.mat.blade,P.mat.bladeLP].forEach(m=>{if(!m)return;if(!m.userData.c0)m.userData.c0=m.color.clone();m.color.copy(m.userData.c0).lerp(dull,clamp(W.comp*.7));m.roughness=.26+.4*clamp(W.comp)});
  if(P.mat.fanB){const m=P.mat.fanB;if(m.userData.r0==null)m.userData.r0=m.roughness;m.roughness=m.userData.r0+.35*clamp(W.fan)}}
 P.hot.forEach(([m,i])=>{const Tb=S.T4-i*120,c=new T.Color();if(Tb>800){thermRGB(Tb+200,c);m.emissive.copy(c);m.emissiveIntensity=clamp((Tb-800)/900)*1.4}else m.emissiveIntensity=0});
 // tailpipe glow seen from behind
 if(P.glow){const eg=lit?(abOn?Math.max(o.egt,1800):o.egt||0):S.T4,h=clamp((eg-620)/900);P.glow.material.opacity=h*(.55+.08*Math.sin(g.t*30));P.glow.material.color.setRGB(1,.25+.45*h,.08+.25*h*h);P.glow.visible=h>0&&view3!=='thermal'}
 // reverser: sleeve slides aft, blocker doors swing in; clamshell buckets
 const revK=S.rev?1:0;g.revA=(g.revA||0)+(revK-(g.revA||0))*Math.min(1,dt*2.2);
 if(P.sleeve)P.sleeve.position.y=g.revA*LEN3*.12;
 if(P.rev){const q=P.rev,sh=g.revA*q.SH*LEN3,f=th=>Math.hypot(q.rh-q.la*Math.sin(th)-q.rA,q.Yh+sh+q.la*Math.cos(th)-q.YA)-q.Lk;
  // door angle from the drag-link constraint: search near the last solution so the door never jumps between roots
  let lo=Math.max(q.th0,q.th-.5),hi=Math.min(q.thD,q.th+.5),best=q.th,bf=1e9;for(let i=0;i<=40;i++){const th=lo+(hi-lo)*i/40,e=Math.abs(f(th));if(e<bf){bf=e;best=th}}
  q.th=g.revA<.002?q.th0:best;q.doors.forEach(pv=>pv.rotation.x=-q.th);
  const Dr=q.rh-q.la*Math.sin(q.th),Dy=q.Yh+sh+q.la*Math.cos(q.th);
  const lv=g.lv||(g.lv=new T.Vector3()),UY=g.UY||(g.UY=new T.Vector3(0,1,0));q.links.forEach(([m,a])=>{const x0=q.rA*Math.sin(a),z0=q.rA*Math.cos(a),x1=Dr*Math.sin(a),z1=Dr*Math.cos(a);lv.set(x1-x0,Dy-q.YA,z1-z0);const L=lv.length();m.position.set((x0+x1)/2,(q.YA+Dy)/2,(z0+z1)/2);m.quaternion.setFromUnitVectors(UY,lv.normalize());m.scale.y=L})}
 if(P.buckets)P.buckets.forEach(([piv,s])=>{piv.rotation.z=-s*g.revA*1.15});
 // nozzle petals and flaps open with the afterburner or a manual nozzle; vectoring tilts the whole nozzle
 if(P.cdn){const c=P.cdn,area=(S.noz||d.throat||1)*(abOn?1+d.abOpen/100:1),rtT=clamp(c.rh*.74*Math.sqrt(area),c.rtMin,c.rtMax),fo=(rtT-c.rtMin)/(c.rtMax-c.rtMin),arT=c.cd?1.06+.18*fo:1.0;
  // the actuators slew at a finite rate, like the real thing
  const k=Math.min(1,dt*2.5);c.rt+=(rtT-c.rt)*k;c.re+=(c.rt*arT-c.re)*k;
  const ac_=Math.asin(clamp((c.rh-c.rt)/c.Lc,0,.97)),ad=Math.asin(clamp((c.re-c.rt)/c.Ld,-.4,.9));
  c.conv.forEach(h=>h.rotation.x=-ac_);c.cs.forEach(h=>h.rotation.x=-ac_);c.div.forEach(h=>h.rotation.x=ac_+ad);c.ds.forEach(h=>h.rotation.x=ac_+ad);
  const ye=c.Lc*Math.cos(ac_)+c.Ld*Math.cos(ad),ree=c.re+c.t*.5+R3o(c),ao=Math.atan2(ree-c.ro,ye-c.yo),Lo=Math.hypot(ree-c.ro,ye-c.yo);
  c.outer.forEach(h=>{h.rotation.x=ao;h.scale.y=Lo});
  // sync ring rides aft as the throat closes; links run from it to the back of each convergent flap, rods from the actuators to it
  const yr=c.ys0*.8+(c.yo-c.ys0*.8)*(1-(c.rt-c.rtMin)/(c.rtMax-c.rtMin))*.85;c.ring.position.y=yr;
  const fy=c.Lc*.55*Math.cos(ac_),fr=c.rh-c.Lc*.55*Math.sin(ac_)+P.R*.006,lv=g.lv||(g.lv=new T.Vector3()),UY=g.UY||(g.UY=new T.Vector3(0,1,0));
  const rodTo=(m,a,r0,y0,r1,y1)=>{const x0=r0*Math.sin(a),z0=r0*Math.cos(a),x1=r1*Math.sin(a),z1=r1*Math.cos(a);lv.set(x1-x0,y1-y0,z1-z0);const L=lv.length();m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.quaternion.setFromUnitVectors(UY,lv.normalize());m.scale.y=Math.max(1e-4,L)};
  c.links.forEach(([m,a])=>rodTo(m,a,c.rr,yr,fr,fy));c.acts.forEach(([m,a])=>rodTo(m,a,c.ra,c.ys0,c.rr,yr));
  const dmY=c.Lc*Math.cos(ac_)+c.Ld*.5*Math.cos(ad),dmR=c.rh-c.Lc*Math.sin(ac_)+c.Ld*.5*Math.sin(ad)+P.R*.01;c.struts.forEach(([m,a])=>rodTo(m,a,c.ro-P.R*.02,c.yo+P.R*.005,dmR,dmY));
  g.nozLen=ye;g.nozRe=c.re}
 if(P.noz){const a=tvcOn()?S.tvcA*Math.PI/180:0;g.tvA=(g.tvA||0)+(a-(g.tvA||0))*Math.min(1,dt*4);P.noz.rotation.z=g.tvA}
 if(view3==='thermal'&&(g.thT=(g.thT||0)+dt)>.12){g.thT=0;updateThermal()}
 // scene bits: altitude air supply replaces the bellmouth and the intake danger zone
 const alt=fc.h>0||fc.M>0;g.duct.visible=alt;g.zone.visible=!alt&&!isR;if(P.bell)P.bell.visible=!alt;if(alt){const r_=P.inR*1.08;g.duct.scale.set(1,r_,r_);g.duct.position.set(-LEN3/2-.05,AXY,0)}
 const glow=(abOn?1.2:0)+(isR&&lit?1:0)+(lit?clamp((o.egt-700)/900)*.3:0)+(S.fire?1:0)+(S.surge>0?1.5:0);g.fireLight.intensity=glow*(70+35*Math.random())*Math.max(.5,P.R);
 const ex=-LEN3/2+P.nozU*LEN3+(P.cdn?(g.nozLen||LEN3*.1):0);g.fireLight.position.set(ex+P.R*1.3,AXY,0);if(S.fire)g.fireLight.position.set(0,AXY+P.R*1.2,0);
 g.flash.intensity*=Math.exp(-dt*7);
 updatePlume(dt,P);updateParticles3(dt,P);
 // camera
 const ob=g.orb;ob.az+=(ob.taz-ob.az)*Math.min(1,dt*5);ob.el+=(ob.tel-ob.el)*Math.min(1,dt*5);ob.dist+=(ob.tdist-ob.dist)*Math.min(1,dt*5);const shake=S.vib>1.2?(Math.random()-.5)*.02*S.vib:0;
 g.cam.position.set(ob.tx+Math.sin(ob.az)*Math.cos(ob.el)*ob.dist+shake,Math.max(.25,ob.ty+Math.sin(ob.el)*ob.dist+shake),Math.cos(ob.az)*Math.cos(ob.el)*ob.dist);g.cam.lookAt(ob.tx,ob.ty,0);
 g.clip.normal.set(0,0,-Math.sign(Math.cos(ob.az))||-1);g.clip.constant=0;
 g.fill.position.copy(g.cam.position);g.fill.target.position.set(ob.tx,ob.ty,0);g.fill.intensity=view3==='normal'?.9:1.7;
 if(g.bore&&g.bore.on)boreCam(g,P);else if(g.boreL){g.boreL.visible=false;if(g.cam.near!==.05){g.cam.near=.05;g.cam.fov=38;g.cam.updateProjectionMatrix()}}
 g.renderer.render(g.scene,g.cam);
 // heat haze pass
 if(g.hazeOK&&g.haze.visible){try{const v=g.renderer.getDrawingBufferSize(g.v2||(g.v2=new T.Vector2()));if(!g.fbTex||g.fbTex.image.width!==v.x||g.fbTex.image.height!==v.y){if(g.fbTex)g.fbTex.dispose();g.fbTex=new T.FramebufferTexture(v.x,v.y);g.hazeU.tex.value=g.fbTex;g.hazeU.res.value.copy(v)}
  g.renderer.copyFramebufferToTexture(g.fbTex);g.renderer.autoClear=false;g.renderer.render(g.hazeScene,g.cam);g.renderer.autoClear=true}catch(e){console.warn('heat haze off',e);g.hazeOK=false;g.renderer.autoClear=true}}
 // labels
 if(view3!=='normal'){const W=g.canvas.clientWidth,H=g.canvas.clientHeight;let html='';const v3=g.v3||(g.v3=new THREE.Vector3());const pl=[];P.labels.slice().sort((a,b)=>a.u-b.u).forEach((L,j)=>{const dn=j%2,yw=dn?AXY-L.r-.15:AXY+L.r+.25;v3.set(-LEN3/2+L.u*LEN3,yw,0).project(g.cam);if(v3.z>=1)return;const x_=(v3.x+1)/2*W,w=L.n.length*7.2+16;let y=(1-v3.y)/2*H+(dn?24:0);for(let k=0;k<6;k++){if(pl.some(p=>Math.abs(p.x-x_)<(p.w+w)/2&&Math.abs(p.y-y)<20))y+=dn?22:-22;else break}pl.push({x:x_,y,w});html+=`<span style="left:${x_.toFixed(0)}px;top:${y.toFixed(0)}px">${L.n}</span>`});if(g.lbl._h!==html){g.lbl.innerHTML=html;g.lbl._h=html}}
 // sound directivity: 0 = looking at the inlet, 1 = behind the exhaust
 S.camRear=clamp((Math.sin(ob.az)+1)/2)}

/* overhead thrust frame: the engine hangs from a live frame on flexures, thrust goes through the load cell */
function buildStand(P){const T=THREE,g=new T.Group(),blue=new T.MeshStandardMaterial({color:0x2e475c,metalness:.55,roughness:.5}),yel=new T.MeshStandardMaterial({color:0xd2a21c,metalness:.35,roughness:.55}),dk=new T.MeshStandardMaterial({color:0x1b1e1d,metalness:.6,roughness:.5}),steel=new T.MeshStandardMaterial({color:0x9aa0a0,metalness:.9,roughness:.35});
 const R=P.R,mr=Math.max(P.maxR,P.inR,P.prof(.3)),W=Math.max(1.5,mr+.9),Ht=AXY+mr+1.25,xf=-LEN3*.32,xr=LEN3*.24,ux=x_=>(x_+LEN3/2)/LEN3;
 const box=(w,h,dd,m,x_,y,z_)=>{const b=new T.Mesh(new T.BoxGeometry(w,h,dd),m);b.position.set(x_,y,z_);b.castShadow=b.receiveShadow=true;g.add(b);return b};
 const ibeam=(len,h,w,m,x_,y,z_,axis)=>{const grp=new T.Group(),fl=h*.14;const parts_=[[len,fl,w,0,h/2-fl/2],[len,fl,w,0,-h/2+fl/2],[len,h,w*.16,0,0]];parts_.forEach(([a,b,c,_,yy])=>{const mm=new T.Mesh(new T.BoxGeometry(a,b,c),m);mm.position.y=yy;mm.receiveShadow=true;grp.add(mm)});grp.position.set(x_,y,z_);if(axis==='z')grp.rotation.y=Math.PI/2;if(axis==='y')grp.rotation.z=Math.PI/2;g.add(grp);return grp};
 // hung from the roof steel: the columns run up into the dark
 [xf-.7,xr+.7].forEach(x_=>[-1,1].forEach(s=>{ibeam(16-Ht,.32,.3,blue,x_,(16+Ht)/2,s*W,'y');box(.5,.12,.5,yel,x_,Ht+.26,s*W)}));
 [-1,1].forEach(s=>ibeam(xr-xf+1.7,.4,.3,blue,(xf+xr)/2,Ht,s*W));[xf,xr].forEach(x_=>ibeam(2*W+.3,.34,.28,blue,x_,Ht-.37,0,'z'));
 // live frame on flexure plates, load cell at the front
 const yl=Ht-1.02;[-.45,.45].forEach(z_=>ibeam(xr-xf+.6,.26,.22,yel,(xf+xr)/2,yl,z_));[xf-.1,xr+.1].forEach(x_=>ibeam(1.1,.22,.2,yel,x_,yl,0,'z'));
 [xf,xr].forEach(x_=>[-.45,.45].forEach(z_=>box(.03,.5,.24,steel,x_,yl+.4,z_)));
 const lc=new T.Mesh(new T.CylinderGeometry(.09,.09,.4,20),steel);lc.rotation.z=Math.PI/2;lc.position.set(xf-.52,yl,0);g.add(lc);box(.08,.5,.3,blue,xf-.76,yl+.2,0);box(.3,.06,.06,dk,xf-.52,yl+.12,0);
 // mount adapters: a pylon for big fans, hanger links and clamp bands for the rest
 const topAt=u=>AXY+P.prof(clamp(u,0,1));
 if(P.hb){const u0=.18,u1=Math.min(.6,P.Ln+.05),x0=-LEN3/2+u0*LEN3,x1=-LEN3/2+u1*LEN3,yb=topAt(.3)-.05;const shp=new T.Shape();shp.moveTo(x0,yb);shp.lineTo(x1,topAt(u1)-.05);shp.lineTo(x1-.2,yl);shp.lineTo(x0+.3,yl);shp.lineTo(x0,yb);
  const py=new T.Mesh(new T.ExtrudeGeometry(shp,{depth:R*.2,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2}).translate(0,0,-R*.1),new T.MeshStandardMaterial({color:0xc9cdcf,metalness:.3,roughness:.45}));py.castShadow=true;g.add(py)}
 else[ux(xf)+.05,ux(xr)-.02].forEach(u=>{u=clamp(u,.05,.95);const x_=-LEN3/2+u*LEN3,yt=topAt(u);[-.2,.2].forEach(z_=>box(.06,yl-yt,.06,steel,x_,(yl+yt)/2,z_));const band=new T.Mesh(new T.TorusGeometry(P.prof(u)+R*.025,R*.03,8,40,Math.PI),yel);band.position.set(x_,AXY,0);band.rotation.y=Math.PI/2;band.castShadow=true;g.add(band)});
 // fuel hose and instrumentation cables drooping down to the engine
 const cx=-LEN3/2+(P.z?P.z.comb[0]:.4)*LEN3,cr=P.prof(P.z?P.z.comb[0]:.4);
 const hose=(pts,r,m)=>{const t=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),40,r,8),m);t.castShadow=true;g.add(t)};
 const hm=new T.MeshStandardMaterial({color:0x6d1d16,roughness:.6});if(P.hb){const px=-LEN3/2+.32*LEN3,pt=AXY+P.prof(.32);hose([[xf+.3,yl-.1,.3],[xf+.5,yl-.5,.5],[px-.2,(yl+pt)/2,R*.2],[px,pt+.25,R*.12]],.045,hm)}
 else hose([[xf+.3,yl-.1,.4],[xf+.6,yl-1,.9],[cx-.3,AXY+cr*.4,cr+.35],[cx,AXY-cr*.3,cr+.05]],.045,hm);
 if(!P.hb)[0,1,2].forEach(i=>hose([[xf+.9+i*.15,yl-.1,-.3],[xf+1.4+i*.3,yl-.8,-.6-i*.1],[cx-.6+i*.5,AXY+cr*.9,-cr*.6],[cx-.4+i*.6,AXY+cr*.75,-cr*.68]],.018,dk));
 return g}

function updatePlume(dt,P){const g=G3,T=THREE,o=S.out,lit=S.lit;
 if(!g.plume){const mk=(blend)=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:blend,side:T.DoubleSide,uniforms:{c0:{value:new T.Color()},c1:{value:new T.Color()},a:{value:0},t:{value:0},cells:{value:0},diam:{value:0},len:{value:1}},
   vertexShader:'varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
   fragmentShader:'uniform vec3 c0;uniform vec3 c1;uniform float a;uniform float t;uniform float cells;uniform float diam;uniform float len;varying vec2 vUv;varying vec3 vN;varying vec3 vV;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float v=0.,s=.5;for(int i=0;i<4;i++){v+=s*n2(p);p*=2.03;s*=.5;}return v;}void main(){float s=1.-vUv.y;float e=pow(abs(dot(vN,vV)),1.4);float an=vUv.x*6.2831853;float n=fbm(vec2(cos(an)*1.7+s*len*2.5-t*6.,sin(an)*1.7+s*len*4.-t*10.));float fade=pow(1.-s,1.5)*smoothstep(0.,.025,s);float dm=0.;if(cells>0.){float c=fract(s*cells);dm=diam*smoothstep(.28,0.,abs(c-.55))*exp(-s*cells*.3)*step(s*cells,7.);}vec3 col=mix(c0,c1,smoothstep(.04,.75,s));gl_FragColor=vec4(col*(1.+dm*1.2),a*e*fade*(.35+1.0*n)+dm*a*e*.5);}'});
  const geo=new T.CylinderGeometry(1,1.7,1,48,32,true).translate(0,-.5,0),core=new T.Mesh(geo,mk(T.AdditiveBlending)),outer=new T.Mesh(new T.CylinderGeometry(1.15,2.6,1,48,24,true).translate(0,-.5,0),mk(T.AdditiveBlending));
  const dmat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{col:{value:new T.Color(1,.85,.6)},a:{value:0}},vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform vec3 col;uniform float a;varying vec3 vN;varying vec3 vV;void main(){float e=pow(abs(dot(vN,vV)),2.2);gl_FragColor=vec4(col,a*e);}'});
  const grp=new T.Group();grp.add(core,outer);const dia=[];for(let i=0;i<8;i++){const m=new T.Mesh(new T.SphereGeometry(1,20,14),dmat.clone());grp.add(m);dia.push(m)}
  [core,outer,...dia].forEach(m=>{m.frustumCulled=false;m.renderOrder=2});g.scene.add(grp);g.plume={grp,core,outer,dia}}
 const pl=g.plume,isR=ram(d.type),scr=d.type==='scramjet',ab=!!o.abOn&&lit&&!isR,burn=ab||(isR&&lit),Vj=lit?(o.Vj||0):0,egt=o.egt||288;
 // nozzle exit (follows the vectoring nozzle)
 const tv=g.tvA||0,petL=P.cdn?(g.nozLen||LEN3*.1):0,hx=-LEN3/2+P.nozU*LEN3,ex=hx+petL*Math.cos(tv),ey=AXY+(scr?-P.R*.3:0)+petL*Math.sin(tv);
 const rn=P.cdn?(g.nozRe||P.nozR):P.nozR,Tt=ab?(o.T7||1900):egt,Ts=Math.max(230,Tt-Vj*Vj/2300),Mj=Vj/Math.sqrt(1.33*287*Ts);
 const L=rn*2*clamp(Vj/110,1.2,burn?16:11)*(burn?1.25:.8)+rn;
 pl.grp.position.set(ex,ey,0);pl.grp.rotation.set(0,0,Math.PI/2+tv);
 pl.core.scale.set(rn,L*(burn?.75:.6),rn);pl.outer.scale.set(rn,L*(burn?1.2:1),rn);
 const uc=pl.core.material.uniforms,uo=pl.outer.material.uniforms;uc.t.value=uo.t.value=g.t;uc.len.value=uo.len.value=L/rn/6;
 const cell=Mj>1.03?1.25*2*rn*Math.sqrt(Mj*Mj-1):0,nD=cell>0?Math.min(8,Math.floor(L*.75/cell)):0;uc.cells.value=nD?L*.75/cell:0;uc.diam.value=burn?.6:.2;uo.cells.value=0;
 if(burn){const lean=clamp((d.abFuel-14)/26),hy=scr;uc.c0.value.setRGB(hy?.55:.55+.45*lean,hy?.6:.5+.3*lean,hy?1:.95-.5*lean);uc.c1.value.setRGB(1,.42,.16);uc.a.value=.42;uo.c0.value.setRGB(.9,.42,.18);uo.c1.value.setRGB(.45,.14,.06);uo.a.value=.12}
 else{const hc=clamp((egt-850)/600);uc.c0.value.setRGB(1,.62-.2*hc,.35-.2*hc);uc.c1.value.setRGB(.6,.25,.1);uc.a.value=lit?.03+.22*hc:0;uo.a.value=lit?.02+.06*hc:0;uo.c0.value.setRGB(.9,.5,.3);uo.c1.value.setRGB(.4,.15,.08)}
 const vis=lit&&Vj>30&&view3!=='thermal';pl.core.visible=vis;pl.outer.visible=vis&&(burn||egt>800);
 // shock diamonds: spaced about 1.25 jet diameters x sqrt(Mj^2-1) apart (Prandtl)
 pl.dia.forEach((m,i)=>{const on=vis&&i<nD&&(burn||egt>780);m.visible=on;if(!on)return;const x_=cell*(i+.55);m.position.set(0,-x_,0);m.scale.set(rn*(.5-.035*i),cell*.2,rn*(.5-.035*i));const u=m.material.uniforms;u.a.value=(burn?.8:.16)*Math.pow(.84,i)*(.88+.12*Math.random());u.col.value.setRGB(1,burn?.8:.6,burn?.5:.4)});
 // heat haze over the hot core stream (and gently over a turboprop or turboshaft exhaust)
 const hz=g.haze,amt=lit?clamp((egt-450)/700)*.9+(burn?.8:0):0;hz.visible=amt>.02&&view3!=='thermal';if(hz.visible){hz.position.set(ex,ey,0);hz.rotation.set(0,0,Math.PI/2+tv);const hl=Math.max(L*1.5,rn*8);hz.scale.set(rn*1.05,hl,rn*1.05);g.hazeU.amt.value=amt;g.hazeU.t.value=g.t}}

function updateParticles3(dt,P){const g=G3,o=S.out,lit=S.lit,R=P.R,Q=g.P3,isR=ram(d.type),rnd=Math.random;
 const tv=g.tvA||0,petL=P.cdn?(g.nozLen||LEN3*.1):0,ex=-LEN3/2+P.nozU*LEN3+petL*Math.cos(tv),ey=AXY+petL*Math.sin(tv),dx=Math.cos(tv),dy=Math.sin(tv),rn=P.nozR,ix=-LEN3/2,cy=AXY;
 const push=(sys,p)=>{if(sys.parts.length<sys.n)sys.parts.push(Object.assign({a:1,s0:.2,s1:.6,rot:rnd()*6.28,vr:(rnd()-.5)*1.5,drag:0,up:0,vz:0},p))};
 const jet=(sys,n,spd,spread,p)=>{for(let i=0;i<n;i++){const v=spd*(.6+.6*rnd()),a=rnd()*6.28,r=rn*rnd()*.8;push(sys,{x:ex,y:ey+Math.sin(a)*r,z:Math.cos(a)*r,vx:dx*v+(rnd()-.5)*spread,vy:dy*v+(rnd()-.5)*spread,vz:(rnd()-.5)*spread,...p})}};
 const seen=g.prev;
 // one-off events
 for(const e of S.ev){
  if(e==='light'&&!isR){jet(Q.fire,30,7,1.5,{l:.7,L:.7,c:[1,.55,.2],s0:rn*.7,s1:rn*2.4,a:.9,drag:1.2});jet(Q.smoke,26,3,1.2,{l:3.2,L:3.2,c:[.16,.15,.14],a:.55,s0:rn*1.2,s1:rn*5,drag:.8,up:.25});g.flash.intensity=Math.max(g.flash.intensity,60*Math.max(.6,R))}
  if(e==='bang'){g.flash.intensity=160*Math.max(.6,R);for(let i=0;i<24;i++){push(Q.fire,{x:ix,y:cy+(rnd()-.5)*R,z:(rnd()-.5)*R,vx:-3-rnd()*5,vy:(rnd()-.5)*2,vz:(rnd()-.5)*2,l:.5,L:.5,c:[1,.6,.2],s0:R*.3,s1:R*1.2,a:.9,drag:1.5})}jet(Q.fire,24,9,2,{l:.5,L:.5,c:[1,.6,.25],s0:rn*.6,s1:rn*2,a:.9,drag:1});jet(Q.spark,30,10,6,{l:.8,L:.8,c:[1,.8,.4],s0:.06,s1:.03,up:-5})}
  if(e==='bird'){g.flash.intensity=Math.max(g.flash.intensity,25);for(let i=0;i<20;i++){push(Q.spark,{x:ix+.2,y:cy+(rnd()-.5)*R,z:(rnd()-.5)*R,vx:-1-rnd()*3,vy:rnd()*2,vz:(rnd()-.5)*3,l:.9,L:.9,c:[1,.9,.6],s0:.05,s1:.03,up:-6})}for(let i=0;i<14;i++)push(Q.smoke,{x:ex+rnd(),y:cy+(rnd()-.5)*R,z:(rnd()-.5)*R,vx:4+rnd()*4,vy:(rnd()-.5),vz:(rnd()-.5),l:2,L:2,c:[.55,.5,.48],a:.4,s0:R*.2,s1:R*1.5,drag:.6})}
  if(e==='bottle'){for(let i=0;i<70;i++){const a=rnd()*6.28,u=.3+rnd()*.4;push(Q.vap,{x:-LEN3/2+u*LEN3,y:cy+Math.sin(a)*P.prof(u),z:Math.cos(a)*P.prof(u),vx:(rnd()-.5)*.6,vy:Math.sin(a)*1.6+.3,vz:Math.cos(a)*1.6,l:4,L:4,c:[.92,.93,.95],a:.55,s0:R*.3,s1:R*2.2,drag:1.2,up:-.05})}}}
 if(!ac)S.ev.length=0;
 if(abOn3()&&!seen.ab){g.flash.intensity=Math.max(g.flash.intensity,90*Math.max(.6,R));jet(Q.fire,30,12,2,{l:.45,L:.45,c:[1,.6,.3],s0:rn*.8,s1:rn*2.6,a:.9,drag:1})}seen.ab=abOn3();
 if(seen.lit&&!lit&&S.N>.3)jet(Q.vap,30,2.5,1,{l:3,L:3,c:[.8,.8,.82],a:.4,s0:rn*1,s1:rn*4,drag:.7,up:.2});seen.lit=lit;
 // continuous sources
 if(!isR&&S.fuel&&!lit&&S.N>.08&&!S.broken&&rnd()<dt*25)jet(Q.vap,1,2+S.N*6,.6,{l:2.5,L:2.5,c:[.85,.86,.85],a:.28,s0:rn*.6,s1:rn*3,drag:.6,up:.1});
 if(lit&&stage()>0&&rnd()<dt*12*stage())jet(Q.smoke,1,6,1,{l:3.5,L:3.5,c:[.1,.1,.1],a:.6,s0:rn*.8,s1:rn*4,drag:.4,up:.4});
 if(S.broken&&rnd()<dt*8)push(Q.smoke,{x:(rnd()-.3)*LEN3*.6,y:cy+R,z:0,vx:.2,vy:.8,vz:0,l:4,L:4,c:[.08,.08,.08],a:.5,s0:R*.4,s1:R*2.5,up:.2});
 if(S.flame>0&&rnd()<dt*20)jet(Q.vap,1,2,.6,{l:2.5,L:2.5,c:[.78,.78,.76],a:.35,s0:rn,s1:rn*3,drag:.6});
 if(S.fire){for(let i=0;i<3;i++){const u=.35+rnd()*.35,a=TOP3+(rnd()-.5)*1.6,r=P.prof(u)*1.02;push(Q.fire,{x:-LEN3/2+u*LEN3,y:cy-Math.sin(a)*r,z:Math.cos(a)*r,vx:(rnd()-.5)*.3,vy:1+rnd()*1.4,vz:(rnd()-.5)*.3,l:.8,L:.8,c:[1,.42+rnd()*.25,.1],a:.9,s0:R*.35,s1:R*.1,up:1.5})}
  if(rnd()<dt*12)push(Q.smoke,{x:-LEN3/2+(.3+rnd()*.4)*LEN3,y:cy+P.prof(.5)*1.3,z:(rnd()-.5)*R,vx:.3,vy:1.2,vz:0,l:4,L:4,c:[.07,.065,.06],a:.7,s0:R*.4,s1:R*2.5,up:.5,drag:.2})}
 if(S.surge>1.05&&rnd()<.6){push(Q.fire,{x:ix,y:cy+(rnd()-.5)*R,z:(rnd()-.5)*R,vx:-3-rnd()*4,vy:(rnd()-.5)*2,vz:(rnd()-.5)*2,l:.4,L:.4,c:[1,.6,.2],s0:R*.3,s1:R,a:.8,drag:1.5});jet(Q.spark,2,8,5,{l:.6,L:.6,c:[1,.8,.4],s0:.06,s1:.03,up:-4})}
 if(S.bearing&&S.N>.05&&rnd()<dt*30*S.N)jet(Q.spark,1,7,3,{l:.6,L:.6,c:[1,.75,.35],s0:.05,s1:.02,up:-5});
 // reverse thrust: the cascades blow forward and out, buckets throw the jet up and down
 if(S.rev&&lit&&S.N1>.35&&d.rev&&rnd()<dt*60*S.N1){if(P.hb){const a=rnd()*6.28,u=(P.us||.3)+.06,r=P.prof(u)*1.02;push(Q.vap,{x:-LEN3/2+u*LEN3,y:cy+Math.sin(a)*r,z:Math.cos(a)*r,vx:-5*S.N1,vy:Math.sin(a)*5*S.N1,vz:Math.cos(a)*5*S.N1,l:1.4,L:1.4,c:[.75,.72,.66],a:.22,s0:R*.2,s1:R*1.6,drag:1.4})}
  else{const s=rnd()<.5?1:-1;push(Q.vap,{x:ex,y:ey+s*rn,z:(rnd()-.5)*rn,vx:-4*S.N1,vy:s*5*S.N1,vz:(rnd()-.5)*2,l:1.2,L:1.2,c:[.7,.66,.6],a:.22,s0:rn*.5,s1:rn*3,drag:1.5})}}
 // ground running: exhaust lifts floor dust, a big intake sucks up a vortex in damp air
 const ground=fc.h===0&&fc.M===0;
 if(ground&&lit&&(o.Vj||0)>220&&rnd()<dt*clamp((o.Vj-220)/300)*25)push(Q.smoke,{x:ex+2+rnd()*5,y:.05,z:(rnd()-.5)*2,vx:6+rnd()*6,vy:.4+rnd()*.6,vz:(rnd()-.5)*1.5,l:2.5,L:2.5,c:[.42,.38,.32],a:.18,s0:.3,s1:1.6,drag:.4});
 if(ground&&S.moist&&S.N1>.5&&P.inR>.9&&!isR){const ir=P.inR;if(rnd()<dt*40*S.N1)push(Q.vap,{x:0,y:0,z:0,vx:0,vy:0,l:1.6,L:1.6,c:[.9,.92,.95],a:.4,s0:.06,s1:.12,vortex:{s:0,ph:rnd()*6.28,ir}});
  if(rnd()<dt*30*S.N1){const a=rnd()*6.28,r=ir*.9*Math.sqrt(rnd());push(Q.vap,{x:ix-.2,y:cy+Math.sin(a)*r,z:Math.cos(a)*r,vx:3+rnd()*2,vy:0,vz:0,l:.5,L:.5,c:[.92,.93,.95],a:.25,s0:ir*.25,s1:ir*.5,drag:.5})}}
 // contrail at altitude: cold air and hot wet exhaust
 const at=atmo(fc.h,fc.dT);if(lit&&fc.h>=8&&at.T<235&&!isR&&rnd()<dt*60)push(Q.vap,{x:ex+LEN3*.4+rnd()*.5,y:ey+(rnd()-.5)*rn,z:(rnd()-.5)*rn,vx:2.5+rnd(),vy:(rnd()-.5)*.1,vz:(rnd()-.5)*.1,l:4,L:4,c:[.92,.94,.96],a:.45,s0:rn,s1:rn*4});
 // inflow streaks from the air supply or the intake suction
 const sp=(fc.M>0?fc.M*5:0)+S.N1*6;if(sp>.5&&rnd()<sp*.15)push(Q.flow,{x:ix-4-rnd()*4,y:cy+(rnd()-.5)*P.inR*2,z:(rnd()-.5)*P.inR*2,vx:sp,vy:0,vz:0,l:2,L:2,c:[.55,.75,.95],a:.7,s0:.06,s1:.04,flow:1});
 if(rnd()<.3)push(Q.dust,{x:(rnd()-.5)*16,y:5+rnd()*4,z:(rnd()-.5)*8,vx:lit?clamp((o.Vj||0)/800)*.6:0,vy:-.15,vz:0,l:12,L:12,c:[1,.95,.85],a:.5,s0:.05,s1:.05});
 for(const key_ in Q){const s=Q[key_],ga=s.p.geometry.attributes,pos=ga.position,col=ga.col,sz=ga.size,ro=ga.rot,add=key_==='fire'||key_==='spark'||key_==='flow'||key_==='dust';s.parts=s.parts.filter(p=>(p.l-=dt)>0);
  s.parts.forEach((p,i)=>{if(p.vortex){const v=p.vortex;v.s=Math.min(1,v.s+dt*.9);v.ph+=dt*(4+10*v.s);const f=v.s,r=v.ir*(.35*(1-f)+.04),cx=ix-v.ir*1.3*(1-f*f),yy=.04+(cy-.04)*Math.pow(f,1.6);p.x=cx+Math.cos(v.ph)*r;p.y=yy;p.z=Math.sin(v.ph)*r;if(f>=1)p.l=0}
   else{if(p.flow){p.vy+=(cy-p.y)*dt*.8;p.vz+=(0-p.z)*dt*.8;if(p.x>ix)p.l=0}const dr=Math.max(0,1-p.drag*dt);p.vx*=dr;p.vy=p.vy*dr+p.up*dt;p.vz*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.05){p.y=.05;p.vy=Math.abs(p.vy)*.2}}
   p.rot+=p.vr*dt;const f=1-p.l/p.L,al=p.a*Math.min(1,f*8)*(add?1-f:Math.pow(1-f,1.2));pos.setXYZ(i,p.x,p.y,p.z);col.setXYZW(i,p.c[0],p.c[1],p.c[2],al);sz.setX(i,p.s0+(p.s1-p.s0)*f);ro.setX(i,p.rot)});
  for(let i=s.parts.length;i<s.n;i++){sz.setX(i,0);col.setW(i,0)}pos.needsUpdate=col.needsUpdate=sz.needsUpdate=ro.needsUpdate=true;s.p.geometry.setDrawRange(0,s.parts.length)}}
const abOn3=()=>!!S.out.abOn&&S.lit&&!ram(d.type);
