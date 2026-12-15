/* Kịch bản câu chuyện, năm món quà, pháo hoa, sao băng */
document.title=C.tenTab;
$('h1').textContent=C.chuLon;
$('h2').textContent='Gửi '+C.nguoiNhan+'. '+C.tieuDe;
$('#lines').innerHTML=C.loiChuc.map(()=>'<p></p>').join('');
document.querySelectorAll('#lines p').forEach((p,i)=>p.textContent=C.loiChuc[i]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
let story,back,miracleSeen=false,pendingMiracle=false,opened=new Set(),taps=0,isOpen=false;
function toast(s){const e=$('#toast');e.textContent=s;gsap.killTweensOf(e);gsap.fromTo(e,{opacity:0},{opacity:1,duration:.5});gsap.to(e,{opacity:0,delay:4,duration:1})}
/* The Christmas Miracle: one continuous, replayable particle show. */
function miracle(){
 if(!isOpen||back)return;
 miracleSeen=true;hideDecor();
 const caption=$('#miracle-caption'),button=$('#miracle-replay');
 button.disabled=true;button.setAttribute('aria-busy','true');
 function stage(shape,label,sub){morph(shape);caption.querySelector('span').textContent=label;caption.querySelector('small').textContent=sub;caption.hidden=false;gsap.fromTo(caption,{opacity:0},{opacity:1,duration:.5,overwrite:true});}
 back=gsap.timeline({onComplete(){caption.hidden=true;button.disabled=false;button.removeAttribute('aria-busy');back=null}}).timeScale(Math.max(.5,Math.min(2,C.tocDo)));
 stage('stardust','THE CHRISTMAS MIRACLE','Điều kỳ diệu bắt đầu…');
 back.call(()=>stage('star','MAKE A WISH','Một ngôi sao dành riêng cho bạn'),null,1.6)
 .call(()=>stage('crescent','A LITTLE MOONLIGHT','Dù mùa đông đến, ánh sáng vẫn ở đây'),null,7.6)
 .call(()=>stage('snowflake','WINTER CRYSTAL','Một bông tuyết dành riêng cho mùa đông này'),null,13.6)
 .call(()=>stage('galaxy','A SKY FULL OF STARS','Cả một bầu trời điều ước đang xoay quanh bạn'),null,19.6)
 .call(()=>stage('gift','A GIFT OF LIGHT','Món quà nhỏ được gói bằng ánh sáng'),null,25.6)
 .call(()=>stage('stardust','TOGETHER AGAIN','Những hạt sáng tìm về bên nhau'),null,31.6)
 .call(()=>stage('tree','MERRY CHRISTMAS','Chúc bạn một mùa Giáng sinh bình an'),null,33.2)
 .call(()=>revealDecor(),null,35.0)
 .call(()=>show(6),null,38.6)
 .call(()=>{},null,42);
}
function firework(){const o=new T.Vector3(rnd(14,-14),rnd(16,9),rnd(-8,-16)),v=[];
 const f=points(220,.3,()=>[0,0,0],C.mauHat[2+Math.floor(rnd(3))]);f.position.copy(o);scene.add(f);
 for(let i=0;i<220;i++)v.push(new T.Vector3(rnd(1,-1),rnd(1,-1),rnd(1,-1)).normalize().multiplyScalar(rnd(4,2.5)));
 const s={k:0};gsap.to(s,{k:1,duration:2,ease:'power3.out',onUpdate(){const a=f.geometry.attributes.position;v.forEach((d,i)=>a.setXYZ(i,d.x*s.k,d.y*s.k-s.k**4,d.z*s.k));a.needsUpdate=true;f.material.opacity=1-s.k**3},onComplete(){scene.remove(f);f.geometry.dispose();f.material.dispose()}})}
const show=(n=4)=>{for(let i=0;i<n;i++)gsap.delayedCall(i*.5,firework)};
function shooting(){const g=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(3,1.2,0)]);
 const l=new T.Line(g,new T.LineBasicMaterial({color:'#fff6e4',transparent:true}));l.position.set(rnd(20),rnd(22,14),-25);scene.add(l);
 gsap.to(l.position,{x:l.position.x-18,y:l.position.y-7,duration:1.2});gsap.to(l.material,{opacity:0,duration:1.2,onComplete(){scene.remove(l);g.dispose();l.material.dispose()}})}
setInterval(()=>{if(isOpen&&!document.hidden)shooting()},3500);
function openBox(){if(isOpen)return;isOpen=true;startMusic();$('#open').hidden=true;$('#intro').hidden=true;
 story=gsap.timeline().timeScale(C.tocDo)
 .to(lid.position,{y:5,duration:.9,ease:'back.in'}).to(lid.rotation,{z:1.6,duration:.9},0)
 .call(()=>{magic.visible=magic2.visible=true;morph('burst')})
 .to(box.scale,{x:0,y:0,z:0,duration:.7}).call(()=>box.visible=false)
 .to(view,{z:24,y:6,duration:4,ease:'power2.inOut'},'-=.3')
 .call(()=>{if(!back)morph('tree')},null,'-=2.8').to(aurora.uniforms.o,{value:.8,duration:3},'-=3')
 .call(()=>{if(!back){revealDecor();show(5)}})
 .to('h1',{clipPath:'inset(0 0% 0 0)',duration:2.5})
 .to('h2,#lines p',{opacity:1,duration:1,stagger:.8})
 .call(()=>{$('#gifts').hidden=$('#snow').parentNode.hidden=$('#miracle-replay').hidden=false},null,4)
 .call(()=>{if(!miracleSeen)miracle()},null,'+=3')}
const gifts=[['Hạnh phúc','#1fa774'],['Tình bạn','#c81e4a'],['Kỷ niệm','#3556a8'],['Điều ước','#8a5a1f'],['Quà bí mật','#6d2b73']];
gifts.forEach(([name,color],i)=>{const b=document.createElement('button');b.innerHTML='<i></i>'+name;b.style.setProperty('--c',color);if(i==4)b.className='lock';b.onclick=()=>gift(i,b);$('#gifts').append(b)});
function pop(html){$('#body').innerHTML=html;$('#pop').hidden=false;gsap.from('#sheet',{scale:.7,opacity:0,duration:.6,ease:'back'});$('#close').focus()}
function gift(i,b){if(i==4&&opened.size<4){toast('Hãy mở bốn món quà kia trước đã ('+opened.size+'/4)');return}
 if(i<4){opened.add(i);b.classList.add('done');if(opened.size==4)$('#gifts').lastChild.classList.remove('lock')}
 if(i==0){show(3);pop('<p>'+esc(C.quaHanhPhuc)+'</p>')}
 if(i==1){miracle();toast(C.quaTinhYeu)}
 if(i==2){pop(C.anh.map(a=>'<figure><img src="'+esc(a.file)+'" alt="'+esc(a.chu)+'" onerror="this.closest(\'figure\').classList.add(\'no-photo\');this.hidden=true"><span class="photo-placeholder">Ảnh kỷ niệm<br><small>Thêm ảnh trong assets/photos</small></span><figcaption>'+esc(a.chu)+'</figcaption></figure>').join(''))}
 if(i==3){pop('<p>Viết điều ước, rồi thả lên trời</p><textarea id="w" rows="3" maxlength="120"></textarea><button id="send">Thả thành ngôi sao</button>');
  $('#send').onclick=()=>{const s=$('#w').value.trim();if(s){$('#pop').hidden=true;wish(s)}}}
 if(i==4){pendingMiracle=true;pop('<div class="letter">'+esc(C.thuBiMat+'\n\n'+C.nguoiGui)+'</div>')}}
const stars=[];
function wish(text){const s=new T.Sprite(new T.SpriteMaterial({map:dot,color:'#ffe4a3',blending:T.AdditiveBlending,depthWrite:false}));
 s.scale.set(1.8,1.8,1);s.position.set(0,2,4);s.userData.text=text;scene.add(s);stars.push(s);
 gsap.to(s.position,{x:rnd(6,-6),y:rnd(12,9),z:-4,duration:4,ease:'power1.inOut'});toast('Điều ước đã bay lên. Chạm vào ngôi sao để đọc lại.')}
onTap=r=>{if(!isOpen){if(r.intersectObject(box,true).length)openBox();return}
 const star=r.intersectObjects(stars)[0];if(star)return toast(star.object.userData.text);
 const ball=deco.visible&&!decoAnim&&r.intersectObjects(balls.filter(b=>b.visible))[0];
 if(ball){const o=ball.object;gsap.fromTo(o.scale,{x:2.5,y:2.5,z:2.5},{x:1,y:1,z:1,duration:1,ease:'elastic'});return toast(C.chucKhiChamQuaChau[balls.indexOf(o)%C.chucKhiChamQuaChau.length])}
 if(r.intersectObject(moon).length){if(++taps%3==0){show(9);toast(C.biMat)}return}
 if(r.intersectObject(cabin,true).length){shooting();return toast('Trong nhà gỗ, lò sưởi vẫn đang chờ tụi mình quây quần.')}};
$('#open').onclick=openBox;
function closeGift(){ $('#pop').hidden=true;if(pendingMiracle){pendingMiracle=false;miracle()}}
$('#close').onclick=closeGift;
addEventListener('keydown',e=>{if(e.key=='Escape'&&!$('#pop').hidden)closeGift()});
$('#miracle-replay').onclick=miracle;
$('#snow').value=C.luongTuyet;$('#snow').oninput=e=>setSnow(+e.target.value);
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();
function reset(){if(story)story.kill();if(back)back.kill();hideDecor();gsap.globalTimeline.clear();
 isOpen=false;miracleSeen=pendingMiracle=false;back=null;taps=0;opened.clear();$('#miracle-caption').hidden=true;$('#miracle-replay').hidden=true;$('#miracle-replay').disabled=false;$('#miracle-replay').removeAttribute('aria-busy');morph('box');tree.rotation.set(0,0,0);tree2.rotation.set(0,0,0);spin=0;magic.visible=magic2.visible=deco.visible=false;
 const p=magic.geometry.attributes.position;p.array.set(target);magic.geometry.attributes.color.array.set(targetColor);magic.geometry.attributes.color.needsUpdate=true;
 box.visible=true;box.scale.set(1,1,1);lid.position.set(0,1.15,0);lid.rotation.set(0,0,0);view.z=13;view.y=4;aurora.uniforms.o.value=0;
 stars.splice(0).forEach(s=>{scene.remove(s);s.material.dispose()});
 gsap.set('h1',{clipPath:'inset(0 100% 0 0)'});gsap.set('h2,#lines p,#toast',{opacity:0});
 [...$('#gifts').children].forEach((b,i)=>b.className=i==4?'lock':'');
 $('#gifts').hidden=$('#snow').parentNode.hidden=true;$('#pop').hidden=true;$('#open').hidden=false;$('#intro').hidden=false}
$('#replay').onclick=()=>{reset();restartMusic(false)};
reset();
