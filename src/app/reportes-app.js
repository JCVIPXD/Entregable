const API_URL = '../../api/reportes.php';

document.addEventListener('DOMContentLoaded', () => {
    const fromInput = document.getElementById('fromDate');
    const toInput = document.getElementById('toDate');
    const refreshBtn = document.getElementById('refreshBtn');
    const csvBtn = document.getElementById('csvBtn');

    const today = new Date();
    const from = new Date(today);
    from.setDate(today.getDate() - 6);

    fromInput.value = toISO(from);
    toInput.value = toISO(today);

    refreshBtn?.addEventListener('click', () => loadReport());
    csvBtn?.addEventListener('click', exportCsv);
    document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        logout();
    });

    loadReport();
});

function toISO(date) {
    return date.toISOString().split('T')[0];
}

function setStatus(text, isError = false) {
    const el = document.getElementById('filtersStatus');
    if (!el) return;
    el.textContent = text;
    el.style.color = isError ? '#a4492c' : '#65564b';
}

async function loadReport() {
    const from = document.getElementById('fromDate').value;
    const to = document.getElementById('toDate').value;

    if (!from || !to || from > to) {
        setStatus('Rango de fechas invalido.', true);
        return;
    }

    setStatus('Actualizando...');

    try {
        const res = await fetchWithAuth(`${API_URL}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
        if (!res) return;
        const data = await res.json();

        if (!res.ok) {
            setStatus(data.error || 'No se pudo cargar el reporte.', true);
            return;
        }

        renderKpis(data.kpis || {});
        renderVentasChart(data.ventas_por_dia || []);
        renderTopProductos(data.top_productos || []);
        renderPedidosEstado(data.pedidos_estado || {});
        renderInsumosCriticos(data.insumos_criticos || []);

        setStatus(`Rango cargado: ${data.range.from} a ${data.range.to}`);
    } catch (err) {
        setStatus('Error de conexion al cargar reportes.', true);
    }
}

function renderKpis(k) {
    document.getElementById('kpiVentas').textContent = `€${Number(k.ventas_total || 0).toFixed(2)}`;
    document.getElementById('kpiNumVentas').textContent = `${k.num_ventas || 0} ventas`;

    document.getElementById('kpiTicket').textContent = `€${Number(k.ticket_promedio || 0).toFixed(2)}`;

    document.getElementById('kpiPedidos').textContent = `€${Number(k.pedidos_total || 0).toFixed(2)}`;
    document.getElementById('kpiNumPedidos').textContent = `${k.num_pedidos || 0} pedidos`;

    document.getElementById('kpiProduccion').textContent = `${Number(k.produccion_pct || 0).toFixed(1)}%`;
    document.getElementById('kpiStockCritico').textContent = `${k.stock_critico || 0} en stock critico`;
}

function renderVentasChart(rows) {
    const wrap = document.getElementById('ventasChart');
    if (!wrap) return;

    if (!rows.length) {
        wrap.innerHTML = '<p class="uk-text-muted">Sin ventas en el rango seleccionado.</p>';
        return;
    }

    const max = Math.max(...rows.map(r => Number(r.total || 0)), 1);
    wrap.innerHTML = rows.map((r) => {
        const total = Number(r.total || 0);
        const height = Math.max(8, Math.round((total / max) * 150));
        const fecha = String(r.fecha || '').slice(5);
        return `
            <div class="bar-item" title="€${total.toFixed(2)} - ${r.ventas} ventas">
                <div class="bar" style="height:${height}px"></div>
                <small class="bar-label">${fecha}</small>
            </div>
        `;
    }).join('');
}

function renderTopProductos(rows) {
    const tbody = document.getElementById('topProductosBody');
    if (!tbody) return;

    if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="3" class="uk-text-center uk-text-muted">Sin datos.</td></tr>';
        return;
    }

    tbody.innerHTML = rows.map((r) => `
        <tr>
            <td>${escapeHtml(r.nombre)}</td>
            <td>${r.unidades}</td>
            <td>€${Number(r.ingreso || 0).toFixed(2)}</td>
        </tr>
    `).join('');
}

function renderPedidosEstado(map) {
    const list = document.getElementById('pedidosEstadoList');
    if (!list) return;

    const labels = {
        pendiente: 'Pendiente',
        en_produccion: 'En produccion',
        listo: 'Listo',
        entregado: 'Entregado',
        cancelado: 'Cancelado'
    };

    const keys = Object.keys(labels);
    list.innerHTML = keys.map((k) => `
        <li>
            <span>${labels[k]}</span>
            <span class="badge-soft">${map[k] || 0}</span>
        </li>
    `).join('');
}

function renderInsumosCriticos(rows) {
    const list = document.getElementById('insumosCriticosList');
    if (!list) return;

    if (!rows.length) {
        list.innerHTML = '<li><span>Sin alertas criticas</span><span class="badge-soft">OK</span></li>';
        return;
    }

    list.innerHTML = rows.map((r) => `
        <li>
            <span class="text-danger">${escapeHtml(r.nombre)} (${r.stock_actual} ${r.unidad})</span>
            <span class="badge-soft">Min ${r.stock_minimo}</span>
        </li>
    `).join('');
}

function exportCsv() {
    const rows = [];

    rows.push(['KPI', 'Valor']);
    rows.push(['Ventas', document.getElementById('kpiVentas').textContent]);
    rows.push(['Num ventas', document.getElementById('kpiNumVentas').textContent]);
    rows.push(['Ticket promedio', document.getElementById('kpiTicket').textContent]);
    rows.push(['Pedidos', document.getElementById('kpiPedidos').textContent]);
    rows.push(['Num pedidos', document.getElementById('kpiNumPedidos').textContent]);
    rows.push(['Produccion', document.getElementById('kpiProduccion').textContent]);
    rows.push(['Stock critico', document.getElementById('kpiStockCritico').textContent]);

    rows.push([]);
    rows.push(['Top productos']);

    document.querySelectorAll('#topProductosBody tr').forEach((tr) => {
        const cols = [...tr.querySelectorAll('td')].map((td) => td.textContent.trim());
        if (cols.length) rows.push(cols);
    });

    const csv = rows
        .map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-panaderia-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    setStatus('CSV exportado correctamente.');
}

function escapeHtml(str) {
    return String(str)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}
