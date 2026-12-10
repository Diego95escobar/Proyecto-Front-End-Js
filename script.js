"use strict";

const apiCatalogo = "https://api.github.com/repos/Diego95escobar/Proyecto-Front-End-Js/contents/datos/productos.json";
const ramaCatalogo = "entrega-final-front-js";
const claveCarrito = "licencias.carrito.v1";
const moneda = new Intl.NumberFormat("es-AR", { style: "currency", currency: "USD", currencyDisplay: "code" });
const porId = (id) => document.getElementById(id);
const precio = (centavos) => moneda.format(centavos / 100);

const buscador = porId("buscar");
const listaProductos = porId("lista-productos");
const estadoCatalogo = porId("estado-catalogo");
const reintentar = porId("reintentar");
const dialogo = porId("carrito");
const abrirCarrito = porId("abrir-carrito");
const listaCarrito = porId("items-carrito");
const simularCompra = porId("simular-compra");
const estadoCompra = porId("estado-compra");
const contacto = porId("form-contacto");

let productos = [];
let carrito = leerCarrito();

function esProducto(producto) {
  return producto && typeof producto.id === "string" &&
    typeof producto.title === "string" &&
    Number.isSafeInteger(producto.price) && producto.price >= 0;
}

function leerCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem(claveCarrito));
    return Array.isArray(guardado)
      ? guardado.filter((item) => esProducto(item) &&
        Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= 99)
      : [];
  } catch {
    return [];
  }
}

function guardarCarrito() {
  try {
    localStorage.setItem(claveCarrito, JSON.stringify(carrito));
    return true;
  } catch {
    return false;
  }
}

function anunciarCarrito(mensaje) {
  const guardado = guardarCarrito();
  porId("estado-carrito").textContent = guardado
    ? mensaje
    : mensaje + " El navegador no pudo guardar el carrito.";
}

async function obtenerCatalogo(url, desdeApi = false) {
  const respuesta = await fetch(url, { signal: AbortSignal.timeout(6000) });
  if (!respuesta.ok) throw new Error("No se pudo obtener el catálogo.");

  const datos = await respuesta.json();
  const catalogo = desdeApi
    ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(datos.content), (letra) => letra.charCodeAt(0))))
    : datos;

  if (!Array.isArray(catalogo) || !catalogo.length || !catalogo.every(esProducto)) {
    throw new Error("El catálogo tiene un formato incorrecto.");
  }
  return catalogo;
}

async function cargarProductos() {
  buscador.disabled = true;
  reintentar.hidden = true;
  estadoCatalogo.textContent = "Cargando productos…";

  try {
    productos = await obtenerCatalogo(apiCatalogo + "?ref=" + ramaCatalogo, true)
      .catch(() => obtenerCatalogo("./datos/productos.json"));
    buscador.disabled = false;
    renderizarProductos();
  } catch {
    estadoCatalogo.textContent = "No pudimos cargar el catálogo. Volvé a intentarlo.";
    reintentar.hidden = false;
  }
}

function normalizar(texto) {
  return texto.trim().toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

function renderizarProductos() {
  const consulta = normalizar(buscador.value);
  const coincidencias = productos.filter((producto) =>
    normalizar(producto.title + " " + producto.description).includes(consulta));

  estadoCatalogo.textContent = coincidencias.length
    ? (coincidencias.length === 1 ? "1 producto" : coincidencias.length + " productos")
    : "No encontramos productos para esa búsqueda.";

  listaProductos.replaceChildren(...coincidencias.map((producto) => {
    const tarjeta = porId("tarjeta-producto").content.cloneNode(true);
    const imagen = tarjeta.querySelector("img");
    const boton = tarjeta.querySelector("button");
    imagen.src = producto.image;
    imagen.alt = "Imagen de " + producto.title;
    tarjeta.querySelector("h3").textContent = producto.title;
    tarjeta.querySelector(".product-description").textContent = producto.description;
    tarjeta.querySelector(".product-price").textContent = precio(producto.price);
    boton.setAttribute("aria-label", "Agregar " + producto.title + " al carrito");
    boton.addEventListener("click", () => agregarProducto(producto));
    return tarjeta;
  }));
}

function agregarProducto(producto) {
  const existente = carrito.find((item) => item.id === producto.id);
  if (existente?.quantity === 99) {
    porId("estado-carrito").textContent = "El máximo es 99 unidades por producto.";
    return;
  }
  if (existente) {
    existente.quantity += 1;
  } else {
    carrito.push({ id: producto.id, title: producto.title, price: producto.price, quantity: 1 });
  }
  estadoCompra.textContent = "";
  anunciarCarrito(producto.title + " se agregó al carrito.");
  renderizarCarrito();
}

function actualizarTotales() {
  const unidades = carrito.reduce((total, item) => total + item.quantity, 0);
  const centavos = carrito.reduce((total, item) => total + item.price * item.quantity, 0);

  porId("contador").textContent = unidades;
  porId("total-carrito").textContent = precio(centavos);
  porId("carrito-vacio").hidden = unidades > 0;
  simularCompra.disabled = unidades === 0;
}

function renderizarCarrito() {
  listaCarrito.replaceChildren(...carrito.map((item, indice) => {
    const fila = porId("fila-carrito").content.cloneNode(true);
    const cantidad = fila.querySelector("input");
    const quitar = fila.querySelector("button");
    const subtotal = fila.querySelector(".line-total");

    fila.querySelector("h3").textContent = item.title;
    fila.querySelector(".unit-price").textContent = precio(item.price) + " por unidad";
    cantidad.value = item.quantity;
    cantidad.setAttribute("aria-label", "Cantidad de " + item.title);
    quitar.setAttribute("aria-label", "Quitar " + item.title + " del carrito");
    subtotal.textContent = "Subtotal " + precio(item.price * item.quantity);

    cantidad.addEventListener("change", () => {
      if (!cantidad.validity.valid) {
        cantidad.value = item.quantity;
        estadoCompra.textContent = "Ingresá una cantidad entera entre 1 y 99.";
        return;
      }
      item.quantity = cantidad.valueAsNumber;
      subtotal.textContent = "Subtotal " + precio(item.price * item.quantity);
      actualizarTotales();
      estadoCompra.textContent = guardarCarrito()
        ? "Cantidad actualizada."
        : "Cantidad actualizada. El navegador no pudo guardarla.";
    });

    quitar.addEventListener("click", () => {
      carrito.splice(indice, 1);
      renderizarCarrito();
      estadoCompra.textContent = guardarCarrito()
        ? item.title + " se quitó del carrito."
        : "Producto quitado. El navegador no pudo guardar el cambio.";
      const botones = listaCarrito.querySelectorAll("button");
      (botones[indice] ?? botones[indice - 1] ?? dialogo.querySelector("button")).focus();
    });
    return fila;
  }));
  actualizarTotales();
}

function validarContacto(evento) {
  const campos = [porId("nombre"), porId("email"), porId("mensaje")];
  for (const campo of campos) {
    campo.value = campo.value.trim();
    campo.setCustomValidity(campo.value ? "" : "Completá este campo.");
  }
  if (!contacto.reportValidity()) evento.preventDefault();
}

contacto.addEventListener("submit", validarContacto);
contacto.addEventListener("input", (evento) => evento.target.setCustomValidity(""));
buscador.value = new URLSearchParams(location.search).get("query") ?? "";
buscador.addEventListener("input", renderizarProductos);
reintentar.addEventListener("click", cargarProductos);
abrirCarrito.addEventListener("click", () => dialogo.showModal());
simularCompra.addEventListener("click", () => {
  const total = porId("total-carrito").textContent;
  carrito = [];
  renderizarCarrito();
  const guardado = guardarCarrito();
  estadoCompra.textContent = "Compra simulada por " + total + ". No se realizó ningún cobro." +
    (guardado ? "" : " El navegador no pudo guardar el carrito vacío.");
  dialogo.querySelector("button").focus();
});

renderizarCarrito();
cargarProductos();
