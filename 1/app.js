// Remueve el "document.addEventListener('DOMContentLoaded')" y déjalo corriendo directo:

const formPedido = document.getElementById('form-pedido');
const contenedorPedidos = document.getElementById('contenedor-pedidos');

// Cargar pedidos desde LocalStorage o empezar vacío
let pedidos = JSON.parse(localStorage.getItem('verduleria_premium_pedidos')) || [];

// Renderizar inmediatamente al cargar el archivo
renderizarListaTarjetas();

formPedido.addEventListener('submit', (e) => {
  e.preventDefault();

  const nuevoPedido = {
    id: Date.now(),
    cliente: document.getElementById('cliente').value,
    telefono: document.getElementById('telefono').value,
    articulos: document.getElementById('articulos').value,
    total: document.getElementById('total').value,
    pagado: false
  };

  pedidos.push(nuevoPedido);
  guardarLocalmente();
  formPedido.reset();
});

function guardarLocalmente() {
  localStorage.setItem('verduleria_premium_pedidos', JSON.stringify(pedidos));
  renderizarListaTarjetas();
}

function renderizarListaTarjetas() {
  if (!contenedorPedidos) return;
  contenedorPedidos.innerHTML = '';

  if (pedidos.length === 0) {
    contenedorPedidos.innerHTML = `<p style="grid-column: 1/-1; color: #64748b; text-align: center; padding: 20px;">No hay entregas pendientes para hoy.</p>`;
    return;
  }

  pedidos.forEach(p => {
    const card = document.createElement('div');
    card.className = `tarjeta-pedido ${p.pagado ? 'listo' : ''}`;

    card.innerHTML = `
      <button class="btn-eliminar-card" onclick="eliminarPedido(${p.id})">✕</button>
      <div class="tarjeta-header">
        <div>
          <div class="tarjeta-cliente">👤 ${p.cliente}</div>
          <div class="tarjeta-telefono">📱 WhatsApp: ${p.telefono}</div>
        </div>
      </div>
      <div class="tarjeta-pedido-texto">
        <strong>Pedido:</strong><br>${p.articulos}
      </div>
      <div class="tarjeta-footer">
        <div class="tarjeta-total">$${p.total}</div>
        <button type="button" class="status-badge ${p.pagado ? 'btn-pagado' : 'btn-pendiente'}" onclick="alternarEstado(${p.id})">
          ${p.pagado ? '✓ Pagado' : '⏳ Pendiente'}
        </button>
      </div>
    `;
    contenedorPedidos.appendChild(card);
  });
}

window.alternarEstado = (id) => {
  pedidos = pedidos.map(p => p.id === id ? { ...p, pagado: !p.pagado } : p);
  guardarLocalmente();
};

window.eliminarPedido = (id) => {
  if (confirm('¿Eliminar este pedido permanentemente?')) {
    pedidos = pedidos.filter(p => p.id !== id);
    guardarLocalmente();
  }
};