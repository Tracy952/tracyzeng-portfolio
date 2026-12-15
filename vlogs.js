(()=>{
 const root=document.querySelector('.vlogs');
 if(!root)return;
 const track=root.querySelector('.film-track'),dialog=root.querySelector('dialog');
 const count=root.querySelector('.film-controls span');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let timer,visible=false;
 const cards=Array.from(track.children);
 const pad=n=>String(n).padStart(2,'0');
 function stops(){
   const end=track.scrollWidth-track.clientWidth;
   return [...new Set(cards.map(c=>Math.min(end,c.offsetLeft-cards[0].offsetLeft)))];
 }
 function current(){
   const positions=stops();
   return positions.reduce((best,x,i)=>Math.abs(track.scrollLeft-x)<Math.abs(track.scrollLeft-positions[best])?i:best,0);
 }
 function advance(direction=1){
   const positions=stops();
   const next=(current()+direction+positions.length)%positions.length;
   track.scrollTo({left:positions[next],behavior:reduced.matches?'instant':'smooth'});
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
 function update(){
   const visibleCards=cards.filter(c=>c.offsetLeft>=track.scrollLeft-2&&c.offsetLeft+c.offsetWidth<=track.scrollLeft+track.clientWidth+2);
   count.textContent=visibleCards.length?pad(cards.indexOf(visibleCards[0])+1)+(visibleCards.length>1?' – '+pad(cards.indexOf(visibleCards.at(-1))+1):'')+' / '+pad(cards.length):'';
 }
 track.onscroll=()=>{update();schedule()};
 new ResizeObserver(update).observe(track);
 update();
 root.querySelectorAll('.film-controls button').forEach((b,i)=>b.onclick=()=>advance(i?1:-1));
 track.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();advance(e.key==='ArrowLeft'?-1:1)}};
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
