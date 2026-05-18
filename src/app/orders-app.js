// orders-app.js
// Gestión de pedidos especiales

let ordersList = [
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
