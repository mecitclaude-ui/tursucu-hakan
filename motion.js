(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const intro=$('#intro'),skip=$('#skip'),stage=pickleScene($('#intro canvas'));
 const story=$('#hikaye figure'),scene=pickleScene($('#hikaye canvas'));
 const out='cubic-bezier(.23,1,.32,1)';
 let playing=false,frame,start,exit,returnFocus,landingTimer;
 const parts=[$('header'),$('main'),$('footer')];
 function land(){
  if(reduced.matches||scrollY>10)return;
  clearTimeout(landingTimer);
  $('.hero').classList.add('landing');
  $('#globe').animate([{opacity:.5,transform:'scale(1.06)'},{opacity:1,transform:'none'}],{duration:600,easing:out});
  landingTimer=setTimeout(()=>$('.hero').classList.remove('landing'),1000)
 }
 function finish(){
  if(!playing)return;
  playing=false;cancelAnimationFrame(frame);foley.silence();
  intro.hidden=true;exit?.cancel();exit=null;
  parts.forEach(p=>p.inert=false);
  if(returnFocus)returnFocus.focus({preventScroll:true});
  else if(document.activeElement===skip)skip.blur();
  update()
 }
 function tick(now){
  if(!playing)return;
  if(start==null)start=now;
  const seconds=(now-start)/1000;
  stage(seconds);foley.film(seconds);
  if(seconds>=8.62){
   exit=intro.animate([{transform:'translateY(0)'},{transform:'translateY(-102%)'}],{duration:600,easing:'cubic-bezier(.77,0,.175,1)',fill:'forwards'});
   exit.onfinish=finish;
   setTimeout(()=>{if(playing&&!returnFocus)land()},150);
   return
  }
  frame=requestAnimationFrame(tick)
 }
 function play(replay){
  if(reduced.matches||playing)return;
  playing=true;start=null;returnFocus=replay?$('#again'):null;
  parts.forEach(p=>p.inert=true);
  intro.hidden=false;if(replay)skip.focus({preventScroll:true});
  frame=requestAnimationFrame(tick)
 }
 skip.onclick=finish;
 $('#again').onclick=()=>play(true);
 for(const event of ['wheel','touchmove'])window.addEventListener(event,finish,{passive:true});
 window.addEventListener('keydown',e=>{if(e.key==='Escape')finish()});
 window.addEventListener('pagehide',finish);
 let queued=false,prev=-1;
 function update(){
  queued=false;
  const r=story.getBoundingClientRect();
  if(r.bottom>0&&r.top<innerHeight){
   const k=reduced.matches?1:Math.max(0,Math.min(1,(innerHeight-r.top)/(Math.min(innerHeight*.76,r.height*.92))));
   if(prev!==k){scene(.56+4.02*k);prev=k}
  }
  if(reduced.matches)return;
  $('#progress').style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))+')';
  for(const star of document.querySelectorAll('.ribbon b'))star.style.transform='rotate('+scrollY*.22+'deg)';
 }
 function queue(){if(!queued){queued=true;requestAnimationFrame(update)}}
 window.addEventListener('scroll',queue,{passive:true});
 window.addEventListener('resize',()=>{prev=-1;queue()});
 new ResizeObserver(queue).observe($('main'));
 function preferences(){
  $('#again').hidden=reduced.matches;
  if(reduced.matches){
   finish();document.getAnimations().forEach(a=>a.cancel());
   $('#progress').style.transform='scaleX(0)'
  }
  prev=-1;queue()
 }
 reduced.addEventListener('change',preferences);preferences();
 const seen=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(!isIntersecting)continue;
   seen.unobserve(target);
   if(reduced.matches||target.matches(':focus-within'))continue;
   const delay=target.matches('article')?[0,80,140,180][Math.round((target.offsetLeft-$('#grid').offsetLeft)/target.offsetWidth)%4]||0:0;
   target.animate([{transform:'translateY(24px)',opacity:0},{transform:'none',opacity:1}],{duration:500,delay,fill:'backwards',easing:out})
  }
 },{threshold:.04});
 document.querySelectorAll('#grid article,#urunler h2,#hikaye>div,.block h2,footer').forEach(el=>seen.observe(el));
 function pulse(){
  if(!reduced.matches)$('#count').animate([{transform:'scale(1)'},{transform:'scale(1.3)'},{transform:'scale(1)'}],{duration:250,easing:'ease-out'})
 }
 document.addEventListener('click',e=>{
  if(!e.detail||reduced.matches)return;
  const button=e.target.closest('[data-add]');
  if(!button)return;
  const image=button.closest('article,dialog').querySelector('img');
  const a=image.getBoundingClientRect(),b=$('#count').getBoundingClientRect();
  const x=a.left+a.width/2-24,y=Math.max(85,a.top+a.height/2)-24;
  const dx=b.left+b.width/2-24-x,dy=b.top+b.height/2-24-y;
  const dot=new Image(48,48);dot.src=image.src;dot.alt='';dot.className='flight';
  Object.assign(dot.style,{left:x+'px',top:y+'px'});document.body.append(dot);
  const trip=dot.animate([
   {transform:'translate(0,0)',opacity:0},
   {transform:'translate('+dx*.24+'px,'+(dy*.48-25)+'px) rotate(-14deg)',opacity:1,offset:.32},
   {transform:'translate('+dx+'px,'+dy+'px) rotate(15deg) scale(.45)',opacity:.9}
  ],{duration:500,easing:'ease-in-out'});
  trip.onfinish=()=>{dot.remove();pulse()};trip.oncancel=()=>dot.remove()
 },true);
 if(!location.hash&&!scrollY&&intro.animate)play(false);
})();
