/* Cảnh 3D: hộp quà, hạt biến hình, rừng tuyết, hồ phản chiếu */
const C=NOI_DUNG, T=THREE, small=innerWidth<700, N=small?4500:9000;
const renderer=new T.WebGLRenderer({canvas:document.getElementById('c'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
const scene=new T.Scene(), cam=new T.PerspectiveCamera(45,1,.1,400), view={z:13,y:4};
scene.background=new T.Color('#07122b');
scene.add(new T.HemisphereLight('#8fb4ff','#0b2018',.7));
const moonL=new T.DirectionalLight('#fff4dc',.8);moonL.position.set(-10,15,8);scene.add(moonL);
const warm=new T.PointLight('#ffc36b',1.4,20);warm.position.set(2,4,5);scene.add(warm);
const rnd=(a=1,b=0)=>b+Math.random()*(a-b);
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
r.addColorStop(0,'#fff');r.addColorStop(.3,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
function points(n,size,fill,color){const g=new T.BufferGeometry(),p=new Float32Array(n*3),c=new Float32Array(n*3);
for(let i=0;i<n;i++){p.set(fill(i),i*3);const k=new T.Color(color||C.mauHat[i%C.mauHat.length]);c.set([k.r,k.g,k.b],i*3)}
g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));
const o=new T.Points(g,new T.PointsMaterial({size,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));o.frustumCulled=false;return o}
const mesh=(g,color,extra)=>new T.Mesh(g,new T.MeshStandardMaterial(Object.assign({color,roughness:.6},extra)));
const put=(o,x,y,z,parent=scene)=>{o.position.set(x,y,z);parent.add(o);return o};

/* Các hình mà hạt tạo thành */
const shapes={
 box:()=>[rnd(1,-1),rnd(3,1),rnd(1,-1)],
 burst:()=>{const v=new T.Vector3(rnd(1,-1),rnd(1,-1),rnd(1,-1)).normalize().multiplyScalar(rnd(13,3));return[v.x,v.y+5,v.z]},
 tree:i=>{if(i%9==0){const t=i/N,a=t*44;const r=3.5*(1-t)+.15;return[Math.cos(a)*r,1+t*7.6,Math.sin(a)*r]}
   const h=1-Math.sqrt(Math.random()),a=rnd(6.283),tier=1-((h*6)%1)*.35,r=3.6*(1-h)*tier*Math.sqrt(rnd(1,.35));return[Math.cos(a)*r,1+h*7.6,Math.sin(a)*r]},
 /* A compact cloud, then a filled five-point star and a crescent. */
 stardust:()=>{const v=new T.Vector3(rnd(1,-1),rnd(1,-1),rnd(1,-1)).normalize().multiplyScalar(rnd(4.5,1));return[v.x,v.y+5,v.z*.55]},
 star:i=>{
   const j=i%10, a=Math.PI/2+j*Math.PI/5, b=a+Math.PI/5;
   const r=j%2?1.7:3.8, q=j%2?3.8:1.7;
   // Sample each triangular sector uniformly; a thin rim gives a crisp outline.
   const edge=i%5===0, u=edge?1:Math.sqrt(Math.random()), v=Math.random();
   const x=u*((1-v)*r*Math.cos(a)+v*q*Math.cos(b));
   const y=u*((1-v)*r*Math.sin(a)+v*q*Math.sin(b));
   return[x+rnd(.045,-.045),y+5.1+rnd(.045,-.045),rnd(.64,-.64)];
 },
 crescent:i=>{
   if(i%9===0){
     const stars=[ [2.15,7.15,.47],[3.05,5.7,.33],[1.95,3.65,.42],[.85,8.15,.21] ];
     const [x,y,r]=stars[Math.floor(i/9)%stars.length], a=Math.random()*Math.PI*2;
     const d=r*Math.sqrt(Math.random())*(.25+.75*Math.abs(Math.cos(2*a))**9);
     return[x+Math.cos(a)*d,y+Math.sin(a)*d,rnd(.36,-.36)];
   }
   // Subtract an offset disk from a larger disk to form a true crescent.
   let x,y;do{const a=Math.random()*Math.PI*2,r=3.4*Math.sqrt(Math.random());x=r*Math.cos(a);y=r*Math.sin(a)}while((x-1.48)**2+(y-.48)**2<3.05**2);
   return[x-.38,y+5.1,rnd(.64,-.64)];
 },
 // Six crystal branches with smaller angled branches and a hexagonal core.
 snowflake:i=>{
   const a=(i%6)*Math.PI/3+Math.PI/2, part=Math.floor(i/6)%5;
   let x,y; const jitter=rnd(.12,-.12);
   if(part===0){x=rnd(3.8,.1);y=jitter}
   else if(part===4){x=rnd(.72,.1);y=rnd(.55,-.55)}
   else {const base=1.05+(part-1)*.93, u=rnd(1.05,.02), side=i%2===Math.floor(i/30)%2?1:-1;x=base+u*.64;y=side*u*.88+jitter}
   return[x*Math.cos(a)-y*Math.sin(a),5.1+x*Math.sin(a)+y*Math.cos(a),rnd(.43,-.43)];
 },
 // A full three-dimensional spiral galaxy, with a luminous central bulge.
 galaxy:i=>{
   const r=4.1*Math.sqrt(Math.random()),a=(i%3)*Math.PI*2/3+r*1.42+rnd(.33,-.33);
   if(i%6===0){const v=new T.Vector3(rnd(1,-1),rnd(1,-1),rnd(1,-1)).normalize().multiplyScalar(rnd(1.3));return[v.x,5.1+v.y,v.z]}
   const x=r*Math.cos(a),y=r*Math.sin(a)*.72,z=rnd(.46,-.46)*(1-r/5);
   return[x,5.1+y*.86-z*.5,y*.5+z*.86];
 },
 // Luminous gift: a volumetric box, two gold ribbons and a bow.
 gift:i=>{
   const r=2.3, h=2.2, y0=4.65, part=i%10;
   if(part===0||part===1){const a=rnd(Math.PI*2),side=part===0?-1:1;return[side*(.85+.85*Math.cos(a)),y0+h+.47+.48*Math.sin(a),rnd(.24,-.24)]}
   const a=rnd(r,-r),b=rnd(h,-h),side=Math.floor(i/10)%6;
   if(side<2)return[side===0?-r:r,y0+b,a];
   if(side<4)return[a,y0+b,side===2?-r:r];
   return[a,y0+(side===4?-h:h),rnd(r,-r)];
 }
};
let target=new Float32Array(N*3), targetColor=new Float32Array(N*3), shapeName='box';
const palettes={stardust:['#ffe5a9','#fff8ec','#e3b96d','#b4dfff'],star:['#ffd16b','#fff4cc','#ffdf93','#fff9e9'],crescent:['#b6dfff','#e9f5ff','#ffe0a0','#fff8eb'],snowflake:['#8ddaff','#e1f6ff','#ffffff','#a8bfff'],galaxy:['#a6c9ff','#bd8bff','#ffe6b0','#fff8ef'],gift:['#ef527e','#ff7995','#bd214b','#ffe3a2']};
function morph(name){
 shapeName=name;
 const palette=(palettes[name]||C.mauHat).map(c=>new T.Color(c));
 for(let i=0;i<N;i++){target.set(shapes[name](i),i*3);let c=palette[i%palette.length];if(name==='gift'){const x=target[i*3],y=target[i*3+1],z=target[i*3+2];c=(i%10<2||Math.abs(x)<.29||Math.abs(z)<.29||(Math.abs(y-6.85)<.16))?palette[3]:palette[i%3]}targetColor.set([c.r,c.g,c.b],i*3)}
}
morph('box');
const magic=points(N,small?.16:.14,shapes.box);magic.visible=false;
const tree=new T.Group();tree.add(magic);scene.add(tree);
const deco=new T.Group();tree.add(deco);deco.visible=false;
const balls=[];
for(let i=0;i<34;i++){const t=i/34,a=i*2.4,r=3.3*(1-t)+.15;
 balls.push(put(mesh(new T.SphereGeometry(.19,16,12),['#c81e4a','#e8c98a','#1fa774','#fff6e4'][i%4],{metalness:.6,roughness:.2,emissive:'#221100'}),Math.cos(a)*r,1.3+t*7,Math.sin(a)*r,deco))}
const curve=new T.CatmullRomCurve3(Array.from({length:120},(_,i)=>{const t=i/119,a=t*25,r=3.5*(1-t)+.2;return new T.Vector3(Math.cos(a)*r,1.2+t*7.2,Math.sin(a)*r)}));
const ribbon=mesh(new T.TubeGeometry(curve,300,.04,6),'#e8c98a',{metalness:.8,roughness:.25,emissive:'#4a3510'});deco.add(ribbon);
const topper=put(mesh(new T.OctahedronGeometry(.45),'#ffe4a3',{emissive:'#e8b84a'}),0,8.9,0,deco);
// Reveal every decoration independently, from the bottom to the top.
let decoAnim=null;
const ribbonTotal=ribbon.geometry.index.count;
function hideDecor(){if(decoAnim)decoAnim.kill();decoAnim=null;deco.visible=false;for(const b of [...balls,topper]){gsap.killTweensOf(b.scale);b.scale.setScalar(0);b.visible=false;b.material.transparent=true;b.material.opacity=0}ribbon.geometry.setDrawRange(0,0);}
function revealDecor(){hideDecor();deco.visible=true;const progress={v:0};
 decoAnim=gsap.timeline({onComplete(){decoAnim=null}}).timeScale(Math.max(.5,Math.min(2,C.tocDo)));
 decoAnim.to(progress,{v:1,duration:3,ease:'sine.inOut',onUpdate(){ribbon.geometry.setDrawRange(0,Math.floor(ribbonTotal*progress.v/36)*36)},onComplete(){ribbon.geometry.setDrawRange(0,ribbonTotal)}},0);
 [...balls,topper].forEach((b,i)=>{const delay=.12+i*.074;decoAnim.call(()=>{b.visible=true},null,delay).to(b.material,{opacity:1,duration:.52,ease:'sine.out'},delay).to(b.scale,{x:1,y:1,z:1,duration:.68,ease:'back.out(1.4)'},delay)});
 return decoAnim;
}
hideDecor();

const box=new T.Group();scene.add(box);box.position.y=2;
put(mesh(new T.BoxGeometry(2.4,2,2.4),'#a5153c',{metalness:.25}),0,0,0,box);
const lid=new T.Group();box.add(lid);lid.position.y=1.15;
lid.add(mesh(new T.BoxGeometry(2.65,.45,2.65),'#c81e4a'));
const gold={metalness:.8,roughness:.25,emissive:'#3a2a08'};
[[.4,2.02,2.45],[2.45,2.02,.4]].forEach(s=>box.add(mesh(new T.BoxGeometry(...s),'#e8c98a',gold)));
[[.42,.47,2.67],[2.67,.47,.42]].forEach(s=>lid.add(mesh(new T.BoxGeometry(...s),'#e8c98a',gold)));
[-1,1].forEach(d=>{const b=put(mesh(new T.TorusGeometry(.42,.11,10,30),'#e8c98a',gold),d*.38,.55,0,lid);b.rotation.z=d*.6});

/* Phong cảnh */
const land=new T.Group();scene.add(land);
/* Cây thông nhiều tầng, mép lá lởm chởm, phủ tuyết */
function pine(){const pos=[],col=[],dark=new T.Color('#050f1c'),leaf=new T.Color('#0c2a38'),white=new T.Color('#3b5273');
 for(let k=0;k<9;k++){const u=k/9,R=.34*(1-u)+.05,y=.12+u*.82,S=22,tip=[0,y+.2*(1-u*.4),0],rim=[];
  for(let j=0;j<S;j++){const a=j/S*6.283+k*.7,r=R*(j%2?rnd(.72,.5):rnd(1.15,.9));rim.push([Math.cos(a)*r,y-(j%2?0:.045)+rnd(.015,-.015),Math.sin(a)*r])}
  for(let j=0;j<S;j++){const a=rim[j],b=rim[(j+1)%S],m=a.map((v,i)=>tip[i]*.45+(v+b[i])*.275),snowy=Math.random()<.45;
   const add=(p,c)=>{pos.push(...p);col.push(c.r,c.g,c.b)},mc=snowy?white:leaf;
   add(tip,dark);add(b,leaf);add(m,mc);add(tip,dark);add(m,mc);add(a,leaf);add(m,mc);add(b,leaf);add(a,j%6?leaf:white)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
const pines=[pine(),pine(),pine()],needles=new T.MeshStandardMaterial({vertexColors:true,color:'#7f93b5',roughness:1,side:T.DoubleSide,flatShading:true});
for(let i=0;i<130;i++){const x=rnd(34,-34),z=rnd(-10,-25),h=rnd(4.2,1.8);if(x>6&&x<12&&z>-15)continue;if(Math.abs(x)<4.5)continue;
 const t=put(new T.Mesh(pines[i%3],needles),x,.25,z,land);t.scale.set(h*rnd(1.1,.8),h,h*.9);t.rotation.y=rnd(6.283);
 put(mesh(new T.CylinderGeometry(h*.025,h*.035,h*.2,6),'#3a2418'),x,h*.1+.2,z,land)}
/* Bờ tuyết dưới chân rừng */
for(let i=0;i<40;i++){const m=put(mesh(new T.SphereGeometry(1,16,8),'#8fa6cc',{roughness:1}),-39+i*2+rnd(1,-1),0,rnd(-11,-22),land);m.scale.set(rnd(5,2.5),rnd(.45,.2),rnd(3,1.5))}
const cabin=put(new T.Group(),9,0,-10,land);
put(mesh(new T.BoxGeometry(3,1.8,2.2),'#4a2a1c'),0,.9,0,cabin);
const roof=put(mesh(new T.ConeGeometry(2.4,1.3,4),'#e9f1ff'),0,2.45,0,cabin);roof.rotation.y=Math.PI/4;
[-.8,.8].forEach(x=>put(new T.Mesh(new T.PlaneGeometry(.55,.6),new T.MeshBasicMaterial({color:'#ffc36b'})),x,1,1.11,cabin));
const moon=put(new T.Mesh(new T.SphereGeometry(1.5,32,24),new T.MeshBasicMaterial({color:'#fff1cc'})),15,13,-22,land);
const mirror=land.clone();mirror.scale.y=-1;scene.add(mirror);
const magic2=new T.Points(magic.geometry,magic.material);magic2.visible=false;magic2.frustumCulled=false;
const tree2=new T.Group();tree2.scale.y=-1;tree2.add(magic2);scene.add(tree2);
const water=put(new T.Mesh(new T.PlaneGeometry(300,120),new T.MeshBasicMaterial({color:'#081833',transparent:true,opacity:.72,depthWrite:false})),0,0,0);
water.rotation.x=-Math.PI/2;magic2.renderOrder=-1;magic.renderOrder=2;
scene.add(points(900,.35,()=>[rnd(90,-90),rnd(55,4),rnd(-30,-60)],'#cfe0ff'));
const aurora=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},o:{value:0}},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float t,o;varying vec2 u;void main(){float y=u.y-.45-.13*sin(u.x*9.+t*.4)-.06*sin(u.x*23.-t*.7);float a=smoothstep(-.04,0.,y)*exp(-max(y,0.)*7.)*(.6+.4*sin(u.x*70.+t))*sin(u.x*3.1416);gl_FragColor=vec4(mix(vec3(.1,.9,.55),vec3(.5,.25,.8),clamp(y*4.,0.,1.)),a*o);}'});
put(new T.Mesh(new T.PlaneGeometry(100,34),aurora),0,17,-35);
const snowMax=2500,snow=points(snowMax,.14,()=>[rnd(22,-22),rnd(20),rnd(12,-16)],'#ffffff');scene.add(snow);
const setSnow=v=>snow.geometry.setDrawRange(0,v/100*snowMax);setSnow(C.luongTuyet);

/* Tương tác: xoay cây, hạt né chuột, chạm vật thể */
const ray=new T.Raycaster(),mouse=new T.Vector2(9,9),near=new T.Vector3();
let down=null,spin=0,onTap=()=>{};
const cv=renderer.domElement;
const aim=e=>{mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mouse,cam)};
cv.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,l:e.clientX};cv.setPointerCapture(e.pointerId);aim(e)};
cv.onpointermove=e=>{aim(e);if(down){spin+=(e.clientX-down.l)*.002;down.l=e.clientX}};
cv.onpointercancel=()=>{down=null;mouse.set(9,9)};
cv.onpointerup=e=>{if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<8){aim(e);onTap(ray)}down=null;if(e.pointerType!='mouse')mouse.set(9,9)};
function resize(){renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
let pulse=()=>0;
const clock=new T.Clock();
(function loop(){requestAnimationFrame(loop);
 const dt=Math.min(clock.getDelta(),.05),t=clock.elapsedTime,f=dt*60,p=magic.geometry.attributes.position.array;
 ray.setFromCamera(mouse,cam);ray.ray.at(-cam.position.z/ray.ray.direction.z,near);tree.worldToLocal(near);
 const k=1-Math.pow(1-Math.min(.25,.035*C.tocDo),f), colors=magic.geometry.attributes.color.array;
 const wonder=!['tree','box','burst'].includes(shapeName);
 const breathe=wonder?Math.sin(t*1.7)*.025:0;
 for(let i=0;i<N*3;i+=3){const dx=p[i]-near.x,dy=p[i+1]-near.y,d=dx*dx+dy*dy;
  if(d<1.6&&Math.abs(p[i+2]-near.z)<2.4){p[i]+=dx*.08;p[i+1]+=dy*.08}
  const dx2=target[i]*(1+breathe),dy2=5.1+(target[i+1]-5.1)*(1+breathe),dz2=target[i+2]*(1+breathe)+(wonder?Math.sin(t*2+i*.15)*.07:0);
  p[i]+=(dx2-p[i])*k;p[i+1]+=(dy2-p[i+1])*k;p[i+2]+=(dz2-p[i+2])*k;
  colors[i]+=(targetColor[i]-colors[i])*k;colors[i+1]+=(targetColor[i+1]-colors[i+1])*k;colors[i+2]+=(targetColor[i+2]-colors[i+2])*k}
 magic.geometry.attributes.position.needsUpdate=true;magic.geometry.attributes.color.needsUpdate=true;
 magic.material.size=(small?.16:.14)*(1+pulse()*.6+Math.sin(t*3)*.08);
 const s=snow.geometry.attributes.position.array;
 for(let i=0;i<s.length;i+=3){s[i+1]-=dt*(.7+i%5*.2);s[i]+=Math.sin(t+i)*dt*.2;if(s[i+1]<0)s[i+1]=20}
 snow.geometry.attributes.position.needsUpdate=true;
 spin*=.93;
 // All shapes keep spinning and respond to drag, without snapping to a fixed angle.
 tree.rotation.y+=spin*f+dt*(wonder?.45:.15)*C.tocDo;
 const tilt=wonder?Math.sin(t*.65)*.085:0;
 tree.rotation.x+=(tilt-tree.rotation.x)*(1-Math.exp(-dt*2));
 const roll=shapeName==='galaxy'?Math.sin(t*.8)*.20:wonder?Math.sin(t*.5)*.045:0;
 tree.rotation.z+=(roll-tree.rotation.z)*(1-Math.exp(-dt*2));
 tree2.rotation.set(-tree.rotation.x,tree.rotation.y,-tree.rotation.z);
 if(box.visible){box.position.y=2.3+Math.sin(t*1.6)*.25;box.rotation.y=t*.4}
 aurora.uniforms.t.value=t;
 const wide=Math.max(1,1/cam.aspect*.85);
 cam.position.set(Math.sin(t*.12)*1.2,view.y+mouse.y%2*.2,view.z*wide);cam.lookAt(0,cam.aspect<1?5:4.3,0);
 renderer.render(scene,cam)})();
