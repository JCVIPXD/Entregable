// inventory-app.js
// Gestión de inventario y movimientos de insumos

let inventoryMovements = [];
let insumos = {
    harina: { name: 'Harina Premium', unit: 'kg', stock: 2.5, minStock: 10 },
    levadura: { name: 'Levadura', unit: 'g', stock: 150, minStock: 500 },
    sal: { name: 'Sal Marina', unit: 'kg', stock: 8, minStock: 5 },
    mantequilla: { name: 'Mantequilla', unit: 'kg', stock: 5.2, minStock: 3 }
};

document.addEventListener('DOMContentLoaded', () => {
    const movementForm = document.getElementById('movementForm');
    if (movementForm) {
        movementForm.addEventListener('submit', handleMovementSubmit);
    }
});

function handleMovementSubmit(e) {
    e.preventDefault();

    const insumoSelect = document.getElementById('insumoSelect');
    const tipoMovimiento = document.getElementById('tipoMovimiento');
    const cantidad = parseFloat(document.getElementById('cantidad').value);
    const observaciones = document.getElementById('observaciones').value;
    const statusEl = document.getElementById('movementStatus');

    if (!insumoSelect.value || !tipoMovimiento.value || !cantidad) {
        statusEl.textContent = '❌ Completa todos los campos requeridos';
        statusEl.style.color = '#d74c3b';
        return;
    }

    // Registrar movimiento
    const movement = {
        id: Date.now(),
        insumo: insumos[insumoSelect.value].name,
        tipo: tipoMovimiento.value,
        cantidad: cantidad,
        observaciones: observaciones,
        timestamp: new Date().toLocaleString('es-ES')
    };

    inventoryMovements.push(movement);

    // Actualizar stock
    const insumo = insumos[insumoSelect.value];
    if (tipoMovimiento.value === 'entrada') {
        insumo.stock += cantidad;
    } else if (tipoMovimiento.value === 'salida') {
        insumo.stock = Math.max(0, insumo.stock - cantidad);
    } else if (tipoMovimiento.value === 'ajuste') {
        insumo.stock += cantidad; // ajuste puede ser positivo o negativo
    }

    // Feedback
    statusEl.textContent = '✅ Movimiento registrado correctamente';
    statusEl.style.color = '#5fb96a';

    // Limpiar formulario
    movementForm.reset();

    // Actualizar tabla
    updateInventoryTable();

    // Limpiar mensaje después de 3s
    setTimeout(() => {
        statusEl.textContent = '';
    }, 3000);
}

function updateInventoryTable() {
    const listBody = document.getElementById('insumosList');
    if (!listBody) return;

    listBody.innerHTML = '';

    Object.entries(insumos).forEach(([key, insumo]) => {
        const isLow = insumo.stock <= insumo.minStock;
        const isCritical = insumo.stock < insumo.minStock * 0.5;

        let badge = '<span class="uk-badge uk-badge-success">Normal</span>';
        if (isCritical) {
            badge = '<span class="uk-badge uk-badge-danger">Crítico</span>';
        } else if (isLow) {
            badge = '<span class="uk-badge uk-badge-warning">Bajo</span>';
        }

        let stockClass = 'text-success';
        if (isCritical) {
            stockClass = 'text-danger';
        } else if (isLow) {
            stockClass = 'text-warning';
        }

        const row = `
            <tr>
                <td><strong>${insumo.name}</strong></td>
                <td>${insumo.unit}</td>
                <td class="${stockClass}">${insumo.stock}</td>
                <td>${insumo.minStock}</td>
                <td>${badge}</td>
                <td>
                    <button class="uk-button uk-button-small uk-button-default">Editar</button>
                    <button class="uk-button uk-button-small uk-button-secondary">Ver Movimientos</button>
                </td>
            </tr>
        `;
        listBody.insertAdjacentHTML('beforeend', row);
    });
}

// Inicializar tabla al cargar
document.addEventListener('DOMContentLoaded', () => {
    updateInventoryTable();
});
