(() => {
  const $ = (id) => document.getElementById(id);
  const search = $("searchInput"), grid = $("bookGrid"), loading = $("loadingState"), dataState = $("dataState");
  const empty = $("emptyState"), count = $("resultsCount"), sort = $("sortSelect"), langButton = $("languageToggle");
  let books = [], category = "all", lang = "ar", totalExpected = 1377, displayLimit = 24;
  const categoryLabels = {"all":{ar:"كل التصنيفات",en:"All categories"},"أدب":{ar:"أدب",en:"Literature"},"روايات":{ar:"روايات",en:"Novels"},"تاريخ":{ar:"تاريخ",en:"History"},"سياسي":{ar:"سياسي",en:"Politics"},"ثقافة عامة":{ar:"ثقافة عامة",en:"General culture"},"متفرقات":{ar:"متفرقات",en:"Miscellaneous"},"دينية":{ar:"دينية",en:"Religion"}};
  const norm = (s) => String(s ?? "").toLocaleLowerCase("ar").normalize("NFKC").replace(/[\u064B-\u065F\u0670]/g,"").trim();
  const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function render() {
    const q = norm(search.value);
    let rows = books.filter(b => {
      const cat = b.category || "متفرقات";
      const haystack = norm([b.title,b.author,b.category,...(b.keywords||[]),b.notes,b.source].join(" "));
      return (category === "all" || cat === category) && (!q || haystack.includes(q));
    });
    const mode = sort.value;
    if (mode === "title-asc") rows.sort((a,b)=>String(a.title).localeCompare(String(b.title),"ar"));
    if (mode === "title-desc") rows.sort((a,b)=>String(b.title).localeCompare(String(a.title),"ar"));
    if (mode === "author-asc") rows.sort((a,b)=>String(a.author||"").localeCompare(String(b.author||""),"ar"));
    count.textContent = rows.length.toLocaleString(lang === "ar" ? "ar" : "en");
    $("totalRecords").textContent = "/ " + totalExpected.toLocaleString(lang === "ar" ? "ar" : "en");
    $("activeCategory").textContent = categoryLabels[category]?.[lang] || category;
    const visibleRows = rows.slice(0, displayLimit);
    grid.innerHTML = visibleRows.map(b => {
      const id = escapeHtml(b.id ?? "");
      const title = escapeHtml(b.title || "عنوان غير متوفر");
      const author = b.author && b.author !== "—" && b.author !== "-" ? escapeHtml(b.author) : (lang === "ar" ? "المؤلف غير محدد" : "Author not listed");
      const cat = escapeHtml(b.category || "متفرقات");
      return '<article class="book-card" tabindex="0" role="button" data-id="'+id+'"><div class="cover"><span class="book-spine"></span><span class="cover-number">NO. '+id+'</span><div class="cover-title">'+title+'</div></div><div class="card-copy"><span class="card-category">'+cat+'</span><h3>'+title+'</h3><p class="card-author">'+author+'</p><div class="card-foot"><span>'+escapeHtml(b.source || "CATALOGUE")+'</span><b>↗</b></div></div></article>';
    }).join("");
    empty.hidden = rows.length !== 0;
    grid.hidden = rows.length === 0;
  }
  function openDetail(book) {
    const params = new URLSearchParams(location.search);
    params.set("book", book.id);
    history.replaceState({}, "", location.pathname + "?" + params.toString() + "#catalogue");
    const details = [
      ["العنوان", book.title],["المؤلف", (book.author && book.author !== "—" && book.author !== "-") ? book.author : "غير محدد"],["المصدر", book.source || "غير محدد"],
      ["ملاحظات", book.notes || "لا توجد ملاحظات إضافية"],["التصنيف", book.category || "متفرقات"]
    ].filter(([,v]) => v);
    const existing = document.querySelector(".detail-overlay"); if(existing) existing.remove();
    const overlay = document.createElement("div"); overlay.className = "detail-overlay";
    overlay.innerHTML = '<div class="detail-dialog" role="dialog" aria-modal="true"><button class="detail-close" aria-label="Close">×</button><span class="section-index">BOOK RECORD / '+escapeHtml(book.id)+'</span><h2>'+escapeHtml(book.title)+'</h2>'+details.map(([k,v])=>'<div class="detail-row"><small>'+escapeHtml(k)+'</small><p>'+escapeHtml(v)+'</p></div>').join("")+'</div>';
    document.body.appendChild(overlay);
    overlay.querySelector(".detail-close").onclick=()=>overlay.remove();
    overlay.addEventListener("click",e=>{if(e.target===overlay)overlay.remove()});
    const close=e=>{if(e.key==="Escape"){overlay.remove();document.removeEventListener("keydown",close)}};
    document.addEventListener("keydown",close);
  }
  grid.addEventListener("click",e=>{const card=e.target.closest(".book-card");if(card){const b=books.find(x=>String(x.id)===card.dataset.id);if(b)openDetail(b)}});
  grid.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){const card=e.target.closest(".book-card");if(card){e.preventDefault();const b=books.find(x=>String(x.id)===card.dataset.id);if(b)openDetail(b)}}});
  search.addEventListener("input",()=>{displayLimit=24;render()}); sort.addEventListener("change",()=>{displayLimit=24;render()});
  $("loadMore").addEventListener("click",()=>{displayLimit+=24;render()});
  $("categoryFilters").addEventListener("click",e=>{const btn=e.target.closest("[data-category]");if(!btn)return;category=btn.dataset.category;displayLimit=24;document.querySelectorAll(".category-chip").forEach(x=>x.classList.toggle("active",x===btn));render()});
  $("clearFilters").addEventListener("click",()=>{search.value="";category="all";sort.value="original";displayLimit=24;document.querySelectorAll(".category-chip").forEach(x=>x.classList.toggle("active",x.dataset.category==="all"));render()});
  langButton.addEventListener("click",()=>{lang=lang==="ar"?"en":"ar";document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";langButton.textContent=lang==="ar"?"EN":"عربي";document.querySelectorAll("[data-ar][data-en]").forEach(el=>el.innerHTML=el.dataset[lang]);search.placeholder=search.dataset[lang+"Placeholder"];render()});
  document.addEventListener("keydown",e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();search.focus()}});
  fetch("books.json").then(r=>{if(!r.ok)throw new Error("catalogue not found");return r.json()}).then(payload=>{
    books=Array.isArray(payload)?payload:(payload.books||[]);
    totalExpected = payload.totalExpected || books.length;
    loading.hidden=true;
    if(!books.length){dataState.hidden=false;return}
    render();
    const id=new URLSearchParams(location.search).get("book");if(id){const b=books.find(x=>String(x.id)===id);if(b)openDetail(b)}
  }).catch(()=>{loading.hidden=true;dataState.hidden=false});
})();