// orders-app.js - Conectado con API real
const API_BASE = '../../api';

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadOrders();

    document.getElementById('orderForm')?.addEventListener('submit', handleOrderSubmit);
    document.getElementById('logoutBtn')?.addEventListener('click', e => { e.preventDefault(); logout(); });

    // Calcular anticipo automáticamente
    document.getElementById('precioTotal')?.addEventListener('input', updateAnticipo);
    document.getElementById('anticipoPct')?.addEventListener('input', updateAnticipo);
});

async function loadOrders() {
    try {
        const res = await fetchWithAuth(`${API_BASE}/pedidos.php`);
        if (!res) return;
        const data = await res.json();

        renderSummaryCards(data.counts);
        renderOrdersTable(data.pedidos);
    } catch (e) {
        console.error('Error cargando pedidos:', e);
    }
}

function renderSummaryCards(counts) {
    const cards = document.querySelectorAll('.summary-card .uk-text-large');
    if (cards.length >= 4) {
        cards[0].textContent = counts['pendiente'] || 0;
        cards[1].textContent = counts['en_produccion'] || 0;
        cards[2].textContent = counts['listo'] || 0;
        cards[3].textContent = counts['entregado'] || 0;
    }
}

const ESTADO_LABELS = {
    pendiente: 'Pendiente',
    en_produccion: 'En Producci\u00f3n',
    listo: 'Listo para Entrega',
    entregado: 'Entregado',
    cancelado: 'Cancelado'
};

const ESTADO_BADGES = {
    pendiente: 'uk-badge',
    en_produccion: 'uk-badge uk-badge-warning',
    listo: 'uk-badge uk-badge-success',
    entregado: 'uk-badge uk-badge-secondary',
    cancelado: 'uk-badge uk-badge-danger'
};

function renderOrdersTable(pedidos) {
    const tbody = document.getElementById('ordersList');
    if (!tbody) return;
    tbody.innerHTML = pedidos.map(p => `
        <tr>
            <td>#PED-${String(p.id).padStart(3,'0')}</td>
            <td>${p.cliente_nombre}</td>
            <td>${p.tipo_producto} (x${p.cantidad})</td>
            <td>${new Date(p.fecha_entrega).toLocaleDateString('es-ES')}</td>
            <td>\u20AC${parseFloat(p.anticipo || 0).toFixed(2)}</td>
            <td><span class="${ESTADO_BADGES[p.estado] || 'uk-badge'}">${ESTADO_LABELS[p.estado] || p.estado}</span></td>
            <td>
                <select class="uk-select uk-form-small" onchange="changeStatus(${p.id}, this.value)" style="width:auto;font-size:0.82rem">
                    ${Object.entries(ESTADO_LABELS).map(([v,l]) => `<option value="${v}" ${p.estado === v ? 'selected' : ''}>${l}</option>`).join('')}
                </select>
            </td>
        </tr>`).join('');
}

async function changeStatus(id, estado) {
    try {
        const res = await fetchWithAuth(`${API_BASE}/pedidos.php`, {
            method: 'PUT',
            body: JSON.stringify({ id, estado })
        });
        if (res && res.ok) loadOrders();
    } catch (e) { console.error(e); }
}

function updateAnticipo() {
    const total = parseFloat(document.getElementById('precioTotal')?.value) || 0;
    const pct   = parseFloat(document.getElementById('anticipoPct')?.value) || 0;
    const el    = document.getElementById('anticipoMonto');
    if (el) el.value = ((total * pct) / 100).toFixed(2);
}

async function handleOrderSubmit(e) {
    e.preventDefault();
    const statusEl = document.getElementById('orderStatus');
    const btn      = e.target.querySelector('button[type="submit"]');

    const body = {
        cliente_nombre:   document.getElementById('clientName').value.trim(),
        cliente_telefono: document.getElementById('clientPhone').value.trim(),
        cliente_email:    document.getElementById('clientEmail').value.trim(),
        tipo_producto:    document.getElementById('productType').value,
        cantidad:         document.getElementById('cantidad').value,
        detalles:         document.getElementById('detalles').value.trim(),
        fecha_entrega:    document.getElementById('fechaEntrega').value,
        precio_total:     document.getElementById('precioTotal').value,
        anticipo:         document.getElementById('anticipoMonto').value
    };

    if (!body.cliente_nombre || !body.cliente_telefono || !body.tipo_producto || !body.fecha_entrega || !body.precio_total) {
        statusEl.textContent = '\u274C Completa todos los campos requeridos';
        statusEl.style.color = '#d74c3b';
        return;
    }

    btn.disabled = true;
    statusEl.textContent = 'Guardando...';
    statusEl.style.color = '#b8893c';

    try {
        const res = await fetchWithAuth(`${API_BASE}/pedidos.php`, {
            method: 'POST',
            body: JSON.stringify(body)
        });
        const data = await res.json();

        if (!res.ok) {
            statusEl.textContent = '\u274C ' + (data.error || 'Error al registrar');
            statusEl.style.color = '#d74c3b';
            return;
        }

        statusEl.textContent = `\u2705 Encargo #PED-${String(data.pedido_id).padStart(3,'0')} registrado para ${body.cliente_nombre}`;
        statusEl.style.color = '#5fb96a';
        e.target.reset();
        document.getElementById('anticipoMonto').value = '';
        loadOrders();
        setTimeout(() => { statusEl.textContent = ''; }, 4000);
    } catch (err) {
        statusEl.textContent = '\u274C Error de conexi\u00f3n';
        statusEl.style.color = '#d74c3b';
    } finally {
        btn.disabled = false;
    }
}

    { id: 'PED-001', client: 'María García', phone: '+34 634 123 456', product: 'Torta Chocolate 1Kg', deliveryDate: '2026-05-20', advance: 45, totalPrice: 150, status: 'En Producción' },
    { id: 'PED-002', client: 'Carlos López', phone: '+34 912 345 678', product: 'Pan Artesanal Surtido', deliveryDate: '2026-05-19', advance: 20, totalPrice: 40, status: 'Listo para Entrega' },
    { id: 'PED-003', client: 'Sofía Martínez', phone: '+34 654 321 987', product: 'Torta Fondant Personalizada', deliveryDate: '2026-05-25', advance: 60, totalPrice: 200, status: 'Pendiente' },
    { id: 'PED-004', client: 'Antonio Ruiz', phone: '+34 914 567 890', product: 'Surtido Variado 2Kg', deliveryDate: '2026-05-18', advance: 30, totalPrice: 100, status: 'Entregado' },
    { id: 'PED-005', client: 'Elena Herrera', phone: '+34 633 987 654', product: 'Pastel Especial Vainilla', deliveryDate: '2026-05-22', advance: 35, totalPrice: 120, status: 'En Producción' }
];

document.addEventListener('DOMContentLoaded', () => {
    const orderForm = document.getElementById('orderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', handleOrderSubmit);
    }

    // Event listener para anticipo automático
    const precioInput = document.getElementById('precioTotal');
    const anticipoPctInput = document.getElementById('anticipoPct');
    const anticipoMontoInput = document.getElementById('anticipoMonto');

    if (precioInput && anticipoPctInput && anticipoMontoInput) {
        precioInput.addEventListener('input', updateAnticipo);
        anticipoPctInput.addEventListener('input', updateAnticipo);
    }
});

function updateAnticipo() {
    const precioTotal = parseFloat(document.getElementById('precioTotal').value) || 0;
    const anticipoPct = parseFloat(document.getElementById('anticipoPct').value) || 0;
    const anticipoMontoInput = document.getElementById('anticipoMonto');

    const anticipoMonto = (precioTotal * anticipoPct) / 100;
    anticipoMontoInput.value = anticipoMonto.toFixed(2);
}

function handleOrderSubmit(e) {
    e.preventDefault();

    const clientName = document.getElementById('clientName').value;
    const clientPhone = document.getElementById('clientPhone').value;
    const productType = document.getElementById('productType').value;
    const cantidad = document.getElementById('cantidad').value;
    const detalles = document.getElementById('detalles').value;
    const fechaEntrega = document.getElementById('fechaEntrega').value;
    const anticipoMonto = parseFloat(document.getElementById('anticipoMonto').value) || 0;
    const precioTotal = parseFloat(document.getElementById('precioTotal').value) || 0;
    const statusEl = document.getElementById('orderStatus');

    // Validación
    if (!clientName || !clientPhone || !productType || !cantidad || !fechaEntrega || !precioTotal) {
        statusEl.textContent = '❌ Completa todos los campos requeridos';
        statusEl.style.color = '#d74c3b';
        return;
    }

    // Crear nuevo pedido
    const newOrder = {
        id: `PED-${String(ordersList.length + 1).padStart(3, '0')}`,
        client: clientName,
        phone: clientPhone,
        product: `${productType} (${cantidad})`,
        deliveryDate: fechaEntrega,
        advance: anticipoMonto,
        totalPrice: precioTotal,
        status: 'Pendiente',
        details: detalles,
        createdAt: new Date().toLocaleString('es-ES')
    };

    // Agregar a lista
    ordersList.push(newOrder);

    // Feedback
    statusEl.textContent = `✅ Encargo ${newOrder.id} registrado para ${clientName}`;
    statusEl.style.color = '#5fb96a';

    // Limpiar formulario
    document.getElementById('orderForm').reset();
    document.getElementById('anticipoMonto').value = '';

    // Limpiar mensaje
    setTimeout(() => {
        statusEl.textContent = '';
    }, 3000);
}

// Función para obtener badge de estado
function getStatusBadge(status) {
    const badgeMap = {
        'Pendiente': 'uk-badge',
        'En Producción': 'uk-badge uk-badge-warning',
        'Listo para Entrega': 'uk-badge uk-badge-success',
        'Entregado': 'uk-badge uk-badge-secondary'
    };

    return badgeMap[status] || 'uk-badge';
}

// Función para cambiar estado del pedido
function changeOrderStatus(orderId, newStatus) {
    const order = ordersList.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
        return true;
    }
    return false;
}

// Función para calcular días hasta entrega
function getDaysUntilDelivery(deliveryDateStr) {
    const deliveryDate = new Date(deliveryDateStr);
    const today = new Date();
    const diffTime = deliveryDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}
