const $=s=>document.querySelector(s),form=$('#product'),fields=form.elements,edit=$('#edit')
const cats=['Tüm kategoriler','Turşular','Yöresel Ürünler','Baharatlar','Kurutulmuş Ürünler','İçecekler','Bakliyat','Kuruyemiş']
const money=n=>(n/100).toLocaleString('tr-TR',{style:'currency',currency:'TRY'})
let inventory=[],current=null,shot=null,dirty=false,timer
cats.forEach((c,i)=>{$('#filter').add(new Option(c,i));if(i)fields.cat.add(new Option(c,i))})
function notice(s,bad){
 const out=$('#status')
 clearTimeout(timer);($('dialog[open]')||document.body).append(out);out.textContent=s;out.classList.toggle('bad',!!bad)
 timer=setTimeout(()=>out.textContent='',bad?6000:3500)
}
function view(name){
 for(const id of ['login','setup','inventory'])$('#'+id).hidden=id!==name
 for(const id of ['exit','account'])$('#'+id).hidden=name!=='inventory'
 if(name!=='inventory'){$('dialog[open]')?.close();inventory=[];$('#rows').replaceChildren()}
}
if(top!==self)document.body.replaceChildren()
function render(){
 const term=$('#term').value.trim().toLocaleLowerCase('tr'),cat=+$('#filter').value
 const items=inventory.filter(p=>(!cat||p.cat===cat)&&p.name.toLocaleLowerCase('tr').includes(term))
 const rows=$('#rows');rows.replaceChildren()
 for(const p of items){
  const row=document.createElement('button'),photo=new Image(),copy=document.createElement('span'),name=document.createElement('strong'),sub=document.createElement('small'),price=document.createElement('b'),action=document.createElement('em')
  photo.loading='lazy';photo.alt='';photo.src=resim(p.img);name.textContent=p.name;sub.textContent=p.size
  price.textContent=money(p.price);action.textContent='Düzenle';copy.append(name,sub);row.className='row';row.append(photo,copy,price,action)
  row.onclick=()=>openProduct(p);rows.append(row)
 }
 if(!items.length)rows.innerHTML='<p>Ürün bulunamadı.</p>'
}
// 1.100 ve 1.100,50 gibi yazımlar da kabul edilir.
function cents(text){
 let v=text.trim().replace(/\s|₺|TL/gi,'')
 if(/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(v))v=v.replaceAll('.','')
 v=v.replace(',','.')
 return /^\d{1,6}(\.\d{1,2})?$/.test(v)&&+v>0?Math.round(+v*100):0
}
function hints(){
 const n=cents(fields.price.value)
 $('#shown').textContent=n?'Sitede: '+money(n):''
 $('#left').textContent=fields.desc.value?fields.desc.value.length+' / 600':'Boş bırakırsanız kısa bir hazır yazı görünür.'
}
function openProduct(p){
 current=p;shot=null;form.reset()
 $('#product h2').textContent=p?'Ürünü düzenle':'Yeni ürün'
 $('#pickText').textContent=p?'Fotoğrafı değiştir':'Fotoğraf seç'
 $('#crop').hidden=$('#adjust').hidden=true
 const img=$('#preview');img.hidden=!p;if(p)img.src=resim(p.img)
 for(const k of ['name','size','cat','desc'])fields[k].value=p?.[k]??(k==='cat'?1:'')
 fields.price.value=p?(p.price/100).toFixed(2).replace('.',','):''
 hints();dirty=false;edit.showModal();form.querySelector('.body').scrollTop=0
}
function shut(){
 if(!dirty||confirm('Yaptığınız değişiklikler kaydedilmedi. Yine de kapatılsın mı?')){dirty=false;edit.close()}
}
form.oninput=()=>{dirty=true;hints()}
edit.oncancel=e=>{e.preventDefault();shut()}
form.querySelectorAll('.close,.cancel').forEach(b=>b.onclick=shut)
$('#password').querySelectorAll('.close,.cancel').forEach(b=>b.onclick=()=>$('#security').close())
// Fotoğraf: kare çerçeve içinde kaydır, yakınlaştır, döndür.
function paint(canvas){
 const {img,zoom,turn}=shot,n=canvas.width,c=canvas.getContext('2d')
 const w=turn%2?img.height:img.width,h=turn%2?img.width:img.height,s=n/Math.min(w,h)*zoom
 const maxX=(w*s/n-1)/2,maxY=(h*s/n-1)/2
 shot.x=Math.max(-maxX,Math.min(maxX,shot.x));shot.y=Math.max(-maxY,Math.min(maxY,shot.y))
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#fff';c.fillRect(0,0,n,n)
 c.translate(n/2+shot.x*n,n/2+shot.y*n);c.rotate(turn*Math.PI/2);c.scale(s,s);c.imageSmoothingQuality='high'
 c.drawImage(img,-img.width/2,-img.height/2)
}
$('#image').onchange=async e=>{
 const f=e.target.files[0];if(!f)return
 const url=URL.createObjectURL(f),img=new Image(),session=current,save=form.querySelector('.solid')
 save.disabled=true
 try{
  if(f.size>25000000||!/^image\/(jpeg|webp|png)$/.test(f.type))throw Error()
  img.src=url;await img.decode()
  if(!edit.open||session!==current)return
  shot={img,zoom:1,turn:0,x:0,y:0};$('#zoom').value=1
  $('#preview').hidden=true;$('#crop').hidden=$('#adjust').hidden=false;$('#pickText').textContent='Başka fotoğraf seç'
  dirty=true;paint($('#crop'))
 }catch{notice('Bu dosya açılamadı. JPG, PNG veya WebP bir fotoğraf seçin.',true)}
 finally{e.target.value='';URL.revokeObjectURL(url);save.disabled=false}
}
$('#zoom').oninput=e=>{shot.zoom=+e.target.value;paint($('#crop'))}
$('#turn').onclick=()=>{shot.turn=(shot.turn+1)%4;paint($('#crop'))}
{
 const crop=$('#crop');let last=null
 crop.onpointerdown=e=>{last=[e.clientX,e.clientY];crop.setPointerCapture(e.pointerId)}
 crop.onpointermove=e=>{if(!last)return;const n=crop.clientWidth;shot.x+=(e.clientX-last[0])/n;shot.y+=(e.clientY-last[1])/n;last=[e.clientX,e.clientY];paint(crop)}
 crop.onpointerup=crop.onpointercancel=()=>last=null
}
function picture(){
 if(!shot)return ''
 const c=document.createElement('canvas');c.width=c.height=1000;paint(c)
 for(const q of [.84,.7,.5]){const out=c.toDataURL('image/jpeg',q);if(out.length<1900000)return out}
 throw Error('Fotoğraf çok büyük, başka bir fotoğraf seçin.')
}
async function load(){inventory=await request('products');view('inventory');render()}
$('#term').oninput=render;$('#filter').onchange=render
$('#create').onclick=()=>openProduct(null)
$('#account').onclick=()=>{$('#password').reset();$('#security').showModal()}
$('#exit').onclick=async()=>{try{await request('logout',{});view('login')}catch(e){notice(e.message,true)}}
function submit(el,fn){
 el.addEventListener('submit',async e=>{
  e.preventDefault();const btn=el.querySelector('.solid')
  if(btn.disabled)return
  btn.disabled=true
  try{await fn(Object.fromEntries(new FormData(el)))}catch(err){notice(err.message,true)}
  finally{btn.disabled=false}
 })
}
const same=d=>{if(d.next!==d.again)throw Error('İki şifre aynı değil.')}
submit($('#login'),async data=>{await request('login',data);$('#login').reset();await load()})
submit($('#setup'),async data=>{same(data);await request('setup',{code:data.code,next:data.next});$('#setup').reset();await load();notice('Şifreniz kaydedildi.')})
submit($('#password'),async data=>{same(data);await request('password',data);$('#security').close();$('#password').reset();notice('Şifre değiştirildi.')})
submit(form,async data=>{
 if(!current&&!shot)throw Error('Önce bir fotoğraf seçin.')
 const missing=[['name','Ürün adını yazın.'],['price','Fiyatı yazın.'],['size','Miktarı yazın. Örnek: 1 kg']].find(([k])=>!data[k].trim())
 if(missing){fields[missing[0]].focus();throw Error(missing[1])}
 const price=cents(data.price)
 if(!price){fields.price.focus();throw Error('Fiyatı 249,90 gibi yazın.')}
 const fresh=!current
 inventory=await request('save',{id:current?.id,revision:current?.revision,name:data.name,size:data.size,cat:+data.cat,price,desc:fields.desc.value,image:picture()})
 if(fresh){$('#term').value='';$('#filter').value='0'}
 dirty=false;edit.close();render();notice(fresh?'Ürün eklendi. 1-2 dakika içinde sitede görünür.':'Kaydedildi. 1-2 dakika içinde sitede görünür.')
})
load().catch(e=>{if($('#setup').hidden)view('login');if(!/giriş yapın/.test(e.message))notice(e.message,true)})
