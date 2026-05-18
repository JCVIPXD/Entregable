// inventory-app.js - Conectado con API real
const API_BASE = '../../api';

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadInventory();

    document.getElementById('movementForm')?.addEventListener('submit', handleMovementSubmit);
    document.getElementById('logoutBtn')?.addEventListener('click', e => { e.preventDefault(); logout(); });
});

async function loadInventory() {
    try {
        const res = await fetchWithAuth(`${API_BASE}/inventario.php`);
        if (!res) return;
        const data = await res.json();

        renderAlerts(data.insumos);
        renderInsumoSelect(data.insumos);
        renderInsumosTable(data.insumos);
        renderMovimientos(data.movimientos);
    } catch (e) {
        console.error('Error cargando inventario:', e);
    }
}

function renderAlerts(insumos) {
    const container = document.getElementById('alertsGrid');
    if (!container) return;
    const criticos = insumos.filter(i => i.stock_status !== 'normal');
    container.innerHTML = criticos.length === 0
        ? '<p class="uk-text-muted">Sin alertas de stock crítico.</p>'
        : criticos.map(i => `
            <div class="uk-width-1-1@s uk-width-1-3@m">
                <div class="alert-card uk-card uk-card-body uk-background-${i.stock_status === 'critico' ? 'danger' : 'warning'}">
                    <p class="uk-text-small uk-text-uppercase uk-margin-remove">${i.nombre}</p>
                    <div class="uk-text-large uk-margin-small-top">${i.stock_actual} ${i.unidad}</div>
                    <p class="uk-text-small uk-text-muted">Mínimo: ${i.stock_minimo} ${i.unidad}</p>
                </div>
            </div>`).join('');
}

function renderInsumoSelect(insumos) {
    const sel = document.getElementById('insumoSelect');
    if (!sel) return;
    sel.innerHTML = '<option value="">Selecciona insumo...</option>' +
        insumos.map(i => `<option value="${i.id}">${i.nombre} (${i.stock_actual} ${i.unidad})</option>`).join('');
}

function renderInsumosTable(insumos) {
    const tbody = document.getElementById('insumosList');
    if (!tbody) return;
    tbody.innerHTML = insumos.map(i => {
        const badge = { critico: 'uk-badge-danger', bajo: 'uk-badge-warning', normal: 'uk-badge-success' }[i.stock_status];
        const label = { critico: 'Crítico', bajo: 'Bajo', normal: 'Normal' }[i.stock_status];
        const cls = { critico: 'text-danger', bajo: 'text-warning', normal: 'text-success' }[i.stock_status];
        return `<tr>
            <td>${i.nombre}</td><td>${i.unidad}</td>
            <td class="${cls}">${i.stock_actual}</td><td>${i.stock_minimo}</td>
            <td><span class="uk-badge ${badge}">${label}</span></td>
            <td><button class="uk-button uk-button-small uk-button-default">Editar</button></td>
        </tr>`;
    }).join('');
}

function renderMovimientos(movimientos) {
    const tbody = document.getElementById('movimientosList');
    if (!tbody) return;
    tbody.innerHTML = movimientos.map(m => `
        <tr>
            <td>${new Date(m.created_at).toLocaleString('es-ES')}</td>
            <td>${m.insumo}</td>
            <td><span class="uk-badge ${m.tipo === 'entrada' ? '' : m.tipo === 'salida' ? 'uk-badge-warning' : 'uk-badge-secondary'}">${m.tipo}</span></td>
            <td>${m.tipo === 'entrada' ? '+' : m.tipo === 'salida' ? '-' : '±'}${m.cantidad}</td>
            <td>${m.usuario || '-'}</td>
        </tr>`).join('');
}

async function handleMovementSubmit(e) {
    e.preventDefault();

    const insumo_id = document.getElementById('insumoSelect').value;
    const tipo      = document.getElementById('tipoMovimiento').value;
    const cantidad  = parseFloat(document.getElementById('cantidad').value);
    const obs       = document.getElementById('observaciones').value;
    const statusEl  = document.getElementById('movementStatus');
    const btn       = document.querySelector('#movementForm button[type="submit"]');

    if (!insumo_id || !tipo || !cantidad) {
        statusEl.textContent = '❌ Completa todos los campos requeridos';
        statusEl.style.color = '#d74c3b';
        return;
    }

    btn.disabled = true;
    statusEl.textContent = 'Registrando...';
    statusEl.style.color = '#b8893c';

    try {
        const res = await fetchWithAuth(`${API_BASE}/inventario.php`, {
            method: 'POST',
            body: JSON.stringify({ insumo_id, tipo, cantidad, observaciones: obs })
        });
        const data = await res.json();

        if (!res.ok) {
            statusEl.textContent = '❌ ' + (data.error || 'Error al registrar');
            statusEl.style.color = '#d74c3b';
            return;
        }

        statusEl.textContent = `✅ Movimiento registrado. Nuevo stock: ${data.nuevo_stock}`;
        statusEl.style.color = '#5fb96a';
        document.getElementById('movementForm').reset();
        loadInventory();
        setTimeout(() => { statusEl.textContent = ''; }, 4000);
    } catch (e) {
        statusEl.textContent = '❌ Error de conexión';
        statusEl.style.color = '#d74c3b';
    } finally {
        btn.disabled = false;
    }
}

