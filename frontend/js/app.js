const API = "";
const CART_KEY = "stopnshop_cart";
const naira = value => "₦" + Number(value || 0).toLocaleString("en-NG");
async function api(url, options = {}) {
  const response = await fetch(API + url, {
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Something went wrong.");
  return data;
}
function getCart(){ try{return JSON.parse(localStorage.getItem(CART_KEY)||"[]")}catch{return []} }
function setCart(cart){localStorage.setItem(CART_KEY,JSON.stringify(cart));updateCartCount()}
function updateCartCount(){const el=document.querySelectorAll("[data-cart-count]");const count=getCart().reduce((s,x)=>s+x.quantity,0);el.forEach(n=>n.textContent=count)}
function addToCart(productId){const cart=getCart();const found=cart.find(x=>x.id===Number(productId));if(found)found.quantity++;else cart.push({id:Number(productId),quantity:1});setCart(cart);alert("Added to your cart.")}

async function renderProducts(target, options={}) {
  const grid=document.querySelector(target); if(!grid)return;
  grid.innerHTML='<p class="muted">Loading products...</p>';
  try{
    const params=new URLSearchParams();
    if(options.featured)params.set("featured","true");
    if(options.q)params.set("q",options.q);
    if(options.category)params.set("category",options.category);
    const products=await api("/api/products?"+params.toString());
    grid.innerHTML=products.length?products.map(p=>`<article class="popular-product-card">
      <a class="popular-product-image" href="product-details.html?id=${p.id}">
        <img src="${p.image||'https://placehold.co/600x450?text=STOP+N+SHOP'}" alt="${escapeHTML(p.name)}" onerror="this.src='https://placehold.co/600x450?text=STOP+N+SHOP'">
      </a>
      <div class="popular-product-info">
        <p class="popular-product-category">${escapeHTML(p.category)} · ${escapeHTML(p.unit||"")}</p>
        <h3>${escapeHTML(p.name)}</h3>
        <div class="popular-product-price">${naira(p.price)} ${p.oldPrice?`<span>${naira(p.oldPrice)}</span>`:""}</div>
        <button class="popular-add-button" onclick="addToCart(${p.id})">Add to cart <span>＋</span></button>
      </div>
    </article>`).join(""):'<div class="empty">No products found.</div>';
  }catch(e){grid.innerHTML=`<p class="notice">${escapeHTML(e.message)}</p>`}
}

function escapeHTML(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function currentUser(){try{return (await api("/api/auth/me")).user}catch{return null}}
async function logout(){await api("/api/auth/logout",{method:"POST",body:"{}"});location.href="index.html"}
document.addEventListener("DOMContentLoaded",()=>{
  updateCartCount();
  document.querySelectorAll("[data-logout]").forEach(b=>b.addEventListener("click",logout));
  const search=document.querySelector("#siteSearch");
  if(search)search.addEventListener("keydown",e=>{if(e.key==="Enter")location.href="products.html?q="+encodeURIComponent(search.value)});
});
