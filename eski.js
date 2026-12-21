// Eski telefon tarayıcılarında eksik olan çizim ve pencere özellikleri.
(()=>{
 const round=function(x,y,w,h,r){
  r=Math.max(0,Math.min(+(Array.isArray(r)?r[0]:r)||0,Math.abs(w)/2,Math.abs(h)/2));
  this.moveTo(x+r,y);this.arcTo(x+w,y,x+w,y+h,r);this.arcTo(x+w,y+h,x,y+h,r);this.arcTo(x,y+h,x,y,r);this.arcTo(x,y,x+w,y,r);this.closePath()
 };
 for(const type of [window.Path2D,window.CanvasRenderingContext2D])if(type&&!type.prototype.roundRect)type.prototype.roundRect=round;
 const ctx=CanvasRenderingContext2D.prototype;
 if(!ctx.resetTransform)ctx.resetTransform=function(){this.setTransform(1,0,0,1,0,0)};
 if(!String.prototype.replaceAll)String.prototype.replaceAll=function(a,b){return typeof a==='string'?this.split(a).join(typeof b==='function'?b(a):b):this.replace(a,b)};
 const box=document.querySelector('dialog');
 if(box&&!box.showModal){
  document.documentElement.classList.add('eskiPencere');
  Object.defineProperty(box,'open',{get(){return this.hasAttribute('open')}});
  box.showModal=function(){this.setAttribute('open','')};
  box.close=function(){if(!this.open)return;this.removeAttribute('open');this.dispatchEvent(new Event('close'))};
  document.addEventListener('keydown',e=>{if(e.key==='Escape')box.close()})
 }
})();
