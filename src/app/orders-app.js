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
            <td>#PED-${String(p.id).padStart(3, '0')}</td>
            <td>${p.cliente_nombre}</td>
            <td>${p.tipo_producto} (x${p.cantidad})</td>
            <td>${new Date(p.fecha_entrega).toLocaleDateString('es-ES')}</td>
            <td>\u20AC${parseFloat(p.anticipo || 0).toFixed(2)}</td>
            <td><span class="${ESTADO_BADGES[p.estado] || 'uk-badge'}">${ESTADO_LABELS[p.estado] || p.estado}</span></td>
            <td>
                <select class="uk-select uk-form-small" onchange="changeStatus(${p.id}, this.value)" style="width:auto;font-size:0.82rem">
                    ${Object.entries(ESTADO_LABELS).map(([v, l]) => `<option value="${v}" ${p.estado === v ? 'selected' : ''}>${l}</option>`).join('')}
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
    const pct = parseFloat(document.getElementById('anticipoPct')?.value) || 0;
    const el = document.getElementById('anticipoMonto');
    if (el) el.value = ((total * pct) / 100).toFixed(2);
}

async function handleOrderSubmit(e) {
    e.preventDefault();
    const statusEl = document.getElementById('orderStatus');
    const btn = e.target.querySelector('button[type="submit"]');

    const body = {
        cliente_nombre: document.getElementById('clientName').value.trim(),
        cliente_telefono: document.getElementById('clientPhone').value.trim(),
        cliente_email: document.getElementById('clientEmail').value.trim(),
        tipo_producto: document.getElementById('productType').value,
        cantidad: document.getElementById('cantidad').value,
        detalles: document.getElementById('detalles').value.trim(),
        fecha_entrega: document.getElementById('fechaEntrega').value,
        precio_total: document.getElementById('precioTotal').value,
        anticipo: document.getElementById('anticipoMonto').value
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

        statusEl.textContent = `\u2705 Encargo #PED-${String(data.pedido_id).padStart(3, '0')} registrado para ${body.cliente_nombre}`;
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
