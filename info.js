(()=>{
 const watch=document.querySelector('#watch');
 const direct=document.querySelector('.movie a');
 const local=location.protocol==='file:';
 watch.onclick=()=>{
  if(local)return direct.click();
  const frame=document.createElement('iframe');
  frame.title='Turşucu Hakan • Midyat';
  frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
  frame.referrerPolicy='strict-origin-when-cross-origin';
  frame.src='https://www.youtube-nocookie.com/embed/0GWycopNvhs?autoplay=1&rel=0&playsinline=1';
  watch.replaceWith(frame);
  frame.focus()
 };
 const notice=`<div class="notice" lang="tr" dir="ltr"><h2 id="title">KVKK Aydınlatma Metni</h2>
 <h3>Veri sorumlusu</h3>
 <p>Turşucu Hakan • Cumhuriyet Mah. Atatürk Bulvarı No 39/A, Midyat, Mardin. İletişim: <a href="mailto:info@tursucuhakan.com">info@tursucuhakan.com</a>.</p>
 <h3>Hangi bilgiler neden kullanılıyor?</h3>
 <p>Dil seçiminiz ve sepetiniz tarayıcınızın yerel depolama alanında tutulur. Bunları site verilerini temizleyerek silebilirsiniz. Ürün araması ve şehir alanına yazdıklarınız site sunucusuna kaydedilmez.</p>
 <p>Siteye bağlanırken IP adresi, istek zamanı ve teknik bağlantı bilgileri hizmetin sunulması ve güvenliği için otomatik yollarla işlenebilir. Dayanak, temel hak ve özgürlüklerinize zarar vermemek kaydıyla sistem güvenliğini sağlama yönündeki meşru menfaattir (6698 sayılı Kanun m. 5/2-f).</p>
 <p>Telefon, e-posta veya mesajla paylaştığınız ad, iletişim, teslimat, sipariş ve talep bilgilerini elektronik ortamda veya sözlü olarak alırız. Teklif vermek ve siparişi yerine getirmek için sözleşmenin kurulması veya ifasına (m. 5/2-c), fatura ve saklama yükümlülükleri için hukuki yükümlülüğe (m. 5/2-ç), uyuşmazlıklar için hakkın tesisi, kullanılması veya korunmasına (m. 5/2-e) dayanırız.</p>
 <h3>Aktarım ve saklama</h3>
 <p>Gerekli bilgiler hizmetin sunumu için barındırma ve bilişim sağlayıcılarına, teslimat için taşıyıcılara, yasal gereklilikler için muhasebe hizmeti sağlayıcılarına ve yetkili kurumlara aktarılabilir. Bilgiler amaç ve yasal saklama süresiyle sınırlı tutulur. İşleme şartları ortadan kalktığında silinir, yok edilir veya anonimleştirilir.</p>
 <p>WhatsApp düğmeleri şehir veya sepet bilgisini mesaj taslağı oluşturmak için WhatsApp’a iletir. Mesajı göndermek sizin seçiminizdir. YouTube oynatıcısı yalnızca isteğinizle yüklenir. Google Haritalar, Instagram, WhatsApp ve YouTube bağlantıları kullanıldığında bu sağlayıcılar IP, cihaz ve bağlantı verilerini kendi politikalarına göre yurt dışında işleyebilir. Alternatif olarak telefonla ulaşabilirsiniz.</p>
 <h3>Haklarınız ve başvuru</h3>
 <p>Kanun’un 11. maddesi kapsamında verilerinizin işlenip işlenmediğini öğrenebilir, bilgi talep edebilir, amaç ve amaca uygun kullanımı ile yurt içi ve dışındaki alıcıları öğrenebilirsiniz. Düzeltme, şartları varsa silme veya yok etme, bu işlemlerin alıcılara bildirilmesini isteme, yalnızca otomatik analizle aleyhinize çıkan sonuca itiraz etme ve hukuka aykırı işlemden doğan zararın giderilmesini talep etme haklarınız vardır.</p>
 <p>Kimliğinizi ve talebinizi belirterek yukarıdaki adrese imzalı yazıyla veya Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ’deki yöntemlerle başvurabilirsiniz. Başvurular en geç 30 gün içinde sonuçlandırılır.</p></div>`;
 document.querySelectorAll('[data-privacy]').forEach(b=>b.onclick=()=>show(notice));
})();
