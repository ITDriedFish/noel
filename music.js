/* Universal music: native audio plus official third-party embeds. */
const $=s=>document.querySelector(s),M=NOI_DUNG.nhac,audio=$('#bgm');
const panel=$('#music'),note=$('#note'),toggle=$('#music-toggle'),volSlider=$('#music-volume'),volValue=$('#volume-value'),external=$('#external-player'),externalLink=$('#external-link');
let requested=false,giftOpened=false,objectURL=null,fade=0,generation=0,externalGeneration=0,active=false,controller=null,source;
const START_VOLUME=0.4;
let volume=START_VOLUME;
function resetVolume(){volume=START_VOLUME;stopFade();audio.volume=volume;volSlider.value=40;volValue.textContent="40%";try{controller?.setVolume?.(40)}catch{}}
const scripts=new Map();
function webURL(value){try{const u=new URL(String(value).trim());return ['https:','http:'].includes(u.protocol)?u:null}catch{return null}}
function detect(value){
 const u=webURL(value);if(!u)return null;
 const h=u.hostname.toLowerCase(),p=u.pathname.split('/').filter(Boolean),host=(d)=>h===d||h.endsWith('.'+d);
 if(host('youtube.com')||host('youtu.be')||host('youtube-nocookie.com')){
  const id=host('youtu.be')?p[0]:p[0]==='watch'?u.searchParams.get('v'):['shorts','embed','live','v'].includes(p[0])?p[1]:null;
  return /^[\w-]{11}$/.test(id||'')?{kind:'youtube',url:u.href,id}:{kind:'page',url:u.href};
 }
 if(host('spotify.com')){
  const i=p.findIndex(x=>['track','album','playlist','episode','show','artist'].includes(x));
  return i>=0&&/^[A-Za-z0-9]+$/.test(p[i+1]||'')?{kind:'spotify',url:u.href,id:p[i]+'/'+p[i+1]}:{kind:'page',url:u.href};
 }
 if(host('soundcloud.com'))return {kind:'soundcloud',url:u.href};
 // These are known listening pages, not direct audio files. Allow genuine audio URLs even on these domains.
 if((host('zingmp3.vn')||host('nhaccuatui.com')||host('music.apple.com')||host('deezer.com'))&&!/\.(mp3|wav|ogg|m4a|aac|flac|opus|mp4|webm)$/i.test(u.pathname))return {kind:'page',url:u.href};
 return {kind:'audio',url:u.href};
}
const configured=webURL(M.url)?.href||'';
const localSource=()=>({kind:'audio',url:M.file,local:true});
function updateMusic(on){active=on;$('#disc').classList.toggle('spin',on);$('#mbtn').classList.toggle('playing',on);toggle.textContent=on?'Tạm dừng':'Phát nhạc';$('#music-label').textContent=on?'Đang phát':'Nhạc'}
function showMusic(){panel.hidden=false;$('#mbtn').setAttribute('aria-expanded','true')}
function closeMusic(){if(source?.kind!=='audio')pauseMusic();panel.hidden=true;$('#mbtn').setAttribute('aria-expanded','false')}
function stopFade(){cancelAnimationFrame(fade);fade=0}
function destroyExternal(){++externalGeneration;try{controller?.destroy?.()}catch{}controller=null;external.replaceChildren();external.hidden=true}
function pauseMusic(){requested=false;++generation;stopFade();audio.pause();audio.volume=volume;destroyExternal();updateMusic(false)}
function failedAudio(){note.textContent='Không phát được URL này. Hãy kiểm tra nguồn nhạc trong cấu hình website.';updateMusic(false);if(requested)showMusic()}
function playAudio(){requested=true;const attempt=++generation;resetVolume();
 audio.play().catch(()=>{if(attempt!==generation||!requested)return;updateMusic(false);if(audio.error)failedAudio();else{note.textContent='Trình duyệt chưa cho phát. Bấm Phát nhạc để thử lại.';showMusic()}});
}
function frame(url,title,height){const f=document.createElement('iframe');f.src=url;f.title=title;f.style.height=height+'px';f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.referrerPolicy='strict-origin-when-cross-origin';f.allowFullscreen=true;external.append(f);return f}
function loadScript(url){if(!scripts.has(url)){scripts.set(url,new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=url;s.onload=resolve;s.onerror=()=>{scripts.delete(url);s.remove();reject(new Error('API unavailable'))};document.head.append(s)}))}return scripts.get(url)}
let ytPromise;
function youtubeAPI(){if(window.YT?.Player)return Promise.resolve();if(!ytPromise)ytPromise=new Promise((resolve,reject)=>{window.onYouTubeIframeAPIReady=resolve;loadScript('https://www.youtube.com/iframe_api').catch(e=>{ytPromise=null;reject(e)});setTimeout(()=>{if(!window.YT?.Player){ytPromise=null;reject(new Error('API timeout'))}},12000)});return ytPromise}
function playExternal(){
 requested=true;destroyExternal();const token=externalGeneration;const valid=()=>token===externalGeneration&&requested;
 showMusic();external.hidden=false;updateMusic(false);
 if(source.kind==='page'){external.hidden=true;note.textContent='Đây là link trang nghe nhạc chưa hỗ trợ phát nhúng. Mở nguồn gốc hoặc dùng URL âm thanh trực tiếp trong cấu hình.';return}
 note.textContent='Đang tải trình phát. Nếu chưa có tiếng, bấm nút phát trong khung nhạc.';
 if(source.kind==='spotify'){
  frame('https://open.spotify.com/embed/'+source.id,'Spotify',source.id.startsWith('track/')?152:352);note.textContent='Bấm phát trong Spotify. Thời lượng, âm lượng và quyền nghe tùy Spotify.';return;
 }
 if(source.kind==='youtube'){
  const params=new URLSearchParams({enablejsapi:'1',playsinline:'1',controls:'1',loop:'1',playlist:source.id});if(location.origin!=='null')params.set('origin',location.origin);
  const f=frame('https://www.youtube.com/embed/'+source.id+'?'+params,'YouTube',210);
  youtubeAPI().then(()=>{if(!valid())return;controller=new YT.Player(f,{events:{onReady(e){if(!valid())return;e.target.setVolume(40);requestAnimationFrame(()=>{if(valid()&&!panel.hidden)e.target.playVideo()})},onStateChange(e){if(!valid())return;updateMusic(e.data===1);if(e.data===1)note.textContent='Đang phát YouTube.'},onAutoplayBlocked(){if(valid())note.textContent='YouTube cần thao tác của bạn. Bấm phát trong khung video.'},onError(){if(valid())note.textContent='Video không phát nhúng được. Thử link khác hoặc mở nguồn gốc.'}}})}).catch(()=>{if(valid())note.textContent='Bấm phát trực tiếp trong khung YouTube.'});return;
 }
 if(source.kind==='soundcloud'){
  const params=new URLSearchParams({url:source.url,auto_play:'false',show_artwork:'true',color:'#d5b77b'});const f=frame('https://w.soundcloud.com/player/?'+params,'SoundCloud',166);
  loadScript('https://w.soundcloud.com/player/api.js').then(()=>{if(!valid())return;const w=SC.Widget(f);controller={setVolume:v=>w.setVolume(v),playVideo:()=>w.play(),destroy:()=>w.pause()};const E=SC.Widget.Events;
   w.bind(E.READY,()=>{if(!valid())return;w.setVolume(40);w.play()});w.bind(E.PLAY,()=>{if(valid()){updateMusic(true);note.textContent='Đang phát SoundCloud.'}});w.bind(E.PAUSE,()=>{if(valid())updateMusic(false)});w.bind(E.FINISH,()=>{if(valid()){w.seekTo(0);w.play()}});w.bind(E.ERROR,()=>{if(valid())note.textContent='SoundCloud không phát được nguồn này. Thử mở nguồn gốc.'});}).catch(()=>{if(valid())note.textContent='Bấm phát trực tiếp trong khung SoundCloud.'});
 }
}
function playMusic(){resetVolume();if(source.kind==='audio')playAudio();else playExternal()}
function startMusic(){giftOpened=true;resetVolume();if(!requested||source.kind==='audio'&&audio.paused)playMusic();else if(source.kind!=='audio'&&!active)showMusic()}
function restartMusic(playNow=true){pauseMusic();resetVolume();try{audio.currentTime=0}catch{}if(playNow)playMusic();else{giftOpened=false;closeMusic()}}
function setSource(next,playNow=giftOpened){pauseMusic();resetVolume();if(objectURL&&next.url!==objectURL){URL.revokeObjectURL(objectURL);objectURL=null}source=next;const native=next.kind==='audio';$('#local').hidden=!native;volSlider.disabled=['spotify','page'].includes(next.kind);externalLink.hidden=native; if(!native)externalLink.href=next.url;
 const names={audio:next.local?'Sài Gòn Đâu Có Lạnh':'Nhạc bạn chọn',youtube:'YouTube',spotify:'Spotify',soundcloud:'SoundCloud',page:'Nguồn nhạc bên ngoài'};$('#track-title').textContent=names[next.kind];$('#track-source').textContent=native?'Âm thanh trực tiếp':'Trình phát của nền tảng';
 if(native){audio.src=next.url;audio.load()}else{audio.removeAttribute('src');audio.load()}
 note.textContent=next.kind==='page'?'Nguồn này không có trình phát nhúng trong web. Hãy kiểm tra nguồn trong cấu hình hoặc mở nguồn gốc.':'Đã chọn nhạc. Mở hộp quà để bắt đầu phát.';if(playNow)playMusic();
}
$('#mbtn').onclick=()=>panel.hidden?showMusic():closeMusic();$('#music-close').onclick=closeMusic;
toggle.onclick=()=>{if(active){pauseMusic();return}if(source.kind!=='audio'&&requested&&external.children.length){try{controller?.playVideo?.()}catch{}note.textContent='Nếu chưa có tiếng, bấm phát trong khung nhạc.';return}playMusic()};$('#again').onclick=()=>restartMusic(true);
volSlider.value=Math.round(volume*100);volValue.textContent=volSlider.value+'%';volSlider.oninput=()=>{volume=Number(volSlider.value)/100;stopFade();audio.volume=volume;try{controller?.setVolume?.(Math.round(volume*100))}catch{}volValue.textContent=volSlider.value+'%'};
audio.addEventListener('play',()=>{if(source?.kind==='audio')resetVolume()});
audio.addEventListener('playing',()=>{if(source?.kind==='audio'){requested=true;updateMusic(true);note.textContent='Đang phát nhạc · lặp lại tự động.'}});
audio.addEventListener('pause',()=>{if(source?.kind==='audio'&&audio.paused){stopFade();audio.volume=volume;updateMusic(false);requested=false}});
audio.addEventListener('error',()=>{if(source?.kind==='audio')failedAudio()});
const initial=detect(configured);setSource(initial||localSource(),false);
pulse=()=>source?.kind!=='audio'||audio.paused||!M.nhipMoiPhut?0:Math.pow(1-(Math.max(0,audio.currentTime-M.treNhipGiay)*M.nhipMoiPhut/60%1),3);
