// production-app.js - Conectado con API real
const API_BASE = '../../api';

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    const today = new Date().toISOString().split('T')[0];
    updateCurrentDate();
    loadProduction(today);

    document.getElementById('productionForm')?.addEventListener('submit', handleProductionSubmit);
    document.getElementById('logoutBtn')?.addEventListener('click', e => { e.preventDefault(); logout(); });
});

function updateCurrentDate() {
    const dateEl = document.getElementById('currentDate');
    if (dateEl) {
        const opts = { day: 'numeric', month: 'long', year: 'numeric' };
        dateEl.textContent = new Date().toLocaleDateString('es-ES', opts);
    }
}

async function loadProduction(fecha) {
    try {
        const res = await fetchWithAuth(`${API_BASE}/produccion.php?fecha=${fecha}`);
        if (!res) return;
        const data = await res.json();

        renderSummary(data.resumen);
        renderProductSelect(data.plan);
        renderPlanTable(data.plan);
    } catch (e) {
        console.error('Error cargando produccion:', e);
    }
}

function renderSummary(r) {
    const cards = document.querySelectorAll('.summary-card .uk-text-large');
    if (cards.length >= 4) {
        cards[0].textContent = r.total_planificado || 0;
        cards[1].textContent = (r.porcentaje || 0) + '%';
        const variacion = (r.total_producido || 0) - (r.total_planificado || 0);
        cards[2].textContent = (variacion >= 0 ? '+' : '') + variacion;
        cards[3].textContent = r.porcentaje >= 100 ? 'Completado' : 'En Curso';
    }
}

function renderProductSelect(plan) {
    const sel = document.getElementById('productSelect');
    if (!sel) return;
    sel.innerHTML = '<option value="">Selecciona producto...</option>' +
        plan.map(p => `<option value="${p.id}">${p.nombre} (${p.cantidad_producida}/${p.cantidad_planificada})</option>`).join('');
}

function renderPlanTable(plan) {
    const tbody = document.getElementById('planList');
    if (!tbody) return;
    tbody.innerHTML = plan.map(p => {
        const pct = p.cantidad_planificada > 0 ? Math.min(100, Math.round((p.cantidad_producida / p.cantidad_planificada) * 100)) : 0;
        const diff = p.cantidad_producida - p.cantidad_planificada;
        const diffClass = diff >= 0 ? 'text-success' : diff < -10 ? 'text-danger' : 'text-warning';
        const badge = p.estado === 'completado' ? 'uk-badge-success' : p.estado === 'en_curso' ? 'uk-badge-warning' : 'uk-badge-danger';
        const label = { completado: 'Completado', en_curso: 'En Curso', pendiente: 'Pendiente' }[p.estado] || p.estado;
        return `<tr>
            <td><strong>${p.nombre}</strong></td>
            <td>${p.cantidad_planificada}</td>
            <td>${p.cantidad_producida}</td>
            <td class="${diffClass}">${diff >= 0 ? '+' : ''}${diff}</td>
            <td><div class="uk-progress"><div class="uk-progress-bar ${pct < 75 ? 'uk-background-danger' : ''}" style="width:${pct}%"></div></div></td>
            <td><span class="uk-badge ${badge}">${label}</span></td>
        </tr>`;
    }).join('');
}

async function handleProductionSubmit(e) {
    e.preventDefault();
    const plan_id  = document.getElementById('productSelect').value;
    const cantidad = parseInt(document.getElementById('cantidadProducida').value);
    const statusEl = document.getElementById('productionStatus');
    const btn      = e.target.querySelector('button[type="submit"]');

    if (!plan_id || isNaN(cantidad) || cantidad < 0) {
        statusEl.textContent = '\u274C Completa producto y cantidad';
        statusEl.style.color = '#d74c3b';
        return;
    }

    btn.disabled = true;
    statusEl.textContent = 'Guardando...';
    statusEl.style.color = '#b8893c';

    try {
        const res = await fetchWithAuth(`${API_BASE}/produccion.php`, {
            method: 'POST',
            body: JSON.stringify({ plan_id: parseInt(plan_id), cantidad_producida: cantidad })
        });
        const data = await res.json();

        if (!res.ok) {
            statusEl.textContent = '\u274C ' + (data.error || 'Error al guardar');
            statusEl.style.color = '#d74c3b';
            return;
        }

        statusEl.textContent = '\u2705 Producci\u00f3n registrada correctamente';
        statusEl.style.color = '#5fb96a';
        e.target.reset();
        loadProduction(new Date().toISOString().split('T')[0]);
        setTimeout(() => { statusEl.textContent = ''; }, 4000);
    } catch (err) {
        statusEl.textContent = '\u274C Error de conexi\u00f3n';
        statusEl.style.color = '#d74c3b';
    } finally {
        btn.disabled = false;
    }
}


document.addEventListener('DOMContentLoaded', () => {
    updateCurrentDate();
    updateProductionMetrics();

    const productionForm = document.getElementById('productionForm');
    if (productionForm) {
        productionForm.addEventListener('submit', handleProductionSubmit);
    }
});

function updateCurrentDate() {
    const dateEl = document.getElementById('currentDate');
    if (dateEl) {
        const today = new Date();
        const options = { day: 'numeric', month: 'long', year: 'numeric' };
        const dateStr = today.toLocaleDateString('es-ES', options);
        dateEl.textContent = dateStr;
    }
}

function updateProductionMetrics() {
    const totalPlanned = productionPlan.reduce((sum, p) => sum + p.planned, 0);
    const totalProduced = productionPlan.reduce((sum, p) => sum + p.produced, 0);
    const completionPercent = Math.round((totalProduced / totalPlanned) * 100);
    const variance = totalProduced - totalPlanned;

    // Actualizar valores en la UI (si existen elementos)
    // Esta sección actualiza dinámicamente basado en el plan actual
}

function handleProductionSubmit(e) {
    e.preventDefault();

    const productSelect = document.getElementById('productSelect');
    const cantidadProducida = parseInt(document.getElementById('cantidadProducida').value);
    const notas = document.getElementById('notas').value;
    const statusEl = document.getElementById('productionStatus');

    if (!productSelect.value || !cantidadProducida) {
        statusEl.textContent = '❌ Completa producto y cantidad';
        statusEl.style.color = '#d74c3b';
        return;
    }

    // Buscar producto en el plan
    const planItem = productionPlan.find(p => p.product === productSelect.value);

    if (!planItem) {
        statusEl.textContent = '❌ Producto no encontrado en el plan';
        statusEl.style.color = '#d74c3b';
        return;
    }

    // Actualizar cantidad producida
    const oldProduced = planItem.produced;
    planItem.produced = cantidadProducida;

    // Feedback
    const variance = cantidadProducida - planItem.planned;
    const varianceText = variance > 0 ? `+${variance}` : `${variance}`;

    statusEl.textContent = `✅ Producción registrada: ${cantidadProducida} unidades (${varianceText} vs plan)`;
    statusEl.style.color = '#5fb96a';

    // Limpiar formulario
    document.getElementById('productionForm').reset();

    // Actualizar métricas
    updateProductionMetrics();

    // Limpiar mensaje
    setTimeout(() => {
        statusEl.textContent = '';
    }, 3000);
}

// Función auxiliar para calcular estado de completitud
function getCompletionStatus(produced, planned) {
    const percent = (produced / planned) * 100;

    if (percent >= 100) return { status: 'Completado', badge: 'uk-badge-success' };
    if (percent >= 90) return { status: 'En Curso', badge: 'uk-badge-warning' };
    return { status: 'Atrasado', badge: 'uk-badge-danger' };
}

// Función para obtener varianza con color
function getVarianceColor(produced, planned) {
    const diff = produced - planned;
    if (diff > 0) return 'text-success';
    if (diff < -10) return 'text-danger';
    return 'text-warning';
}
