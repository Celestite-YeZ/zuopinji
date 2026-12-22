'use strict';
const $=selector=>document.querySelector(selector);
const $$=selector=>Array.from(document.querySelectorAll(selector));
const panel=$('#shelf'), modal=$('#modal'), body=$('#modalbody');
const two=n=>String(n).padStart(2,'0');
const tab=(label,prop,idx,selected)=>'<button data-'+prop+'="'+idx+'" aria-pressed="'+(selected===idx)+'">'+label+'</button>';
let current=-1,part=0,more=false;
function reader(i){
 const work=books[i],next=(part+1)%work.parts.length,sub=work.parts[part];
 const tabs=work.parts.length===1?'<span>'+sub[0]+'</span>':work.parts.map(([name],j)=>tab(name,'part',j,part)).join('');
 return '<article class="reader" aria-label="'+work.name+'"><div class="readbar"><div class="tabs" role="group" aria-label="分节">'+tabs+'</div><button class="back" data-back aria-label="收起当前作品">收起</button></div><div class="readbody">'+sub[1]+'</div><div class="readend"><button data-back>↑　回到'+(i<4?'选读':'目录')+'</button>'+(part+1<work.parts.length?'<button data-part="'+next+'">'+work.parts[next][0]+'　→</button>':i+1<books.length?'<button data-next="'+(i+1)+'">下一篇　 /　 '+books[i+1].name+'　→</button>':'')+'</div></article>'
}
function preview(i){
 const work=books[i],example=excerpts[i];
 const dest=j=>'data-open="'+i+'" data-section="'+j+'"';
 const link=(j,label)=>'<button '+dest(j)+'>'+label+'</button>';
 const links=()=>'<div class="ex-links" role="group" aria-label="'+work.name+'分节直达">'+work.parts.map(([name],j)=>link(j,example.links?.[j]||name)).join('')+'</div>';
 const artwork=(src,label,j=0)=>'<button class="ex-img" '+dest(j)+' aria-label="阅读'+work.name+' · '+work.parts[j][0]+'"><img loading="lazy" src="assets/'+src+'" alt="'+label+'"><span>'+label+'</span></button>';
 const paras=arr=>arr.map(s=>'<p>'+s+'</p>').join('');
 let content;
 if(i<2){
  content=artwork(example.img,example.caption)+'<div class="ex-body"><h3>'+example.heading+'</h3>'+paras(example.paras)+links()+'</div>';
 }else if(i===2){
  content=example.pair.map((p,j)=>'<div class="ex-profile">'+artwork(p.img,p.caption,j)+'<div class="ex-body"><h3>'+work.parts[j][0]+'</h3>'+paras(p.paras)+'<div class="ex-links">'+link(j,p.link)+'</div></div></div>').join('');
 }else{
  content='<div class="ex-prose"><blockquote>'+example.paragraph.replace(/.{5}$/u, '<span class=closing-words>$&</span>')+'</blockquote>'+links()+'</div>'
 }
 return '<section aria-label="'+work.name+'选段" class="excerpt '+(i<2?'ex-world':i===2?'ex-pair':'ex-poem')+'">'+content+'</section>'
}
function shelf(){
 let html='';
 for(let i=0;i<4;i++){
  const item=books[i],active=i===current;
  html+='<button data-work="'+i+'" class="entry'+(active?' marked':'')+'" aria-expanded="'+active+'"><em>'+(active?'✦':two(i+1))+'</em><strong>'+item.name+'</strong><small>'+item.tag+'</small><b aria-hidden="true"></b></button>';
  html+=active?reader(i):preview(i)
 }
 html+='<button class="entry more'+(more?' marked':'')+'" data-more aria-expanded="'+more+'"><em>'+(more?'✦':'05')+'</em><strong>更多文案</strong><small>'+(more?'收起目录':'另有 '+(books.length-4)+' 篇')+'</small><b aria-hidden="true"></b></button>';
 if(more){
  html+='<div class="catalog">';
  const columns=matchMedia('(max-width:700px)').matches?1:2;
  for(let i=4;i<books.length;i++){
   html+='<button class="tile" data-work="'+i+'" aria-expanded="'+(i===current)+'"><em>'+two(i-3)+'</em><strong>'+books[i].name+'</strong><small>'+books[i].tag+'</small><b>'+(current===i?'↑':'↓')+'</b></button>';
   if((i-3)%columns===0 && current<=i && current>i-columns && current>=4)html+=reader(current);
  }
  html+='</div>';
 }
 panel.innerHTML=html
}
shelf();
const focusAt=(node,scroll=true)=>{
 if(!node)return;
 node.focus({preventScroll:true});
 if(scroll)node.scrollIntoView({block:'start',behavior:'instant'})
}
function choose(i,p=0,close=false){
 more=i>=4;current=close?-1:i;part=p;
 shelf();
 const target=$('[data-work="'+i+'"]');
 focusAt(target)
}
panel.addEventListener('click',evt=>{
 const btn=evt.target.closest('button');
 if(!btn)return;
 let d=btn.dataset;
 if('faction' in d){
  focusAt(document.getElementById(d.faction))
 }else if('more' in d){
  const pos=btn.getBoundingClientRect().top;more=!more;current=-1;shelf();
  const after=$('[data-more]');focusAt(after,more||pos<50||pos>innerHeight*.7)
 }else if('work' in d)choose(+d.work,0,current===+d.work);
 else if('open' in d)choose(+d.open,+d.section);
 else if('part' in d){
  if(+d.part!==part){part=+d.part;shelf()}
  $('[data-work="'+current+'"]').scrollIntoView({block:'start',behavior:'instant'});
  focusAt($('.readbar [aria-pressed=true]')||$('.back'),false)
 }else if('back' in d)choose(current,0,true);
 else if('next' in d)choose(+d.next)
});
matchMedia('(max-width:700px)').addEventListener('change',()=>{if(more)shelf()});
const nav=$$('nav a'),positions=nav.map(a=>$(a.hash));
let pending=false;
function sync(){
 const atEnd=innerHeight+scrollY>=document.documentElement.scrollHeight-4;
 const order=atEnd?3:Math.max(0,positions.reduce((i,el,j)=>el.getBoundingClientRect().top<Math.max(innerHeight*.27,115)?j:i,0));
 nav.forEach((a,i)=>{if(i===order)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
 pending=false
}
sync();
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(sync)}},{passive:true});
const names={reel:'演出集锦',gaze:'来自深渊',error:'错误选项',people:'多人对白','sails-cut':'破雾扬帆',console:'访问受限',tuning:'演出调优 · 前后对比',case:'一切正常 · 案例短片',induction:'一切正常 · 入职培训',prototype:'一切正常 · 游戏实录'};
let historyStack=[],opener;
function popup(type,title,content,back=false){
 if(!modal.open){opener=document.activeElement;historyStack=[]}
 else if(!back)historyStack.push({kind:modal.className,label:$('#modaltitle').textContent,content:body.innerHTML,top:body.scrollTop});
 modal.className=type;
 $('#modaltitle').textContent=title;
 body.innerHTML=content;
 $('#close').textContent=historyStack.length?'← 返回':'×';
 $('#close').setAttribute('aria-label',historyStack.length?'返回上一页':'关闭');
 if(!modal.open)modal.showModal();
 body.scrollTop=0;$('#close').focus({preventScroll:true})
}
function leave(){
 if(!historyStack.length){modal.close();return}
 let prev=historyStack.pop();popup(prev.kind,prev.label,prev.content,true);
 body.scrollTop=prev.top
}
modal.addEventListener('cancel',event=>{event.preventDefault();leave()});
modal.addEventListener('close',()=>{if(modal.open)return;body.replaceChildren();opener?.focus({preventScroll:true})});
modal.addEventListener('click',e=>{
 if(e.target===modal){
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom||e.clientY<r.top)modal.close()
 }
});
$('#close').onclick=leave;
const moments=[
 {start:0, title:'镜头表现', note:'从侧面转到对话者的视角，让观众正面迎上她的目光。'},
 {start:7, title:'角色表演', note:'调整眨眼和抬眼的时机，让角色先垂眸，再看向对方。'},
 {start:15, title:'动作调整', note:'调整两人的身体朝向，稍移掩嘴的手，让观众看清她的笑容。'}
];
function film(id){
 const compare=id==='tuning';
 const stacked=compare&&matchMedia('(orientation:portrait) and (max-width:960px)').matches;
 const path='media/'+id+(stacked?'-portrait':'')+'.mp4';
 const chapters=compare?'<div class="moments" role="group" aria-label="跳到对比镜头">'+moments.map((m,i)=>'<button data-moment="'+i+'"><time>00:'+two(Math.round(m.start))+'</time>'+m.title+'</button>').join('')+'</div>':'';
 const detail=compare?'<p class="scene-note" aria-live="polite"></p>':'';
 const layout=compare?(stacked?'，上方调优前，下方调优后':'，左侧调优前，右侧调优后'):'';
 popup('movie'+(compare?' comparison':'')+(stacked?' stacked':''),names[id],'<video aria-label="'+names[id]+layout+'" controls playsinline preload="auto" src="'+path+'"></video>'+chapters+'<div class="movielinks">'+detail+'<a target="_blank" rel="noopener" href="'+path+'">单独打开视频 ↗</a></div>');
 const video=body.querySelector('video');
 const play=()=>video.play().catch(()=>{video.controls=true});
 if(compare){
  const choices=$$('[data-moment]'),note=$('.scene-note');
  let active=-1;
  function follow(){
   const i=video.currentTime>=moments[2].start?2:video.currentTime>=moments[1].start?1:0;
   if(i===active)return;
   active=i;
   choices.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===i)));
   note.textContent=moments[i].note
  }
  choices.forEach((btn,i)=>btn.addEventListener('click',()=>{
   video.currentTime=moments[i].start;follow();play()
  }));
  video.addEventListener('timeupdate',follow);
  video.addEventListener('seeked',follow);
  follow()
 }
 video.volume=.38;
 play()
}
function bili(id,title){
 popup('movie',title,'<iframe title="'+title+'" src="https://player.bilibili.com/player.html?bvid='+id+'&amp;page=1&amp;autoplay=0&amp;danmaku=0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe><div class="movielinks"><a target="_blank" rel="noopener" href="https://www.bilibili.com/video/'+id+'/">在哔哩哔哩观看 ↗</a></div>')
}
function gallery(key){
 if(key==='models'){
  const view=(i,name)=>'<button aria-label="放大'+name+'" data-zoom="assets/gallery'+i+'.webp"><img alt="'+name+'" src="assets/gallery'+i+'.webp">'+name+'</button>';
  popup('gallery','三维练习','<h3>潮玩手办造型　<small>独立建模</small></h3><div class="models">'+['AI 生成参考图','模型正视图','模型侧视图','模型背视图'].map((label,i)=>view(i,label)).join('')+'</div><h3>仿古画风格化建模</h3><div class="models lotus">'+view(4,'风格化模型')+view(5,'原画 · 吴应贞《红莲轴》')+'</div><h3>动画作品</h3><div class="animlist">'+[['BV1jMC1z2E8N','产品展示动画'],['BV1GjC1z3EvN','莲花生长动画'],['BV1ZTC1z7EVM','大禹治水 · 中国日报 AIGC 影像']].map(([id,n])=>'<button data-bv="'+id+'" data-title="'+n+'">▶　'+n+'</button>').join('')+'</div>')
 }else{
  const isArt=key==='articles';
  popup('gallery',isArt?'昆仑百草园 · 神话民俗长文':'昆仑百草园 · 图说神话','<div class="articles">'+(isArt?articles:comics).map(([title,href],i)=>'<a href="'+href+'" target="_blank" rel="noopener"><img src="assets/gallery'+(i+(isArt?6:15))+'.webp" alt="">'+title+' ↗</a>').join('')+'</div>')
 }
}
const email='17623734529@163.com';
document.addEventListener('click',event=>{
 const btn=event.target.closest('button');
 if(!btn)return;
 const d=btn.dataset;
 if(d.video)film(d.video);
 if(d.bv)bili(d.bv,d.title);
 if(d.gallery)gallery(d.gallery);
 if(d.zoom)popup('zoom',btn.querySelector('img').alt,'<img src="'+d.zoom+'" alt="'+btn.querySelector('img').alt+'">');
 if('contact'in d)popup('contact','联系蓝兰','<p>剧情演出设计　·　游戏文案策划</p><a href="mailto:'+email+'">'+email+' ↗</a><div><button data-copy>复制邮箱</button><a href="assets/resume.pdf?v=8" download="蓝兰_剧情演出与游戏文案_综合简历.pdf">下载简历 ↓</a></div>');
 if('copy'in d)copyAddress(btn)
});
async function copyAddress(btn){
 try{await navigator.clipboard.writeText(email);btn.textContent='已复制'}
 catch{
 const link=body.querySelector('a'),range=document.createRange();
 range.setStart(link.firstChild,0);range.setEnd(link.firstChild,email.length);
 getSelection().removeAllRanges();getSelection().addRange(range);btn.textContent='已选中邮箱，可手动复制'
 }
}
