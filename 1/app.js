// ==========================================
// 1. REGISTRO DEL SERVICE WORKER (PWA)
// ==========================================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('PWA detectada e instalable con éxito.'))
      .catch(err => console.error('Error al registrar el Service Worker:', err));
  });
}

// ==========================================
// 2. CONFIGURACIÓN Y VARIABLES GLOBALES
// ==========================================
const formPedido = document.getElementById('form-pedido');
const contenedorPedidos = document.getElementById('contenedor-pedidos');

// Recuperar los pedidos guardados en la memoria del navegador o iniciar vacío
let pedidos = JSON.parse(localStorage.getItem('verduleria_premium_pedidos')) || [];

// Renderizar las tarjetas guardadas inmediatamente al cargar la página
renderizarListaTarjetas();

// ==========================================
// 3. CAPTURA DEL FORMULARIO (EVENTO SUBMIT)
// ==========================================
formPedido.addEventListener('submit', (e) => {
  e.preventDefault();

  // Crear el objeto del nuevo pedido con todos sus campos
  const nuevoPedido = {
    id: Date.now(),
    cliente: document.getElementById('cliente').value,
    telefono: document.getElementById('telefono').value,
    articulos: document.getElementById('articulos').value,
    total: document.getElementById('total').value,
    pagado: false
  };

  // Empujar el nuevo pedido al arreglo global
  pedidos.push(nuevoPedido);
  
  // Guardar en LocalStorage y redibujar abajo
  guardarLocalmente();
  
  // Limpiar las cajas de texto del formulario para el siguiente registro
  formPedido.reset();
});

// ==========================================
// 4. FUNCIONES DE PERSISTENCIA Y RENDERIZADO
// ==========================================
function guardarLocalmente() {
  localStorage.setItem('verduleria_premium_pedidos', JSON.stringify(pedidos));
  renderizarListaTarjetas();
}

function renderizarListaTarjetas() {
  // Protección en caso de que el contenedor no se encuentre en el HTML
  if (!contenedorPedidos) return;
  
  // Vaciar el contenedor para no duplicar elementos viejos
  contenedorPedidos.innerHTML = '';

  // Mensaje amigable si la lista está completamente vacía
  if (pedidos.length === 0) {
    contenedorPedidos.innerHTML = `
      <p style="grid-column: 1/-1; color: #64748b; text-align: center; padding: 20px; font-weight: 500;">
        No hay entregas pendientes para hoy.
      </p>`;
    return;
  }

  // Recorrer el arreglo y construir cada tarjeta abajo del formulario
  pedidos.forEach(p => {
    const card = document.createElement('div');
    // Si está pagado, se le agrega la clase 'listo' para pintar el borde superior de verde
    card.className = `tarjeta-pedido ${p.pagado ? 'listo' : ''}`;

    card.innerHTML = `
      <button type="button" class="btn-eliminar-card" onclick="eliminarPedido(${p.id})">✕</button>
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

    // Inyectar la tarjeta de forma activa en el contenedor inferior
    contenedorPedidos.appendChild(card);
  });
}

// ==========================================
// 5. ACCIONES DE LAS TARJETAS (CONTROLADORES)
// ==========================================

// Alternar entre los estados Pendiente (Rojo) y Pagado (Verde)
window.alternarEstado = (id) => {
  pedidos = pedidos.map(p => p.id === id ? { ...p, pagado: !p.pagado } : p);
  guardarLocalmente();
};

// Eliminar un pedido permanentemente de la memoria local
window.eliminarPedido = (id) => {
  if (confirm('¿Deseas eliminar este pedido permanentemente de la lista?')) {
    pedidos = pedidos.filter(p => p.id !== id);
    guardarLocalmente();
  }
};