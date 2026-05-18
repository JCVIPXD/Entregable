const productsList = document.getElementById("productsList");
const cartItems = document.getElementById("cartItems");
const subtotalEl = document.getElementById("subtotal");
const discountInput = document.getElementById("discount");
const totalEl = document.getElementById("total");
const payBtn = document.getElementById("payBtn");
const cancelBtn = document.getElementById("cancelBtn");
const payStatus = document.getElementById("payStatus");
const timeDisplay = document.getElementById("timeDisplay");

let cart = {};

function updateTime() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, "0");
    const m = String(now.getMinutes()).padStart(2, "0");
    timeDisplay.textContent = `${h}:${m}`;
}

function addToCart(name, price) {
    if (!cart[name]) {
        cart[name] = { price, qty: 0 };
    }
    cart[name].qty++;
    updateCart();
}

function removeFromCart(name) {
    if (cart[name]) {
        cart[name].qty--;
        if (cart[name].qty <= 0) {
            delete cart[name];
        }
    }
    updateCart();
}

function updateCart() {
    cartItems.innerHTML = "";

    if (Object.keys(cart).length === 0) {
        cartItems.innerHTML = '<p class="uk-text-muted uk-text-center">Carrito vacío</p>';
        payBtn.disabled = true;
        return;
    }

    payBtn.disabled = false;
    let subtotal = 0;

    Object.entries(cart).forEach(([name, item]) => {
        const lineTotal = item.price * item.qty;
        subtotal += lineTotal;

        const itemDiv = document.createElement("div");
        itemDiv.className = "cart-item";
        itemDiv.innerHTML = `
            <div>
                <span class="item-name">${name}</span>
                <span class="item-qty"> x${item.qty}</span>
            </div>
            <div uk-flex>
                <span class="item-price" style="margin-right: 0.8rem;">$${lineTotal.toFixed(2)}</span>
                <button type="button" class="remove-btn" aria-label="Eliminar">✕</button>
            </div>
        `;

        itemDiv.querySelector(".remove-btn").addEventListener("click", () => {
            removeFromCart(name);
        });

        cartItems.appendChild(itemDiv);
    });

    subtotalEl.textContent = `$${subtotal.toFixed(2)}`;

    const discountPct = parseFloat(discountInput.value) || 0;
    const discountAmount = subtotal * (discountPct / 100);
    const total = subtotal - discountAmount;

    totalEl.textContent = `$${total.toFixed(2)}`;
}

if (productsList) {
    productsList.addEventListener("click", (e) => {
        if (e.target.classList.contains("product-btn")) {
            const name = e.target.dataset.name;
            const price = parseFloat(e.target.dataset.price);
            addToCart(name, price);
        }
    });
}

if (discountInput) {
    discountInput.addEventListener("change", updateCart);
}

if (payBtn) {
    payBtn.addEventListener("click", () => {
        payBtn.classList.add("is-loading");
        payStatus.textContent = "Procesando pago...";
        payStatus.style.color = "#65564b";

        setTimeout(() => {
            payBtn.classList.remove("is-loading");
            payStatus.textContent = "✓ Venta registrada y comprobante emitido.";
            payStatus.style.color = "#2a1e18";
            cart = {};
            updateCart();
        }, 1200);
    });
}

if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
        cart = {};
        updateCart();
        payStatus.textContent = "";
    });
}

updateTime();
setInterval(updateTime, 10000);
