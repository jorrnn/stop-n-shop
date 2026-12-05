document.addEventListener("DOMContentLoaded",()=>{
 const params=new URLSearchParams(location.search);
 const search=document.querySelector("#productSearch"),category=document.querySelector("#categoryFilter");
 if(search)search.value=params.get("q")||"";
 if(category)category.value=params.get("category")||"";
 const load=()=>renderProducts("#productGrid",{q:search?.value||"",category:category?.value||""});
 search?.addEventListener("input",load);category?.addEventListener("change",load);load();
});
