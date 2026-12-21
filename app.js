const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const $=s=>document.querySelector(s);
const categories=['Tümü','Turşular','Yöresel Ürünler','Baharatlar','Kurutulmuş Ürünler','İçecekler','Bakliyat','Kuruyemiş','Hazır Sepetler'].map(tr);
const money=cents=>(cents/100).toLocaleString(lang,{style:'currency',currency:'TRY'});
const item=id=>products.find(p=>p.id===Number(id));
// Hazır sepetler: indirim yok, ürünlerin kendi fiyatlarının toplamı
const sets=Object.fromEntries([['Tanışma sepeti',[18,9,10]],['Biber sevenlere',[12,13,14,17]],['Farklı tat arayanlara',[3,2,15,11]]].filter(([,ids])=>ids.every(item)).map(([name,ids],i)=>['s'+i,{id:'s'+i,name:tr(name),ids,size:ids.length+' × 1 L',price:ids.reduce((s,id)=>s+item(id).price,0)}]));
const SETS=8;
const dialog=$('dialog'), query=$('#query');
let category=0,limit=8,basket={},timer;
try{basket=JSON.parse(localStorage.getItem('hakan-v1'))||{}}catch{}
function save(){
 for(const k of Object.keys(basket))if(!item(k)||!Number.isSafeInteger(basket[k])||basket[k]<1)delete basket[k];
 $('#count').textContent=Object.values(basket).reduce((a,b)=>a+b,0);
 document.dispatchEvent(new Event('basket'));
 try{localStorage.setItem('hakan-v1',JSON.stringify(basket))}catch{}
}
const fold=s=>s.toLocaleLowerCase(lang).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
const photo=p=>p.ids?`<span class="collage">${p.ids.map(id=>`<img loading="lazy" src="${item(id).img}" alt="">`).join('')}</span>`:`<img loading="lazy" src="${p.img}" alt="">`;
function list(){
 const items=(category===SETS?Object.values(sets):products).filter(p=>(!category||category===SETS||p.cat===category)&&fold(p.name+' '+p.size+' '+(p.original||'')).includes(fold(query.value.trim())));
 $('#grid').innerHTML=items.slice(0,limit).map(p=>`<article>
 <button class="product" data-open="${p.id}">${photo(p)}<small>${esc(p.size)}</small><h3>${esc(p.name)}</h3></button>
 <div class="row">${money(p.price)}<button class="add" data-add="${p.id}" aria-label="${esc(p.name)} ${tr('Sepete ekle')}"><span>${tr('Sepete ekle')}</span><b></b></button></div></article>`).join('')||`<p>${tr('Ürün bulunamadı.')} <button id="reset"><u>${tr('Tümünü göster')}</u></button></p>`;
 $('#more').hidden=limit>=items.length;
 inBasket();
 document.querySelectorAll('[data-category]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.category)===category));
}
$('#filters').innerHTML=[0,SETS,1,2,3,4,5,6,7].filter(i=>i!==SETS||Object.keys(sets).length).map(i=>`<button data-category="${i}">${categories[i]}</button>`).join('');
// Kartın düğmesinde sepetteki adet görünür.
function inBasket(){document.querySelectorAll('#grid .add').forEach(b=>b.lastChild.textContent=basket[b.dataset.add]||'')}
document.addEventListener('basket',inBasket);
function reset(){category=0;limit=8;query.value='';list()}
query.oninput=()=>{limit=8;list()};
$('#more').onclick=()=>{limit+=8;list()};
$('#find').onclick=()=>{reset();query.focus({preventScroll:true});$('#urunler').scrollIntoView()};
function menu(open){
 $('#nav').classList.toggle('open',open);
 $('#menu').setAttribute('aria-expanded',open);
}
$('#menu').onclick=()=>menu(!$('#nav').classList.contains('open'));
document.onkeydown=e=>{if(e.key==='Escape')menu(false)};
function show(html){
 $('#content').innerHTML=html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
const serving=['','Pilavın, kuru fasulyenin ve ızgaranın yanına çok yakışır.','Sofranıza yöremizden bir tat katın.','Yemeklerinize ve salatalarınıza bir tutam Midyat lezzeti.','Dolma ve tencere yemekleri için.','Soğuk servis edin.','Pilav ve çorba sofraları için.','Çayın ve sohbetin yanına.'];
function detail(id){
 const set=sets[id];
 if(set)return show(`<div class="detail">${photo(set)}</div><h2 id="title">${esc(set.name)}</h2><p class="serve"><b>${tr('Bu sepette')}:</b> ${set.ids.map(i=>esc(item(i).name)).join(', ')}</p><div class="row">${set.size}<strong>${money(set.price)}</strong></div><button class="pill" data-add="${id}">${tr('Sepete ekle')}</button>`);
 const p=item(id);if(!p)return;
 show(`<img class="detail" src="${p.img}" alt=""><h2 id="title">${esc(p.name)}</h2><div class="row">${esc(p.size)}<strong>${money(p.price)}</strong></div>${lang==='tr'&&p.desc?`<p class="serve desc">${esc(p.desc)}</p>`:`<p class="serve">${p.cat===1?`<b>${tr('Bir kavanoz yetmeyebilir.')}</b> `:''}${tr(serving[p.cat]||serving[2])}</p>`}<button class="pill" data-add="${id}">${tr('Sepete ekle')}</button><p class="note"><svg aria-hidden="true"><use href="#truck"/></svg>${tr('2.500 TL üzeri yurt içi kargo ücretsiz.')}</p>`);
}
document.querySelectorAll('[data-doc]').forEach(b=>b.onclick=()=>show(`<h2 id="title">${b.querySelector('b').textContent}</h2><p class="serve">${b.querySelector('em').textContent}</p><img class="paper" src="iso-${b.dataset.doc}.jpg" width="877" height="1240" alt="${b.querySelector('b').textContent}">`));
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
function change(id,amount){
 basket[id]=(basket[id]||0)+amount;
 if(!basket[id])delete basket[id];
 save();
}
// 2.500 TL üzeri yurt içi kargo ücretsiz
const FREE=250000;
let shipSeen=0;
function shipping(total){
 const free=total>FREE,text=free?tr('Yurt içi kargonuz ücretsiz'):tr('Ücretsiz yurt içi kargoya {tutar} kaldı').replace('{tutar}',()=>money(Math.max(1,FREE-total)));
 return `<div class="ship${free?' free':''}"><p><svg aria-hidden="true"><use href="#truck"/></svg>${text}</p><div><div style="transform:scaleX(${shipSeen})"></div></div></div>`
}
// Sepette olmayan üç öneri
function besides(){
 const more=[18,25,10,9,28,41].map(item).filter(p=>p&&!basket[p.id]).slice(0,3);
 return more.length?`<div class="besides"><h3>${tr('Yanına yakışır')}</h3><div>${more.map(p=>`<button data-plus="${p.id}" aria-label="${esc(p.name)} ${tr('Sepete ekle')}"><img src="${p.img}" alt=""><span>${esc(p.name)}</span><small>${money(p.price)}</small></button>`).join('')}</div></div>`:''
}
function cart(){
 const rows=products.filter(p=>basket[p.id]);
 const scene=$('#hasirSepet').innerHTML,title=`<h2 id="title">${tr('Sepetim')}</h2>`;
 if(!rows.length){show(title+scene+`<p>${tr('Sepetiniz henüz boş.')}</p><a class="pill" id="shop" href="#urunler">${tr('Ürünleri Keşfet')}</a>`);return fillBasket()}
 const total=rows.reduce((s,p)=>s+p.price*basket[p.id],0);
 const message=[tr('Merhaba Turşucu Hakan, şu ürünleri sipariş etmek istiyorum.'),...rows.map(p=>basket[p.id]+' × '+p.name+' ('+p.size+')'),tr('Ürün toplamı')+' '+money(total),tr('Stok ve kargo dahil tutarı doğrular mısınız?')].join('\n');
 show(title+scene+`<p class="tatli">${tr('Doyamayacağınız tatlar sepetinizde.')}</p>`+shipping(total)+rows.map(p=>`<div class="line"><img src="${p.img}" alt=""><div>${esc(p.name)} · ${esc(p.size)}<br>${money(p.price*basket[p.id])}</div><span class="step"><button data-minus="${p.id}" aria-label="${esc(p.name)} ${tr('azalt')}"></button>${basket[p.id]}<button data-plus="${p.id}" aria-label="${esc(p.name)} ${tr('artır')}"></button></span></div>`).join('')+besides()+`
 <p>${tr('Yurt dışı kargo ücreti, stok ve son tutar WhatsApp üzerinden teyit edilir.')}</p>
 <div class="row">${tr('Ürün toplamı')}<strong>${money(total)}</strong></div>
 <a class="pill" id="order" target="_blank" rel="noopener" href="https://wa.me/905334287947?text=${encodeURIComponent(message)}">${tr('WhatsApp ile sipariş ver')}</a>`);
 fillBasket();
 shipSeen=Math.min(1,total/FREE);
 const fill=$('.ship>div>div');fill.getBoundingClientRect();fill.style.transform='scaleX('+shipSeen+')';
}
$('#cart').onclick=cart;
document.addEventListener('click',e=>{
 if(!e.target.closest('#menu'))menu(false);
 const b=e.target.closest('button,a');
 if(!b)return;
 const d=b.dataset;
 if(b.id==='shop')dialog.close();
 if(b.id==='reset')reset();
 if('category' in d){category=Number(d.category);limit=8;list()}
 if('open' in d)detail(d.open);
 if('add' in d){
  (sets[d.add]?sets[d.add].ids:[d.add]).forEach(id=>change(id,1));
  if(dialog.open)dialog.close();
  clearTimeout(timer);$("#toast").textContent=tr("Sepete eklendi ✓");
  timer=setTimeout(()=>$('#toast').textContent='',1700);
 }
 if('minus' in d||'plus' in d){
  const key='minus' in d?'minus':'plus',id=d[key],y=dialog.scrollTop;
  change(id,key==='minus'?-1:1);cart();dialog.scrollTop=y;
  ($( `[data-${key}="${id}"]`)||$('#close')).focus({preventScroll:true});
 }
});
save();list();
