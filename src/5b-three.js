
/* ================= 3D TEST CELL (three.js) =================
   The engine model is generated from the current design. Local engine axis is +Y inside the "axial"
   group, which is rotated so the engine points along world +X (inlet at -X, exhaust at +X). */
let G3=null,view3='normal';
const VIEWS3=[['normal','Normal'],['shell','Shell-less'],['half','Half cutaway'],['thermal','Thermal']];
function try3D(){if(G3!==null)return G3;if(!window.THREE)return null;try{G3=init3D()}catch(e){console.error(e);G3=false;$('cv').style.display=''}return G3}
function canvasTex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}return t}
function init3D(){const T=THREE,bay=$('bay'),canvas=document.createElement('canvas');canvas.id='c3';canvas.setAttribute('aria-label','3D test cell. Drag to orbit, scroll to zoom, double-click to reset.');bay.insertBefore(canvas,bay.firstChild);
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.localClippingEnabled=true;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene();scene.background=new T.Color(0x0c0e0d);scene.fog=new T.Fog(0x0c0e0d,28,70);
 // simple studio environment for metal reflections
 {const env=new T.Scene(),box=new T.Mesh(new T.BoxGeometry(30,14,30),new T.MeshBasicMaterial({color:0x2a2d2b,side:T.BackSide}));env.add(box);
  [[-6,6,0,8,1,3],[6,6,0,8,1,3],[0,6.5,-8,14,.6,1]].forEach(([x_,y,z,w,h,dd])=>{const p=new T.Mesh(new T.BoxGeometry(w,h,dd),new T.MeshBasicMaterial({color:0xfff2dc}));p.position.set(x_,y,z);env.add(p)});
  const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(env,.04).texture;scene.environmentIntensity=.55}
 const cam=new T.PerspectiveCamera(38,2,.05,400);
 scene.add(new T.HemisphereLight(0xb9c4bf,0x1c1712,.6));
 const spots=[];[-5,6].forEach((x_,i)=>{const s=new T.SpotLight(0xffe9c8,520,0,.62,.6,1.6);s.position.set(x_,11,5.5-i*2);s.target.position.set(x_*.3,0,0);s.castShadow=true;s.shadow.mapSize.set(1024,1024);s.shadow.bias=-.0004;scene.add(s,s.target);spots.push(s);
  const lamp=new T.Mesh(new T.BoxGeometry(1.3,.35,.8),new T.MeshStandardMaterial({color:0x151716,roughness:.6}));lamp.position.copy(s.position);scene.add(lamp);
  const lens=new T.Mesh(new T.PlaneGeometry(1.1,.6),new T.MeshBasicMaterial({color:0xfff6e0}));lens.rotation.x=Math.PI/2;lens.position.set(s.position.x,s.position.y-.18,s.position.z);scene.add(lens);
  const cone=new T.Mesh(new T.ConeGeometry(4.6,10.6,32,1,true),new T.MeshBasicMaterial({color:0xffe6bf,transparent:true,opacity:.035,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));cone.position.set(s.position.x+.4,s.position.y-5.3,s.position.z-.2);scene.add(cone)});
 const fireLight=new T.PointLight(0xff7a2a,0,30,1.6);scene.add(fireLight);
 // ---- bay ----
 const concrete=(g,w,h,seed)=>{let sd=seed;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;g.fillStyle='#3a3d3a';g.fillRect(0,0,w,h);for(let i=0;i<w*h/90;i++){const v=r();g.fillStyle=`rgba(${v>.5?255:0},${v>.5?255:0},${v>.5?250:0},${r()*.05})`;g.fillRect(r()*w,r()*h,1+r()*3,1+r()*3)}for(let i=0;i<60;i++){g.fillStyle=`rgba(0,0,0,${.04+r()*.08})`;g.beginPath();g.ellipse(r()*w,r()*h,10+r()*90,6+r()*40,r()*3,0,7);g.fill()}};
 const floorTex=canvasTex(1024,1024,(g,w,h)=>{concrete(g,w,h,7);g.strokeStyle='rgba(0,0,0,.55)';g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.stroke();g.beginPath();g.moveTo(0,i*h/4);g.lineTo(w,i*h/4);g.stroke()}g.fillStyle='rgba(30,20,10,.25)';for(let i=0;i<8;i++){g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,40+Math.random()*90,15+Math.random()*30,Math.random()*3,0,7);g.fill()}},[6,6]);
 const floor=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({map:floorTex,roughness:.85,metalness:0}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 const wallTex=canvasTex(2048,512,(g,w,h)=>{concrete(g,w,h,3);g.fillStyle='rgba(0,0,0,.5)';for(let x_=0;x_<w;x_+=256)g.fillRect(x_,0,4,h);g.fillRect(0,h/2,w,3);g.fillStyle='rgba(0,0,0,.4)';for(let x_=128;x_<w;x_+=256)for(const y of [h*.25,h*.75]){g.beginPath();g.arc(x_,y,5,0,7);g.fill()}
  g.font='800 150px "Big Shoulders Stencil Display","Barlow Condensed",sans-serif';g.fillStyle='rgba(225,218,196,.16)';g.fillText('TEST CELL 3',80,190);g.font='700 44px "Barlow Condensed",sans-serif';g.fillStyle='rgba(232,185,35,.5)';g.fillText('DANGER — JET BLAST — HEARING PROTECTION REQUIRED',84,262)});
 const wall=new T.Mesh(new T.PlaneGeometry(60,15),new T.MeshStandardMaterial({map:wallTex,roughness:.95}));wall.position.set(0,7.5,-9);wall.receiveShadow=true;scene.add(wall);
 const hz=canvasTex(512,64,(g,w,h)=>{g.fillStyle='#d9ab1f';g.fillRect(0,0,w,h);g.fillStyle='#141414';for(let x_=-64;x_<w+64;x_+=64){g.beginPath();g.moveTo(x_,h);g.lineTo(x_+32,0);g.lineTo(x_+64,0);g.lineTo(x_+32,h);g.fill()}for(let i=0;i<200;i++){g.fillStyle=`rgba(0,0,0,${Math.random()*.25})`;g.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*10,2+Math.random()*6)}},[8,1]);
 const kerb=new T.Mesh(new T.BoxGeometry(60,.25,.5),new T.MeshStandardMaterial({map:hz,roughness:.7}));kerb.position.set(0,.12,-8.7);kerb.receiveShadow=true;scene.add(kerb);
 const zoneTex=canvasTex(512,512,(g,w,h)=>{g.clearRect(0,0,w,h);g.save();g.beginPath();g.arc(w/2,h/2,w/2-10,0,7);g.clip();g.strokeStyle='rgba(205,45,35,.55)';g.lineWidth=18;for(let i=-w;i<w*2;i+=48){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke()}g.restore();g.strokeStyle='rgba(220,60,40,.85)';g.lineWidth=10;g.setLineDash([36,22]);g.beginPath();g.arc(w/2,h/2,w/2-12,0,7);g.stroke();g.font='700 46px "Barlow Condensed",sans-serif';g.fillStyle='rgba(240,90,70,.95)';g.textAlign='center';g.fillText('INTAKE DANGER ZONE',w/2,h/2+16)});
 const zone=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshStandardMaterial({map:zoneTex,transparent:true,roughness:.8,depthWrite:false}));zone.rotation.x=-Math.PI/2;zone.position.y=.012;scene.add(zone);
 // exhaust collector
 const coll=new T.Group(),collMat=new T.MeshStandardMaterial({color:0x4a504c,metalness:.6,roughness:.55,side:T.DoubleSide});const tube=new T.Mesh(new T.CylinderGeometry(2.4,2.4,14,48,1,true),collMat);tube.rotation.z=Math.PI/2;tube.position.set(12,2.6,0);tube.castShadow=tube.receiveShadow=true;coll.add(tube);
 const ring=new T.Mesh(new T.TorusGeometry(2.45,.12,12,48),new T.MeshStandardMaterial({map:hz,roughness:.6}));ring.rotation.y=Math.PI/2;ring.position.set(5,2.6,0);coll.add(ring);
 const inner=new T.Mesh(new T.CircleGeometry(2.35,40),new T.MeshBasicMaterial({color:0x040505}));inner.rotation.y=-Math.PI/2;inner.position.set(11,2.6,0);coll.add(inner);
 [7,15].forEach(x_=>{const p=new T.Mesh(new T.BoxGeometry(.6,.3,3.4),new T.MeshStandardMaterial({color:0x2b2f2d,roughness:.7}));p.position.set(x_,.15,0);p.castShadow=true;coll.add(p)});scene.add(coll);
 // air-supply duct for altitude testing
 const duct=new T.Group(),dm=new T.MeshStandardMaterial({color:0x5c625e,metalness:.55,roughness:.5,side:T.DoubleSide});const dtube=new T.Mesh(new T.CylinderGeometry(1,1,12,40,1,true),dm);dtube.rotation.z=Math.PI/2;dtube.position.x=-6;dtube.castShadow=true;duct.add(dtube);
 const dring=new T.Mesh(new T.TorusGeometry(1.02,.08,10,40),new T.MeshStandardMaterial({map:hz}));dring.rotation.y=Math.PI/2;duct.add(dring);scene.add(duct);
 // scale person (1.8 m)
 const person=new T.Group();const sbar=new T.Mesh(new T.BoxGeometry(1,.03,.12),new T.MeshStandardMaterial({color:0xd9ab1f,roughness:.6}));sbar.position.y=.02;person.add(sbar);const slab=new T.Mesh(new T.PlaneGeometry(1.6,.4),new T.MeshBasicMaterial({transparent:true,depthWrite:false}));slab.rotation.x=-Math.PI/2;slab.position.set(0,.03,.35);person.add(slab);person.userData={sbar,slab};scene.add(person);
 // particles
 const dotTex=canvasTex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)});
 const mkPts=(n,size,blend,col)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));const m=new T.PointsMaterial({size,map:dotTex,transparent:true,depthWrite:false,blending:blend,vertexColors:true,color:col||0xffffff,sizeAttenuation:true});const p=new T.Points(g,m);p.frustumCulled=false;scene.add(p);return {p,n,parts:[]}};
 const P3={smoke:mkPts(220,1.4,T.NormalBlending),fire:mkPts(260,.5,T.AdditiveBlending),spark:mkPts(160,.09,T.AdditiveBlending),trail:mkPts(260,1.1,T.NormalBlending),flow:mkPts(160,.06,T.AdditiveBlending),dust:mkPts(90,.05,T.AdditiveBlending)};
 // labels overlay
 const lbl=document.createElement('div');lbl.className='lbl3';bay.appendChild(lbl);
 // view-mode bar
 const bar=document.createElement('div');bar.className='viewbar';bar.innerHTML=VIEWS3.map(([k,n])=>`<button data-v3="${k}" aria-pressed="${k===view3}">${n}</button>`).join('')+'<span class="vsep"></span><button data-cam="side">Side</button><button data-cam="front">Front ¾</button><button data-cam="rear">Rear ¾</button>';bay.appendChild(bar);
 bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v3){view3=b.dataset.v3;thermal=view3==='thermal';bar.querySelectorAll('[data-v3]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v3===view3));applyView()}if(b.dataset.cam)camTo(b.dataset.cam)});
 const st={renderer,scene,cam,spots,fireLight,floor,zone,coll,duct,person,P3,lbl,canvas,eng:null,key:'',orb:{az:-.62,el:.2,dist:13,tx:0,ty:1.9,taz:-.62,tel:.2,tdist:13},t:0,clip:new T.Plane(new T.Vector3(0,0,-1),0),thermMat:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),flowT:0};
 // orbit controls
 let drag=null;canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;const o=st.orb;o.taz-=(e.clientX-drag.x)*.006;o.tel=clamp(o.tel+(e.clientY-drag.y)*.005,-.15,1.3);drag={x:e.clientX,y:e.clientY}});
 canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('wheel',e=>{e.preventDefault();st.orb.tdist=clamp(st.orb.tdist*(e.deltaY>0?1.1:.9),4,40)},{passive:false});
 canvas.addEventListener('dblclick',()=>camTo('front'));
 $('cv').style.display='none';bay.classList.add('is3d');
 new ResizeObserver(()=>{const W=bay.clientWidth,H=bay.clientHeight;renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}).observe(bay);
 return st}
function camTo(k){const o=G3.orb;if(k==='side'){o.taz=0;o.tel=.08}else if(k==='front'){o.taz=-.62;o.tel=.2}else{o.taz=.95;o.tel=.22}o.tdist=13}

/* ---- engine model ---- */
const LEN3=6;
function engineKey(){return JSON.stringify([d.type,d.D,d.bpr,d.opr,d.ab,d.noz,d.rev,d.tvc,d.spools,d.stages,d.tstages,d.prop,d.inlet,d.chevrons,d.vigv,d.mat])}
function cutMat(o){const m=new THREE.MeshStandardMaterial({side:THREE.DoubleSide,...o});m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n if(!gl_FrontFacing) diffuseColor.rgb=vec3(.58,.14,.08);')};return m}
function buildEngine(){const T=THREE,t=d.type,fan=t==='turbofan',hb=fan&&d.bpr>=1.5,isR=ram(t),sh=t==='turboshaft',tp=t==='turboprop';
 const kL=isR?(t==='scramjet'?6:7):fan?(hb?2.2:3.8):tp?4.2:sh?3.6:3.1,Lreal=d.D*kL,k=LEN3/Lreal,R=d.D/2*k,y0=-LEN3/2,Y=u=>y0+u*LEN3;
 const root=new T.Group(),ax=new T.Group();ax.rotation.z=-Math.PI/2;root.add(ax);
 const parts={shell:[],rot1:[],rot2:[],therm:[],hot:[],labels:[]},M=THREE;
 const mat={casing:cutMat({color:0x9aa5a1,metalness:.85,roughness:.38}),nacelle:cutMat({color:0xb9bfbd,metalness:.45,roughness:.5}),dark:new M.MeshStandardMaterial({color:0x2c3331,metalness:.7,roughness:.5}),
  blade:new M.MeshStandardMaterial({color:0xb8c2c0,metalness:.9,roughness:.28}),bladeLP:new M.MeshStandardMaterial({color:0xa9bccb,metalness:.85,roughness:.3}),fanB:new M.MeshStandardMaterial({color:0x8e979a,metalness:.95,roughness:.22}),
  stator:new M.MeshStandardMaterial({color:0x5e6764,metalness:.8,roughness:.45}),hub:new M.MeshStandardMaterial({color:0x6b7471,metalness:.85,roughness:.35}),spin:new M.MeshStandardMaterial({color:0xd5dcda,metalness:.7,roughness:.25}),
  liner:cutMat({color:0x7d8580,metalness:.6,roughness:.5,emissive:0x000000}),turb:new M.MeshStandardMaterial({color:0x9aa29e,metalness:.85,roughness:.35,emissive:0x000000}),
  flame:new M.MeshBasicMaterial({color:0xff8a3d,transparent:true,opacity:0,blending:M.AdditiveBlending,depthWrite:false,side:M.DoubleSide}),pipe:new M.MeshStandardMaterial({color:0xb0742a,metalness:.7,roughness:.4}),
  gear:new M.MeshStandardMaterial({color:0x4a524e,metalness:.6,roughness:.5}),petal:cutMat({color:0x5a5f5c,metalness:.8,roughness:.45}),hz:new M.MeshStandardMaterial({color:0xd9ab1f,roughness:.6})};
 const add=(mesh,kind,u0,u1,opt={})=>{mesh.castShadow=true;mesh.receiveShadow=true;(opt.parent||ax).add(mesh);mesh.userData={kind,u0,u1,...opt.ud};if(kind==='shell')parts.shell.push(mesh);if(opt.therm!==false)parts.therm.push(mesh);return mesh};
 const lathe=(pts,seg=64)=>new T.LatheGeometry(pts.map(([r,u])=>new T.Vector2(Math.max(.001,r),Y(u))),seg);
 const shell=(rFn,u0,u1,th,steps=40)=>{const o=[],i=[];for(let s=0;s<=steps;s++){const u=u0+(u1-u0)*s/steps;o.push([rFn(u),u]);i.push([Math.max(.002,rFn(u)-th),u])}return lathe([...o,...i.reverse(),o[0]])};
 // profile
 const PF=hb?[[0,1],[.03,1.04],[.3,1.02],[.48,.92]]:fan?[[0,.86],[.06,.92],[.3,.94],[.7,.94],[.86,.86],[1,.7]]:tp?[[0,.34],[.06,.58],[.6,.62],[.86,.56],[1,.48]]:sh?[[0,.42],[.08,.6],[.62,.62],[.84,.6],[1,.54]]:isR?[[0,.55],[.12,.64],[.84,.64],[.92,.5],[1,.66]]:[[0,.74],[.06,.82],[.25,.84],[.62,.86],[.82,.8],[1,.62]];
 const prof=u=>R*profAt(PF,u);
 const z=isR?null:(hb?{fan:[.04,.1],comp:[.2,.52],comb:[.52,.64],turb:[.64,.82],ab:null,noz:[.82,1]}:fan?{fan:[.03,.09],comp:[.12,.46],comb:[.46,.58],turb:[.58,.7],ab:d.ab?[.7,.92]:null,noz:[.7,1]}:zones(d));
 const coreR=hb?(u=>u<.48?R*Math.max(.42,.62-.0*u):R*(.6-.22*(u-.48)/.52)):(u=>prof(u)*.93);
 const hubR=u=>{if(isR)return 0;if(u<.07)return R*.32*u/.07;if(z.fan&&u<z.comp[0])return R*.3;if(u<z.comp[1])return R*(hb?.22:.3)+R*.1*(u-z.comp[0])/(z.comp[1]-z.comp[0]);if(u<z.turb[1])return R*.36;return Math.max(.001,R*.36*(1-(u-z.turb[1])/.16))};
 // ---- casings ----
 if(isR){add(new T.Mesh(shell(prof,.04,1,R*.05),mat.casing),'shell',0,1);const spike=new T.Mesh(lathe([[.001,-.14],[R*.34,.22],[R*.3,.3],[.001,.34]]),mat.spin);add(spike,'part',0,.3);
  for(const f of [.4,.46])add(new T.Mesh(new T.TorusGeometry(R*.42,R*.035,8,48).rotateX(Math.PI/2).translate(0,Y(f),0),mat.stator),'part',f,f);
  add(new T.Mesh(shell(u=>prof(u)*.92,.4,.86,R*.02),mat.liner),'liner',.4,.86);const fl=new T.Mesh(lathe([[R*.05,.42],[R*.55,.5],[R*.58,.84],[R*.45,.95],[.001,1.02]]),mat.flame);add(fl,'flame',.42,1,{therm:false});parts.flame=fl}
 else{
  if(hb){const ue=.48,us=.3;add(new T.Mesh(shell(prof,0,us,R*.08),mat.nacelle),'shell',0,us,{ud:{cold:1}});const sleeve=new T.Mesh(shell(prof,us,ue,R*.08),mat.nacelle);add(sleeve,'shell',us,ue,{ud:{cold:1}});parts.sleeve=sleeve;
   add(new T.Mesh(new T.TorusGeometry(R*1.0,R*.035,8,64).rotateX(Math.PI/2).translate(0,Y(0),0),mat.spin),'shell',0,0,{ud:{cold:1}});
   if(d.rev){const n=40,vane=new T.BoxGeometry(R*.045,LEN3*.012,R*.03).rotateZ(.5),cas=new T.InstancedMesh(vane,mat.dark,n*4),m4=new T.Matrix4();let i=0;for(let r=0;r<4;r++)for(let j=0;j<n;j++){const a=j/n*Math.PI*2,yy=Y(us+.015+r*.025);m4.makeRotationY(a).setPosition(Math.cos(a)*R*.965,yy,-Math.sin(a)*R*.965);cas.setMatrixAt(i++,m4)}add(cas,'part',us,us+.1);parts.cascade=cas}
   add(new T.Mesh(shell(u=>coreR(u)*1.04,.48,1,R*.04),mat.casing),'shell',.48,1);
   // pylon
   const py=new T.Mesh(new T.BoxGeometry(R*.18,LEN3*.6,R*.9),mat.nacelle);py.position.set(R*1.25,Y(.55),0);add(py,'shell',.3,.8,{ud:{cold:1}})}
  else add(new T.Mesh(shell(prof,0,1,R*.06),mat.casing),'shell',0,1);
  // inner duct / core casing (cutaway-visible)
  if(hb)add(new T.Mesh(shell(u=>R*.58,.12,.48,R*.02),mat.dark),'shell',.12,.48);
  // hub drum + spinner
  const hp=[];for(let s=0;s<=60;s++){const u=s/60;hp.push([hubR(u),u])}add(new T.Mesh(lathe(hp),mat.hub),'part',0,1);
  add(new T.Mesh(lathe([[.001,-.03],[R*.16,.0],[R*.27,.04],[R*.32,.08]]),mat.spin),'part',0,.08);
  // shafts
  const shf=new T.Mesh(new T.CylinderGeometry(R*.06,R*.06,LEN3*(z.turb[1]-.05),16).translate(0,Y((z.turb[1]+.05)/2),0),mat.spin);add(shf,'part',.05,z.turb[1]);
  // blade rows
  const twistBlade=(span,chord,th,tw0,tw1,seg=6)=>{const g=new T.BoxGeometry(span,chord,th,seg,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x_=p.getX(i),f=(x_/span)+.5,a=tw0+(tw1-tw0)*f,yy=p.getY(i),zz=p.getZ(i);p.setY(i,yy*Math.cos(a)-zz*Math.sin(a));p.setZ(i,yy*Math.sin(a)+zz*Math.cos(a))}g.computeVertexNormals();return g};
  const row=(u,rh,rt,n,chord,m,grp,stagger=.6,tw=.35,lp)=>{const span=Math.max(.01,rt-rh),g=twistBlade(span,chord,Math.max(.006,chord*.08),stagger-tw,stagger+tw),im=new T.InstancedMesh(g,m,n);
   for(let i=0;i<n;i++){const a=i/n*Math.PI*2;const r_=new T.Matrix4().makeRotationY(a);r_.setPosition((rh+span/2)*Math.cos(a),Y(u),-(rh+span/2)*Math.sin(a));im.setMatrixAt(i,r_)}
   im.userData.u=u;im.castShadow=true;if(grp){grp.add(im);im.userData={kind:'blade',u0:u,u1:u};parts.therm.push(im)}else add(im,'stator',u,u);return im};
  const sp1=new T.Group(),sp2=new T.Group();ax.add(sp1,sp2);parts.rot1.push(sp1);parts.rot2.push(sp2);
  if(z.fan){const u=(z.fan[0]+z.fan[1])/2;row(u,R*.3,prof(u)*.97,hb?22:20,LEN3*.06,mat.fanB,sp1,.75,.45);if(hb)row(u+.07,R*.6,prof(u+.07)*.97,40,LEN3*.02,mat.stator,null,0,.1)}
  const nC=clamp(nStages(d),2,20),cw=(z.comp[1]-z.comp[0])/nC;
  for(let i=0;i<nC;i++){const u=z.comp[0]+cw*(i+.35),lp=(d.spools>=2||fan)&&i<nC*.38,rt=coreR(u)*.97,rh=hubR(u)+R*.01;row(u,rh,rt,lp?18:26,LEN3*cw*.45,lp?mat.bladeLP:mat.blade,lp?sp1:sp2,.55,.2);row(u+cw*.48,rh,rt,lp?20:30,LEN3*cw*.3,mat.stator,null,-.4,.1)}
  if(d.vigv){const u=z.comp[0]-.012;row(u,hubR(u)+R*.01,coreR(u)*.97,24,LEN3*.012,mat.hz,null,.2,.05)}
  // combustor
  const cm=(z.comb[0]+z.comb[1])/2,rO=coreR(cm)*.86,rI=Math.max(hubR(cm)+R*.06,coreR(cm)*.45),c0=z.comb[0]+.01,c1=z.comb[1]-.01;
  const lp_=[];for(let s=0;s<=24;s++){const a=s/24*Math.PI*2;lp_.push([(rO+rI)/2+Math.cos(a)*(rO-rI)/2,(c0+c1)/2+Math.sin(a)*(c1-c0)/2])}
  add(new T.Mesh(lathe(lp_,48),mat.liner),'liner',c0,c1);
  const fl=new T.Mesh(lathe([[rI*1.08,c0+.01],[rO*.95,c0+.02],[rO*.92,c1],[rI*1.1,c1]],48),mat.flame);add(fl,'flame',c0,c1,{therm:false});parts.flame=fl;
  const nz=new T.InstancedMesh(new T.CylinderGeometry(R*.02,R*.02,LEN3*.04,8),mat.pipe,16),m4=new T.Matrix4();for(let i=0;i<16;i++){const a=i/16*Math.PI*2;m4.makeTranslation(Math.cos(a)*(rO+rI)/2,Y(c0),Math.sin(a)*(rO+rI)/2);nz.setMatrixAt(i,m4)}add(nz,'part',c0,c0);
  // turbine
  const nT=d.tstages>0?d.tstages:Math.round(fan?clamp(2+d.bpr*.35,2,6):(tp||sh)?3:clamp(1+d.opr/12,1,3)),tw_=(z.turb[1]-z.turb[0])/nT;
  for(let i=0;i<nT;i++){const u=z.turb[0]+tw_*(i+.45),lp=(d.spools>=2||fan||tp||sh)&&i>=Math.ceil(nT*.35),rt=coreR(u)*.97,rh=hubR(u)+R*.01;const tm_=mat.turb.clone();parts.hot.push([tm_,i]);row(u-tw_*.4,rh,rt,28,LEN3*tw_*.25,mat.stator,null,.5,.1);row(u,rh,rt,lp?30:36,LEN3*tw_*.4,tm_,lp?sp1:sp2,-.7,.25)}
  // tail cone
  add(new T.Mesh(lathe([[hubR(z.turb[1]),z.turb[1]],[R*.2,z.turb[1]+.1],[.001,z.turb[1]+.2]]),mat.hub),'part',z.turb[1],z.turb[1]+.2);
  // afterburner
  if(z.ab){add(new T.Mesh(shell(u=>coreR(u)*.9,z.ab[0],z.ab[1],R*.015),mat.liner),'liner',z.ab[0],z.ab[1]);for(const f of [.35,.6,.82])add(new T.Mesh(new T.TorusGeometry(coreR(z.ab[0])*f*.8,R*.025,6,40).rotateX(Math.PI/2).translate(0,Y(z.ab[0]+.03),0),mat.stator),'part',z.ab[0],z.ab[0])}
  // accessory gearbox + fuel pipe
  const gu=hb?.6:.25,gx=prof(gu)*(hb?.62:1)+R*.06;const gb=new T.Mesh(new T.BoxGeometry(R*.18,LEN3*.14,R*.5),mat.gear);gb.position.set(-gx*.95,Y(gu),0);add(gb,'shell',gu-.07,gu+.07);
  const curve=new T.CatmullRomCurve3([new T.Vector3(-gx,Y(gu+.06),0),new T.Vector3(-gx*1.02,Y((gu+z.comb[0])/2+.04),R*.2),new T.Vector3(-coreR(z.comb[0])*1.04,Y(z.comb[0]),R*.3)]);add(new T.Mesh(new T.TubeGeometry(curve,24,R*.025,8),mat.pipe),'shell',gu,z.comb[0]);
  // propeller / output shaft
  if(tp){const pg=new T.Group();pg.position.y=Y(-.04);ax.add(pg);parts.prop=pg;const pr=Math.min(d.prop/2*k,1.95);add(new T.Mesh(lathe([[.001,-.16],[R*.25,-.08],[R*.34,-.02],[R*.34,.0]]),mat.spin),'part',-.1,0,{parent:pg});
   for(let b=0;b<4;b++){const bl=new T.Mesh(twistBlade(pr-R*.3,R*.32,R*.05,.9,.2),new T.MeshStandardMaterial({color:0x2a2e2c,metalness:.3,roughness:.5}));const g2=new T.Group();g2.rotation.y=b*Math.PI/2;bl.position.x=R*.3+(pr-R*.3)/2;const tip=new T.Mesh(new T.BoxGeometry((pr-R*.3)*.08,R*.33,R*.055),mat.hz);tip.position.x=pr-(pr-R*.3)*.04;g2.add(bl,tip);pg.add(g2);bl.castShadow=true}
   const disc=new T.Mesh(new T.CircleGeometry(pr,48).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:0x9aa29e,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));pg.add(disc);parts.disc=disc}
  if(sh){const so=new T.Mesh(new T.CylinderGeometry(R*.08,R*.08,LEN3*.35,16).translate(0,Y(-.17),0),mat.spin);add(so,'part',-.35,0);const brake=new T.Mesh(new T.BoxGeometry(R*2.4,LEN3*.22,R*2.4),new T.MeshStandardMaterial({color:0x4b524e,metalness:.5,roughness:.6}));brake.position.y=Y(-.45);add(brake,'part',-.55,-.35);parts.brake=brake}
 }
 // nozzle: petals for c-d nozzles and afterburners, vectoring group
 const nozG=new T.Group();nozG.position.y=Y(1);ax.add(nozG);parts.noz=nozG;
 if(!isR&&(d.noz==='cd'||d.ab)&&!hb&&!tp&&!sh){const n=16,rn=prof(1),pet=new T.Mesh(new T.BoxGeometry(rn*.42,LEN3*.11,R*.025).translate(0,LEN3*.055,0),mat.petal),grp=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,g2=new T.Group();g2.rotation.y=a;const hinge=new T.Group();hinge.position.x=rn*.98;g2.add(hinge);const p=pet.clone();hinge.add(p);p.castShadow=true;nozG.add(g2);grp.push(hinge);p.userData={kind:'shell',u0:1,u1:1.1};parts.shell.push(p);parts.therm.push(p)}parts.petals=grp}
 if(d.chevrons&&!isR){const n=12,rn=hb?coreR(1)*1.04:prof(1);for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=new T.Mesh(new T.ConeGeometry(rn*.14,LEN3*.035,3).rotateX(0),mat.casing);c.position.set(Math.cos(a)*rn,LEN3*.012,-Math.sin(a)*rn);c.rotation.y=a;nozG.add(c)}}
 // turbojet clamshell reverser buckets
 if(d.rev&&!hb){const rn=prof(1),bk=[];for(const s of[-1,1]){const piv=new T.Group();piv.position.set(rn*s,0,0);nozG.add(piv);const b=new T.Mesh(new T.LatheGeometry([new T.Vector2(rn*1.02,-LEN3*.05),new T.Vector2(rn*1.05,LEN3*.06)],24,s>0?-Math.PI/2:Math.PI/2,Math.PI),mat.casing);b.position.x=-rn*s;piv.add(b);b.castShadow=true;bk.push([piv,s])}parts.buckets=bk}
 // scramjet: replace with a wedge body
 if(t==='scramjet'){ax.clear();parts.shell.length=0;parts.therm.length=0;const s2=new T.Shape(),L=LEN3,h=R*1.2;s2.moveTo(-L/2,0);s2.lineTo(-L*.2,h*.55);s2.lineTo(L*.3,h*.58);s2.lineTo(L/2,h*.9);s2.lineTo(L/2,h*.1);s2.lineTo(L*.28,-h*.18);s2.lineTo(-L*.18,-h*.18);s2.lineTo(-L/2,0);
  const body=new T.Mesh(new T.ExtrudeGeometry(s2,{depth:R*1.6,bevelEnabled:false}).translate(0,0,-R*.8),mat.casing);body.userData={kind:'shell',u0:0,u1:1};root.add(body);parts.shell.push(body);parts.therm.push(body);
  const cw2=new T.Shape();cw2.moveTo(-L*.18,-h*.42);cw2.lineTo(L*.28,-h*.42);cw2.lineTo(L*.34,-h*.55);cw2.lineTo(-L*.14,-h*.55);const cowl=new T.Mesh(new T.ExtrudeGeometry(cw2,{depth:R*1.6,bevelEnabled:false}).translate(0,0,-R*.8),mat.casing);cowl.userData={kind:'shell',u0:.3,u1:.8};root.add(cowl);parts.shell.push(cowl);parts.therm.push(cowl);
  const fl=new T.Mesh(new T.BoxGeometry(L*.42,h*.2,R*1.5),mat.flame);fl.position.set(L*.05,-h*.3,0);root.add(fl);parts.flame=fl;root.userData.scram=1}
 root.traverse(o=>{if(o.isMesh)o.castShadow=true});
 // vertex u (axial fraction) for thermal colouring
 root.updateMatrixWorld(true);const v=new T.Vector3();
 parts.therm.forEach(m=>{if(m.isInstancedMesh)return;const g=m.geometry,p=g.attributes.position,us=new Float32Array(p.count);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);us[i]=(v.x+LEN3/2)/LEN3}m.userData.us=us;if(!g.attributes.color)g.setAttribute('color',new T.BufferAttribute(new Float32Array(p.count*3),3));m.userData.mat0=m.material});
 parts.therm.forEach(m=>{if(m.isInstancedMesh){m.userData.mat0=m.material;m.userData.um=(m.userData.u0||0)}});
 // labels
 const L3=[];if(t==='scramjet')L3.push(['Compression ramp',.15],['Supersonic combustor',.55],['Expansion ramp',.92]);else if(isR)L3.push(['Inlet spike',.08],['Flameholders',.43],['Combustor',.65],['Nozzle',.95]);else{if(z.fan)L3.push(['Fan',(z.fan[0]+z.fan[1])/2]);L3.push([d.spools===3?'LP / IP / HP compressor':d.spools===2?'LP / HP compressor':'Compressor',(z.comp[0]+z.comp[1])/2],['Combustor',(z.comb[0]+z.comb[1])/2],['Turbine',(z.turb[0]+z.turb[1])/2]);if(z.ab)L3.push(['Afterburner',(z.ab[0]+z.ab[1])/2]);else L3.push(['Nozzle',.95]);if(hb&&d.rev)L3.push(['Reverser cascades',.34])}
 parts.labels=L3.map(([n,u])=>({n,u,r:isR||t==='scramjet'?R*.8:prof(clamp(u,0,1))}));
 parts.z=z;parts.R=R;parts.k=k;parts.prof=prof;parts.coreR=coreR;parts.hb=hb;parts.Lreal=Lreal;
 return {root,parts}}
function applyView(){if(!G3||!G3.eng)return;const P=G3.eng.parts,half=view3==='half'||view3==='thermal',th=view3==='thermal';
 P.shell.forEach(m=>{m.visible=view3!=='shell'});
 const clip=half?[G3.clip]:null;G3.eng.root.traverse(o=>{if(!o.isMesh)return;const k=o.userData.kind;const shellish=k==='shell'||k==='liner';const m0=o.userData.mat0||o.material;
  if(th&&o.userData.mat0){if(o.isInstancedMesh){o.material=G3.instTherm||(G3.instTherm=new THREE.MeshBasicMaterial({color:0xffffff,clippingPlanes:clip}))}else o.material=G3.thermMat}else if(o.userData.mat0)o.material=m0;
  {const m=o.material;if(m.clippingPlanes!==clip){m.clippingPlanes=clip;m.needsUpdate=true}}
  if(!th&&o.isInstancedMesh&&o.instanceColor){const w=new THREE.Color(1,1,1);for(let i=0;i<o.count;i++)o.setColorAt(i,w);o.instanceColor.needsUpdate=true}});
 G3.thermMat.clippingPlanes=clip;G3.thermMat.needsUpdate=true;if(G3.instTherm){G3.instTherm.clippingPlanes=clip;G3.instTherm.needsUpdate=true}G3.lbl.style.display=view3==='normal'?'none':''}
function tempAt(u){const o=S.out,Tt2=o.Tt2||atmo(fc.h,fc.dT).T;if(ram(d.type)){return u<.4?Tt2:u<.95?Tt2+(S.T4-Tt2)*clamp((u-.4)/.2):S.T4}const z=G3.eng.parts.z;if(!z)return Tt2;const T3=o.T3||Tt2,T4=S.lit?S.T4:Math.max(Tt2,S.T4),eg=o.egt||Tt2;
 if(u<z.comp[0])return Tt2+(z.fan?((o.fpr||1)-1)*20:0);if(u<z.comp[1])return Tt2+(T3-Tt2)*(u-z.comp[0])/(z.comp[1]-z.comp[0]);if(u<z.comb[0])return T3;if(u<z.comb[1])return T3+(T4-T3)*Math.min(1,(u-z.comb[0])/((z.comb[1]-z.comb[0])*.5));if(u<z.turb[1])return T4+(eg-T4)*(u-z.comb[1])/(z.turb[1]-z.comb[1]);return o.abOn?Math.max(eg,1900):eg}
function thermRGB(T,c){const t=clamp((T-250)/1500);c.setHSL((1-t)*.66,.9,.38+.22*t);return c}
function updateThermal(){const P=G3.eng.parts,c=new THREE.Color(),cold=tempAt(.05);P.therm.forEach(m=>{if(!m.parent||!m.visible)return;if(m.isInstancedMesh){const T_=m.userData.kind==='blade'||m.userData.kind==='stator'?tempAt(m.userData.u0):tempAt(.5);thermRGB(T_,c);for(let i=0;i<m.count;i++)m.setColorAt(i,c);if(m.instanceColor)m.instanceColor.needsUpdate=true;return}
 const us=m.userData.us;if(!us)return;const col=m.geometry.attributes.color;for(let i=0;i<us.length;i++){const T_=m.userData.cold?cold:tempAt(clamp(us[i],-.1,1.1));thermRGB(T_,c);col.setXYZ(i,c.r,c.g,c.b)}col.needsUpdate=true})}

/* ---- per-frame 3D update ---- */
function render3D(dt){const g=G3,T=THREE;g.t+=dt;const key=engineKey();
 if(key!==g.key){if(g.eng){g.scene.remove(g.eng.root);g.eng.root.traverse(o=>{if(o.geometry)o.geometry.dispose()})}g.eng=buildEngine();g.eng.root.position.y=2.1;g.scene.add(g.eng.root);g.key=key;applyView();
  const P=g.eng.parts;g.zone.scale.set(P.R*5,P.R*5,1);g.zone.position.set(-LEN3/2-P.R*2,.012,0);{const unit=P.k>4?.1:P.k<.6?5:1,L=unit*P.k,ud=g.person.userData;ud.sbar.scale.x=L;ud.sbar.position.x=L/2;ud.slab.position.x=L/2;if(ud.slab.material.map)ud.slab.material.map.dispose();ud.slab.material.map=canvasTex(256,64,(c,w,h)=>{c.font='700 40px "Share Tech Mono",monospace';c.fillStyle='#e8b923';c.textAlign='center';c.fillText(unit<1?'10 cm':unit+' m',w/2,46)});ud.slab.material.needsUpdate=true;g.person.position.set(-LEN3/2,0,P.R+1.2)}
  if(g.stand)g.scene.remove(g.stand);g.stand=buildStand(P);g.scene.add(g.stand)}
 const P=g.eng.parts,o=S.out,isR=ram(d.type),lit=S.lit,root=g.eng.root;
 // spools
 const w1=S.N1*28,w2=S.N*34;P.rot1.forEach(r=>r.rotation.y+=w1*dt);P.rot2.forEach(r=>r.rotation.y+=w2*dt);
 if(P.prop){P.prop.rotation.y+=S.N1*24*dt;const bl=clamp(S.N1*1.6-.3);P.prop.children.forEach(c=>{if(c.isGroup)c.visible=bl<.92});if(P.disc){P.disc.material.opacity=.06+.22*bl;P.disc.visible=bl>.05}}
 // combustor flame
 if(P.flame){const T4=lit?S.T4:300,col=new T.Color();thermRGB(T4+300,col);const fl=lit?.55+.25*Math.sin(g.t*40)+.1*Math.random():0;P.flame.material.color.copy(col);P.flame.material.opacity=fl;P.flame.visible=lit&&view3!=='thermal'}
 P.hot.forEach(([m,i])=>{const Tb=(lit?S.T4:S.T4)-i*120,c=new T.Color();if(Tb>800){thermRGB(Tb+200,c);m.emissive.copy(c);m.emissiveIntensity=clamp((Tb-800)/900)*1.4}else m.emissiveIntensity=0});
 // reverser
 const revK=S.rev?1:0;g.revA=(g.revA||0)+(revK-(g.revA||0))*Math.min(1,dt*2.2);
 if(P.sleeve)P.sleeve.position.y=g.revA*LEN3*.12;
 if(P.buckets)P.buckets.forEach(([piv,s])=>{piv.rotation.z=-s*g.revA*1.15});
 // nozzle petals: open on afterburner / manual nozzle, vectoring tilt
 if(P.petals){const open=(o.abOn?d.abOpen/100*.5:0)+((S.noz||d.throat)-1)*.6;g.petA=(g.petA||0)+(open-(g.petA||0))*Math.min(1,dt*3);P.petals.forEach(h=>h.rotation.z=.2-g.petA*.45)}
 if(P.noz){const a=tvcOn()?S.tvcA*Math.PI/180:0;g.tvA=(g.tvA||0)+(a-(g.tvA||0))*Math.min(1,dt*4);P.noz.rotation.x=g.tvA}
 // thermal colours
 if(view3==='thermal'&&(g.thT=(g.thT||0)+dt)>.12){g.thT=0;updateThermal()}
 // plume
 updatePlume(dt,P);
 // scene bits
 const alt=fc.h>0||fc.M>0;g.duct.visible=alt;g.zone.visible=!alt&&!isR;if(alt){const r_=P.R*1.15;g.duct.scale.set(1,r_,r_);g.duct.position.set(-LEN3/2-.1,2.1,0)}
 const glow=(o.abOn&&lit?1:0)+(lit?clamp((o.egt-700)/900)*.3:0)+(S.fire?1:0)+(S.surge>0?1.5:0);g.fireLight.intensity=glow*(60+30*Math.random())*Math.max(.4,P.R);g.fireLight.position.set(LEN3/2+P.R*1.2,2.1,0);if(S.fire)g.fireLight.position.set(0,2.1+P.R,0);
 // particles
 updateParticles3(dt,P);
 // camera
 const ob=g.orb;ob.az+=(ob.taz-ob.az)*Math.min(1,dt*5);ob.el+=(ob.tel-ob.el)*Math.min(1,dt*5);ob.dist+=(ob.tdist-ob.dist)*Math.min(1,dt*5);const shake=S.vib>1.2?(Math.random()-.5)*.02*S.vib:0;
 g.cam.position.set(ob.tx+Math.sin(ob.az)*Math.cos(ob.el)*ob.dist+shake,ob.ty+Math.sin(ob.el)*ob.dist+shake,Math.cos(ob.az)*Math.cos(ob.el)*ob.dist);g.cam.lookAt(ob.tx+(tvcOn()?0:0),ob.ty,0);
 g.clip.normal.set(-Math.sin(ob.az)*0,0,-Math.sign(Math.cos(ob.az))||-1);g.clip.constant=0;
 g.renderer.render(g.scene,g.cam);
 // labels
 if(view3!=='normal'){const W=g.canvas.clientWidth,H=g.canvas.clientHeight;let html='';const v3=g.v3||(g.v3=new THREE.Vector3());const pl=[];P.labels.forEach(L=>{v3.set(-LEN3/2+L.u*LEN3,2.1+L.r+.25,0).project(g.cam);if(v3.z>=1)return;const x_=(v3.x+1)/2*W,w=L.n.length*7.2+16;let y=(1-v3.y)/2*H;for(let k=0;k<6;k++){if(pl.some(p=>Math.abs(p.x-x_)<(p.w+w)/2&&Math.abs(p.y-y)<20))y-=22;else break}pl.push({x:x_,y,w});html+=`<span style="left:${x_.toFixed(0)}px;top:${y.toFixed(0)}px">${L.n}</span>`});if(g.lbl._h!==html){g.lbl.innerHTML=html;g.lbl._h=html}}
 // sound directivity: 0 = looking at the inlet, 1 = behind the exhaust
 S.camRear=clamp((Math.sin(ob.az)+1)/2)}
function buildStand(P){const T=THREE,g=new T.Group(),m=new T.MeshStandardMaterial({color:0x474e4a,metalness:.7,roughness:.45}),hzM=new T.MeshStandardMaterial({color:0xd9ab1f,roughness:.6}),top=2.1-P.R*.62;
 [-.2,.25].forEach(u=>{const x_=u*LEN3;[-1,1].forEach(s=>{const leg=new T.Mesh(new T.BoxGeometry(.16,top+.3,.16),m);leg.position.set(x_,top/2,s*P.R*.55);leg.rotation.x=s*-.22;leg.castShadow=true;g.add(leg)});
  const base=new T.Mesh(new T.BoxGeometry(.9,.1,P.R*1.9+.6),hzM);base.position.set(x_,.05,0);base.receiveShadow=true;g.add(base)});
 const beam=new T.Mesh(new T.BoxGeometry(LEN3*.55,.14,.3),m);beam.position.set(.02*LEN3,top,0);beam.castShadow=true;g.add(beam);
 const cell=new T.Mesh(new T.BoxGeometry(.5,.3,.4),new T.MeshStandardMaterial({color:0x1d201e}));cell.position.set(LEN3*.33,top,0);g.add(cell);return g}
function updatePlume(dt,P){const g=G3,T=THREE,o=S.out,lit=S.lit;if(!g.plume){const mk=(blend,col)=>{const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:blend,side:T.DoubleSide,uniforms:{col:{value:new T.Color(col)},a:{value:0},t:{value:0},diam:{value:0}},
  vertexShader:'varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform vec3 col;uniform float a;uniform float t;uniform float diam;varying vec2 vUv;varying vec3 vN;varying vec3 vV;float h(float n){return fract(sin(n)*43758.5453);}void main(){float edge=pow(abs(dot(vN,vV)),1.6);float s=1.-vUv.y;float fade=pow(1.-s,1.3);float flick=.82+.18*sin(t*55.+s*40.)*sin(t*31.+vUv.x*20.);float dm=diam*pow(max(0.,sin(s*38.+1.)),10.)*smoothstep(.5,.0,s);gl_FragColor=vec4(col*(1.+dm*2.),(a*fade*edge*flick)+dm*a*.6);}'});return m};
  const core=new T.Mesh(new T.CylinderGeometry(1,1.8,1,40,24,true).translate(0,-.5,0),mk(T.AdditiveBlending,0xffa050)),byp=new T.Mesh(new T.CylinderGeometry(1,1.5,1,40,8,true).translate(0,-.5,0),mk(T.NormalBlending,0xdde8f0)),rev=new T.Mesh(new T.ConeGeometry(1,1,24,1,true).translate(0,-.5,0),mk(T.NormalBlending,0xdde8f0));
  core.rotation.z=Math.PI/2;byp.rotation.z=Math.PI/2;g.plume={core,byp,rev};g.scene.add(core,byp);g.scene.add(rev)}
 const pl=g.plume,root=g.eng.root,R=P.R,hb=P.hb,isR=ram(d.type),scr=d.type==='scramjet';
 const rn=scr?R*.35:hb?P.coreR(1)*1.02:isR?R*.66:P.prof(1)*.95,Vj=lit?(o.Vj||0):0,ab=o.abOn&&lit,ex=LEN3/2,cy=2.1;
 const L=clamp((Vj-(o.V0||0)*.4)/1400,0,1.4)*LEN3*(ab?1.25:.9)+rn,spread=1+fc.h/18;
 pl.core.position.set(ex+(scr?-.3:0),cy+(scr?-R*.3:0),0);pl.core.scale.set(rn*spread,L,rn*spread);pl.core.rotation.set(0,0,Math.PI/2+(g.tvA||0));
 const u=pl.core.material.uniforms;u.t.value=g.t;u.diam.value=(ab||isR||(d.noz==='cd'&&Vj>650))?1:0;
 if(ab||(isR&&lit)){u.col.value.setRGB(1,.62,.32);u.a.value=.95}else{const hc=clamp((o.egt-900)/600);u.col.value.setRGB(1,.75-.25*hc,.55-.35*hc);u.a.value=lit?.08+.28*hc+.06*clamp(Vj/900):0}
 pl.core.visible=lit&&Vj>30&&view3!=='thermal';
 // bypass stream
 const ub=pl.byp.material.uniforms,bv=d.type==='turbofan'&&S.N1>.1&&!S.rev;pl.byp.visible=bv&&view3!=='thermal';if(bv){const bx=hb?-LEN3/2+.48*LEN3:ex;pl.byp.position.set(bx,cy,0);pl.byp.scale.set(R*.98,LEN3*(hb?1.3:.7),R*.98);ub.a.value=clamp((o.Vb||0)/420)*.12;ub.t.value=g.t;ub.diam.value=0}
 // reverse thrust efflux
 const rv=S.rev&&lit&&d.rev;pl.rev.visible=rv;if(rv){const rx=hb?-LEN3/2+.38*LEN3:ex;pl.rev.position.set(rx,cy,0);pl.rev.scale.set(R*1.9,LEN3*.5,R*1.9);pl.rev.rotation.set(0,0,-Math.PI/2);const ur=pl.rev.material.uniforms;ur.a.value=.06+.18*clamp(S.N1);ur.t.value=g.t}}
function updateParticles3(dt,P){const g=G3,o=S.out,lit=S.lit,ex=LEN3/2,cy=2.1,R=P.R,Q=g.P3;
 const push=(sys,p)=>{if(sys.parts.length<sys.n)sys.parts.push(p)};
 if(lit&&stage()>0&&Math.random()<.4*stage())push(Q.smoke,{x:ex,y:cy+R*.3,z:0,vx:1.5+Math.random(),vy:.6,vz:(Math.random()-.5)*.4,l:3,L:3,c:[.12,.12,.12]});
 if(S.broken&&Math.random()<.25)push(Q.smoke,{x:(Math.random()-.3)*LEN3*.6,y:cy+R,z:0,vx:.2,vy:.8,vz:0,l:3.5,L:3.5,c:[.08,.08,.08]});
 if(S.flame>0&&Math.random()<.4)push(Q.smoke,{x:ex,y:cy,z:0,vx:1.4,vy:.3,vz:0,l:2.5,L:2.5,c:[.75,.75,.72]});
 if(S.fire)for(let i=0;i<4;i++)push(Q.fire,{x:(Math.random()-.5)*LEN3*.5,y:cy+R*(.6+Math.random()*.5),z:(Math.random()-.5)*R,vx:(Math.random()-.5)*.3,vy:1.2+Math.random()*1.2,vz:0,l:.9,L:.9,c:[1,.45+Math.random()*.25,.1]});
 if(S.fire&&Math.random()<.5)push(Q.smoke,{x:(Math.random()-.5)*LEN3*.4,y:cy+R*1.4,z:0,vx:.3,vy:1.2,vz:0,l:3,L:3,c:[.1,.09,.08]});
 if(S.surge>1.05)for(let i=0;i<8;i++){push(Q.fire,{x:-LEN3/2,y:cy+(Math.random()-.5)*R,z:(Math.random()-.5)*R,vx:-3-Math.random()*4,vy:(Math.random()-.5)*2,vz:(Math.random()-.5)*2,l:.4,L:.4,c:[1,.6,.2]});push(Q.spark,{x:ex,y:cy,z:0,vx:4+Math.random()*4,vy:(Math.random()-.5)*3,vz:(Math.random()-.5)*3,l:.6,L:.6,c:[1,.8,.4]})}
 if(S.birdT>1.3)for(let i=0;i<6;i++)push(Q.spark,{x:-LEN3/2+.2,y:cy+(Math.random()-.5)*R,z:(Math.random()-.5)*R,vx:-1-Math.random()*2,vy:Math.random()*2,vz:(Math.random()-.5)*2,l:.8,L:.8,c:[1,.9,.6]});
 // contrail at altitude: cold air and hot wet exhaust
 const at=atmo(fc.h,fc.dT);if(lit&&fc.h>=8&&at.T<235&&!ram(d.type))for(let i=0;i<2;i++)push(Q.trail,{x:ex+LEN3*.5+Math.random()*.5,y:cy+(Math.random()-.5)*R*.6,z:(Math.random()-.5)*R*.6,vx:2.5+Math.random(),vy:(Math.random()-.5)*.1,vz:(Math.random()-.5)*.1,l:4,L:4,c:[.92,.94,.96]});
 // inflow streaks (air supply at speed, or intake suction)
 const sp=(fc.M>0?fc.M*5:0)+S.N1*6;if(sp>.5&&Math.random()<sp*.15)push(Q.flow,{x:-LEN3/2-4-Math.random()*4,y:cy+(Math.random()-.5)*R*2.2,z:(Math.random()-.5)*R*2.2,vx:sp,vy:0,vz:0,l:2,L:2,c:[.55,.75,.95],flow:1});
 if(Math.random()<.3)push(Q.dust,{x:(Math.random()-.5)*16,y:6+Math.random()*3,z:(Math.random()-.5)*8,vx:(lit?clamp((o.Vj||0)/800)*.6:0),vy:-.15,vz:0,l:12,L:12,c:[1,.95,.85]});
 for(const k in Q){const s=Q[k],pos=s.p.geometry.attributes.position,col=s.p.geometry.attributes.color;s.parts=s.parts.filter(p=>(p.l-=dt)>0);
  s.parts.forEach((p,i)=>{if(p.flow){p.vy+=((cy)-p.y)*dt*.8;p.vz+=(0-p.z)*dt*.8;if(p.x>-LEN3/2)p.l=0}p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;pos.setXYZ(i,p.x,p.y,p.z);const f=k==='smoke'||k==='trail'?1:p.l/p.L;col.setXYZ(i,p.c[0]*f,p.c[1]*f,p.c[2]*f)});
  for(let i=s.parts.length;i<s.n;i++)pos.setXYZ(i,0,-50,0);pos.needsUpdate=true;col.needsUpdate=true;s.p.geometry.setDrawRange(0,s.n)}}
