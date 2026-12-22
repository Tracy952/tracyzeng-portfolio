window.createTracyFlight = function createTracyFlight(curtain) {
'use strict';
const THREE = window.THREE;
const cloth = curtain.querySelector('.cloth');
const canvas = cloth.querySelector('canvas');
const skip = curtain.querySelector('.skip-flight');
const bubble = curtain.querySelector('.say-moi');
const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(28,1,.1,70);
const pi=Math.PI, tau=2*pi, {sin,cos,sqrt,pow,abs}=Math;
const V=(...a)=>new THREE.Vector3(...a);
const lerp=(a,b,u)=>a+(b-a)*u, sat=n=>Math.min(1,Math.max(0,n));
const smooth=n=>sat(n)**2*(3-2*sat(n));
const step=(t,a,b)=>smooth((t-a)/(b-a));
const bell=(t,c,w)=>Math.exp(-(((t-c)/w)**2));
const group=(parent,x=0,y=0,z=0)=>{const g=new THREE.Group();parent.add(g);g.position.set(x,y,z);return g};
const material=(color,roughness=.68,metalness=0,opts={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...opts});
const flat=color=>new THREE.MeshBasicMaterial({color});
function mesh(parent,geometry,mat,x=0,y=0,z=0){
  const obj=new THREE.Mesh(geometry,mat);parent.add(obj);obj.position.set(x,y,z);return obj
}
const sphere=new THREE.SphereGeometry(1,24,16);
function oval(parent,mat,x,y,z,w,h=w,d=w,rot=0){
  const o=mesh(parent,sphere,mat,x,y,z);o.scale.set(w,h,d);o.rotation.z=rot;return o
}
function tube(parent,mat,points,r,steps=22,sides=9,closed=false){
  return mesh(parent,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(a=>V(...a)),closed),steps,r,sides,closed),mat)
}
function patch(parent,mat,m,n,fn){
  const geom=new THREE.BufferGeometry(),idx=[],pos=[];
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    pos.push(...fn(j/m,i/n));
    if(i<n && j<m){let a=i*(m+1)+j,b=a+m+1;idx.push(a,a+1,b,b,a+1,b+1)}
  }
  geom.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  geom.setIndex(idx);geom.computeVertexNormals();
  return mesh(parent,geom,mat);
}
// Smooth cross-sections, including tapered hair, fabric and limbs.
function loft(parent,mat,rows,segments=40){
  const spine=new THREE.CatmullRomCurve3(rows.map(([y,rx,rz])=>V(rx,y,rz)),false,'catmullrom',.36);
  const offset=new THREE.CatmullRomCurve3(rows.map(([y,rx,rz,x,z])=>V(x||0,0,z||0)),false,'catmullrom',.36);
  return patch(parent,mat,segments,rows.length*4,(u,v)=>{
    const a=spine.getPoint(v),b=offset.getPoint(v);
    return [b.x+sin(u*tau)*a.x,a.y,b.z+cos(u*tau)*a.z]
  });
}
function lock(parent,mat,points,r,depth=.65,tip=.06){
  const c=new THREE.CatmullRomCurve3(points.map(p=>V(...p)));
  const frames=c.computeFrenetFrames(28,false);
  const a=patch(parent,mat,12,28,(u,t)=>{
    const i=Math.round(t*28),v=c.getPointAt(t);
    const w=r*(tip+(1-tip)*pow(Math.max(0,sin(t*pi)),.58));
    return v.addScaledVector(frames.normals[i],w*cos(u*tau)).addScaledVector(frames.binormals[i],w*depth*sin(u*tau)).toArray()
  });
  return a
}
function lamp(color,intensity,x,y,z){
  const l=new THREE.DirectionalLight(color,intensity);
  l.position.set(x,y,z);scene.add(l)
}
scene.add(new THREE.HemisphereLight(0xfff9f4,0xffe0d3,1.63));
lamp(0xfff1d8,2.02,-4,7,5);
lamp(0xd0e5ff,.77,6,2,4);
lamp(0xffdfb1,2.65,2,5,-4);
lamp(0xbcd5ff,1.2,-5,1,-4);
const skin=material(0xe8a47e,.79), darkSkin=material(0xc27156),
      skinLight=material(0xf0ac83,.76),rouge=material(0xde8566,.74);
const espresso=material(0x211922,.59),mocha=material(0x2b1c21,.585),hairLine=material(0x39272a,.5);
const brows=material(0x2a1820,.75), frame=material(0xbd8b60,.265,.55), gold=material(0xf7ae44,.26,.44);
const sclera=material(0xfff3de,.5),iris=material(0x633324,.43),pupil=material(0x21121e,.47),glint=flat(0xfffefa);
const denim=material(0x202735,.82),seam=material(0x5577bc,.8);
const red=material(0xaf5029,.62),butter=material(0xffb31c,.63),white=material(0xfff7e0,.75),sole=material(0xe9dfd2);
const mouthMat=material(0x691d27),teeth=material(0xfff4e4),lip=material(0xbe5d52),tongue=material(0xdf6168);
for(const m of [espresso,mocha,hairLine,brows,denim,red,skin,white,frame,skinLight])m.side=THREE.DoubleSide;
// Soft projected contact patches work on the same background as the typography.
function softShadow(){
  const c=document.createElement('canvas');c.width=c.height=128;
  const g=c.getContext('2d'),fill=g.createRadialGradient(64,64,0,64,64,64);
  fill.addColorStop(0,'rgba(43,26,20,1)');fill.addColorStop(.45,'rgba(50,36,24,.46)');fill.addColorStop(1,'rgba(50,36,24,0)');
  g.fillStyle=fill;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)
}
const fuzz=softShadow();
function shadow(parent,x,y,z,w,h,opacity){
  const mat=new THREE.MeshBasicMaterial({map:fuzz,transparent:true,depthWrite:false,opacity,color:0x504442});
  return mesh(parent,new THREE.PlaneGeometry(w,h),mat,x,y,z)
}
// A little single-engine touring plane. Y is up and +Z points at the spinner.
function makeAirplane(parent){
  const body=group(parent), spin=group(body,0,1.70,2.20);
  const cream=material(0xfff5db,.38,.025), blue=material(0x204cc4,.36,.12);
  const orange=material(0xff6829,.36,.08), ink=material(0x172547,.33,.17);
  const steel=material(0xc6d2dc,.29,.57), rubber=material(0x232632,.82,.01);
  const glass=material(0xffffff,.21,.16,{vertexColors:true});
  const pearl=material(0xd1f1ff,.20,.08), seam=material(0x153893,.54,.08);
  const spline=rows=>{
    const paths=rows[0].map((_,k)=>new THREE.CatmullRomCurve3(rows.map(r=>V(r[k],0,0)),false,'catmullrom',.375));
    return t=>paths.map(c=>c.getPoint(t).x)
  };
  // Each cross-section controls the height, half-width and half-depth.
  const rounded=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
  function surface(target,mat,rows,fn,m=48){
    const fit=spline(rows),n=4*(rows.length-1),cache=Array.from({length:n+1},(_,i)=>fit(i/n));
    const geo=patch(target,mat,m,n,(u,v)=>fn(cache[Math.round(n*v)],u*tau,v)).geometry;
    const normals=geo.attributes.normal;
    for(let k=0;k<=n;k++){
      const i=k*(m+1),j=i+m;
      const sum=V().fromBufferAttribute(normals,i).add(V().fromBufferAttribute(normals,j)).normalize();
      normals.setXYZ(i,sum.x,sum.y,sum.z);normals.setXYZ(j,sum.x,sum.y,sum.z);
    }
    return geo
  }
  const axis=([z,y,r,h],a)=>[r*cos(a),y+h*sin(a),z];
  const shell=[[-2.86,1.35,.006,.006],[-2.8,1.35,.11,.115],[-2.52,1.35,.188,.21],
    [-1.81,1.37,.335,.34],[-1.12,1.44,.544,.536],[-.51,1.52,.692,.68],
    [.14,1.58,.781,.738],[.92,1.661,.777,.712],[1.54,1.70,.691,.643],[1.72,1.70,.594,.565]];
  surface(body,cream,shell,axis);
  const fit=spline(shell);
  for(const sign of [-1,1]){
    // A paired, tapering coachline laid directly over the curved body.
    for(const [mat,level,w] of [[blue,.039,.187],[orange,.291,.067]]){
      patch(body,mat,3,60,(u,t)=>{
        const [z,y,r,h]=fit(.178+.765*t),a=level+.16*(1-t)+(sign*(u-.5))*w;
        return [sign*(r+.005)*cos(a),y+(h+.005)*sin(a),z]
      })
    }
  }
  // Cowl and recessed radial intake with a rolled metal edge.
  surface(body,blue,[[1.428,1.694,.709,.666],[1.46,1.696,.748,.705],
    [1.62,1.70,.769,.738],[1.87,1.70,.735,.710],[2.012,1.70,.659,.641],
    [2.045,1.7,.59,.574],[2.011,1.7,.505,.508],[1.938,1.7,.471,.474]],axis);
  surface(body,cream,[[1.515,1.699,.763,.724],[1.548,1.699,.771,.734],[1.583,1.7,.775,.738]],axis);
  oval(body,ink,0,1.70,1.973,.541,.535,.078);
  mesh(body,new THREE.TorusGeometry(.515,.026,10,56),steel,0,1.70,2.013);
  oval(body,steel,0,1.7,2.091,.21,.21,.23);
  // Panoramic windscreen with a rounded roof, metal sill and soft sky tint.
  const cabinRows=[[1.795,.663,.994,-.096],[2.13,.688,1.013,-.11],[2.307,.675,.948,-.169],
    [2.666,.593,.776,-.239],[2.843,.495,.649,-.252],[2.911,.386,.516,-.252]];
  const cabinPoint=([y,w,d,z],a)=>[w*rounded(sin(a),.768),y,z+d*rounded(cos(a),.768)];
  const cabin=surface(body,glass,cabinRows,cabinPoint,72);
  const tint=[],p=cabin.attributes.position;
  const lower=new THREE.Color(0x27395e),upper=new THREE.Color(0x69b3e1);
  for(let i=0;i<p.count;i++){
    const h=p.getY(i),x=p.getX(i);
    const mix=Math.max(0,Math.min(1,(h-2.067)*1.19+.081*x));
    tint.push(...lower.clone().lerp(upper,mix*mix).toArray())
  }
  cabin.setAttribute('color',new THREE.Float32BufferAttribute(tint,3));
  surface(body,cream,[[2.80,.536,.702,-.253],[2.846,.548,.705,-.253],
    [2.91,.508,.676,-.253],[3.018,.309,.427,-.26],[3.053,.001,.001,-.26]],cabinPoint);
  const positions=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n));
  tube(body,cream,positions(56,i=>cabinPoint([2.183,.687,1.001,-.126],tau*i)),.036,76,8,true);
  for(const a of [0,-.84,.84,2.074,-2.074,pi]){
    tube(body,cream,cabinRows.map(row=>cabinPoint(row,a)),a===0?.025:.043,20,8)
  }
  const cabinFit=spline(cabinRows);
  for(const a of [-1.95,-.66,.65]){
    const pts=positions(7,f=>{
      const [x,y,z]=cabinPoint(cabinFit(.672-.164*f),a+(a>0?.044:.077)*f);
      return [x*1.011,y,z+.011]
    });
    tube(body,pearl,pts,.013,10,6)
  }
  // Wings are softly cambered and rise slightly towards the tips.
  for(const s of [-1,1]){
    const wing=([x,y,z,w,h],a)=>{
      const chord=cos(a);
      return [s*x,y-h*(s*sin(a))*(1+.185*chord)+.046*chord,z+w*chord]
    };
    const profile=[[.23,1.132,.491,.846,.181],[.785,1.13,.47,.878,.185],
      [1.48,1.191,.356,.801,.158],[2.55,1.297,.189,.687,.129],
      [3.09,1.37,.118,.594,.111],[3.36,1.417,.103,.54,.106],
      [3.536,1.446,.096,.43,.099],[3.629,1.473,.086,.243,.074],[3.665,1.485,.081,.004,.004]];
    surface(body,blue,profile,wing,36);
    const wf=spline(profile);
    for(const [mat,a,b] of [[cream,.487,.521],[cream,.555,.581],[orange,.685,.999]]){
      surface(body,mat,[a,(a+b)*.5,b].map(t=>{
        const [x,y,z,w,h]=wf(t);return [x,y,z,w+.008,h+.009]
      }),wing,36)
    }
    const dash=positions(18,v=>wing(wf(.25+v*.416),-s*2.453));
    tube(body,seam,dash,.008,24,5);
    surface(body,blue,[[.012,1.447,-2.247,.485,.094],[.595,1.467,-2.297,.464,.093],
      [1.143,1.499,-2.42,.316,.076],[1.287,1.512,-2.46,.195,.064],[1.336,1.526,-2.467,.001,.001]],wing,28);
    // Main landing gear with a pair of telescoping struts and brushed hubs.
    const x=s*1.03;
    tube(body,ink,[[x,.39,.74],[s*.875,.75,.64],[s*.648,1.134,.602]],.087,10,10);
    tube(body,steel,[[x,.4,.74],[s*.957,.59,.702]],.098,6,12);
    tube(body,steel,[[x,.465,.734],[s*.659,.886,-.013],[s*.565,1.094,-.161]],.04,10,8);
    const wheel=group(body,x,.36,.74);
    wheel.rotation.y=s*pi*.5;
    mesh(wheel,new THREE.TorusGeometry(.246,.114,14,40),rubber);
    oval(wheel,steel,0,0,0,.207,.207,.097);
    oval(wheel,blue,0,0,.079,.15,.15,.047);
    oval(wheel,orange,0,0,.124,.067,.067,.038)
  }
  tube(body,ink,[[0,1.23,-2.076],[0,.516,-2.181],[0,.22,-2.29]],.064,12,9);
  oval(body,rubber,0,.217,-2.29,.108,.217,.217);
  oval(body,steel,0,.217,-2.29,.115,.106,.106);
  const fin=([y,w,d,z],a)=>[w*sin(a),y,z+d*cos(a)];
  surface(body,blue,[[1.308,.111,.648,-2.134],[1.643,.148,.657,-2.141],
    [2.14,.137,.495,-2.285],[2.52,.115,.361,-2.412],[2.69,.089,.27,-2.47],
    [2.807,.063,.178,-2.492],[2.838,.001,.001,-2.496]],fin);
  surface(body,cream,[[2.343,.131,.433,-2.362],[2.417,.131,.411,-2.386]],fin);
  surface(body,orange,[[2.622,.117,.32,-2.454],[2.717,.101,.268,-2.486],[2.816,.072,.174,-2.493],
    [2.85,.003,.003,-2.492]],fin);
  // Two pitched, paddle-shaped blades pivot together about the local Z axis.
  for(const s of [-1,1]){
    const blade=([r,w,h,x],a)=>[s*(x+w*sin(a)),s*r,h*cos(a)+.226*w*sin(a)];
    surface(spin,ink,[[.07,.052,.058,0],[.392,.093,.055,.024],[.81,.153,.051,.04],
      [1.087,.156,.046,0],[1.204,.142,.041,-.023],[1.292,.094,.03,-.032],[1.319,.001,.001,-.042]],blade,24);
    surface(spin,cream,[[.945,.166,.056,.026],[1.02,.166,.056,.014]],blade,24);
    surface(spin,orange,[[1.092,.161,.052,-.002],[1.202,.151,.048,-.022],
      [1.294,.106,.034,-.032],[1.33,.002,.002,-.042]],blade,24)
  }
  surface(spin,cream,[[-.077,0,.275,.275],[.007,0,.284,.284],[.089,0,.265,.265]],axis);
  surface(spin,orange,[[.063,0,.276,.276],[.129,0,.271,.271],[.239,0,.221,.221],
    [.339,0,.116,.116],[.367,0,.003,.003]],axis);
  // Keep the propeller independent, then batch each solid colour once.
  function batch(part){
    part.updateWorldMatrix(true,true);
    const inverse=part.matrixWorld.clone().invert(), sets=new Map();
    part.traverse(o=>{
      if(!o.isMesh||o.material.vertexColors)return;
      if(!sets.has(o.material))sets.set(o.material,[]);
      sets.get(o.material).push(o)
    });
    for(const [mat,parts] of sets){
      if(parts.length<2)continue;
      const merged=new THREE.BufferGeometry(),indices=[],xyz=[],normals=[];
      for(const o of parts){
        const geometry=o.geometry.clone().applyMatrix4(inverse.clone().multiply(o.matrixWorld));
        const offset=xyz.length/3;
        xyz.push(...geometry.attributes.position.array);
        normals.push(...geometry.attributes.normal.array);
        for(const i of geometry.index.array)indices.push(i+offset);
        o.removeFromParent()
      }
      merged.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      merged.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
      merged.setIndex(indices);
      mesh(part,merged,mat)
    }
  }
  body.remove(spin);
  batch(body);
  batch(spin);
  body.add(spin);
  return {body,spin}
}
const root=group(scene),torso=group(root,0,1.23),neck=group(torso,0,.88);
const face=group(neck,0,.663);
const hip=group(root,0,1.25);
const grounding=shadow(scene,0,0,.2,2.2,.26,.34);


const cheeks=material(0xffffff,.82,0,{vertexColors:true});
const headGeometry=new THREE.SphereGeometry(1,112,80);
const positions=headGeometry.attributes.position,colors=[];
for(let i=0;i<positions.count;i++){
  let x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i);
  const cheek=bell(abs(x),.54,.28)*bell(y,-.27,.21)*sat(z*3);
  const sockets=bell(abs(x),.39,.28)*bell(y,-.014,.22)*sat(z*3);
  const chin=bell(y,-.71,.18);
  const tone=new THREE.Color(0xf3b28d).lerp(new THREE.Color(0xf26660),cheek*.85)
            .lerp(new THREE.Color(0xbd6951),sockets*.58+sat(y-.28)*.56);
  colors.push(...tone.toArray());
  positions.setXYZ(i,x*(.858+bell(y,-.25,.38)*.027-chin*.04),y*.861,z*.791+cheek*.04-sockets*.035+chin*.032)
}
headGeometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));headGeometry.computeVertexNormals();
mesh(face,headGeometry,cheeks);
oval(face,skinLight,0,-.223,.798,.103,.079,.115);
oval(face,skinLight,0,-.19,.766,.075,.092,.059);
for(const sign of [-1,1]){
  oval(face,skin,sign*.837,-.16,-.02,.134,.188,.113,-sign*.21);
  oval(face,rouge,sign*.873,-.154,.070,.069,.105,.041,-sign*.21);

  oval(face,gold,.864*sign,-.297,.074,.029);
  oval(face,darkSkin,sign*.055,-.262,.878,.018,.009,.011);
}
const eyeParts=[];
for(const sign of [-1,1]){
  const eye=group(face,sign*.341,-.063,.645);
  eye.rotation.y=sign*.345;
  oval(eye,sclera,0,0,0,.205,.17,.115);
  const gaze=group(eye,-sign*.037,.002,.04);
  oval(gaze,iris,0,0,.008,.118,.135,.079);
  oval(gaze,pupil,0,.009,.031,.089,.106,.056);
  oval(gaze,glint,-.039,.055,.083,.030,.030,.013);
  oval(gaze,glint,.033,.026,.088,.011);
  const rim=[];
  for(let i=0;i<=20;i++){
    const a=pi*i/20;
    rim.push([sign*.187*cos(a),.137*sin(a)+.013,.055+.008*sin(a)])
  }
  tube(eye,brows,rim,.014);
  lock(eye,brows,[[.142*sign,.099,.059],[.18*sign,.063,.052],[.211*sign,.073,.032]],.017,.83)
  const shut=tube(face,brows,[[.16*sign,-.065,.778],[.34*sign,-.008,.739],[.515*sign,-.07,.644]],.018);
  const brow=group(face,.36*sign,.24,.71);
  lock(brow,brows,[[-.17*sign,0,.05],[-.045*sign,.05,.01],[.084*sign,.05,-.055],[.195*sign,.018,-.123]],.038,.62);
  eyeParts.push({eye,gaze,shut,brow,sign});
  // Rounded, slightly trapezoidal frames and temples.
  const path=new THREE.Shape();
  path.moveTo(.078,.132);path.bezierCurveTo(.09,.204,.583,.196,.697,.155);
  path.bezierCurveTo(.757,.131,.729,-.159,.683,-.258);
  path.bezierCurveTo(.641,-.359,.24,-.357,.154,-.294);
  path.bezierCurveTo(.079,-.244,.062,.034,.078,.132);
  const points=path.getSpacedPoints(80).slice(0,-1).map(v=>[v.x*sign,v.y*1.14,.91-.245*v.x*v.x]);
  tube(face,frame,points,.0155,96,12,true);
  const sheen=material(0xbdceff,.16,.06,{transparent:true,opacity:.145,depthWrite:false});
  patch(face,sheen,16,6,(u,v)=>{
    const x=.144+.38*u+.054*v,y=.125-.014*u-.053*v;
    return [x*sign,y,.886-.245*x*x]
  }).material.side=THREE.DoubleSide;
  tube(face,frame,[[sign*.708,.095,.785],[sign*.793,.094,.706],[sign*.865,.045,.25],[sign*.85,-.036,0]],.018);
  oval(face,gold,.715*sign,.106,.811,.018,.012,.01);
}
tube(face,frame,[[-.08,.019,.909],[0,.045,.914],[.08,.019,.909]],.014);
const lips=group(face,0,-.419,.713);
lips.rotation.x=.44;
function smilePart(mat,fn,layer){
  return patch(lips,mat,40,6,(u,v)=>{
    const a=u*2-1;
    return [.218*a,.062*a*a+fn(a,v),layer-.038*a*a]
  })
}
smilePart(lip,(a,v)=>(.021-v*.171)*pow(1-a*a,.66),0);
smilePart(mouthMat,(a,v)=>-v*.12*pow(1-a*a,.72),.006);
smilePart(teeth,(a,v)=>-.043*v*(1-a*a),.012);
smilePart(tongue,(a,v)=>(-.119+.044*v*(1-a*a))*pow(1-a*a,.72),.011);
for(const obj of lips.children)obj.material.side=THREE.DoubleSide;
// The Iceland portrait: knit cap, gold frames and two braids.
const wool=material(0x253e68,.92),ribbing=material(0x2c4570,.91),stitch=material(0x1c3154,.89);
const sand=material(0xe7d7b6,.82), shell=material(0xf4e6cb,.88),sewn=material(0xbea98c,.83);
const ink=material(0x142639,.68),camBlack=material(0x191d26,.46),metal=material(0x474e57,.26,.42);
const teal=material(0x115566,.84),russet=material(0xb44321,.82),toffee=material(0x8e4c2c,.66);
const cap=group(face,0,-.005,-.061);
cap.rotation.z=.043;
function knit(color,profile,grooves,depth){
  const c=new THREE.CatmullRomCurve3(profile.map(([y,r])=>V(r,y,0)),false,'catmullrom',.42);
  color.side=THREE.DoubleSide;
  patch(cap,color,grooves*4,profile.length*4,(u,v)=>{
    const p=c.getPoint(v),phi=tau*u;
    const grain=cos(phi*grooves+.55*v)*depth*p.x;
    return [sin(phi)*(p.x+grain),p.y+.125*cos(phi)*(1-v)**.65,cos(phi)*(p.x+grain)*.995];
  });
}
knit(wool,[[.23,.95],[.5,.995],[.829,.89],[1.015,.714],[1.169,.39],[1.22,.127],[1.216,0]],80,.0058);
knit(ribbing,[[.212,.882],[.17,1],[.205,1.052],[.411,1.05],[.55,1.009],[.568,.929]],64,.012);
const label=group(cap,.079,.46,1.042);
label.rotation.x=-.18;
function box(parent,mat,x,y,z,a,b,c,edge=.012){
 return mesh(parent,new THREE.RoundedBoxGeometry(a,b,c,3,edge),mat,x,y,z)
}
box(label,ink,0,0,0,.299,.094,.025);
box(label,white,-.062,0,.015,.122,.043,.016,.003);
box(label,red,.062,0,.015,.122,.043,.016,.003);
const braids=[];
for(const s of [-1,1]){
  lock(face,espresso,[[.766*s,.433,.53],[.828*s,.235,.397],[.86*s,-.118,.277],[.736*s,-.517,.182]],.114,.72);
  const braid=group(face,s*.791,-.268,.054);
  braids.push(braid);
  for(let j=0;j<3;j++){
    const pts=Array.from({length:46},(_,i)=>{
      const t=i/45,a=2*pi*(t*3.1+j/3),r=.072-t*.032;
      return [s*(.071*sin(t*pi)-.21*t*t)+r*cos(a),-1.28*t,.436*t+r*sin(a)]
    });
    tube(braid,j===2?mocha:espresso,pts,.064,60,8)
  }
  oval(braid,russet,-s*.22,-1.285,.435,.101,.063,.095);
  lock(braid,toffee,[[-s*.22,-1.31,.435],[-s*.208,-1.468,.468],[-s*.235,-1.651,.494]],.111,.78,.24);
}
// Padded parka and collar
loft(torso,shell,[[-.28,0,0],[-.263,.469,.327],[-.146,.524,.363],[.014,.488,.366],[.126,.497,.332],[.544,.479,.324],[.72,.532,.297],[.841,.449,.27],[.912,.342,.229],[.98,.14,.13]]);
oval(torso,sand,0,.767,-.171,.634,.331,.378);
tube(torso,sewn,[[0,-.234,.338],[0,-.01,.37],[0,.429,.338],[0,.74,.29]],.022);
tube(torso,ink,[[0,-.223,.355],[0,-.012,.39],[0,.431,.359],[0,.75,.315]],.009);
for(const s of [-1,1]){
  oval(torso,sand,.373*s,.717,.18,.164,.266,.089,-s*.63);
  tube(torso,sewn,[[s*.22,-.161,.33],[s*.298,-.068,.297],[s*.39,.045,.226]],.014);
  oval(torso,ink,s*.329,.644,.252,.019);
}
for(let j=0;j<3;j++)oval(torso,metal,.053,-.143+.14*j,.363,.0155,.0155,.012);
// Woven tartan colour comes from intersecting bands on the surface.
const swatch=material(0xffffff,.94,0,{vertexColors:true,side:THREE.DoubleSide});
function plaid(o,fx,fy){
 const geom=o.geometry,colors=[];
 const a=geom.attributes.position;
 for(let i=0;i<a.count;i++){
  const q=fx(i,a),r=fy(i,a);
  const colorAt=k=>{const f=k-Math.floor(k);return new THREE.Color(f<.09?0xe29b36:f<.21?0xab3824:f<.235?0xf4b449:f<.4?0x392739:f<.53?0x134053:f<.854?0x146075:0x183450)};
  const c=colorAt(q).lerp(colorAt(r),.49).multiplyScalar(.92+.082*cos(i*2.51));
  colors.push(...c.toArray())
 }
 geom.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
}
const scarf=group(torso,0,.873,.109);scarf.rotation.z=-.083;
const wrap=patch(scarf,swatch,224,55,(u,v)=>{
 const a=u*tau,r=.504+.122*pow(sin(v*pi),.39)+.015*sin(v*tau*1.7+u*3);
 return [sin(a)*r,.376*(v-.48)+.038*sin(3*a),cos(a)*r*.83]
});
plaid(wrap,i=>i%225/225*6.8+.42,i=>Math.floor(i/225)/69+.05);
const endScarf=group(scarf,-.275,-.113,.437);
const tail=patch(endScarf,swatch,40,96,(u,v)=>[(u-.5)*.252-.088*sin(v*3),-.681*v,.035*sin(u*9+v*2)+.03*v]);
plaid(tail,i=>i%41/48,i=>Math.floor(i/41)/49);
for(let j=0;j<8;j++)tube(endScarf,[teal,russet,ink][j%3],[[(j-4)*.031,-.661,.03],[(j-4)*.033,-.729,.021],[(j-4)*.037,-.796+.026*sin(j),.039]],.011,6,6);
const device=group(torso,.077,.265,.476);
for(const s of [-1,1]){
 tube(torso,camBlack,[[s*.399,.897,-.105],[s*.451,.715,.213],[s*.388,.547,.375],[s*.275+.074,.322,.485]],.026)
}
box(device,camBlack,0,0,0,.653,.377,.196,.046);
box(device,ink,-.223,0,.076,.19,.375,.158,.043);
box(device,metal,.034,.195,-.013,.222,.073,.122);
function disc(par,mat,x,y,z,r,d){
 const a=mesh(par,new THREE.CylinderGeometry(r,r,d,44),mat,x,y,z);a.rotation.x=pi/2;return a
}
disc(device,metal,.047,0,.125,.18,.082);disc(device,camBlack,.047,0,.186,.159,.094);
disc(device,metal,.047,0,.242,.133,.024);disc(device,ink,.047,0,.259,.117,.017);
oval(device,material(0x162249,.19,.4),.047,0,.275,.102,.102,.026);
oval(device,flat(0xbfe6ff),.02,.033,.302,.016,.012,.008);
oval(device,red,.244,.128,.106,.016);
loft(hip,denim,[[-.278,.06,.08],[-.222,.413,.235],[-.121,.457,.29],[.077,.403,.26],[.161,.359,.249],[.169,.032,.04]]);
oval(hip,gold,0,.104,.26,.027,.027,.013);
const shoes=[];
for(const side of [-1,1]){
  const leg=group(root);
  const rings=26, slices=22;
  const pants=patch(leg,denim,slices,rings,()=>[0,0,0]);
  pants.frustumCulled=false;
  const contact=shadow(scene,0,0,.52,.97,.115,.48);
  const shoe=group(leg);
  oval(shoe,sole,0,-.044,.075,.234,.073,.351);
  oval(shoe,white,0,.02,.056,.222,.121,.341);
  oval(shoe,red,0,.068,.037,.22,.117,.284);
  for(let j=0;j<3;j++)tube(shoe,white,[[-.098,.16-.022*j,.144+j*.048],[0,.176-.022*j,.16+j*.048],[.098,.16-.022*j,.144+j*.048]],.014);
  shoe.rotation.y=.23*side;
  shoes.push({leg,shoe,side,contact,pants,rings,slices})
}
const hands=[],palms=[];
function link(parent,mat,r){
  const o=mesh(parent,new THREE.CapsuleGeometry(r,1,8,24),mat);
  return (a,b)=>{
    const delta=b.clone().sub(a);
    o.position.copy(a).lerp(b,.5);
    o.quaternion.setFromUnitVectors(V(0,1,0),delta.clone().normalize());
    o.scale.y=delta.length()/(1+.42*r)
  }
}
for(const s of [-1,1]){

  const upper=link(torso,shell,.179),lower=link(torso,shell,.159),sleeve=link(torso,sand,.16);
  const joint=oval(torso,shell,0,0,0,.172,.174,.172);
  const hand=group(torso);
  oval(hand,skinLight,0,.065,0,.128,.153,.08);
  const fingers=[];
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.061*s,h=[.15,.174,.16,.119][i];
    const base=group(hand,x,.154-abs(x)*.28,0);
    const tip=group(base,0,h*.55,0);
    mesh(base,new THREE.CapsuleGeometry(.036,h*.55,4,12),skinLight,0,h*.275,0);
    mesh(tip,new THREE.CapsuleGeometry(.035,h*.45,4,12),skinLight,0,h*.225,0);
    fingers.push({base,tip});
  }
  const thumb=oval(hand,skinLight,-s*.125,.071,.025,.055,.109,.055,s*.72);
  palms.push(hand);
  const shoulder=V(s*.426,.694,.006);
  hands.push((e,w,rx,ry,rz,curl,palmSize)=>{
    joint.position.copy(e);upper(shoulder,e);lower(e,e.clone().lerp(w,.756));sleeve(e.clone().lerp(w,.742),e.clone().lerp(w,.907));
    hand.scale.setScalar(palmSize*1.095);hand.position.copy(w);hand.rotation.set(rx,ry,rz,'ZXY');
    fingers.forEach(({base,tip},i)=>{
      const bend=curl*(.82+i*.1);
      base.rotation.x=.72*bend;
      tip.rotation.x=.94*bend;
      base.rotation.z=-base.position.x*(2.63-1.58*curl);
    });
    thumb.position.set(s*(-.125+.046*curl),.071+.028*curl,.025+.054*curl);
    thumb.rotation.z=s*(.72-.8*curl);
  })
}
// Solve the thigh and calf from a planted shoe. Shape one continuous denim
// surface along the joint line so the knee still reads through loose jeans.

function placeLeg(l,top,ankle,direction,pitch,yaw,load){
  const {shoe,contact,pants,rings,slices}=l;
  const line=ankle.clone().sub(top),length=line.length();
  line.normalize();
  const forward=V(sin(direction),0,cos(direction));
  const bend=forward.addScaledVector(line,-forward.dot(line)).normalize();
  // Soften the last few degrees of extension instead of snapping the knee straight.
  const bendSquared=.585**2-.25*length**2;
  const kneeOffset=sqrt((bendSquared+Math.hypot(bendSquared,.014))*.5);
  const knee=top.clone().lerp(ankle,.5).addScaledVector(bend,kneeOffset);
  const pos=pants.geometry.attributes.position;
  const q=V();
  // Round the bend using two short quadratic spans.
  const thigh=top.clone().lerp(knee,.72),calf=knee.clone().lerp(ankle,.28);
  function point(v){
    if(v<.36)return top.clone().lerp(thigh,v/.36);
    if(v>.64)return calf.clone().lerp(ankle,(v-.64)/.36);
    const f=(v-.36)/.28;
    return thigh.clone().lerp(knee,f).lerp(knee.clone().lerp(calf,f),f);
  }
  const lateral=V(cos(direction),0,-sin(direction));
  for(let i=0;i<=rings;i++){
    const v=i/rings, t=.946-v*1.022,pt=point(t);
    const tangent=point(t-.01).sub(point(t+.01)).normalize();
    const depth=lateral.clone().cross(tangent).normalize(),right=tangent.clone().cross(depth);
    const radius=.203+.025*v+.018*bell(v,.045,.065)+.012*bell(v,.172,.055)-.105*step(v,.91,1);
    for(let j=0;j<=slices;j++){
      const a=j/slices*tau;
      q.copy(pt).addScaledVector(right,radius*sin(a)).addScaledVector(depth,radius*.975*cos(a));
      pos.setXYZ(i*(slices+1)+j,q.x,q.y,q.z);
    }
  }
  pos.needsUpdate=true;
  pants.geometry.computeVertexNormals();
  shoe.position.copy(ankle);
  shoe.rotation.set(pitch,yaw,0,'YXZ');
  contact.position.copy(ankle).multiplyScalar(root.scale.x).add(root.position);
  contact.position.x+=sin(yaw)*.095;
  contact.position.y=.003;
  contact.material.opacity=.12+.34*load;
  contact.rotation.x=-pi/2;contact.scale.set(.96,.994,1)
}
// Small clouds, a snowfield and an airplane at the start of the trip.
const craft=makeAirplane(scene);
const airframe=craft.body;
const cloudMat=material(0xf8fbff,.98);
const clouds=[];
for(let i=0;i<5;i++){
  const cloud=group(scene);
  for(const [x,y,r] of [[-.96,-.16,.53],[-.56,.08,.59],[.02,.23,.79],[.61,.02,.52],[1.02,-.13,.44],[.04,-.13,.73]]){
    oval(cloud,cloudMat,x,y,-.07*cos(x),r*1.19,r*.77,r)
  }
  clouds.push(cloud);
}
const fieldShadow=shadow(scene,0,0,0,9.3,6.4,.105);
const underPlane=shadow(scene,0,0,0,5.6,3.4,.215);
const tracks=[-1,1,0].map(()=>shadow(scene,0,0,0,1.47,1.69,.72));
for(const a of [fieldShadow,underPlane,grounding,...tracks])a.rotation.x=-pi/2;
const grip=group(scene);
const handle=material(0xf98a1b,.37,.2), brass=material(0xfac378,.25,.54);
mesh(grip,new THREE.TorusGeometry(1,.197,18,60),handle);
mesh(grip,new THREE.TorusGeometry(.922,.09,12,52),brass,0,0,-.076);
const caseGroup=group(scene);
const orangeHide=material(0xe57737,.59),piping=material(0xffb963,.55),leather=material(0x813824,.62);
box(caseGroup,orangeHide,0,.699,0,1.89,1.383,.726,.153);
box(caseGroup,piping,0,.699,.352,1.762,1.27,.072,.039);
box(caseGroup,orangeHide,0,.699,.38,1.703,1.215,.055,.032);
for(const d of [-1,1]){
  box(caseGroup,leather,d*.583,.70,.025,.133,1.408,.805,.052);
  box(caseGroup,brass,d*.583,.899,.44,.164,.217,.051,.031);
  box(caseGroup,leather,d*.583,.92,.469,.108,.122,.025,.016);
  oval(caseGroup,brass,d*.583,.87,.491,.022);
  box(caseGroup,brass,d*.248,1.388,0,.129,.089,.166);
}
tube(caseGroup,leather,[[-.244,1.38,0],[-.221,1.537,0],[-.119,1.564,0],[.18,1.564,0],[.239,1.504,0],[.249,1.38,0]],.049);
disc(caseGroup,white,-.199,.51,.421,.199,.028);
disc(caseGroup,teal,-.199,.51,.443,.167,.019);
disc(caseGroup,butter,-.162,.551,.456,.055,.013);
const stamp=box(caseGroup,white,.175,.884,.43,.394,.275,.031,.018);
stamp.rotation.z=-.179;
const mailMark=box(caseGroup,material(0x2856b4),.176,.885,.449,.34,.214,.022,.01);
mailMark.rotation.z=-.179;
tube(caseGroup,white,[[.019,.989,.468],[.18,.851,.468],[.33,.933,.468]],.012);
const caseShadow=shadow(scene,0,0,0,3.02,1.59,.396);
caseShadow.rotation.x=-pi/2;
const stem=mesh(grip,new THREE.CylinderGeometry(.184,.24,.45,22),brass,0,1.235,0);
oval(grip,ink,0,1.47,0,.176,.075,.168);
const shade=curtain.querySelector('.shade'),pipe=curtain.querySelector('.piping'),sew=curtain.querySelector('.seam');
const cords=curtain.querySelectorAll('.cord-shadow,.cord,.fibres'),eyelet=curtain.querySelector('.eyelet'),air=curtain.querySelector('.air');
const D=12,camY=2.73;
let W,H,aspect,F,U,horizon,small,hookRadius;
const refFrame=V(),palmAnchor=V(),delta=V();
const pulse=(t,a,b,c,d)=>step(t,a,b)-step(t,c,d);
function resize(){
  W=curtain.clientWidth;H=curtain.clientHeight;if(!W||!H)return;
  aspect=W/H;small=aspect<.94;
  U=Math.max(8.84,aspect*7.52); F=U/aspect;
  horizon=small?.472:.449;
  hookRadius=Math.min(H*.039,W*.049);
  renderer.setPixelRatio(Math.min(2,devicePixelRatio,2380/W,2120/H));
  renderer.setSize(W,H,false);
  camera.position.set(0,camY,D);
  camera.aspect=aspect;camera.fov=360/pi*Math.atan(.5*F/D);
  camera.setViewOffset(W,H,0,H*(.5-horizon),W,H);
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  planFootsteps();
}
function atScreen(x,y,z,out){
 const k=(D-z)/D;
 return out.set((x-.5)*U*k,camY+(horizon-y)*F*k,z)
}
function sky(t,advance){
 const retreat=step(t,2.48,4.14);
 const scale=(small?1.046:1.155)*(1-.188*retreat);
 caseGroup.rotation.y=-.29;
 caseGroup.position.set(.495-3.8*retreat,0,1.864-1.96*retreat);
 caseGroup.scale.setScalar((small?.895:1.052)*(1-.18*retreat));
 caseShadow.position.copy(caseGroup.position);
 airframe.scale.setScalar(scale);
 airframe.rotation.y=-.841-.088*retreat;
 airframe.position.set((small?-.719:-1.047)-2.66*retreat,0,-.79-1.12*retreat);
 craft.spin.rotation.z=1.13-1.7*t-.22*sin(t*2.1);
 airframe.updateMatrixWorld(true);
 fieldShadow.position.copy(airframe.position);
 underPlane.position.copy(airframe.position).add(V(.35,0,.34));
 underPlane.scale.set(5.5*scale,3.6*scale,1);
 tracks.forEach((s,i)=>{
   const sign=[-1,1,0][i]; s.position.set(1.03*sign,0,sign?.74:-2.29).applyMatrix4(airframe.matrixWorld);
   s.scale.set(sign?1.18:.66,sign?1.42:.68,1)
 });
 const cloudMap=small?[[.08,.225,.73],[.834,.141,.43],[.948,.375,.576],[-.08,.399,.58],[.445,.295,.241]]:
   [[.085,.164,1.011],[.63,.126,.495],[1.023,.306,1.264],[.206,.364,.401],[.737,.387,.251]];
 clouds.forEach((o,i)=>{
   const [x,y,r]=cloudMap[i],z=-7-i;
   atScreen(x+.004*t+.015*sin(t*.6+i)-advance*.028,y+.007*sin(t*.94+i),z,o.position);
   o.rotation.y=.25*sin(i);o.scale.setScalar(r*(D-z)/D);
 });
}
const eyeletX = .892;
function moveEdge(t,x,grab){
  const tension=pulse(t,5.91,6.44,6.54,7.28);
  const flick=bell(t,6.344,.12);
  const pull=step(t,5.91,6.77);
  // The cloth is pinned to the eyelet. Its left edge follows the tug 300 ms later.
  function edge(u){
    const reach = Math.min(u / eyeletX, 1) ** 2;
    const delayedTime = t - .30 * (1 - reach);
    const drop = 1.07 * step(delayedTime, 5.91, 7.07);
    const fold = .10 * reach + .065 * bell(u, eyeletX, .106);
    const ripple = .008 * sin(16*u - 6*t) + .004 * sin(32*u + 3*t);
    return H * (drop + tension * (fold + reach * ripple) - .0023);
  }
  const top=Math.max(0,edge(0)-1);
  const eyeY=edge(eyeletX)+12*pull;
  cloth.style.setProperty('--tug',String(tension*.88));
  air.style.transform='translate3d(0,'+top+'px,0)';
  if(t>5.91){
    cloth.style.setProperty('--eye-y',eyeY+'px');
    const pts=Array.from({length:79},(_,k)=>[k/78*W,edge(k/78)]);
    const path=offset=>'M'+pts.map(([x,y])=>x.toFixed(2)+','+(y+offset).toFixed(2)).join('L');
    cloth.style.clipPath='polygon('+pts.map(([x,y])=>x.toFixed(1)+'px '+y.toFixed(1)+'px').join(',')+',100% 130%,0 130%)';
    pipe.setAttribute('d',path(1));sew.setAttribute('d',path(8));shade.setAttribute('d',path(-1));
  }else{
    cloth.style.clipPath='none';
    for(const p of [pipe,sew,shade])p.removeAttribute('d')
  }
  eyelet.setAttribute('transform','translate('+(eyeletX*W)+' '+(eyeY-11*(1-pull))+')');
  const y=eyeY/H+(small?.342:.344)-.083*tension+.013*flick-.031*bell(t,5.864,.084);
  const ringX=x*W;
  const endY=H*y-hookRadius*1.46;
  const drag=(1-grab)*5*sin(3.41*t);
  const cord='M'+(eyeletX*W)+' '+eyeY+' Q'+(eyeletX*W+drag)+' '+(eyeY*.65+endY*.35)+' '+ringX+' '+endY;
  for(const p of cords)p.setAttribute('d',cord);
  return {y:y-top/H,top}
}
// A curved path from behind the wing, past the tip and into the lens.
const path=new THREE.CatmullRomCurve3([V(1.381,0,-3.25),V(2.333,0,-2.76),V(2.882,0,-1.58),V(3.00,0,.072),V(2.682,0,1.98),V(1.96,0,3.345),V(.815,0,5.64),V(.095,0,7.22)]);
function track(u){
 const pt=path.getPointAt(sat(u));
 pt.z+=step(u,.65,1)*(D*(1-1/Math.min(F*.274,U*.211))-7.22);
 if(small)pt.x*=.885;
 return pt;
}
const trotStart=1.245,arrived=3.97,stepCount=11;
const footprints=[];

// Keep a steady cadence. Acceleration changes the stride length, not the beat.
function strideAt(u){
  const ease=.198;
  const distance=(u<ease?.5*u*u/ease:u>1-ease?1-ease-.5*(1-u)**2/ease:u-.5*ease)/(1-ease);
  const pos=track(distance),tangent=path.getTangentAt(distance);
  const yaw=Math.atan2(tangent.x,tangent.z)*pulse(u,0,.226,.72,1);
  pos.x+=.262*step(lerp(trotStart,arrived,u),trotStart,1.72)*(1-step(u,.2,.456));
  return {pos,yaw,size:.867+.133*smooth(u)};
}

// Centre each planted foot under the passing hip, including on the turn.
function planFootsteps(){
  for(let i=0;i<stepCount;i++){
    const u=i===0?0:i===stepCount-1?1:(i+.5)/stepCount;
    footprints[i]=strideAt(u);
  }
}

function footPosition(side,index){
  const {pos,yaw,size}=footprints[Math.max(0,Math.min(stepCount-1,index))];
  const spread=side*.251*size;
  return V(pos.x+spread*cos(yaw),0,pos.z-spread*sin(yaw));
}

function draw(t){
  const u=sat((t-trotStart)/(arrived-trotStart));
  const approach=smooth(u),wave=pulse(t,3.676,4.044,4.823,5.214);
  const stretch=step(t,5.035,5.785),pull=step(t,5.876,6.379),grasp=step(t,5.635,5.905);
  const gripX=eyeletX+.012*sin(t*2.98)*(1-grasp)-.026*grasp-.079*pull;
  const edge=moveEdge(t,gripX,grasp);
  const peek=pulse(t,.112,.732,1.177,1.704);
  const leanIn=step(t,.118,.773)*(1-step(t,1.31,1.83));
  const nodDown=bell(t,1.348,.162);
  const phase=u*stepCount,cycle=phase*pi;
  const speed=pulse(u,.02,.214,.79,.988);
  const bump=cos(cycle+.2)**2*speed,sway=cos(cycle)*speed;
  const weight=-sin(cycle)*speed;
  const landing=bell(t,3.858,.102)-.528*bell(t,4.054,.117);
  const turn=step(t,4.867,5.354);
  const handBeat=(t-4.032)*14.11+.37*sin(6.58*t);
  const hello=wave*sin(handBeat),after=wave*sin(handBeat-.704);

  sky(t,approach);
  const {pos,yaw,size}=strideAt(u);
  const base=pos.clone();
  pos.x+=-1.218*(1-step(t,.129,.792))+.035*weight+(small?.042:-.092)*wave+.318*turn;
  pos.y+=.047*bump-.084*speed-.16*nodDown-.097*landing+.011*sin(3.47*t)-.758*(1-step(t,.102,.65))+.203*peek;
  pos.z+=.175*bell(t,4.019,.165)+.062*wave-1.312*step(t,4.93,5.738);
  root.scale.setScalar(size);root.position.copy(pos);
  const turnBody=yaw*.733+.14*turn-.06*pull;
  hip.rotation.set(0,turnBody+.145*sway,.045*weight);
  torso.rotation.set(.15*speed+.042*wave-.307*pull,turnBody-.105*sway,-.764*peek-.031*weight+.117*wave-.088*stretch-.24*pull,'ZXY');
  neck.rotation.set(.094*nodDown-.14*speed+.1*landing-.269*turn+.321*pull+.025*sin(3*t),-.49*turnBody-.414*peek+.354*turn-.195*pull+.036*hello,.187*peek+.026*sway+.089*wave+.129*stretch-.145*pull,'ZXY');
  const grin=.53+.43*peek+.266*speed+.56*wave+.325*stretch;
  lips.scale.set(.9+.114*grin,grin,1);
  for(const {sign,eye,gaze,shut,brow} of eyeParts){
    const blink=Math.max(...[1.19,2.597,3.868,5.935].map(c=>bell(t,c,.063)),sign===1?bell(t,4.554,.104):0);
    eye.visible=blink<.83;shut.visible=!eye.visible;eye.scale.y=1-.957*blink;
    gaze.position.x=-.033*sign-.023*peek-.028*yaw+.051*turn-.016*pull;
    gaze.position.y=.028*turn-.025*pull+.006*sin(t*3);
    brow.position.y=.23+.014*peek+.029*wave+.037*turn-.042*blink;
    brow.rotation.z=sign*(.04+.053*wave)
  }
  for(const [i,b] of braids.entries()){
    const s=i*2-1;
    b.rotation.z=s*(.064+.064*bump+.023*sin(4*t))+.123*sway+.038*after+.14*pull;
    b.rotation.x=.136*speed*sin(cycle-.841)+.087*after-.126*pull;
  }
  device.rotation.z=-.1+.123*sway+.055*after;
  device.rotation.x=-.135*bump+.048*sin(cycle-.7)*speed;
  device.position.y=.277+.061*bump;
  endScarf.rotation.z=-.212+.179*speed*sin(cycle-.723)+.057*after;
  for(const l of shoes){
    const s=l.side;
    const first=s>0?1:0;
    const last=first+2*Math.floor((phase-first-.5)/2);
    // Roll off the toe just before the other heel lands.
    const f=sat((phase-last-.81)/1.38);
    const placement=footPosition(s,last).lerp(footPosition(s,last+2),smooth(f));
    const offset=placement.sub(base).multiplyScalar(1/size);
    const swingY=sin(f*pi)**2*speed;
    const theta=turnBody+.14*s;
    const jump=step(t,5.12,5.78);
    const ankle=V(
      offset.x-.035*weight/size+.173*jump,
      .116+(.29+.1*cos(f*pi))*swingY+(.084*speed-.047*bump)/size+.14*nodDown+(s<0?.36:.14)*jump,
      offset.z-(s<0?.45:.215)*jump
    );
    const top=V(.208*s*cos(hip.rotation.y),1.179,-.208*s*sin(hip.rotation.y));
    placeLeg(l,top,ankle,theta,.415*jump+swingY*(.26+.66*cos(f*pi)),theta,1-swingY);
    l.contact.material.opacity*=1-stretch;
  }
  const waveLift=pulse(t,3.435,3.947,4.872,5.31);
  const waveElbow=pulse(t,3.395,3.875,4.835,5.27);
  const wavePalm=pulse(t,3.49,3.986,4.921,5.365);
  const reachElbow=step(t,4.988,5.72);
  const reachPalm=step(t,5.09,5.785);
  for(const s of [-1,1]){
    // The shoulder leads the pendulum. The forearm and relaxed wrist follow.
    const swing=delay=>s*speed*cos(cycle-delay);
    const upperAngle=-.16+.75*swing(.08)+.042*sin(3.47*t);
    const lowerAngle=.49+.77*speed+.75*swing(.42);
    const elbow=V(s*(.634+.042*speed),.694-.42*cos(upperAngle),.006+.42*sin(upperAngle));
    const wrist=elbow.clone().add(V(-s*(.044+.064*swing(.42)),-.48*cos(lowerAngle),.48*sin(lowerAngle)));
    let rx=.38+.85*speed+.73*swing(.69);
    let ry=s*(1.15+.19*speed+.09*swing(.62));
    let rz=-s*(pi+.09+.13*swing(.54));
    let curl=.44+.39*speed+.086*swing(.86)+.032*sin(3.47*t);
    let palm=1;
    if(s<0){
      const sweep=wave*sin(handBeat+.45);
      elbow.lerp(V(-.91-.044*sweep,.802+.044*sweep,.269),waveElbow);
      wrist.lerp(V(-1.226-.118*hello,1.38-.056*hello,.96+.066*sweep),waveLift);
      rz=lerp(rz,.16+.48*after,wavePalm);
      rx=lerp(rx,-.055+.13*hello,wavePalm);
      ry=lerp(ry,-.046+.21*after,wavePalm);
      curl=lerp(curl,.068+.046*after,wavePalm);
      palm+=wave*.164;
      elbow.x-=.22*sin(waveElbow*pi);wrist.x-=.34*sin(waveLift*pi);
      wrist.x-=.272*stretch;wrist.y+=.177*stretch;
    }else{
      elbow.lerp(V(.95,.845-.183*pull,.108),reachElbow);
      wrist.lerp(V(1.286,1.593-.412*pull,.47),stretch);
      elbow.x+=.281*sin(reachElbow*pi);wrist.x+=.639*sin(stretch*pi);
      rx=lerp(rx,.098,reachPalm)+.42*grasp;ry=lerp(ry,-.173,reachPalm);
      rz=lerp(rz,-.41-.206*pull,reachPalm);
      curl=lerp(curl,.1,reachPalm)+1.16*grasp;
    }
    wrist.z+=.113*leanIn;
    hands[s===1?1:0](elbow,wrist,rx,ry,rz,curl,palm);
  }
  // Match the grasp to the 3D ring at the precise projected fingertip.
  root.updateMatrixWorld(true);
  palmAnchor.set(0,.131,.015).applyMatrix4(palms[1].matrixWorld);
  const gripZ=palmAnchor.z-.048;
  const grow=step(t,5.124,5.689);
  atScreen(gripX-.75*hookRadius/W,edge.y+.38*hookRadius/H,gripZ,refFrame);
  delta.copy(refFrame).sub(palmAnchor);
  root.position.addScaledVector(delta,grow);
  const radius=hookRadius/W*U*(D-gripZ)/D;
  grip.scale.setScalar(radius);
  atScreen(gripX,edge.y,gripZ,grip.position);
  grip.rotation.y=.089*sin(t*2.98)+.189*pull;
  grounding.position.copy(root.position);grounding.position.y=.003;
  grounding.material.opacity=(.283-.084*bump)*(1-stretch);
  const pop=pulse(t,4.09,4.312,4.809,5.066);
  bubble.style.opacity=String(sat(pop*1.7));
  bubble.style.transform='translate3d('+W*(small?.665:.703)+'px,'+(H*(small?.223:.154)+5*sin(4*t))+'px,0) rotate(9deg) scale('+(pop+.085*bell(t,4.314,.082))+')';
  skip.style.opacity=String(1-step(t,5.862,6.285));
  skip.style.pointerEvents=t<6.285?'auto':'none';
  renderer.render(scene,camera);
}

function dispose() {
  scene.traverse(object => {
    object.geometry?.dispose();
    object.material?.dispose();
  });
  fuzz.dispose();
  renderer.dispose();
  renderer.forceContextLoss();
}
return { resize, draw, dispose };
};
