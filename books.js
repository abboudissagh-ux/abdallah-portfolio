(() => {
  const $ = (id) => document.getElementById(id);
  const search=$("searchInput"),grid=$("bookGrid"),loading=$("loadingState"),dataState=$("dataState");
  const empty=$("emptyState"),count=$("resultsCount"),sort=$("sortSelect"),langButton=$("languageToggle");
  let books=[],category="all",lang="ar",totalExpected=1377,displayLimit=24;
  const categoryLabels={"all":{ar:"كل التصنيفات",en:"All categories"},"أدب":{ar:"أدب",en:"Literature"},"روايات":{ar:"روايات",en:"Novels"},"تاريخ":{ar:"تاريخ",en:"History"},"سياسي":{ar:"سياسي",en:"Politics"},"ثقافة عامة":{ar:"ثقافة عامة",en:"General culture"},"متفرقات":{ar:"متفرقات",en:"Miscellaneous"},"دينية":{ar:"دينية",en:"Religion"}};
  const norm=s=>String(s??"").toLocaleLowerCase("ar").normalize("NFKC").replace(/[\u064B-\u065F\u0670]/g,"").trim();
  const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let metadataCache={};try{metadataCache=JSON.parse(localStorage.getItem("abdallahBookMetadata")||"{}")}catch{}
  const saveCache=()=>{try{localStorage.setItem("abdallahBookMetadata",JSON.stringify(metadataCache))}catch{}};
  function normalTitle(s){return norm(s).replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[ًٌٍَُِّْـ]/g,"").replace(/[()[\]{}:،,؛;.!؟?–—\-_'"]/g," ").replace(/\s+/g," ").trim()}
  function titleScore(a,b){
    const x=normalTitle(a),y=normalTitle(b);if(!x||!y)return 0;if(x===y)return 1;
    const A=new Set(x.split(" ").filter(w=>w.length>1)),B=new Set(y.split(" ").filter(w=>w.length>1));if(!A.size||!B.size)return 0;
    let n=0;for(const w of A)if(B.has(w))n++;const dice=2*n/(A.size+B.size);
    return y.includes(x)||x.includes(y)?Math.max(dice,.84):dice;
  }
  function cleanDescription(s){return String(s||"").replace(/<[^>]*>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim()}
  function render(){
    const q=norm(search.value);
    let rows=books.filter(b=>{
      const meta=metadataCache[b.id]||{};
      const hay=norm([b.title,b.author,meta.authors?.join(" "),b.category,...(b.keywords||[]),b.notes,b.source,meta.description].join(" "));
      return (category==="all"||(b.category||"متفرقات")===category)&&(!q||hay.includes(q));
    });
    if(sort.value==="title-asc")rows.sort((a,b)=>String(a.title).localeCompare(String(b.title),"ar"));
    if(sort.value==="title-desc")rows.sort((a,b)=>String(b.title).localeCompare(String(a.title),"ar"));
    if(sort.value==="author-asc")rows.sort((a,b)=>String(a.author||metadataCache[a.id]?.authors?.[0]||"").localeCompare(String(b.author||metadataCache[b.id]?.authors?.[0]||""),"ar"));
    count.textContent=rows.length.toLocaleString(lang==="ar"?"ar":"en");
    $("totalRecords").textContent="/ "+totalExpected.toLocaleString(lang==="ar"?"ar":"en");
    $("activeCategory").textContent=categoryLabels[category]?.[lang]||category;
    const visible=rows.slice(0,displayLimit);
    grid.innerHTML=visible.map(b=>{
      const meta=metadataCache[b.id]||{},title=esc(b.title||"عنوان غير متوفر"),id=esc(b.id);
      const author=(b.author&&b.author!=="—"&&b.author!=="-")?b.author:((meta.score>=.88&&meta.authors?.length)?meta.authors.join("، "):(lang==="ar"?"المؤلف غير محدد":"Author not listed"));
      const cover=meta.cover?'<img class="real-cover" loading="lazy" src="'+esc(meta.cover)+'" alt="غلاف '+title+'" referrerpolicy="no-referrer">':"";
      return '<article class="book-card" tabindex="0" role="button" data-id="'+id+'"><div class="cover tone-'+(Number(b.id)%5)+'">'+cover+'<span class="book-spine"></span><span class="cover-number">NO. '+id+'</span><div class="cover-title">'+title+'</div><span class="cover-caption">EX LIBRIS · ABDALLAH</span></div><div class="card-copy"><span class="card-category">'+esc(b.category||"متفرقات")+'</span><h3>'+title+'</h3><p class="card-author">'+esc(author)+'</p><div class="card-foot"><span>'+(meta.score>=.8?"METADATA MATCH":"CATALOGUE RECORD")+'</span><b>↗</b></div></div></article>';
    }).join("");
    empty.hidden=rows.length!==0;grid.hidden=rows.length===0;
    const more=$("loadMore");more.hidden=visible.length>=rows.length||rows.length===0;
    more.textContent=lang==="ar"?"عرض المزيد من الكتب ("+(rows.length-visible.length).toLocaleString("ar")+") ↓":"LOAD MORE BOOKS ("+(rows.length-visible.length)+") ↓";
  }
  function showMetadata(meta,panel){
    const status=panel.querySelector(".lookup-status"),content=panel.querySelector(".metadata-result");
    const strong=meta.score>=.88;
    status.textContent=strong?(lang==="ar"?"تطابق عنوان قوي — راجع بيانات الطبعة":"Strong title match — edition still needs review"):(lang==="ar"?"تطابق جزئي — تحقق من العنوان والطبعة":"Partial title match — verify title and edition");
    const author=meta.authors?.length?meta.authors.join("، "):(lang==="ar"?"غير متاح":"Not listed");
    content.innerHTML=(meta.cover?'<img class="metadata-cover" src="'+esc(meta.cover)+'" alt="Book cover" referrerpolicy="no-referrer">':"")+
      '<div class="metadata-copy"><span class="metadata-source">'+esc(meta.source||"GOOGLE BOOKS")+' · '+Math.round(meta.score*100)+'% TITLE SIMILARITY</span><h3>'+esc(meta.matchedTitle)+'</h3><p><b>'+(lang==="ar"?"المؤلف: ":"Author: ")+'</b>'+esc(author)+'</p>'+
      (meta.publisher?'<p><b>'+(lang==="ar"?"الناشر: ":"Publisher: ")+'</b>'+esc(meta.publisher)+'</p>':"")+
      (meta.publishedDate?'<p><b>'+(lang==="ar"?"تاريخ النشر: ":"Published: ")+'</b>'+esc(meta.publishedDate)+'</p>':"")+
      (meta.description?'<p class="metadata-description">'+esc(meta.description)+'</p>':"")+
      (meta.infoLink?'<a class="metadata-link" href="'+esc(meta.infoLink)+'" target="_blank" rel="noopener">OPEN SOURCE RECORD ↗</a>':"")+
      '<p class="metadata-caveat">'+(lang==="ar"?"بيانات فهرسة خارجية؛ تشابه العنوان لا يثبت تطابق الطبعة.":"External catalogue data; title similarity does not confirm the exact edition.")+'</p></div>';
    content.hidden=false;
  }
  async function lookupBook(book,panel){
    const status=panel.querySelector(".lookup-status");
    if(metadataCache[book.id]&&metadataCache[book.id].cover){showMetadata(metadataCache[book.id],panel);return}
    status.textContent=lang==="ar"?"جارٍ البحث في Google Books…":"Searching Google Books…";
    try{
      const url="https://www.googleapis.com/books/v1/volumes?q="+encodeURIComponent('"'+book.title+'"')+"&maxResults=10&printType=books";
      let response=await fetch(url);if(!response.ok)throw new Error("Request failed");
      let payload=await response.json();
      let matches=(payload.items||[]).map(item=>({info:item.volumeInfo||{},score:titleScore(book.title,item.volumeInfo?.title||"")}));
      matches.sort((a,b)=>b.score-a.score);let best=matches[0];
      if(!best||best.score<.72){
        const fallback=await fetch("https://www.googleapis.com/books/v1/volumes?q="+encodeURIComponent(book.title)+"&maxResults=10&printType=books");
        if(fallback.ok){const data=await fallback.json(),extra=(data.items||[]).map(item=>({info:item.volumeInfo||{},score:titleScore(book.title,item.volumeInfo?.title||"")}));extra.sort((a,b)=>b.score-a.score);if(extra[0]&&(!best||extra[0].score>best.score))best=extra[0]}
      }
      if(!best||best.score<.72){status.textContent=lang==="ar"?"لم يظهر تطابق موثوق؛ لم نضف بيانات تخمينية.":"No reliable match found. No guessed data was added.";return}
      const info=best.info,images=info.imageLinks||{};
      metadataCache[book.id]={...(metadataCache[book.id]||{}),score:best.score,matchedTitle:info.title||"",authors:info.authors||metadataCache[book.id]?.authors||[],description:cleanDescription(info.description)||metadataCache[book.id]?.description||"",cover:images.thumbnail||images.smallThumbnail||images.small||metadataCache[book.id]?.cover||"",publisher:info.publisher||metadataCache[book.id]?.publisher||"",publishedDate:info.publishedDate||metadataCache[book.id]?.publishedDate||"",categories:info.categories||[],isbn:(info.industryIdentifiers||[]).map(x=>x.identifier),infoLink:metadataCache[book.id]?.infoLink||info.infoLink||info.previewLink||"",source:metadataCache[book.id]?.source||"Google Books"};
      saveCache();showMetadata(metadataCache[book.id],panel);render();
    }catch{status.textContent=lang==="ar"?"تعذر الاتصال بمصدر الكتب حالياً. حاول لاحقاً.":"Could not reach the book data source. Try again later."}
  }
  function openDetail(book){
    const params=new URLSearchParams(location.search);params.set("book",book.id);history.replaceState({},"",location.pathname+"?"+params.toString()+"#catalogue");
    const old=document.querySelector(".detail-overlay");if(old)old.remove();
    const author=(book.author&&book.author!=="—"&&book.author!=="-")?book.author:(lang==="ar"?"غير محدد":"Not listed");
    const overlay=document.createElement("div");overlay.className="detail-overlay";
    overlay.innerHTML='<div class="detail-dialog" role="dialog" aria-modal="true" aria-label="'+esc(book.title)+'"><button class="detail-close" aria-label="Close">×</button><span class="section-index">EX LIBRIS / RECORD '+esc(book.id)+'</span><div class="detail-heading"><div><h2>'+esc(book.title)+'</h2><p class="detail-author">'+esc(author)+'</p></div><span class="detail-category">'+esc(book.category||"متفرقات")+'</span></div>'+
      '<div class="detail-row"><small>'+(lang==="ar"?"المصدر الأصلي":"ORIGINAL SOURCE")+'</small><p>'+esc(book.source||"غير محدد")+'</p></div>'+
      (book.notes?'<div class="detail-row"><small>'+(lang==="ar"?"ملاحظات الفهرسة":"CATALOGUE NOTES")+'</small><p>'+esc(book.notes)+'</p></div>':"")+
      '<section class="lookup-panel"><div class="lookup-heading"><div><span class="section-index">BIBLIOGRAPHIC ENRICHMENT</span><h3>'+(lang==="ar"?"بيانات الكتاب من الويب":"Book details from the web")+'</h3></div><button class="lookup-button">'+(lang==="ar"?"تحقق من البيانات":"CHECK DETAILS")+'</button></div><p class="lookup-status">'+(lang==="ar"?"لم يتم التحقق من هذا السجل بعد.":"This record has not been checked yet.")+'</p><div class="metadata-result" hidden></div></section></div>';
    document.body.appendChild(overlay);const panel=overlay.querySelector(".lookup-panel");
    overlay.querySelector(".lookup-button").onclick=()=>lookupBook(book,panel);
    if(metadataCache[book.id])showMetadata(metadataCache[book.id],panel);
    overlay.querySelector(".detail-close").onclick=()=>overlay.remove();
    overlay.addEventListener("click",e=>{if(e.target===overlay)overlay.remove()});
    const close=e=>{if(e.key==="Escape"){overlay.remove();document.removeEventListener("keydown",close)}};document.addEventListener("keydown",close);
  }
  grid.addEventListener("click",e=>{const card=e.target.closest(".book-card");if(card){const b=books.find(x=>String(x.id)===card.dataset.id);if(b)openDetail(b)}});
  grid.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){const card=e.target.closest(".book-card");if(card){e.preventDefault();const b=books.find(x=>String(x.id)===card.dataset.id);if(b)openDetail(b)}}});
  search.addEventListener("input",()=>{displayLimit=24;render()});sort.addEventListener("change",()=>{displayLimit=24;render()});
  $("loadMore").addEventListener("click",()=>{displayLimit+=24;render()});
  $("categoryFilters").addEventListener("click",e=>{const btn=e.target.closest("[data-category]");if(!btn)return;category=btn.dataset.category;displayLimit=24;document.querySelectorAll(".category-chip").forEach(x=>x.classList.toggle("active",x===btn));render()});
  $("clearFilters").addEventListener("click",()=>{search.value="";category="all";sort.value="original";displayLimit=24;document.querySelectorAll(".category-chip").forEach(x=>x.classList.toggle("active",x.dataset.category==="all"));render()});
  langButton.addEventListener("click",()=>{lang=lang==="ar"?"en":"ar";document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";langButton.textContent=lang==="ar"?"EN":"عربي";document.querySelectorAll("[data-ar][data-en]").forEach(el=>el.innerHTML=el.dataset[lang]);search.placeholder=search.dataset[lang+"Placeholder"];render()});
  document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();search.focus()}});
  document.querySelectorAll(".brand-logo").forEach(img=>img.addEventListener("error",()=>{img.hidden=true;const fallback=img.parentElement.querySelector(".brand-fallback");if(fallback)fallback.style.display="block"}));
  fetch("book-metadata.json").then(r=>r.ok?r.json():{}).catch(()=>({})).then(extra=>{Object.assign(metadataCache,extra);return fetch("books.json")}).then(r=>{if(!r.ok)throw new Error("catalogue not found");return r.json()}).then(payload=>{
    books=Array.isArray(payload)?payload:(payload.books||[]);totalExpected=payload.totalExpected||books.length;loading.hidden=true;
    if(!books.length){dataState.hidden=false;return}render();
    const id=new URLSearchParams(location.search).get("book");if(id){const b=books.find(x=>String(x.id)===id);if(b)openDetail(b)}
  }).catch(()=>{loading.hidden=true;dataState.hidden=false});
})();