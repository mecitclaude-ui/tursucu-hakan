// All effects are synthesised locally, after an explicit user gesture.
const foley=(()=>{
 const controls=document.querySelectorAll('.sound');
 let ctx,output,noise,enabled=false;
 function sync(){
  for(const b of controls){
   b.title=tr(enabled?'Sesi kapat':'Sesi aç');
   b.setAttribute('aria-label',b.title);
   b.setAttribute('aria-pressed',String(enabled));
   b.querySelector('span').textContent=b.title;
   b.querySelector('use').setAttribute('href',enabled?'#loud':'#speaker')
  }
 }
 function tone(from,to,length,level,delay=0,type='sine'){
  const at=ctx.currentTime+delay,g=ctx.createGain();
  const rush=type==='noise',src=rush?ctx.createBufferSource():ctx.createOscillator();
  let node=src;
  if(rush){
   src.buffer=noise;node=ctx.createBiquadFilter();node.type='bandpass';node.Q.value=.9;src.connect(node)
  }else src.type=type;
  node.frequency.setValueAtTime(from,at);node.frequency.exponentialRampToValueAtTime(to,at+length);
  g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+Math.min(length*.25,rush?.14:.015));
  g.gain.exponentialRampToValueAtTime(.0001,at+length);
  node.connect(g);g.connect(output);src.start(at);src.stop(at+length+.01)
 }
 function play(id){
  if(!enabled||document.hidden||!ctx)return;
  if(id==='drop'){
   const f=235+Math.random()*100;
   tone(f,2.15*f,.16,.12);tone(1400,470,.13,.09,0,'noise')
  }else if(id==='pour'){
   tone(1350,540,1.27,.19,0,'noise');
   for(let i=0;i<13;i++){const f=250+Math.random()*390;tone(f,1.8*f,.13,.048,i*.076)}
  }else if(id==='open'){
   tone(170,430,.17,.17);tone(4600,1900,.48,.16,.06,'noise');tone(1040,1020,.28,.035,.09)
  }else if(id==='seal'){
   tone(340,90,.16,.14,0,'triangle');tone(2300,880,.11,.16,0,'noise');tone(1620,1590,.25,.032,.03)
  }else if(id==='paper'){
   tone(2900,600,.32,.23,0,'noise');tone(770,1750,.27,.18,.13,'noise')
  }else if(id==='wind')tone(330,1060,.83,.14,0,'noise');
  else if(id==='serve'){
   [523,659,784].forEach((f,i)=>tone(f,f,.62,.058,.085*i))
  }else{
   tone(660,660,.21,.055);tone(880,880,.32,.051,.073)
  }
 }
 function silence(){
  if(!output)return;
  output.gain.setTargetAtTime(0,ctx.currentTime,.012);
  output=ctx.createGain();output.gain.value=.62;output.connect(ctx.destination)
 }
 for(const b of controls)b.onclick=async()=>{
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    output=ctx.createGain();output.gain.value=.62;output.connect(ctx.destination)
   }
   enabled=!enabled;sync();
   if(enabled){await ctx.resume();play('on')}else silence()
  }catch{enabled=false;sync();$('#toast').textContent=tr('Ses bu tarayıcıda açılamadı');setTimeout(()=>$('#toast').textContent='',2200)}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-add]'))play('cart');
  else if(e.target.closest('[data-open],#trozi'))play('drop')
 });
 const cues=[[1,'drop'],[1.41,'drop'],[1.8,'drop'],[2.2,'drop'],[2.52,'pour'],[4,'seal'],[5.18,'paper'],[5.78,'seal'],[6.24,'wind'],[7.86,'serve']];
 let last=0;
 return {play,silence,film(t){
  if(t<last)last=0;
  for(const [at,id] of cues)if(last<at&&t>=at&&t-at<.25)play(id);
  last=t
 }}
})();
