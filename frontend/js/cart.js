document.addEventListener("DOMContentLoaded",async()=>{
 const root=document.querySelector("#cartItems");if(!root)return;
 async function draw(){
  const cart=getCart();if(!cart.length){root.innerHTML='<div class="empty">Your cart is empty. <a class="text-link" href="products.html">Continue shopping</a></div>';document.querySelector("#cartSummary").innerHTML="";return}
  try{
   const all=await api("/api/products");const rows=cart.map(c=>({cart:c,p:all.find(p=>p.id===c.id)})).filter(x=>x.p);
   root.innerHTML=rows.map(({cart:c,p})=>`<div class="cart-row"><img src="${p.image}" alt=""><div><b>${escapeHTML(p.name)}</b><p class="muted">${naira(p.price)}</p></div><div class="qty"><button data-minus="${p.id}">−</button>${c.quantity}<button data-plus="${p.id}">+</button></div><b class="line-total">${naira(p.price*c.quantity)}</b><button data-remove="${p.id}">Remove</button></div>`).join("");
   const subtotal=rows.reduce((s,x)=>s+x.p.price*x.cart.quantity,0),delivery=subtotal>=100000?0:2500;
   document.querySelector("#cartSummary").innerHTML=`<div class="summary"><h3>Order summary</h3><div><span>Subtotal</span><b>${naira(subtotal)}</b></div><div><span>Delivery</span><b>${delivery?naira(delivery):"FREE"}</b></div><hr><div><b>Total</b><b>${naira(subtotal+delivery)}</b></div><a class="btn" href="checkout.html">Proceed to checkout</a></div>`;
  }catch(e){root.innerHTML=`<p class="notice">${escapeHTML(e.message)}</p>`}
 }
 root.addEventListener("click",e=>{
  const id=Number(e.target.dataset.plus||e.target.dataset.minus||e.target.dataset.remove);if(!id)return;
  let cart=getCart();const item=cart.find(x=>x.id===id);
  if(e.target.dataset.plus&&item)item.quantity++;
  if(e.target.dataset.minus&&item){item.quantity--;if(item.quantity<1)cart=cart.filter(x=>x.id!==id)}
  if(e.target.dataset.remove)cart=cart.filter(x=>x.id!==id);
  setCart(cart);draw();
 });draw();
});
