(()=>{
 const root=document.querySelector('.home-lanyard');
 if(!root)return;
 const card=root.querySelector('.pass'),canvas=root.querySelector('canvas'),ctx=canvas.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let drop=!reduced;
 try{drop &&= !sessionStorage.getItem('pass6');sessionStorage.setItem('pass6','1')}catch{}
 let x=drop?-52:0,y=drop?-600:0,vx=0,vy=0,bend=0,vb=0,a=drop?14:-3,w=0,drag,last=0,L,W,light=30,raf;
 const clamp=(v,m)=>Math.max(-m,Math.min(m,v));
 const fabric=document.createElement('canvas');
 fabric.width=64;fabric.height=320;
 const f=fabric.getContext('2d'),g=f.createLinearGradient(0,0,64,0);
 ['#082256','#2966c7','#1749a6','#285ac4','#081e56'].forEach((c,i)=>g.addColorStop(i/4,c));
 f.fillStyle=g;f.fillRect(0,0,64,320);
 for(let i=0;i<320;i+=4){
   f.fillStyle='#ffffff30';
   for(let j=(i%8);j<64;j+=8)f.fillRect(j,i,4,2);
   f.fillRect(4,i,1,3);f.fillRect(59,i,1,3);
 }
 f.translate(32,160);f.rotate(Math.PI/2);f.fillStyle='white';f.textAlign='center';f.font='bold 19px Arial';f.fillText('✳   TRACY ZENG   ✳',0,7);
 function draw(){
   ctx.clearRect(0,0,W,340);
   const h=L+y;
   if(h>0){
     const curve=bend+Math.max(0,-y)*.65;
     for(let i=0;i<h;i+=1){
       const t=i/h,slope=(x+curve*Math.PI*Math.cos(t*Math.PI))/h;
       ctx.save();ctx.translate(W/2+x*t+curve*Math.sin(t*Math.PI),i);
       ctx.rotate(-Math.atan(slope));
       ctx.drawImage(fabric,0,Math.floor(318*t),64,2,-16,0,32,Math.hypot(1,slope)+1);
       ctx.restore();
     }
   }
   card.style.transform='translate(calc(-50% + '+x+'px),'+y+'px) rotate('+a+'deg) perspective(950px) rotateY('+clamp(x*.09+vx*.012,18)+'deg) rotateX('+clamp(vy*.009,12)+'deg)';
   card.style.setProperty('--light',clamp(light+x*.28+w*.14,100)+'%');
 }
 function tick(now){
   if(!root.isConnected)return;
   const dt=Math.min(.025,(now-last)/1000);last=now;
   if(!drag){
     vx+=((5*Math.sin(now*.0019)-x)*21-1.45*vx)*dt;
     vy+=((-x*x/(3*L)-y)*105-11*vy)*dt;
     x+=vx*dt;y+=vy*dt;
   }
   vb+=(-85*bend-7*vb-3*vx)*dt;bend+=vb*dt;
   w+=((-3-clamp(x*.19+vx*.016,26)-a)*39-3.6*w)*dt;a+=w*dt;
   draw();raf=requestAnimationFrame(tick);
 }
 function resize(){L=card.offsetTop;W=canvas.clientWidth;canvas.width=W*2;canvas.height=680;ctx.scale(2,2);draw()}
 resize();new ResizeObserver(resize).observe(root);
 new IntersectionObserver(([entry])=>{
   cancelAnimationFrame(raf);
   if(entry.isIntersecting&&!reduced){last=performance.now();raf=requestAnimationFrame(tick)}
 }).observe(root);
 function flip(){
   const back=card.getAttribute('aria-pressed')!=='true';
   card.setAttribute('aria-pressed',String(back));
   card.setAttribute('aria-label',back?'zengjingchun99@163.com，点击翻回正面':'翻转工牌查看联系方式');
   if(!reduced)vx+=back?95:-95;
 }
 card.onpointerdown=e=>{
   if(drag||e.button!==0)return;
   card.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x,y,u:e.clientX,v:e.clientY,t:e.timeStamp};vx=vy=0;
 };
 card.onpointermove=e=>{
   if(!drag){
     const r=card.getBoundingClientRect();light=15+70*(e.clientX-r.left)/r.width;draw();return;
   }
   if(e.pointerId!==drag.id)return;
   const dx=e.clientX-drag.u,dy=e.clientY-drag.v;
   if(!drag.moved&&Math.hypot(dx,dy)<6)return;
   drag.moved=true;
   const nx=clamp(drag.x+dx,Math.min(155,W*.18)),ny=clamp(drag.y+dy,L*.65),dt=Math.max(.012,(e.timeStamp-drag.t)/1000);
   vx=clamp((nx-x)/dt,440);vy=clamp((ny-y)/dt,400);
   x=nx;y=ny;drag.t=e.timeStamp;draw();
 };
 card.onpointerup=card.onlostpointercapture=card.onpointercancel=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const tap=!drag.moved&&e.type==='pointerup';
   if(e.timeStamp-drag.t>65)vx=vy=0;
   drag=null;light=30;
   if(tap)flip();
   if(reduced){x=y=vx=vy=0;draw()}
 };
 card.onclick=e=>{if(e.detail===0)flip()};
 card.onkeydown=e=>{
   if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)flip()}
   if(!reduced&&['ArrowLeft','ArrowRight'].includes(e.key))vx=e.key==='ArrowLeft'?-360:360;
 };
})();
