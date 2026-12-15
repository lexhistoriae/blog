/* Lex Historiae Yazılar: dipnot açılır kutusu, görsel büyütme, paylaş ve yazdır */
(()=>{
const $=(s,k=document)=>k.querySelector(s), $$=(s,k=document)=>[...k.querySelectorAll(s)];
let acik=null;
function kapat(){ if(acik){ acik.remove(); acik=null; } }
document.addEventListener("click",e=>{
  const dn=e.target.closest("a.dn");
  if(dn){
    e.preventDefault();
    const zaten=acik&&acik.dataset.id===dn.hash; kapat(); if(zaten) return;
    const li=$(dn.hash); if(!li) return;
    const k=document.createElement("div"); k.className="dnkutu"; k.dataset.id=dn.hash; k.setAttribute("role","note");
    const ic=li.cloneNode(true); $$("a.geri",ic).forEach(a=>a.remove());
    k.innerHTML=`<b>${dn.textContent.trim()}.</b> `+ic.innerHTML.replace(/^\s*<p>|<\/p>\s*$/g,"");
    document.body.appendChild(k); acik=k;
    if(innerWidth>700){ const r=dn.getBoundingClientRect(); const w=k.offsetWidth;
      k.style.left=Math.max(12,Math.min(r.left+scrollX-40,scrollX+innerWidth-w-12))+"px"; k.style.top=(r.bottom+scrollY+8)+"px"; }
    return;
  }
  if(acik&&!e.target.closest(".dnkutu")) kapat();
  const img=e.target.closest("article figure img");
  if(img){
    const f=img.closest("figure"), cap=$("figcaption",f);
    const d=document.createElement("div"); d.className="isik"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","Görsel");
    const kay=cap&&$(".kay",cap), ana=cap?cap.cloneNode(true):null; if(ana) $$(".kay",ana).forEach(x=>x.remove());
    d.innerHTML=`<button aria-label="Kapat">×</button><img src="${img.dataset.buyuk||img.currentSrc||img.src}" alt="${img.alt||""}">${cap?`<p>${ana.innerHTML}${kay?`<small>${kay.innerHTML}</small>`:""}</p>`:""}`;
    d.addEventListener("click",()=>d.remove()); document.body.appendChild(d); return;
  }
  const yt=e.target.closest("[data-yt]");
  if(yt){
    const d=document.createElement("div"); d.className="isik"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","Kesit");
    d.innerHTML=`<button aria-label="Kapat">×</button><div class="vkap"><iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(yt.dataset.yt)}?autoplay=1&rel=0" title="Kesit" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>`;
    d.addEventListener("click",()=>d.remove()); document.body.appendChild(d); return;
  }
  const b=e.target.closest("[data-is]");
  if(b){
    if(b.dataset.is==="yazdir") print();
    if(b.dataset.is==="paylas"){
      const u=location.href.split("#")[0], t=document.title;
      if(navigator.share) navigator.share({title:t,url:u}).catch(()=>{});
      else navigator.clipboard?.writeText(u).then(()=>{ b.textContent="Bağlantı kopyalandı"; setTimeout(()=>b.textContent="Paylaş",1800); });
    }
  }
});
addEventListener("keydown",e=>{ if(e.key==="Escape"){ kapat(); $(".isik")?.remove(); } });
})();
