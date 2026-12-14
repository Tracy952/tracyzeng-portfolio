(() => {
  const root=document.querySelector('.home-lanyard');
  if(!root)return;
  const card=root.querySelector('.pass'), strap=root.querySelector('.ribbon');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let intro=!reduced;
  try {
    intro &&= !sessionStorage.getItem('tracy-pass-v5');
    sessionStorage.setItem('tracy-pass-v5','1');
  } catch {}
  let x=intro?-40:0,y=intro?-600:0,vx=0,vy=0,a=intro?12:-4,w=0;
  let drag=null,last=0,frame=0,light=20,length;
  const limit=(v,m)=>Math.max(-m,Math.min(m,v));
  function draw(){
    const angle=Math.atan2(x,Math.max(30,length+y));
    strap.style.height=Math.max(0,Math.hypot(x,length+y)*(length+y>0))+'px';
    strap.style.transform='rotate('+(-angle)+'rad)';
    card.style.transform='translate(calc(-50% + '+x+'px),'+y+'px) perspective(850px) rotate('+a+'deg) rotateY('+limit(x*.1+vx*.009,19)+'deg) rotateX('+limit(vy*.006,12)+'deg)';
    card.style.setProperty('--light',Math.max(0,Math.min(100,light+x*.3+w*.15))+'%');
  }
  function tick(now){
    frame=0;
    if(!root.isConnected)return;
    const dt=Math.min(.032,(now-last)/1000 || .016);
    last=now;
    if(!drag){
      vx+=(-42*x-6*vx)*dt;
      vy+=(-137*y-14*vy)*dt;
      x+=vx*dt;y+=vy*dt;
    }
    w+=((-4-limit(x*.15+vx*.012,24)-a)*82-8*w)*dt;
    a+=w*dt;
    if(!drag && Math.abs(x)+Math.abs(y)+Math.abs(vx)+Math.abs(vy)+Math.abs(w)+Math.abs(a+4)<.1){
      x=y=vx=vy=w=0;a=-4;
    }else if(!drag || Math.abs(w)>.05) frame=requestAnimationFrame(tick);
    draw();
  }
  function wake(){if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
  new ResizeObserver(()=>{length=card.offsetTop;draw()}).observe(root);
  length=card.offsetTop;draw();
  if(intro)wake();
  card.onpointerdown=e=>{
    if(drag||e.button!==0)return;
    card.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX-x,y:e.clientY-y,time:e.timeStamp};
    vx=vy=0;
  };
  card.onpointermove=e=>{
    if(!drag){
      const r=card.getBoundingClientRect();
      light=12+76*(e.clientX-r.left)/r.width;draw();return;
    }
    if(e.pointerId!==drag.id)return;
    const dt=Math.max(.012,(e.timeStamp-drag.time)/1000);
    const dx=limit(e.clientX-drag.x,Math.min(175,root.clientWidth*.36));
    const dy=limit(e.clientY-drag.y,length*.75);
    vx=limit((dx-x)/dt,550);vy=limit((dy-y)/dt,500);
    x=dx;y=dy;drag.time=e.timeStamp;draw();if(!reduced)wake();
  };
  card.onlostpointercapture=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(e.timeStamp-drag.time>75)vx=vy=0;
    drag=null;light=20;
    if(reduced){x=y=vx=vy=0;draw()}else wake();
  };
  card.onkeydown=e=>{
    if(!reduced && ['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();vx=e.key==='ArrowLeft'?-560:560;wake();
    }
  };
})();
