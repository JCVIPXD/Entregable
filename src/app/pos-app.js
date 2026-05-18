// pos-app.js - Conectado con API real
const API_BASE = '../../api';

const productsList  = document.getElementById("productsList");
const cartItems     = document.getElementById("cartItems");
const subtotalEl    = document.getElementById("subtotal");
const discountInput = document.getElementById("discount");
const totalEl       = document.getElementById("total");
const payBtn        = document.getElementById("payBtn");
const cancelBtn     = document.getElementById("cancelBtn");
const payStatus     = document.getElementById("payStatus");
const timeDisplay   = document.getElementById("timeDisplay");
const payMethod     = document.getElementById("payMethod");

let cart = {};          // { name: { product_id, price, qty } }
let allProducts = [];   // cache de productos del servidor

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadProducts();
    document.getElementById('logoutBtn')?.addEventListener('click', e => { e.preventDefault(); logout(); });
});

function updateTime() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, "0");
    const m = String(now.getMinutes()).padStart(2, "0");
    if (timeDisplay) timeDisplay.textContent = `${h}:${m}`;
}

async function loadProducts() {
    try {
        const res = await fetchWithAuth(`${API_BASE}/ventas.php?action=products`);
        if (!res || !res.ok) return;
        const data = await res.json();
        allProducts = data.products || [];
        renderProductButtons(allProducts);
    } catch (e) {
        console.error('Error cargando productos:', e);
    }
}

function renderProductButtons(products) {
    if (!productsList) return;
    productsList.innerHTML = products.map(p => `
        <button type="button" class="product-btn"
            data-id="${p.id}" data-name="${p.nombre}" data-price="${p.precio}">
            <span class="product-name">${p.nombre}</span>
            <span class="product-price">€${parseFloat(p.precio).toFixed(2)}</span>
        </button>`).join('');
}

function addToCart(id, name, price) {
    if (!cart[name]) {
        cart[name] = { product_id: id, price, qty: 0 };
    }
    cart[name].qty++;
    updateCart();
}

function removeFromCart(name) {
    if (cart[name]) {
        cart[name].qty--;
        if (cart[name].qty <= 0) delete cart[name];
    }
    updateCart();
}

function updateCart() {
    cartItems.innerHTML = "";

    if (Object.keys(cart).length === 0) {
        cartItems.innerHTML = '<p class="uk-text-muted uk-text-center">Carrito vacío</p>';
        if (payBtn) payBtn.disabled = true;
        return;
    }

    if (payBtn) payBtn.disabled = false;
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
                <span class="item-price" style="margin-right: 0.8rem;">€${lineTotal.toFixed(2)}</span>
                <button type="button" class="remove-btn" aria-label="Eliminar">✕</button>
            </div>
        `;

        itemDiv.querySelector(".remove-btn").addEventListener("click", () => {
            removeFromCart(name);
        });

        cartItems.appendChild(itemDiv);
    });

    subtotalEl.textContent = `€${subtotal.toFixed(2)}`;

    const discountPct    = parseFloat(discountInput?.value) || 0;
    const discountAmount = subtotal * (discountPct / 100);
    const total          = subtotal - discountAmount;

    totalEl.textContent = `€${total.toFixed(2)}`;
}

if (productsList) {
    productsList.addEventListener("click", (e) => {
        const btn = e.target.closest(".product-btn");
        if (btn) {
            addToCart(parseInt(btn.dataset.id), btn.dataset.name, parseFloat(btn.dataset.price));
        }
    });
}

if (discountInput) {
    discountInput.addEventListener("change", updateCart);
}

if (payBtn) {
    payBtn.addEventListener("click", async () => {
        payBtn.disabled = true;
        payBtn.classList.add("is-loading");
        payStatus.textContent = "Procesando pago...";
        payStatus.style.color = "#65564b";

        const subtotal = Object.values(cart).reduce((s, i) => s + i.price * i.qty, 0);
        const discountPct    = parseFloat(discountInput?.value) || 0;
        const discountAmount = subtotal * (discountPct / 100);

        const items = Object.entries(cart).map(([, item]) => ({
            product_id: item.product_id,
            precio:     item.price,
            qty:        item.qty
        }));

        try {
            const res = await fetchWithAuth(`${API_BASE}/ventas.php`, {
                method: 'POST',
                body: JSON.stringify({
                    items,
                    descuento:    discountAmount,
                    metodo_pago:  payMethod?.value || 'efectivo'
                })
            });
            const data = await res.json();

            if (!res.ok) {
                payStatus.textContent = '❌ ' + (data.error || 'Error al registrar venta');
                payStatus.style.color = '#d74c3b';
                payBtn.disabled = false;
                return;
            }

            payStatus.textContent = `✓ Venta #${data.sale_id} registrada — Total: €${parseFloat(data.total).toFixed(2)}`;
            payStatus.style.color = "#2a1e18";
            cart = {};
            updateCart();
            if (discountInput) discountInput.value = '';
        } catch (err) {
            payStatus.textContent = '❌ Error de conexión';
            payStatus.style.color = '#d74c3b';
        } finally {
            payBtn.classList.remove("is-loading");
            payBtn.disabled = Object.keys(cart).length === 0;
        }
    });
}

if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
        cart = {};
        updateCart();
        payStatus.textContent = "";
        if (discountInput) discountInput.value = '';
    });
}

updateTime();
setInterval(updateTime, 10000);

