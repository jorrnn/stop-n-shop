document.addEventListener("DOMContentLoaded", async () => {
  const root = document.querySelector("#cartItems");
  if (!root) return;

  async function draw() {
    const cart = getCart();

    if (!cart.length) {
      root.innerHTML = '<div class="empty">Your cart is empty. <a class="text-link" href="products.html">Continue shopping</a></div>';
      document.querySelector("#cartSummary").innerHTML = "";
      return;
    }

    try {
      const all = await api("/api/products");
      const rows = cart
        .map(c => ({ cart: c, p: all.find(p => p.id === c.id) }))
        .filter(x => x.p);

      root.innerHTML = rows.map(({ cart: c, p }) => `
        <div class="cart-row">
          <img src="${p.image}" alt="${escapeHTML(p.name)}">

          <div>
            <b>${escapeHTML(p.name)}</b>
            <p class="muted">${naira(p.price)}</p>
          </div>

          <div class="qty">
            <button type="button" data-minus="${p.id}" aria-label="Decrease quantity">−</button>
            ${c.quantity}
            <button type="button" data-plus="${p.id}" aria-label="Increase quantity">+</button>
          </div>

          <b class="line-total">${naira(p.price * c.quantity)}</b>

          <button
            type="button"
            class="remove-item"
            data-remove="${p.id}"
            aria-label="Remove ${escapeHTML(p.name)} from cart"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 6h18"></path>
              <path d="M8 6V4h8v2"></path>
              <path d="m19 6-1 14H6L5 6"></path>
              <path d="M10 11v5"></path>
              <path d="M14 11v5"></path>
            </svg>
            <span>Remove</span>
          </button>
        </div>
      `).join("");

      const subtotal = rows.reduce(
        (s, x) => s + x.p.price * x.cart.quantity,
        0
      );

      const delivery = subtotal >= 100000 ? 0 : 2500;

      document.querySelector("#cartSummary").innerHTML = `
        <div class="summary">
          <h3>Order summary</h3>
          <div><span>Subtotal</span><b>${naira(subtotal)}</b></div>
          <div><span>Delivery</span><b>${delivery ? naira(delivery) : "FREE"}</b></div>
          <hr>
          <div><b>Total</b><b>${naira(subtotal + delivery)}</b></div>
          <a class="btn" href="checkout.html">Proceed to checkout</a>
        </div>
      `;

    } catch (e) {
      root.innerHTML = `<p class="notice">${escapeHTML(e.message)}</p>`;
    }
  }

  root.addEventListener("click", e => {
    const button = e.target.closest("button[data-plus], button[data-minus], button[data-remove]");
    if (!button) return;

    const id = Number(
      button.dataset.plus ||
      button.dataset.minus ||
      button.dataset.remove
    );

    if (!id) return;

    let cart = getCart();
    const item = cart.find(x => x.id === id);

    if (button.dataset.plus && item) {
      item.quantity++;
    }

    if (button.dataset.minus && item) {
      item.quantity--;

      if (item.quantity < 1) {
        cart = cart.filter(x => x.id !== id);
      }
    }

    if (button.dataset.remove) {
      cart = cart.filter(x => x.id !== id);
    }

    setCart(cart);
    draw();
  });

  draw();
});
