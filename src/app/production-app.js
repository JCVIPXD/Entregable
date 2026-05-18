// production-app.js
// Gestión del plan de producción diaria

let productionPlan = [
    { product: 'pan-blanco', name: 'Pan Blanco', planned: 100, produced: 105 },
    { product: 'pan-integral', name: 'Pan Integral', planned: 80, produced: 75 },
    { product: 'croissants', name: 'Croissants', planned: 150, produced: 142 },
    { product: 'donuts', name: 'Donuts', planned: 120, produced: 118 },
    { product: 'roscas', name: 'Roscas', planned: 60, produced: 45 }
];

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
