document.addEventListener("DOMContentLoaded",async()=>{
 const gate=document.querySelector("#adminGate"),area=document.querySelector("#adminArea");
 try{const user=await currentUser();if(!user||user.role!=="admin"){gate.innerHTML='<p class="notice">Administrator login required. <a href="login.html">Log in</a> with the admin account configured in your .env file.</p>';return}
 gate.hidden=true;area.hidden=false;await loadAll();
 }catch(e){gate.textContent=e.message}
 async function loadAll(){
  const [summary,products,orders,customers]=await Promise.all([api("/api/admin/summary"),api("/api/admin/products"),api("/api/admin/orders"),api("/api/admin/customers")]);
  document.querySelector("#stats").innerHTML=[["Products",summary.products],["Customers",summary.customers],["Orders",summary.orders],["Order value",naira(summary.revenue)]].map(x=>`<div class="stat"><b>${x[1]}</b>${x[0]}</div>`).join("");
  document.querySelector("#adminProducts").innerHTML=products.map(p=>`<tr><td>${escapeHTML(p.name)}</td><td>${naira(p.price)}</td><td>${p.stock}</td><td>${p.active===false?"Hidden":"Active"}</td><td><button data-delete-product="${p.id}">Hide</button></td></tr>`).join("");
  document.querySelector("#adminOrders").innerHTML=orders.map(o=>`<tr><td>${o.id}</td><td>${escapeHTML(o.customer.name)}</td><td>${naira(o.total)}</td><td><select data-status="${o.id}">${["Order received","Confirmed","Processing","Ready for delivery","Delivered","Cancelled"].map(s=>`<option ${s===o.status?"selected":""}>${s}</option>`).join("")}</select></td></tr>`).join("");
  document.querySelector("#adminCustomers").innerHTML=customers.map(c=>`<tr><td>${escapeHTML(c.name)}</td><td>${escapeHTML(c.email)}</td><td>${escapeHTML(c.phone)}</td></tr>`).join("");
 }
 document.querySelector("#productForm").addEventListener("submit",async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target).entries());d.price=Number(d.price);d.stock=Number(d.stock);d.featured=d.featured==="on";try{await api("/api/admin/products",{method:"POST",body:JSON.stringify(d)});e.target.reset();await loadAll()}catch(err){alert(err.message)}});
 document.addEventListener("click",async e=>{const id=e.target.dataset.deleteProduct;if(id&&confirm("Hide this product from the store?")){await api("/api/admin/products/"+id,{method:"DELETE"});loadAll()}});
 document.addEventListener("change",async e=>{const id=e.target.dataset.status;if(id){await api("/api/admin/orders/"+id,{method:"PATCH",body:JSON.stringify({status:e.target.value})});loadAll()}});
});
