(()=>{
const pi=Math.PI,tau=pi*2,rad=pi/180,{cos,sin}=Math;
const forest='#213d16',fern='#457d26',leaf='#90b460',mint='#e7d844',white='#ffffff',grass='#457d26';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let c;
function group(x,y,a,s,fn){
 c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()
}
function paint(p,color,stroke,width=2){
 if(color){c.fillStyle=color;c.fill(p)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
function rect(x,y,w,h,r,...args){const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,...args)}
function dot(x,y,r,...args){const p=new Path2D();p.arc(x,y,r,0,tau);paint(p,...args)}
function path(d,...args){paint(new Path2D(d),...args)}
function text(str,x,y,size,color){
 c.font='800 '+size+'px M,Tajawal,sans-serif';c.fillStyle=color;c.textAlign='center';c.fillText(str,x,y)
}
function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');dot(x,y,r,g)
}
function plane(x,y,a,s){
 group(x,y,a,s,()=>{
  path('M-32 -21L38 0L-31 22L-17 0Z',white,forest,1.5);
  path('M-17 0L38 0L-13 10L-17 19Z',leaf,forest,1.2)
 })
}
function twinkle(x,y,size){
 group(x,y,0,size,()=>path('M0 -1Q.08 -.09 .8 0Q.08 .09 0 1Q-.08 .09 -.8 0Q-.08 -.09 0 -1',grass))
}
// Sample land once so rotation only projects the visible dots.
const land=[],flat=new Path2D();
for(const ring of coast){
 ring.forEach(([x,y],i)=>i?flat.lineTo(x,-y):flat.moveTo(x,-y));flat.closePath()
}
const sample=document.createElement('canvas').getContext('2d');
for(let lat=-65;lat<=83;lat+=1.65){
 const a=lat*rad;
 for(let lon=-180;lon<180;lon+=1.65/cos(a)){
  if(sample.isPointInPath(flat,lon,-lat)){
   land.push([sin(lon*rad)*cos(a),cos(lon*rad)*cos(a),sin(a),lon,lat])
  }
 }
}
const destinations=[[-74,41],[139,36],[-46,-23],[2,49],[103,1],[18,-34],[77,29],[-.1,51],[151,-34]];
function route(A,B,bend,k,air){
 const [x,y]=A,[u,v]=B,m=(x+u)/2,n=(y+v)/2-bend;
 const line=new Path2D();line.moveTo(x,y);line.quadraticCurveTo(m,n,u,v);
 paint(line,null,'#ffffff7a',1.55);
 const point=q=>[x+(u-x)*q,y+(v-y)*q-2*bend*q*(1-q)];
 const [a,b]=point(k);
 const trail=new Path2D();trail.moveTo(...point(Math.max(0,k-.15)));
 for(let j=0;j<=10;j++)trail.lineTo(...point(Math.max(0,k-.15+j*.015)));
 paint(trail,null,white,2.6);dot(u,v,4,white);dot(u,v,9,null,'#e7d84470',1);
 if(air)plane(a,b,Math.atan2(v-y-2*bend*(1-2*k),u-x),.48);
 else{glow(a,b,15,'#e7d844a0');dot(a,b,4,white)}
}
const jar=pickleScene($('#globe')),making=pickleScene($('#make'));
// Retain the projected sphere. Routes, markers and orbit are separate layers.
const surface=document.createElement('canvas');
surface.width=surface.height=920;
let cachedAngle;
function globe(t,dispatch=false){
 let hub;
 const R=214,angle=dispatch?(14+42*sin(t*.16))*rad:14*rad,ca=cos(angle),sa=sin(angle),tilt=.4;
 const project=(lon,lat)=>{
  let x=sin(lon*rad-angle)*cos(lat*rad),y=sin(lat*rad),z=cos(lon*rad-angle)*cos(lat*rad);
  return [x*R,(z*sin(tilt)-y*cos(tilt))*R,z*cos(tilt)+y*sin(tilt)]
 };
 group(317,289,0,1,()=>{
  if(angle!==cachedAngle){
  cachedAngle=angle;
  const screen=c;
  c=surface.getContext('2d');c.setTransform(1.5,0,0,1.5,460,460);c.clearRect(-307,-307,614,614);
  glow(0,0,305,'#c5b61d33');
  const sea=c.createRadialGradient(-85,-115,12,0,0,R);
  sea.addColorStop(0,'#6c9f3a');sea.addColorStop(.75,'#36651e');sea.addColorStop(.97,'#203e12');sea.addColorStop(1,'#86a350');
  dot(0,0,R,sea,'#fff4c1',1.6);
  const grid=new Path2D();
  for(let i=-180;i<180;i+=15){
   for(let meridian=0;meridian<2;meridian++){
    if(!meridian&&Math.abs(i)>=90)continue;
    let move=true;
    const extent=meridian?90:180;
    for(let j=-extent;j<=extent;j+=4){
     const [x,y,z]=meridian?project(i,j):project(j,i);
     if(z<=0){move=true;continue}
     if(move)grid.moveTo(x,y);else grid.lineTo(x,y);
     move=false
    }
   }
  }
  paint(grid,null,'#ffe5a138',.9);
  c.fillStyle='#e6dc64';
  for(const [a,b,y] of land){
   const z=a*sa+b*ca,d=z*cos(tilt)+y*sin(tilt);
   if(d<0)continue;
   const x=(a*ca-b*sa)*R,v=(z*sin(tilt)-y*cos(tilt))*R,r=1+2.8*d;
   c.fillRect(x-r/2,v-r/2,r,r)
  }
  c=screen
  }
  c.drawImage(surface,-460/1.5,-460/1.5,920/1.5,920/1.5);
  const M=project(41.34,37.42);hub=M;
  destinations.forEach(([a,b],i)=>{
   const D=project(a,b);
   if(D[2]>.06&&M[2]>0)route(M,D,42+12*(i%4),(t*.22+i*.237)%1,false)
  });
  if(M[2]>0){
   dot(...M.slice(0,2),9,grass,white,3);
   dot(M[0],M[1],14+5*sin(3*t),null,mint,1.6);
   rect(M[0]-45,M[1]-51,90,30,15,white);text('MİDYAT',M[0],M[1]-30,14,forest)
  }
  group(0,0,-.47,1,()=>{
   const orbit=new Path2D();orbit.ellipse(0,0,307,92,0,-.8,pi+.8);
   c.setLineDash([5,8]);paint(orbit,null,'#78432bb0',1.6);c.setLineDash([]);
   const a=2.85-3.48*((t*.085+.7)%1);
   c.globalAlpha*=Math.min(1,(2.85-a)*4,(a+.63)*4);plane(307*cos(a),92*sin(a),Math.atan2(-92*cos(a),307*sin(a)),.95)
  })
 });
 return hub
}
function map(t){
 const xy=(x,y)=>[300+1.58*x,225-1.65*y];
 if(!map.base){
  map.base=document.createElement('canvas');map.base.width=900;map.base.height=570;
  const ctx=map.base.getContext('2d');ctx.scale(1.5,1.5);ctx.fillStyle='#e4dc72';
  for(const [,,,lon,lat] of land)ctx.fillRect(...xy(lon,lat),1.8,1.8)
 }
 c.drawImage(map.base,0,0,600,380);
 const A=xy(41.3,37.4);
 destinations.forEach(([x,y],i)=>route(A,xy(x,y),65+i%3*26,(t*.16+i*.13)%1,i===2));
 dot(...A,8,mint,forest,2);dot(...A,13+5*sin(t*3),null,mint);text('Midyat',A[0],A[1]-24,17,white)
}
function bottle(x,y,s,color){
 group(x,y,0,s,()=>{
  rect(-17,-42,34,45,7,color,forest,2);rect(-18,-47,36,9,3,forest);
  rect(-16,-30,32,20,2,white);dot(0,-20,6,forest);rect(-12,-39,3,7,1,white)
 })
}
const localHour=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Europe/Istanbul'});
let lastMinute=-1,isOpen=false;
function shop(t){
 const minute=Math.floor(Date.now()/60000);
 if(minute!==lastMinute){
  const hour=Number(localHour.format(new Date()));
  isOpen=hour>=8&&hour<22;lastMinute=minute;
  $('#hours').textContent=tr(isOpen?'Şu an açık':'Şu an kapalı')
 }
 rect(0,0,600,480,36,'#f1efcf');dot(456,90,62,'#d3c12d');
 for(let i=0;i<3;i++)group(95+160*i+sin(t*.5+i)*25,60+i%2*24,0,.8,()=>{
  dot(0,0,17,white);dot(22,-7,23,white);rect(-18,0,77,16,8,white)
 });
 rect(0,390,600,90,[0,0,36,36],'#aab874');
 rect(71,135,458,272,2,'#fffdf3',forest,4);
 rect(59,91,482,69,12,forest);text('Turşucu Hakan',300,139,38,mint);
 rect(96,202,249,172,4,fern,forest,6);
 for(let j=0;j<2;j++){
  for(let i=0;i<5;i++)bottle(122+49*i,289+66*j,1+.08*sin(t*2+i),[grass,mint,leaf][(i+j)%3]);
  rect(95,292+66*j,253,8,2,'#aab874')
 }
 rect(373,203,130,204,0,forest);
 const door=isOpen?43+79*(.5+.5*cos(t*1.25)):122;
 rect(376,207,door,195,1,leaf,forest,3);
 rect(382,222,door-12,105,1,fern);dot(366+door,350,5,mint);
 for(let i=0;i<12;i++)group(60+i*40,157,0,1,()=>{
  let d=4*sin(t*2+i*.45);
  path('M0 0H40L44 '+(55+d)+'q-21 30 -43 0Z',i%2?white:grass,forest,1.6)
 });
 group(221,230,.09*sin(2*t),1,()=>{
  path('M-32 20L0 0L32 20',null,white);
  rect(-43,16,86,35,7,mint,forest,2);text(tr(isOpen?'AÇIK':'KAPALI'),0,40,lang==='ru'?13:17,forest)
 });
 for(const x of [57,539]){
  for(let i=-2;i<=2;i++)group(x,381,i*.48+.08*sin(t+i),1,()=>path('M0 0Q-30 -50 0 -80Q27 -45 0 0',i%2?leaf:'#6c7835',forest));
  rect(x-25,375,50,50,[4,4,15,15],grass,forest,3)
 }
 twinkle(310,245,10+5*sin(t*2));twinkle(126,312,9+4*cos(t*3))
}
let channel='';
document.querySelectorAll('.links a').forEach((link,i)=>{
 const activate=()=>channel=tr(['WhatsApp','Telefon','E-posta','Instagram'][i]);
 link.addEventListener('pointerenter',activate);link.addEventListener('focus',activate);
 link.addEventListener('pointerleave',()=>channel='');link.addEventListener('blur',()=>channel='')
});
function letter(t){
 const k=.5+.5*sin(t*1.7);
 glow(300,225,246,'#73973b');
 group(284,268+7*sin(t),-.09,1,()=>{
  path('M-139 -66L-12 -163Q0 -172 12 -163L139 -66V93H-139Z',leaf);
  rect(-124,-100-k*65,248,167,12,white);
  for(let i=0;i<3;i++)rect(-91,-66-k*65+25*i,170-i*29,9,5,fern);
  path('M-139 -66L0 20L139 -66V100H-139Z','#c5b61d',forest,3);
  path('M-139 100L-12 8Q0 -2 12 8L139 100Z',grass,forest,3);
  dot(0,31,27,mint,forest,3);text('H',0,41,26,forest)
 });
 const a=t*.74;
 group(300,205,-.27,1,()=>{
  const p=new Path2D();p.ellipse(0,0,264,114,0,-a+.1,-a+1.7);
  c.setLineDash([6,8]);paint(p,null,white);c.setLineDash([]);
  plane(264*cos(a),-114*sin(a),Math.atan2(-114*cos(a),-264*sin(a)),.94)
 });
 group(423,84+8*cos(t*2),0,1,()=>{
  rect(-68,-32,136,65,30,mint);path('M-36 26L-42 47L-12 27',mint);
  if(channel)text(channel,0,7,20,forest);
  else for(let i=-1;i<=1;i++)dot(i*26,4*sin(5*t+i*2),7,forest)
 })
}
function farm(t){
 dot(206,54,32,mint);
 for(let i=-2;i<=2;i++)group(150,163,i*.45+.06*sin(t+i),1,()=>{
  path('M0 0V-114',null,forest,4);path('M0 -42Q-44 -38 -28 -88Q0 -80 0 -42',leaf,forest,3);
  path('M0 -78Q-25 -125 8 -143Q37 -114 0 -78',mint,forest,3)
 });
 path('M30 167Q144 108 270 167Z',fern);rect(30,164,240,6,3,forest)
}
function pack(t){
 group(150,98+7*sin(2*t),0,1,()=>{
  path('M-91 -34L0 -78L91 -34V37L0 80L-91 37Z',leaf,forest,4);
  path('M0 9L91 -34V37L0 80Z',fern,forest,3);path('M0 9L-91 -34L0 -78L91 -34Z',white,forest,3);
  path('M-62 -48L-39 -59L52 -15V21L27 33V-4Z',mint,forest,2);
  const logo=$('header .logo img');
  if(logo.naturalWidth)group(-49,20,.4,1,()=>{
   rect(-25,-20,50,40,5,white);c.globalCompositeOperation='multiply';
   c.drawImage(logo,0,0,231,200,-22,-19,44,38)
  })
 });
 for(let j=0;j<3;j++)rect(9+sin(5*t+j)*6,78+j*17,33,4,2,forest)
}
window.drawShippingGlobe=(context,t)=>{
 const previous=c;c=context;
 const hub=globe(t,true);
 c=previous;return hub
};
// The position along the page is the clock for the hero artwork.
const track=$('#track'),hero=$('.hero'),guide=$('.guide'),headline=$('.copy h1');
const steps=[
 [headline.children[0].textContent,headline.children[1].textContent,$('.copy p').textContent],
 ['Kapağı','arala.','İncecik Midyat acuru, sarımsak ve biber… Kapağı açınca önce salamuranın o tanıdık kokusu gelir.'],
 ['Sofraya','buyurun.','Bir tabakta kütür kütür Trozi, yanında acı biber. Şimdi sofranıza hangi turşunun yakışacağını seçin.']
];
let progress=0,chapter=0,travel=0,offset=0;
const clamp=n=>Math.max(0,Math.min(1,n));
function phase(a,b){const q=clamp((progress-a)/(b-a));return q*q*(3-2*q)}
function measure(){
 const height=$('header').offsetHeight;
 document.documentElement.style.setProperty('--head',height+'px');
 travel=track.offsetHeight-hero.offsetHeight;
 offset=track.getBoundingClientRect().top+scrollY-height;
 scrub()
}
function scrub(){
 const old=progress;
 progress=reduce.matches||travel<=0?0:clamp((scrollY-offset)/travel);
 if(old===progress)return;
 const previous=chapter;
 const index=progress<.29?0:progress<.70?1:2;
 if(index!==chapter){
  chapter=index;
  headline.children[0].textContent=tr(steps[index][0]);headline.children[1].textContent=tr(steps[index][1]);
  $('.copy p').textContent=tr(steps[index][2]);
  $('.guide b').textContent='0'+(index+1)+' / 03';
  $('.guide span').textContent=tr(['Keşfetmek için kaydır','Kapağı açmak için kaydır','Ürünlere doğru kaydır'][index])
 }
 if(!paused&&!reduce.matches&&Math.abs(old-progress)<.18&&previous!==chapter){
  for(const el of [headline,$('.copy p')]){
   el.getAnimations().forEach(a=>a.cancel());
   el.animate([{opacity:.35,transform:'translateY('+(old>progress?-10:10)+'px)'},{opacity:1,transform:'none'}],{duration:250,easing:'ease-out'})
  }
 }
 $('.rail div').style.transform='scaleX(' + (.04+.96*progress) + ')';
 if(!paused&&!reduce.matches&&progress>old&&progress-old<.18&&$('#intro').hidden){
  for(const [at,id] of [[.09,'wind'],[.36,'open'],[.48,'drop'],[.54,'paper'],[.69,'serve']]){
   if(old<at&&progress>=at)foley.play(id)
  }
 }
 if(!reduce.matches)render(heroScene)
}
function dinner(t){
 const zoom=phase(.02,.37),open=phase(.33,.455),serve=phase(.46,.675);
 if(zoom<1){
  group(317,289,.075*sin(t*.45)+progress*.82,1+.35*zoom,()=>{
   c.globalAlpha=1-zoom;c.translate(-317,-289);globe(t+progress*16)
  })
 }
 const cx=151+149*zoom-194*serve,cy=495-6*zoom-266*serve;
 const s=.59+.5*zoom-.71*serve-.105*open*(1-serve);
 const lean=-.23+.23*zoom-.16*serve;
 const clock=t+progress*12;
 if(zoom>0){
  group(300,308,0,1,()=>{
   c.globalAlpha=zoom*(1-serve);
   glow(0,-36,280,'#e5d64466');
   for(let i=0;i<18;i++){
    const a=i*tau/18+progress*1.5;
    dot(cos(a)*225,sin(a)*207,2+(i%3),i%2?grass:fern)
   }
  })
 }
 if(serve>0){
  group(315,665-353*serve,.22-.44*serve,1,()=>{
   c.globalAlpha=serve;
   rect(-203,-202,406,405,14,'#fff1ce');
   for(let i=-6;i<=6;i++){
    rect(i*30-8,-202,15,405,0,'#457d2644');rect(-203,i*30-8,406,15,0,'#457d2644')
   }
  })
 }
 group(cx,cy+5*sin(clock*1.7)*(1-zoom),lean+.025*sin(clock)*(1-zoom),s,()=>open===0||serve===1?sealedJar():jar(5+clock,open*(1-serve)));
 const plate=phase(.475,.62);
 if(plate>0)group(307,650-331*plate,-.55+.68*plate,.95,()=>{
  c.globalAlpha=plate;
  dot(5,10,227,'#45271035');dot(0,0,225,'#fff9e5',forest,3);
  dot(0,0,216,null,grass,5);dot(0,0,184,null,fern,3);
  for(let i=0;i<36;i++)group(0,0,i*tau/36,1,()=>{
   path('M0 -212Q17 -200 0 -188Q-17 -200 0 -212',i%2?grass:fern);
   dot(0,-200,3,mint)
  });
  const glaze=c.createRadialGradient(0,10,40,0,0,176);
  glaze.addColorStop(0,'#fffff2');glaze.addColorStop(1,'#efd9ac');
  dot(0,0,176,glaze)
 });
 // Land all the ingredients before the serving headline appears.
 const pieces=[
  [-120,-5,.08,1.16,0],[-96,0,-.12,1.52,2],[-68,-8,.1,1.77,4],
  [-39,3,-.18,1.94,5],[-8,0,.04,2.1,6],[24,-5,.19,1.95,9],
  [57,8,.33,1.82,10],[88,14,.14,1.52,11],[119,4,.24,1.13,12],
  [45,-78,1.05,1.48,13],[-25,-61,1.31,1.7,16],
  [37,49,1.26,1.49,17],[-37,69,1.23,1.51,19],[-18,11,.95,1.89,20],
  [-63,-100,-1.07,1.08,1],[65,98,1.85,1.03,7],
  [95,-63,.3,.81,3],[-98,62,-.6,.92,8],[6,-15,.75,.82,3]
 ];
 pieces.forEach(([x,y,a,size,i],n)=>{
  const u=phase(.37+n*.004,.476+n*.003);
  if(!u)return;
  const v=phase(.485+n*.004,.619+n*.004);
  const angle=n*tau/pieces.length+progress*2.3;
  const X=300+221*cos(angle)*u,Y=145+u*(121+177*sin(angle));
  group(X+(307+x-X)*v,Y+(319+y-Y)*v-35*sin(pi*v),a+(1-v)*(n*.45+progress*3),size*(.48+.52*v),()=>{
   c.globalAlpha=u;
   jar(0,0,i)
  })
 });
 [[80,139],[506,82],[536,455],[254,537],[61,314]].forEach(([x,y],i)=>twinkle(x,y,8+5*sin(clock*2+i*3)))
}

const stillJar=document.createElement('canvas');
stillJar.id='globe';stillJar.width=560;stillJar.height=760;
const stillCtx=stillJar.getContext('2d');
const stamp=pickleScene(stillJar);
let stamped=false;
function sealedJar(){
 if(!stamped){
  stillCtx.setTransform(2,0,0,2,280,710);stillCtx.clearRect(-140,-355,280,380);
  stamp(5);stamped=true
 }
 c.drawImage(stillJar,-140,-355,280,380)
}
document.fonts.ready.then(()=>stamped=false);
$('header img').addEventListener('load',()=>stamped=false);
// The conveyor pauses at each station. Its rollers and jars share a single distance.
const factoryVeg=pickleScene($('#factory'));
const factoryLogo=document.querySelector('header .logo img');
function factory(t){
 const clamp=x=>Math.min(1,Math.max(0,x));
 const smooth=x=>{const k=clamp(x);return k*k*(3-2*k)};
 const u=(t/3.6)%1,travel=smooth((u-.69)/.31);
 const brine=smooth((u-.09)/.42),press=smooth((u-.08)/.26)-smooth((u-.42)/.22);
 const lid=smooth((u-.08)/.26),wrap=smooth((u-.12)/.31),seal=smooth((u-.46)/.18);
 const metal='#cdd9b4',gold='#e7d844',ink='#203d15',paper='#dca350';
 // Arched factory windows overlooking the hills.
 for(let i=0;i<3;i++)group(110+220*i,0,0,1,()=>{
  c.save();
  const win=new Path2D();win.roundRect(-88,24,176,272,[88,88,0,0]);
  paint(win,'#e1ecd1','#b6c998',4);c.clip(win);
  dot(36,95,36,'#f7e57e');
  for(let j=0;j<3;j++){
   const x=(j*113+t*4+i*43)%355-188;
   rect(x,74+j*35,60,9,5,white);dot(x+28,74+j*35,11,white)
  }
  path('M-100 195Q-38 126 92 198V300H-100Z','#c0d59b');
  path('M-100 231Q10 148 100 185V300H-100Z','#97b673');
  rect(-3,27,6,270,2,white);rect(-90,111,180,6,1,white);c.restore()
 });
 // Stainless supply pipe and capping press.
 path('M-5 60H82Q110 60 110 88V133M330 -10V68',null,ink,31);
 path('M-5 60H82Q110 60 110 88V133M330 -10V68',null,metal,24);
 rect(80,99,60,43,8,fern,ink,3);rect(95,142,30,20,3,ink);
 rect(317,66,26,45+75*press,4,metal,ink,3);
 rect(286,38,88,48,9,fern,ink,3);
 for(let j=0;j<3;j++)dot(305+25*j,62,6,j===1?gold:white);
 rect(278,99+75*press,104,22,5,ink);
 if(u<.34)rect(281,121+75*lid,98,17,5,fern,ink,3);
 if(u>.06&&u<.54){
  const stream=clamp((u-.06)*30)*clamp((.54-u)*30);
  rect(110-7*stream,156,14*stream,144-85*brine,5,'#edbc31');
  rect(107,158,3*stream,138-85*brine,1,'#fff5a2')
 }
 // Rollers turn only as the belt advances.
 rect(-5,320,670,45,12,ink);
 for(let j=0;j<15;j++)group(17+45*j,343,travel*2*pi,1,()=>{
  dot(0,0,15,metal);rect(-10,-2,20,4,2,fern);dot(0,0,5,ink)
 });
 for(let j=0;j<3;j++)rect(95+j*220,365,30,31,3,metal,ink,3);
 function glass(fill,closed){
  rect(-51,-110,102,109,15,'#ffffffe6',ink,3);
  for(let i=-2;i<=2;i++)group(i*17,-53+4*sin(i),-.06*i,.65,()=>factoryVeg(0,0,i+12));
  if(fill>.01){
   rect(-49,-95*fill,98,95*fill,[1,1,14,14],'#f6c52882');
   rect(-49,-95*fill,98,3,1,'#e4b223');
   for(let i=0;i<9;i++){
    const y=(i*29+t*51)%102;
    if(y<fill*91)dot(i*10-39,-y-3,2.7,'#fffce3')
   }
  }
  rect(-42,-88,5,65,3,'#ffffffa8');
  if(closed){
   rect(-49,-124,98,17,5,fern,ink,3);
   rect(-45,-114,90,3,1,gold)
  }
 }
 for(let i=-1;i<3;i++)group(110+220*(i+travel),320,0,1,()=>{
  if(i<2)glass(i===-1?0:i===0?brine:1,i===1&&u>=.34);
  else{
   glass(1,true);
   c.save();c.beginPath();c.rect(-83,-141,166,143);c.clip();
   group(0,(1-wrap)*143,0,1,()=>{
    rect(-71,-136,142,138,5,paper,ink,3);
    rect(-14,-136,28,138*seal,0,'#f5cd84');
    rect(-55,-99,110,62,6,white);
    if(factoryLogo.naturalWidth)c.drawImage(factoryLogo,-51,-91,102,46);
   });c.restore();
   if(u>.42){
    const appear=smooth((u-.42)/.14);
    group(0,-190+16*(1-appear),0,1,()=>{
     c.globalAlpha=appear;dot(0,0,30,forest,white,3);
     path('M-13 0L-3 10L15 -10',null,gold,6)
    })
   }
  }
 });
 if(u>.48&&u<.68)twinkle(392,190,15*sin(pi*(u-.48)/.2));
}
const scenes=[
 ['factory',660,404,t=>factory(reduce.matches?2.25:t)],
 ['globe',600,580,dinner],['map',600,380,map],['shopfront',600,480,shop],['letter',600,430,letter],
 ['farm',300,190,farm],['make',300,190,t=>group(150,171,0,.42,()=>making(reduce.matches?4.6:Math.min(4.62,(t+1.4)%6.4)))],['pack',300,190,pack]
].map(([id,w,h,draw])=>({el:$('#'+id),w,h,draw,t:0}));
const heroScene=scenes.find(scene=>scene.el===document.getElementById('globe'));
let paused=false,frame=0,then=0;
function render(s){
 const {el,w,h,draw}=s,d=Math.min(innerWidth<800?1.25:1.5,devicePixelRatio||1);
 c=el.getContext('2d');
 const W=Math.round(el.clientWidth*d),H=Math.round(el.clientHeight*d);
 if(!W||!H)return;
 if(W!==el.width||H!==el.height){el.width=W;el.height=H}
 c.resetTransform();c.clearRect(0,0,W,H);
 const ratio=Math.min(W/w,H/h);
 c.setTransform(ratio,0,0,ratio,(W-w*ratio)/2,(H-h*ratio)/2);c.lineJoin='round';c.lineCap='round';draw(reduce.matches?1.2:s.t)
}
let scrubFrame=0;
window.addEventListener('scroll',()=>{
 if(!scrubFrame)scrubFrame=requestAnimationFrame(()=>{scrubFrame=0;scrub()})
},{passive:true});
window.addEventListener('resize',measure);
const sizes=new ResizeObserver(measure);
sizes.observe($('header'));sizes.observe(track);
measure();
function tick(now){
 frame=0;
 if(document.hidden||dialog.open||paused||reduce.matches||!$('#intro').hidden||!scenes.some(s=>s.active))return;
 if(now-then>=(innerWidth<800?30:14)){
  const dt=Math.min(.06,(now-then)/1000);then=now;
  for(const s of scenes)if(s.active&&(s!==heroScene||!progress)){s.t+=dt;render(s)}
 }
 frame=requestAnimationFrame(tick)
}
function refresh(){
 measure();
 for(const b of [$('#pause'),$('#factoryPause')]){
  b.hidden=reduce.matches;
  b.textContent=paused?'▶':'Ⅱ';
  b.title=tr(paused?'Animasyonları oynat':'Animasyonları duraklat');
  b.setAttribute('aria-label',b.title)
 }
 document.documentElement.classList.toggle('paused',paused);
 for(const s of scenes)if(s.active)render(s);
 if(!frame)frame=requestAnimationFrame(tick)
}
const io=new IntersectionObserver(entries=>{
 for(const e of entries)scenes.find(s=>s.el===e.target).active=e.isIntersecting;
 refresh()
});
scenes.forEach(s=>io.observe(s.el));
new MutationObserver(refresh).observe($('#intro'),{attributes:true,attributeFilter:['hidden']});
new ResizeObserver(refresh).observe(document.body);
document.fonts.ready.then(refresh);
document.addEventListener('visibilitychange',refresh);dialog.addEventListener('close',refresh);
reduce.addEventListener('change',refresh);
$('#pause').onclick=$('#factoryPause').onclick=()=>{paused=!paused;refresh()};
const headings=new IntersectionObserver(entries=>{
 for(const entry of entries)entry.target.classList.toggle('visible',entry.isIntersecting)
});
document.querySelectorAll('.flow').forEach(el=>headings.observe(el));
$('#delivery').onsubmit=e=>{
 e.preventDefault();
 const city=$('#city').value.trim();if(!city){$('#city').focus();return}
 window.open('https://wa.me/905334287947?text='+encodeURIComponent(lang==='tr'?'Merhaba Turşucu Hakan, '+city+' için gönderim süresi ve kargo ücreti hakkında bilgi alabilir miyim?':tr('KargoMesaji').replace('{city}',()=>city)),'_blank','noopener')
}
})();
