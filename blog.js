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

/* Defterim — arşivdeki defterle ortak. Arşivin köprü sayfası (defter-kopru.html) görünmez bir çerçevede açılır;
   kayıtlar okurun tarayıcısında, arşivin adresinde durur. Köprü yanıt vermezse Defterim hiç görünmez. */
(()=>{
const KOK=document.body.dataset.defter; if(!KOK||!window.postMessage) return;
const $=(s,k=document)=>k.querySelector(s), $$=(s,k=document)=>[...k.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const ORJ=new URL(KOK).origin;
const art=$("article[data-yazi]"), SLUG=art&&art.dataset.yazi, BAS=art&&art.dataset.baslik, ID=SLUG?"yazi-"+SLUG:null;
let D=null, kurulu=false;
const fr=document.createElement("iframe"); fr.src=KOK+"/defter-kopru.html"; fr.title="Defterim köprüsü"; fr.setAttribute("aria-hidden","true"); fr.tabIndex=-1; fr.style.cssText="display:none";
document.body.appendChild(fr);
const iste=()=>{ try{ fr.contentWindow.postMessage({lhDefter:"al"},ORJ); }catch(e){} };
const yaz=(t,k,v)=>{ try{ fr.contentWindow.postMessage({lhDefter:"yaz",t,k,v},ORJ); }catch(e){} };
fr.addEventListener("load",iste);
addEventListener("message",e=>{ if(e.origin!==ORJ||e.source!==fr.contentWindow) return; const m=e.data||{};
  if(m.lhDefter==="hazir") iste();
  if(m.lhDefter==="veri"&&m.D){ D=m.D; D.f=D.f||{}; D.n=D.n||{}; D.e=D.e||{}; if(!kurulu) kur(); guncelle(); } });
const notDolu=o=>o&&o.x&&o.x.trim();
const say=()=>Object.keys(D.f).length+(D.nk||0)+Object.keys(D.e).length+Object.values(D.n).filter(notDolu).length;
const anahtar=t=>{ let h=5381; for(const c of t) h=((h*33)^c.charCodeAt(0))>>>0; return "e"+h.toString(36); };
const satirMetni=li=>{ const c=li.cloneNode(true); $$(".dfe",c).forEach(b=>b.remove()); $$("em,i",c).forEach(x=>x.replaceWith("*"+x.textContent+"*")); return c.textContent.replace(/\s+/g," ").trim(); };
const tost=m=>{ const t=$("#dftost"); t.textContent=m; t.classList.add("ac"); clearTimeout(tost.z); tost.z=setTimeout(()=>t.classList.remove("ac"),1800); };
function kur(){
  kurulu=true;
  document.body.insertAdjacentHTML("beforeend",`<button id="dfb" class="bos" aria-label="Defterim"><span class="ic"></span></button><div id="dfort"></div>
<aside id="dfp" aria-label="Defterim" aria-hidden="true"><div class="dfh"><span class="tut"></span><span class="ic"></span><h2>DEFTERİM</h2><button id="dfx" aria-label="Kapat">×</button></div><div class="dfg" id="dfg"></div>
<div class="dfa"><a class="k" href="${esc(KOK)}/#defterim">Defterin tamamı arşivde<i class="ix" aria-hidden="true"></i></a><p>Defteriniz arşivdekiyle ortaktır; yalnızca bu tarayıcıda saklanır, hiçbir yere gönderilmez.</p></div></aside><div id="dftost"></div>`);
  $$(".dfyer").forEach(b=>b.hidden=false);
  $$(".kaynakca li").forEach(li=>{ const x=satirMetni(li); if(!x) return; li.dataset.dfe=anahtar(x); li.insertAdjacentHTML("beforeend",` <button class="dfe" data-dfe="${li.dataset.dfe}" aria-label="Kaynakçama ekle" title="Kaynakçama ekle"></button>`); });
}
function ac(odak){ $("#dfp").classList.add("ac"); $("#dfort").classList.add("ac"); $("#dfp").setAttribute("aria-hidden","false"); ciz(); if(odak) setTimeout(()=>$("#dfp textarea")?.focus(),300); }
function kapa(){ $("#dfp").classList.remove("ac"); $("#dfort").classList.remove("ac"); $("#dfp").setAttribute("aria-hidden","true"); }
function guncelle(){
  const n=say(), b=$("#dfb"); b.classList.toggle("bos",!n); b.innerHTML=`<span class="ic"></span>${n?`<b>${n}</b>`:""}`;
  const k=$('[data-is="dfkaydet"]'); if(k&&ID){ const on=!!D.f[ID]; k.textContent=on?"Kaydedildi":"Kaydet"; k.classList.toggle("on",on); }
  const nb=$('[data-is="dfnot"]'); if(nb&&ID) nb.classList.toggle("on",!!notDolu(D.n[ID]));
  $$(".dfe").forEach(b=>{ const on=!!D.e[b.dataset.dfe]; b.classList.toggle("on",on); b.title=on?"Kaynakçamda":"Kaynakçama ekle"; b.setAttribute("aria-label",b.title); });
  if($("#dfp").classList.contains("ac")) ciz();
}
function ciz(){
  const g=$("#dfg"), ta=g.querySelector("textarea"); if(ta&&document.activeElement===ta) return;   /* yazarken kutuyu yenileme */
  const Y=Object.entries(D.f).filter(([,o])=>o.ty==="Yazı").sort((a,b)=>b[1].at-a[1].at);
  const E=Object.entries(D.e).sort((a,b)=>b[1].at-a[1].at);
  const arsivF=Object.values(D.f).filter(o=>o.ty!=="Yazı").length, arsivN=Object.entries(D.n).filter(([id,o])=>!id.startsWith("yazi-")&&notDolu(o)).length;
  let h="";
  if(ID){ const on=!!D.f[ID], nt=D.n[ID];
    h+=`<div class="grp">BU YAZI</div><div class="buyazi"><b>${esc(BAS)}</b><button class="dfk2${on?" on":""}" data-dfk2="1">${on?"Kaydedildi":"Kaydet"}</button></div>
    <label class="nl" for="dfnt">Notum</label><textarea id="dfnt" placeholder="Bu yazıyla ilgili notunuz…">${esc(nt?nt.x:"")}</textarea><p class="ip">Yazdıkça kaydedilir.</p>`; }
  h+=`<div class="grp">KAYDEDİLEN YAZILAR</div>`+(Y.length?Y.map(([id,o])=>`<div class="it"><div><a href="/${esc(id.slice(5))}/">${esc(o.t)}</a>${notDolu(D.n[id])?`<div class="nt">${esc(D.n[id].x.length>200?D.n[id].x.slice(0,200)+"…":D.n[id].x)}</div>`:""}</div><button class="sil" data-dfsil="f:${esc(id)}" aria-label="Çıkar">×</button></div>`).join(""):`<p class="bos">Henüz kayıtlı yazı yok. Yazıların başındaki <b>Kaydet</b> düğmesiyle ekleyebilirsiniz.</p>`);
  if(E.length) h+=`<div class="grp">YAZILARDAN KAYNAKÇAMA EKLENENLER</div>`+E.map(([k,o])=>`<div class="it"><div><span>${esc(o.x).replace(/\*([^*]+)\*/g,"<i>$1</i>")}</span><small><a href="/${esc(o.s)}/">${esc(o.t)}</a></small></div><button class="sil" data-dfsil="e:${esc(k)}" aria-label="Çıkar">×</button></div>`).join("");
  const nk=(D.nk||0);
  h+=`<div class="arsivde"><b>Arşivdeki defterinizde</b><span>${arsivF} video ve sayfa · ${nk} kaynak · ${arsivN} not</span></div>`;
  g.innerHTML=h;
}
let zam=null;
document.addEventListener("input",e=>{ if(e.target.id!=="dfnt"||!ID) return; clearTimeout(zam); const x=e.target.value;
  zam=setTimeout(()=>{ yaz("n",ID,x.trim()?{ty:"Yazı",t:BAS,x,at:Date.now()}:null); },500); });
document.addEventListener("click",e=>{
  const t=e.target.closest("#dfb,#dfx,#dfort,[data-dfk2],[data-dfsil],.dfe,[data-is='dfkaydet'],[data-is='dfnot']"); if(!t||!D) return;
  if(t.id==="dfb") return ac();
  if(t.id==="dfx"||t.id==="dfort") return kapa();
  if(t.matches("[data-is='dfnot']")) return ac(true);
  if(t.matches("[data-is='dfkaydet'],[data-dfk2]")&&ID){ const on=!D.f[ID]; yaz("f",ID,on?{ty:"Yazı",t:BAS,at:Date.now()}:null); tost(on?"Yazı defterinize kaydedildi":"Yazı defterden çıkarıldı"); return; }
  if(t.classList.contains("dfe")){ const li=t.closest("li"), k=t.dataset.dfe, on=!D.e[k];
    yaz("e",k,on?{x:satirMetni(li),t:BAS,s:SLUG,at:Date.now()}:null); tost(on?"Kaynakçanıza eklendi":"Kaynakçanızdan çıkarıldı"); return; }
  if(t.dataset.dfsil){ const [ty,...r]=t.dataset.dfsil.split(":"); yaz(ty,r.join(":"),null); }
});
addEventListener("keydown",e=>{ if(e.key==="Escape"&&$("#dfp.ac")) kapa(); });
})();


/* Okur yorumları: onaylananlar servisten okunur, yeni yorum onaya gider. Servis adresi yoksa (önizleme) hiçbir şey gönderilmez. */
(()=>{
const k=document.getElementById("yorumlar"); if(!k) return;
const API=k.dataset.api, SLUG=k.dataset.yazi, liste=k.querySelector(".ylist"), say=k.querySelector(".ysay");
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const AY=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
const tar=t=>{ const d=new Date(t); return isNaN(d)?"":`${d.getDate()} ${AY[d.getMonth()]} ${d.getFullYear()}`; };
const ciz=L=>{ if(!L.length) return; say.textContent=`(${L.length})`;
  liste.innerHTML=L.map(y=>`<div class="yo${y.yazar?" ycev":""}"><div class="yb"><b>${esc(y.ad)}</b>${y.yazar?'<span class="yaz">YAZAR</span>':""}<time>${tar(y.t)}</time></div><p>${esc(y.metin)}</p></div>`).join(""); };
window.__yorumCiz=ciz;
if(API) fetch(`${API}/yorum?yazi=${encodeURIComponent(SLUG)}`).then(r=>r.ok?r.json():[]).then(ciz).catch(()=>{});
const f=k.querySelector(".yform");
f.addEventListener("submit",async e=>{ e.preventDefault(); const v=Object.fromEntries(new FormData(f)); if(v.web) return;
  let ok=true;
  if(API){ try{ const r=await fetch(`${API}/yorum`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({yazi:SLUG,ad:v.ad,eposta:v.eposta,metin:v.metin})}); ok=r.ok; }catch(x){ ok=false; } }
  f.outerHTML=ok?'<div class="yok"><b>Teşekkürler.</b>Yorumunuz ulaştı; onaylandıktan sonra burada görünecek.</div>':'<div class="yok"><b>Gönderilemedi.</b>Lütfen biraz sonra yeniden deneyin.</div>'; });
})();
