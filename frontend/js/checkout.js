document.addEventListener("DOMContentLoaded",async()=>{
 const form=document.querySelector("#checkoutForm");if(!form)return;
 const user=await currentUser();if(!user){location.href="login.html?next=checkout.html";return}
 form.elements.name.value=user.name||"";form.elements.phone.value=user.phone||"";
 const cart=getCart();if(!cart.length){location.href="cart.html";return}
 const products=await api("/api/products");const subtotal=cart.reduce((s,c)=>{const p=products.find(x=>x.id===c.id);return s+(p?p.price*c.quantity:0)},0);
 const delivery=subtotal>=100000?0:2500;document.querySelector("#checkoutTotal").textContent=naira(subtotal+delivery);
 form.addEventListener("submit",async e=>{
  e.preventDefault();const msg=form.querySelector(".form-message");msg.textContent="Submitting order...";
  const customer={name:form.elements.name.value,phone:form.elements.phone.value,address:form.elements.address.value};
  try{
   const {order}=await api("/api/orders",{method:"POST",body:JSON.stringify({items:cart,customer,notes:form.elements.notes.value})});
   setCart([]);
   const config=await api("/api/config");
   const orderItems = cart.map((item, index) => {
  const product = products.find(p => p.id === item.id);
  if (!product) return null;

  const quantity = Number(item.quantity);
  const price = Number(product.price);
  const itemTotal = price * quantity;

  return `${index + 1}. ${product.name}
   Quantity: ${quantity}
   Unit price: ${naira(price)}
   Subtotal: ${naira(itemTotal)}`;
}).filter(Boolean).join("\n\n");

const message = `Hello STOP N SHOP! 👋

I have successfully placed an order.

ORDER NUMBER: ${order.id}

CUSTOMER DETAILS
Name: ${customer.name}
Phone: ${customer.phone}
Delivery Address: ${customer.address}

MY ORDER
${orderItems}

ORDER SUMMARY
Subtotal: ${naira(subtotal)}
Delivery Fee: ${delivery === 0 ? "FREE" : naira(delivery)}
TOTAL: ${naira(order.total)}

Please confirm my order and let me know the payment and delivery arrangements.

Thank you! I look forward to your response. 😊`;

const text = encodeURIComponent(message);
   msg.innerHTML=`Order placed successfully! Your order number is <b>${order.id}</b>.`;
   if(config.whatsappNumber){const a=document.createElement("a");a.className="btn";a.target="_blank";a.rel="noopener";a.href=`https://wa.me/${config.whatsappNumber}?text=${text}`;a.textContent="Continue on WhatsApp";form.appendChild(a)}
  }catch(err){msg.textContent=err.message}
 });
});
