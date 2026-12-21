// Midyat panorama and jar. Logical coordinates are centred at the base of the jar.
function pickleScene(canvas){
 const {sin,cos}=Math;
 const c=canvas.getContext('2d'),pi=Math.PI, tau=2*pi;
 const ink='#254516',cream='#fffef6',red='#457d26';
 const clamp=x=>Math.min(1,Math.max(0,x));
 const logo=document.querySelector('header .logo img');
 let time,w,h,ratio,back,clock;
 const phase=(a,b)=>clamp((time-a)/(b-a));
 function ease(a,b){let k=phase(a,b);return k*k*(3-2*k)}
 function group(x,y,r,s,draw){
  c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);draw();c.restore()
 }
 function paint(p,f,l,width=2){
  if(f){c.fillStyle=f;c.fill(p)}
  if(l){c.lineWidth=width;c.strokeStyle=l;c.stroke(p)}
 }
 const path=(d,...args)=>paint(new Path2D(d),...args);
 function ellipse(x,y,a,b,...args){let p=new Path2D();p.ellipse(x,y,a,b,0,0,tau);paint(p,...args)}
 function box(x,y,a,b,r,...args){let p=new Path2D();p.roundRect(x,y,a,b,r);paint(p,...args)}
 function fade(x,y,X,Y,...colors){
  let g=c.createLinearGradient(x,y,X,Y);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
 }
 function town(layer){
  const wall=['#e9b46a','#d5894b','#ac5733'][layer],shade=['#d79653','#b2633b','#88402c'][layer];
  const unit=layer*13+66;
  for(let i=-Math.ceil(w/unit/2);i<=Math.ceil(w/unit/2);i++){
   let x=i*unit,level=Math.round(2*Math.cos(i*1.42+layer));
   let y=-205+88*layer+level*20+Math.abs(i%6)*7;
   group(x,y,0,1,()=>{
    if((i+layer)%4===0){
     ellipse(28,0,25,26,wall);box(27,-37,2,14,1,wall);ellipse(28,-36,3,3,wall)
    }
    if((i===-4||i===3)&&layer===0){
     box(20,-124,17,132,1,wall);box(14,-97,30,7,1,wall);
     path('M18 -123L28 -175L39 -123Z',shade);
     for(let j=0;j<5;j++)box(22,-88+j*16,13,2,1,shade)
    }
    box(0,0,unit+1,410,0,wall);box(unit-15,0,16,410,0,shade);
    box(-2,-4,unit+5,6,1,shade);
    for(let j=0;j<3;j++)for(let k=0;k<2;k++){
     let a=9+k*unit*.36,b=18+47*j;
     box(a,b,unit*.2,28,[10,10,0,0],shade);
     box(a-2,b+27,unit*.2+4,3,0,cream+'66')
    }
   })
  }
 }
 function landscape(){
  box(-w/2,-h,w,2*h,0,fade(0,-530,0,40,'#ffedbc','#ffe1a2','#ffbc6b'));
  group(0,-220-105*ease(0,.9),0,1,()=>{
   for(let i=0;i<36;i++)group(0,0,i*tau/36,1,()=>path('M-5 -130 L-24 -820 L24 -820 L5 -130Z','#fffbe42b'));
   ellipse(0,0,182,182,'#ead34c')
  });
  for(let i=0;i<3;i++)group(0,(1-ease(0,.9))*(i+1)*24,0,1,()=>town(i));
  box(-w/2,0,w,h,0,cream);
  for(let i=-Math.ceil(w/64);i<=Math.ceil(w/64);i++)box(i*32,0,16,h,0,'#457d2630');
  for(let i=0;i<h;i+=32)box(-w/2,i,w,16,0,'#457d2630');
  ellipse(0,18,168,20,'#712a1a44')
 }
 function veg(i){
  if(i===1||i===7){
   path('M-11 -41C-38 6 2 52 33 53 Q11 30 15 -25Q15 -51 -11 -41',fade(-18,0,19,0,'#a6170c','#ff5120','#c41e0b'),ink);
   path('M-14 -34L-5 -47L-10 -62L-4 -64L2 -48L15 -33L3 -37L-2 -31L-5 -38Z','#538029',ink);
   path('M-9 -25Q-14 -8 -4 10',null,'#ffb557',4)
  }else if(i===3||i===8){
   path('M0 -27C-4 -4 -34 -3 -22 16Q-11 30 15 19Q36 9 0 -27',cream,ink);
   path('M0 -17Q-16 9 -7 19',null,'#d2a055',3)
  }else{
   // Midyat acuru: slim, gently curved, smooth yellow-green skin.
   const skin=i%2?['#85801c','#eded72','#d9cf37','#a8a524']:['#767624','#d3d454','#bbbc36','#93911f'];
   path('M-4 -65Q1 -70 6 -65C13 -56 4 -38 5 -14C5 16 11 37 15 51C20 69 1 73 -4 58Q-16 19 -11 -24Q-9 -54 -4 -65Z',fade(-12,0,15,0,...skin),'#515419',1.6);
   path('M-3 -55Q-14 1 3 52',null,'#fffab5a6',2.1);
   path('M2 -52Q-6 2 10 49',null,'#83862966',1);
   ellipse(1,-65,2,1.6,'#6a6122');
   ellipse(7,62,3.6,1.7,'#fbef98')

  }
 }
 const glass=new Path2D('M-99 -313L-99 -292C-99 -272 -135 -276 -135 -239L-135 -17Q-135 16 -104 16H104Q135 16 135 -17V-239C135 -276 99 -272 99 -292V-313Z');
 const pieces=[[-96,-172,.04],[-64,-173,.1],[-31,-177,-.08],[0,-180,.12],[32,-175,.03],[61,-169,.12],[95,-167,.21],[-94,-77,-.27],[41,-65,.16],[-66,-26,1.54],[51,-34,-1.6],[-91,-107,-.12],[-7,-62,1],[10,-127,.28],[83,-113,.12],[-43,-132,-.17],[-76,-208,.28],[14,-218,-1.37],[85,-226,.34],[-22,-239,1.68],[54,-239,-1.32]];
 function jar(open=0){
  paint(glass,'#fffbd4ae',ink,5);
  const fill=clamp((clock-2.50)/1.04);
  const water=6-272*fill;
  const flow=clamp((clock-2.44)/.17)*clamp((3.55-clock)/.15);
  if(flow>0){
   const x=5*sin(clock*14),start=-h/2-310,end=water+5;
   const stream=fade(x-16,0,x+16,0,'#fffcd9','#dfa237','#ffeb90','#f2a526','#fffbcd');
   group(x,0,0,1,()=>{
    c.scale(flow,1);
    path('M-17 '+start+' Q-14 -420 -10 '+end+'H10Q19 -370 17 '+start+'Z',stream,'#fff7ca',2);
    for(let i=0;i<8;i++)ellipse(3*sin(i+clock*17),end-((clock*530+i*69)%546),2,9,'#ffffffba')
   });
   for(let i=0;i<12;i++){
    const v=(clock*3+i*.39)%1;
    ellipse((i%2?1:-1)*v*85,water-210*v*(1-v),3,5,'#ffbf37',cream,1)
   }
  }
  // Each ingredient is drawn above the rim then clipped inside the shoulders.
  pieces.forEach(([x,y,r],i)=>{
   const begin=.35+1.4*i/(pieces.length-1);
   if(time<begin)return;
   const k=phase(begin,begin+.7);
   const origin=-h/2-355;
   const a=k*k,Y=origin+(y-origin)*a-6*Math.sin(pi*phase(begin+.7,begin+.83));
   const X=x*(.32+.68*Math.max(0,(Y+316)/(y+316)))+(i%2?1:-1)*175*(1-k)**2;
   c.save();
   const area=new Path2D(glass);area.rect(-450,-312,900,-h-600);c.clip(area);
   group(X,Y,r+(1-k)*(i%2?4:-4),.97,()=>veg(i));c.restore()
  });
  c.save();c.clip(glass);
  const wave=5*Math.sin(11*clock);
  path('M-150 '+water+' q75 '+wave*3+' 150 0t150 0V40H-150Z',fade(0,-260,0,15,'#fec52c55','#bf8b0b85'),'#ffdf62',3);
  for(let i=0;i<42;i++){
   let y=10-(clock*(38+i%6*13)+i*37)%290;
   if(y>water)ellipse((i*79%249)-125+3*Math.sin(time*5+i),y,1+i%4,1+i%4,'#fffbd6aa')
  }
  for(let i=0;i<15;i++){
   const k=clamp((clock-2.50-i*.061)/.28);
   if(k>0&&k<1)ellipse((i%2?1:-1)*(23+73*k),water-260*k*(1-k),3,5,'#ffce4c','#fff4ce',1)
  }
  box(-135,-288,270,305,0,fade(-135,0,135,0,'#16421f77','#fffff533','#ffffff00','#ffffff22','#19351877'));
  box(-121,-228,10,155,6,'#fffce693');box(112,-219,5,80,3,'#fffce693');
  c.restore();
  box(-107,-316,214,12,6,'#ffefaf85',ink,3);
  const close=phase(2.45,2.88);
  if(time>=2.45)group(157*open,-335-49*open-(1-close*close)*(h/2+15)-10*Math.sin(pi*phase(2.88,3)),(1-close)*-.55+open*.28,1,()=>{
   box(-115,-12,230,40,11,fade(-115,0,115,0,ink,'#61813c',ink),ink,4);
   for(let i=-102;i<110;i+=9)box(i,-6,3,21,2,'#ffe38855');
   box(-112,18,224,7,3,'#c5b61d')
  });
  if(time<2.92)return;
  const label=ease(2.92,3.35);
  c.globalAlpha=label;
  group(0,-137+(1-label)*40,-.07+(1-label)*.55,.92+.08*label+.07*Math.sin(pi*label),()=>{
   const badge='M-115 -47Q-115 -65 -88 -65Q0 -118 88 -65Q115 -65 115 -47V47Q115 65 88 65Q0 118 -88 65Q-115 65 -115 47Z';
   path(badge,cream,ink,4);group(0,0,0,.94,()=>path(badge,null,'#c5b61d'));
   c.textAlign='center';
   for(let [word,size,y,color] of [['Turşucu',35,7,ink],['Hakan',43,45,red],['M İ D Y A T',11,66,ink]]){
    c.font='900 '+size+'px F,Georgia,serif';c.fillStyle=color;c.fillText(word,0,y,195)
   }
   if(logo.naturalWidth){
    c.globalCompositeOperation='multiply';
    c.drawImage(logo,0,0,231,200,-34,-80,68,58)
   }
  })
 }
 function carton(fold,seal){
  // Fold the two cardboard flaps onto the lid.
  box(-134,-191,268,202,6,fade(-134,0,134,0,'#e4a856','#f8ca80','#d99443'),ink,3);
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   const x=134+100*cos(fold*pi),y=-191-98*sin(fold*pi);
   path('M134 -191L'+x+' '+y+'L'+(x-34)+' '+(y-36)+'L100 -227Z','#ffdb92',ink,3);
   c.restore()
  }
  if(seal>0){
   c.save();c.beginPath();c.rect(-160,-240,320,252*seal);c.clip();
   path('M-22 -227H22L28 -191V7H-28V-191Z','#b97536');
   path('M-17 -227H17L22 -191V7H-22V-191Z','#f0c47f');
   c.restore()
  }
  box(-88,-157,176,97,9,'#fffcf3',ink,1.6);
  if(logo.naturalWidth)c.drawImage(logo,-81,-146,162,74);
  box(-116,-38,27,27,4,ink);
  path('M-103 -16V-33M-110 -26L-103 -34L-96 -26',null,cream,2);
  for(let i=0;i<13;i++)box(56+5*i,-35,1+i%3,21,0,ink)
 }
 function shipping(t){
  const q=(a,b)=>clamp((t-a)/(b-a));
  function smooth(a,b){const k=q(a,b);return k*k*(3-2*k)}
  const arrival=smooth(4.59,4.99),fold=smooth(5.34,5.66),seal=smooth(5.66,5.99);
  const zoom=smooth(6.02,6.82),size=Math.min(1,w/700);
  const top=-173;
  let hub;
  if(zoom>0){
   c.save();c.globalAlpha=zoom;
   box(-w/2,-h/2-173,w,h,0,fade(0,-500,0,60,'#fff6d9','#ffd798'));
   group(0,top,0,size*(.5+.5*zoom),()=>{
    c.translate(-317,-289);hub=window.drawShippingGlobe(c,(t-6)*2)
   });
   c.restore()
  }
  const scale=(1-.85*zoom)*(w<510?.86:1);
  const y=20+240*(1-arrival)-zoom*(193+104*size);
  if(zoom<1){
   group(0,y,.12*sin(pi*zoom),scale,()=>{
    path('M-134 -191L-100 -227H100L134 -191Z','#8a5327',ink,3);
    // Keep the entire jar inside the box before the flaps move.
    if(t<5.34){
     const lift=smooth(4.59,4.99),insert=smooth(4.99,5.34);
     const bottom=(-y/scale)*(1-lift)-244*lift+225*insert;
     const jarScale=(1-lift)/scale+.44*lift;
     c.save();
     c.beginPath();c.rect(-200,-1000,400,809);c.clip();
     group(0,bottom,0,jarScale,jar);
     c.restore()
    }
    carton(fold,seal)
   })
  }
  if(t>=6.65){
   group(0,top,0,size,()=>{
    const ends=[[-252,-86],[233,51],[-154,135],[92,-194],[62,182],[-146,-172]];
    ends.forEach(([x,y],i)=>{
     const k=smooth(6.65+i*.095,7.57+i*.095);
     if(!k)return;
     const px=hub[0]+(x-hub[0])*k,py=hub[1]+(y-hub[1])*k-85*sin(k*pi);
     const route=new Path2D();route.moveTo(hub[0],hub[1]);
     for(let j=1;j<=24;j++){
      const v=k*j/24;route.lineTo(hub[0]+(x-hub[0])*v,hub[1]+(y-hub[1])*v-85*sin(v*pi))
     }
     c.setLineDash([5,7]);paint(route,null,'#fff9d8',2);c.setLineDash([]);
     group(px,py,Math.sign(x)*(.14+.2*sin(pi*k)),.19+.07*sin(pi*k),()=>carton(1,1))
    });
    c.globalAlpha=smooth(6.68,7.18);c.textAlign='center';c.fillStyle=ink;
    c.font='800 35px M,Tajawal,sans-serif';c.fillText(tr('Midyat’tan dünyaya.'),0,270,570)
   })
  }
 }

 if(canvas.id==='globe'||canvas.id==='make'||canvas.id==='factory')return (t,open=0,i=null)=>{if(i!==null)return veg(i);
  clock=t;time=t<2.44?t:Math.max(2.44,t-1.15);h=630;jar(open)
 };
 return function draw(t){
  clock=t;time=t<2.44?t:Math.max(2.44,t-1.15);
  const d=Math.min(innerWidth<800?1.25:1.5,devicePixelRatio||1),W=Math.round(canvas.clientWidth*d),H=Math.round(canvas.clientHeight*d);
  if(!W||!H)return;
  if(canvas.width!==W||canvas.height!==H||!ratio){
   canvas.width=W;canvas.height=H;ratio=Math.min(W/425,H/630);
   w=W/ratio;h=H/ratio;back=null
  }
  c.setTransform(ratio,0,0,ratio,W/2,H*.5+ratio*173);
  c.lineJoin='round';c.lineCap='round';
  if(back)c.drawImage(back,-w/2,-h/2-173,w,h);
  else{
   landscape();
   if(t>=.9){back=document.createElement('canvas');back.width=W;back.height=H;back.getContext('2d').drawImage(canvas,0,0)}
  }
  for(let i=0;i<5;i++){
   const x=(i%2?1:-1)*(w*.27+i*16+time*13),y=-345-i*22+Math.sin(i+time*3)*4;
   group(x,y,.08,1,()=>{
    const flap=6*Math.sin(time*7+i);
    path('M-13 '+flap+'Q-4 -4 0 3Q5 -4 13 '+flap,null,'#733b29',2.5)
   })
  }
  
  if(t<4.59)group(0,100*(1-ease(0,.55)),0,1,jar);
  if(t>=4.59)shipping(t);
  for(let i=0;i<8;i++){
   const a=i*tau/8,k=phase(3.09+i%3*.1,3.85+i%3*.1);
   if(k>0&&k<1)group((163+45*k)*Math.cos(a),-160+(217+42*k)*Math.sin(a),k,Math.sin(pi*k),()=>path('M0 -23Q2 -1 15 0Q1 1 0 23Q-1 1 -15 0Q-2 -1 0 -23',cream))
  }
 }
}
