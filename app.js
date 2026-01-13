// ======================================================
// 🌐 INTEGRACIÓN DE API Y CARGA DINÁMICA DE PRODUCTOS
// ======================================================

let productosAPI = [];
let carrito = [];
const API_URL = './api/productos.json';

async function fetchProductosAPI() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error(`Error: ${response.statusText}`);
        productosAPI = await response.json();
        return productosAPI;
    } catch (error) {
        console.error("Error al obtener productos de la API:", error);
        return [];
    }
}
document.addEventListener("DOMContentLoaded", () => {
    const btnPromo = document.getElementById("btnPromo");
    const promoMsg = document.getElementById("promoMsg");

    if (!btnPromo || !promoMsg) {
        console.error("No se encontró el botón o el mensaje de promoción");
        return;
    }

    btnPromo.addEventListener("click", () => {
        promoMsg.classList.toggle("d-none");
    });
});

function renderProductos(productos) {
    const catalogoGrid = document.getElementById('catalogoGrid');
    const selModelo = document.getElementById('selModelo');
    if (!catalogoGrid || !selModelo) return;

    catalogoGrid.innerHTML = '';
    selModelo.innerHTML = '<option value="" data-precio="0" disabled selected>Selecciona un modelo</option>';

    if (productos.length === 0) {
        catalogoGrid.innerHTML = '<div class="col-12"><div class="alert alert-danger text-center">No se pudieron cargar los productos de la API.</div></div>';
        return;
    }

productos.forEach(p => {
    const cardHtml = `
        <div class="col-md-6 col-lg-4">
            <div class="card h-100 shadow">
                <img src="./img/${p.imagen}" class="card-img-top" alt="${p.nombre}">
                <div class="card-body">
                    <h5 class="card-title">${p.nombre}</h5>
                    <p class="card-text text-muted">${p.descripcion}</p>
                    <p class="h4 text-primary">${toMXN(p.precio)}</p>
                    <p class="card-text"><small class="text-success">Stock: ${p.stock} unidades</small></p>
                    <button class="btn btn-sm btn-primary btn-agregar" data-nombre="${p.nombre}">
                        <i class="bi bi-cart-plus-fill me-1"></i> Agregar al carrito
                    </button>
                </div>
            </div>
        </div>
    `;
    catalogoGrid.insertAdjacentHTML('beforeend', cardHtml);
});
    productos.forEach(p => {
        const option = document.createElement('option');
        option.value = p.modelo;    
        option.dataset.precio = p.precio;
        option.textContent = `${p.modelo} (${toMXN(p.precio)})`;
        selModelo.appendChild(option);
    });
    attachCarritoEventListeners();
}

function toMXN(num) {
    return Number(num || 0).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}

function getPrecioModelo(modelo) {
    const productoBase = productosAPI.find(p => p.modelo === modelo);
    return productoBase ? productoBase.precio : 0;
}

// ======================================================
// 🛒 CARRITO DE COMPRAS
// ======================================================
function attachCarritoEventListeners() {
    const botonesAgregar = document.querySelectorAll('.btn-agregar');
    const btnEliminar = document.getElementById('btnEliminar');

    botonesAgregar.forEach(button => {
        button.removeEventListener('click', handleAgregarClick);
        button.addEventListener('click', handleAgregarClick);
    });

    if (btnEliminar && !btnEliminar.hasListener) {
        btnEliminar.addEventListener('click', eliminarProducto);
        btnEliminar.hasListener = true;
    }
}

function handleAgregarClick(e) {
    const nombre = e.currentTarget.getAttribute('data-nombre');
    agregarProducto(nombre);
}

function agregarProducto(nombreProducto) {
    const lista = document.getElementById('listaCarrito');
    const mensaje = document.getElementById('mensajeAccion');
    const btnEliminar = document.getElementById('btnEliminar');

    const producto = productosAPI.find(p => p.nombre === nombreProducto);
    if (!producto) return;

    carrito.push({
        nombre: producto.nombre,
        precio: producto.precio
    });

    const vacio = document.getElementById('carritoVacio');
    if (vacio) vacio.remove();

    const nuevoItem = document.createElement('li');
    nuevoItem.className = 'list-group-item list-group-item-success d-flex justify-content-between align-items-center animate-in';
    nuevoItem.innerHTML = `
        ${producto.nombre}
        <span>${toMXN(producto.precio)}</span>
    `;

    lista.prepend(nuevoItem);

    mensaje.className = 'alert alert-success text-center';
    mensaje.textContent = `✅ ${producto.nombre} agregado.`;

    btnEliminar.disabled = false;
}


function eliminarProducto() {
    const lista = document.getElementById('listaCarrito');
    const mensaje = document.getElementById('mensajeAccion');
    const btnEliminar = document.getElementById('btnEliminar');

    if (carrito.length === 0) return;

    carrito.pop();

    const ultimoItem = lista.querySelector('li:not(#carritoVacio)');
    if (ultimoItem) {
        const nombreEliminado = ultimoItem.textContent.trim();
        ultimoItem.className = 'list-group-item list-group-item-danger d-flex justify-content-between align-items-center animate-out';

        mensaje.className = 'alert alert-danger text-center';
        mensaje.textContent = `❌ Producto eliminado.`;

        setTimeout(() => {
            ultimoItem.remove();
            if (carrito.length === 0) {
                btnEliminar.disabled = true;
                lista.innerHTML = '<li class="list-group-item text-muted" id="carritoVacio">Carrito vacío</li>';
                mensaje.className = 'alert alert-light text-center';
                mensaje.textContent = '¡Empieza a agregar productos! 🛍️';
            }
        }, 300);
    }
}


// ======================================================
// DOMContentLoaded
// ======================================================
document.addEventListener('DOMContentLoaded', async () => {
    try { const productos = await fetchProductosAPI(); renderProductos(productos); }
    catch (error) { console.error(error); }

    const form = document.getElementById('formPedido');
    form?.addEventListener('submit', e => { e.preventDefault(); });

});

// ======================================================
// 📲 ENVÍO A WHATSAPP CON CONFIRMACIÓN
// ======================================================
document.addEventListener("DOMContentLoaded", () => {

    const btnComprar = document.getElementById("btnComprar");
    const btnAceptarWhats = document.getElementById("btnAceptarWhats");

    if (!btnComprar || !btnAceptarWhats) return;

    const modal = new bootstrap.Modal(
        document.getElementById("confirmarWhatsApp")
    );

    btnComprar.addEventListener("click", () => {
        if (carrito.length === 0) {
            alert("Tu carrito está vacío");
            return;
        }
        modal.show();
    });

    btnAceptarWhats.addEventListener("click", () => {
        let mensaje = "🛒 *Pedido Lidamax*:%0A";
        let total = 0;

        carrito.forEach(item => {
            mensaje += `- ${item.nombre}: ${toMXN(item.precio)}%0A`;
            total += item.precio;
        });

        mensaje += `%0A💰 *Total:* ${toMXN(total)}`;

        const telefono = "5215512345678"; // 👈 CAMBIA A TU NÚMERO
        const url = `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;

        window.open(url, "_blank");
        modal.hide();
    });
});

// ======================================================
// 📲 COMPRA DIRECTA POR WHATSAPP (AUTOMÁTICO)
// ======================================================
document.addEventListener("DOMContentLoaded", () => {

    const btnComprar = document.getElementById("btnComprar");

    if (!btnComprar) return;

    btnComprar.addEventListener("click", () => {

        if (carrito.length === 0) {
            alert("Tu carrito está vacío 🛒");
            return;
        }

        // Confirmación simple
        const confirmar = confirm(
            "Saldrás de esta página para continuar tu compra en WhatsApp.\n\n¿Deseas continuar?"
        );

        if (!confirmar) return;

        let mensaje = "🛒 *Nuevo pedido AMADIX & Co*%0A%0A";
        let total = 0;

        carrito.forEach((item, index) => {
            mensaje += `${index + 1}. ${item.nombre} - ${toMXN(item.precio)}%0A`;
            total += item.precio;
        });

        mensaje += `%0A💰 *Total:* ${toMXN(total)}`;
        mensaje += `%0A%0A📦 Gracias por tu compra 💖`;

        // 🔴 CAMBIA ESTE NÚMERO POR EL TUYO
        const telefono = "5217228422624"; 
        const url = `https://wa.me/${telefono}?text=${mensaje}`;

        window.open(url, "_blank");
    });
});
// ======================================================
// 📩 FORMULARIO DE CONTACTO → WHATSAPP
// ======================================================
document.addEventListener("DOMContentLoaded", () => {

    const formContacto = document.getElementById("formContacto");

    if (!formContacto) return;

    formContacto.addEventListener("submit", (e) => {
        e.preventDefault(); // 🚫 Evita que recargue la página

        const nombre = document.getElementById("cNombre").value.trim();
        const email = document.getElementById("cEmail").value.trim();
        const mensajeUsuario = document.getElementById("cMensaje").value.trim();

        if (!nombre || !mensajeUsuario) {
            alert("Por favor, escribe tu nombre y mensaje 😊");
            return;
        }

        const confirmar = confirm(
            "Saldrás de esta página para enviar tu mensaje por WhatsApp.\n\n¿Deseas continuar?"
        );

        if (!confirmar) return;

        let mensaje = `📩 *Nuevo mensaje de contacto*%0A%0A`;
        mensaje += `👤 Nombre: ${nombre}%0A`;
        if (email) mensaje += `📧 Email: ${email}%0A`;
        mensaje += `%0A💬 Mensaje:%0A${mensajeUsuario}`;

        // 🔴 CAMBIA ESTE NÚMERO POR EL TUYO
        const telefono = "5217228422624";
        const url = `https://wa.me/${telefono}?text=${mensaje}`;

        window.open(url, "_blank");

        // Limpia el formulario
        formContacto.reset();
    });
});
