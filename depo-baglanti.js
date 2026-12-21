// Panelin kayıt yeri: GitHub deposu. Sunucu yoktur.
// GitHub anahtarı panel şifresiyle şifrelenip anahtar.json içinde durur, şifre girilince yalnız bu sekmede açılır.
const DEPO=window.DEPO,API=DEPO.api||'https://api.github.com'
let jeton='',kasa=null
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)}
const coz=s=>Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0))
const yaziya=s=>new TextDecoder().decode(coz(s)),baytla=s=>new TextEncoder().encode(s)
async function kilit(sifre,salt,tur){
 const k=await crypto.subtle.importKey('raw',baytla(sifre),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:tur},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function kasala(sifre,gizli){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),tur=1000000
 const veri=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await kilit(sifre,salt,tur),baytla(gizli)))
 return {tur,salt:b64(salt),iv:b64(iv),veri:b64(veri)}
}
async function kasaAc(sifre,k){
 try{return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:coz(k.iv)},await kilit(sifre,coz(k.salt),k.tur),coz(k.veri)))}
 catch{throw Error('Şifre doğru değil.')}
}
async function git(yol,govde,yontem=govde?'POST':'GET'){
 let r
 try{r=await fetch(API+'/repos/'+DEPO.hesap+'/'+DEPO.ad+'/'+yol,{method:yontem,cache:'no-store',headers:{Authorization:'Bearer '+jeton,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'},body:govde&&JSON.stringify(govde)})}
 catch{throw Error('Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin.')}
 if(r.ok)return r.json()
 const hata=Error(r.status===401?'Panelin yayın izni bitmiş. Ajansa haber verin.':r.status===403||r.status===429?'Şu an kayıt yapılamıyor. Biraz sonra deneyin, sürerse ajansa haber verin.':'Kayıt tamamlanamadı. Tekrar deneyin.')
 hata.kod=r.status;throw hata
}
async function son(){
 const uc=(await git('git/ref/heads/'+DEPO.dal)).object.sha
 const s=yaziya((await git('contents/products.js?ref='+uc)).content)
 return {uc,liste:JSON.parse(s.slice(s.indexOf('=')+1).trim().replace(/;$/,'')).map(p=>({...p,revision:p.revision||1}))}
}
// Bütün dosyalar tek kayıtta gider; arada başkası kaydettiyse GitHub reddeder.
async function kaydet(uc,dosyalar,mesaj){
 const agac=(await git('git/commits/'+uc)).tree.sha,tree=[]
 for(const [path,content,encoding] of dosyalar)tree.push({path,mode:'100644',type:'blob',sha:(await git('git/blobs',{content,encoding})).sha})
 const yeni=await git('git/trees',{base_tree:agac,tree})
 const c=await git('git/commits',{message:mesaj,tree:yeni.sha,parents:[uc]})
 await git('git/refs/heads/'+DEPO.dal,{sha:c.sha,force:false},'PATCH')
}
const kasaYaz=async k=>{const {uc}=await son();await kaydet(uc,[['anahtar.json',JSON.stringify(k)+'\n','utf-8']],'Panel şifresi');kasa=k}
const saglam=v=>{if(typeof v!=='string'||v.trim().length<12||v.length>128)throw Error('En az 12 karakter seçin.')}
const gecerli=(v,n)=>typeof v==='string'&&v.trim()&&v.length<=n&&!/[<>\x00-\x1f]/.test(v)
const gecici=new Map() // yeni fotoğraf yayına çıkana kadar panelde gösterilir
async function request(yol,p){
 if(yol==='products'){
  if(jeton)return (await son()).liste
  let r;try{r=await fetch('anahtar.json?t='+Date.now(),{cache:'no-store'})}catch{throw Error('Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin.')}
  if(!r.ok&&r.status!==404)throw Error('Sayfa açılamadı. Yenileyip tekrar deneyin.')
  kasa=r.ok?await r.json():null;view(kasa?'login':'setup');throw Error('Lütfen giriş yapın.')
 }
 if(yol==='login'){
  const j=await kasaAc(p.password,kasa);jeton=j
  try{await git('git/ref/heads/'+DEPO.dal)}catch(e){jeton='';throw e}
  return
 }
 if(yol==='logout'){jeton='';gecici.clear();return}
 if(yol==='setup'){
  saglam(p.next);jeton=(p.code||'').trim()
  if(!/^github_pat_\w{20,}$/.test(jeton)){jeton='';throw Error('GitHub anahtarı "github_pat_" ile başlamalı.')}
  try{await kasaYaz(await kasala(p.next,jeton))}catch(e){jeton='';throw Error(e.kod===401||e.kod===403||e.kod===404?'Bu anahtar siteye yazamıyor. İzinlerini kontrol edin.':e.message)}
  return
 }
 if(yol==='password'){
  saglam(p.next);const acik=await kasaAc(p.password,kasa)
  return kasaYaz(await kasala(p.next,acik))
 }
 // Ürün kaydı
 if(!gecerli(p.name,100)||!gecerli(p.size,32)||!(p.cat>=1&&p.cat<=7)||!Number.isSafeInteger(p.price)||p.price<1||p.price>99999999)throw Error('Ad, miktar, kategori ve fiyatı kontrol edin.')
 if((p.desc||'').length>600)throw Error('Açıklama en fazla 600 karakter olabilir.')
 const {uc,liste}=await son(),eski=p.id===undefined?null:liste.find(x=>x.id===p.id)
 if(p.id!==undefined&&(!eski||eski.revision!==p.revision))throw Error('Ürün başka bir yerden değiştirilmiş. Sayfayı yenileyin.')
 if(!eski&&!p.image)throw Error('Ürün fotoğrafı gerekli')
 const id=eski?eski.id:Math.max(...liste.map(x=>x.id))+1,revision=eski?eski.revision+1:1,ad=p.name.trim()
 const desc=(p.desc||'').replace(/\r\n?/g,'\n').replace(/[\x00-\x09\x0b-\x1f]/g,' ').trim(),dosyalar=[]
 let img=eski?.img
 if(p.image){img='urun/'+id+'-'+[...crypto.getRandomValues(new Uint8Array(5))].map(x=>x.toString(16).padStart(2,'0')).join('')+'.jpg';dosyalar.push([img,p.image.split(',')[1],'base64'])}
 const yeni={id,name:ad,size:p.size.trim(),cat:p.cat,price:p.price,names:eski?.name===ad?eski.names:undefined,img,desc:desc||undefined,revision}
 const sonuc=eski?liste.map(x=>x.id===id?yeni:x):[yeni,...liste]
 dosyalar.push(['products.js','const products = '+JSON.stringify(sonuc,null,1)+';\n','utf-8'])
 try{await kaydet(uc,dosyalar,(eski?'Ürün düzenlendi: ':'Yeni ürün: ')+ad)}
 catch(e){throw e.kod===422||e.kod===409?Error('Aynı anda başka bir kayıt yapıldı. Tekrar Kaydet’e basın.'):e}
 if(p.image)gecici.set(img,p.image)
 return JSON.parse(JSON.stringify(sonuc))
}
const resim=yol=>gecici.get(yol)||yol
