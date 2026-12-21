// Sepetim penceresindeki hasır sepet ve telefondaki sipariş çubuğu
const calmBasket=matchMedia('(prefers-reduced-motion: reduce)');
let inside=[];
// Önce arka sıra, sonra ön sıra dolar.
const places=[[240,255],[140,255],[340,255],[240,300],[140,300],[340,300]];
function fillBasket(){
 const units=products.flatMap(p=>Array.from({length:Math.min(basket[p.id]||0,6)},(_,i)=>({p,key:p.id+'-'+i}))).slice(0,6);
 const all=Object.values(basket).reduce((a,b)=>a+b,0),jars=$('.jars');
 let fresh=0;
 units.forEach(({p,key},i)=>{
  const [x,y]=places[i],jar=document.createElement('div'),img=new Image();
  jar.className='jar'+(p.cat===1?'':' paket');jar.dataset.row=i<3?'back':'front';
  jar.style.left=(x-43)/4.8+'%';jar.style.top=(y-130)/4.2+'%';jar.style.zIndex=i<3?1:2;
  img.src=p.img;img.alt='';jar.append(img);jars.append(jar);
  if(inside.includes(key)||calmBasket.matches)return;
  const delay=120+fresh++*130;
  jar.animate([
   {transform:'translateY(-320%) rotate(-10deg)',easing:'cubic-bezier(.5,0,.9,.6)'},
   {transform:'translateY(5%)',offset:.68,easing:'ease-out'},
   {transform:'translateY(-4%)',offset:.84,easing:'ease-in'},{transform:'none'}],{duration:520,delay,fill:'backwards'})
 });
 if(fresh)foley.play('drop');
 inside=units.map(u=>u.key);
 $('.fazla').textContent=all>units.length?'+'+(all-units.length):''
}
dialog.addEventListener('close',()=>inside=[]);
// Sipariş WhatsApp'a giderken sepetin üstü örtülür.
dialog.addEventListener('click',e=>{if(e.target.closest('#order')){$('.koliScene').classList.add('closed');foley.play('seal')}});
(()=>{
 const dock=$('#dock'),ribbon=$('.ribbon');
 function count(){
  const n=Object.values(basket).reduce((a,b)=>a+b,0),sum=products.reduce((s,p)=>s+p.price*(basket[p.id]||0),0);
  $('#dockCart b').textContent=n?money(sum):''
 }
 document.addEventListener('basket',count);count();
 $('#dockCart').onclick=cart;
 function place(){dock.classList.toggle('on',ribbon.getBoundingClientRect().top<innerHeight*.6)}
 addEventListener('scroll',place,{passive:true});addEventListener('resize',place);place()
})();
