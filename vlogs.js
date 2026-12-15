(()=>{
 const root=document.querySelector('.vlogs');
 if(!root)return;
 const track=root.querySelector('.film-track'),dialog=root.querySelector('dialog');
 const count=root.querySelector('.film-controls span');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let timer,visible=false;
 const second=()=>track.scrollLeft>(track.scrollWidth-track.clientWidth)/2;
 function advance(){
   track.scrollTo({left:second()?0:track.scrollWidth,behavior:reduced.matches?'instant':'smooth'});
   schedule();
 }
 function schedule(){
   clearTimeout(timer);
   if(!root.isConnected||!visible||reduced.matches||dialog.open)return;
   timer=setTimeout(()=>{
     if(document.hidden||track.matches(':hover,:focus-within'))schedule();
     else advance();
   },6000);
 }
 track.onscroll=()=>{count.textContent=second()?'02 / 02':'01 / 02';schedule()};
 root.querySelectorAll('.film-controls button').forEach(b=>b.onclick=advance);
 track.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();advance()}};
 track.onclick=e=>{
   const link=e.target.closest('[data-bv]');
   if(!link||e.ctrlKey||e.metaKey||e.shiftKey||!dialog.showModal)return;
   e.preventDefault();
   clearTimeout(timer);
   const player=document.createElement('iframe');
   player.title=link.querySelector('strong').textContent;
   player.allow='fullscreen; autoplay; picture-in-picture';
   player.src='https://player.bilibili.com/player.html?bvid='+link.dataset.bv+'&page=1&autoplay=1&danmaku=0';
   dialog.querySelector('a').href=link.href;
   dialog.append(player);
   dialog.showModal();
 };
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onclose=()=>{dialog.querySelector('iframe')?.remove();document.activeElement?.blur();schedule()};
 const observer=new IntersectionObserver(([entry])=>{
   if(!root.isConnected)observer.disconnect();
   visible=entry.isIntersecting;schedule();
 });
 observer.observe(track);
})();
