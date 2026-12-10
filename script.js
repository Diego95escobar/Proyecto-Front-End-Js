"use strict";

const CATALOGO_LOCAL = "./datos/productos.json";
const API_CATALOGO =
  "https://api.github.com/repos/Diego95escobar/Proyecto-Front-End-Js" +
  "/contents/datos/productos.json?ref=entrega-final-front-js";

const CLAVE_CARRITO = "licencia-digital.carrito.oscuro.v1";
const MAXIMO_CANTIDAD = 99;

const moneda = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "USD",
  currencyDisplay: "code"
});

const paginas = [
  ["inicio", "Inicio", "./index.html"],
  ["productos", "Productos", "./productos.html"],
  ["nosotros", "Nosotros", "./nosotros.html"],
  ["resenas", "Reseñas", "./rese%C3%B1as.html"],
  ["contacto", "Contacto", "./contacto.html"]
];

const colores = {
  "Sistemas operativos": "#274a96",
  Ofimática: "#833d26",
  Seguridad: "#086760",
  Diseño: "#654389"
};

const porId = (id) => document.getElementById(id);
const dinero = (centavos) => moneda.format(centavos / 100);
const portadas = new Map();
const parametros = new URLSearchParams(location.search);

let productos = [];
let carrito = leerCarrito();
let temporizadorAviso;

crearElementosCompartidos();

const dialogo = porId("carrito");
const listaCarrito = porId("lista-carrito");
const estadoCarrito = porId("estado-carrito");
const botonCompra = porId("simular-compra");
const busqueda = porId("busqueda");
const categoria = porId("categoria");
const formulario = porId("form-contacto");

porId("abrir-carrito").addEventListener("click", () => {
  estadoCarrito.textContent = "";
  dialogo.showModal();
  
});

botonCompra.addEventListener("click", simularCompra);

if (busqueda) {
  busqueda.value = parametros.get("query") ?? "";
  busqueda.addEventListener("input", mostrarProductos);
  categoria.addEventListener("change", mostrarProductos);
  porId("reintentar").addEventListener("click", cargarCatalogo);
  cargarCatalogo();
}

if (formulario) {
  if (parametros.get("motivo") === "arrepentimiento") {
    porId("mensaje").value = [
      "Motivo: arrepentimiento de compra simulada.",
      "",
      "Producto:",
      "Detalle de la solicitud:"
    ].join("\n");
  }

  formulario.addEventListener("submit", enviarConsulta);
  formulario.addEventListener("input", (evento) => {
    evento.target.setCustomValidity("");
  });
}


mostrarCarrito();

function crearElementosCompartidos() {
  const paginaActual = document.body.dataset.pagina;

  const enlaces = paginas.map(([id, nombre, ruta]) => {
    const actual = paginaActual === id ? ' aria-current="page"' : "";
    return `<li><a href="${ruta}"${actual}>${nombre}</a></li>`;
  }).join("");

  porId("encabezado").innerHTML = `
    <a class="salto" href="#contenido">Saltar al contenido</a>
    <nav class="container navegacion" aria-label="Navegación principal">
        <a class="marca" href="./index.html">Licencia Digital</a>
        <ul>${enlaces}</ul>
        <button class="boton-carrito" id="abrir-carrito" type="button">
            <img src="./Icon/carrito-de-compras.png" alt="" width="21" height="21">
            <span>Carrito</span>
            <span class="contador-carrito" id="contador">0</span>
        </button>
    </nav>
  `;

porId("pie").innerHTML = `
  <div class="container pie">
    <div class="pie-columnas">
      <section aria-labelledby="pie-ubicacion">
        <h2 id="pie-ubicacion">Ubicación</h2>
        <address>
          Oficinas · Microcentro<br>
          Ciudad Autónoma de Buenos Aires, Argentina
        </address>
      </section>

      <section aria-labelledby="pie-atencion">
        <h2 id="pie-atencion">Atención telefónica</h2>
        
        <p class="pie-nota">Número celular</p>
        <p>+54 11 3569 8222</p>
      </section>

      <section aria-labelledby="pie-compras">
        <h2 id="pie-compras">Compras</h2>
        <a class="pie-enlace" href="./contacto.html?motivo=arrepentimiento#form-contacto">
          Arrepentimiento de compra <span aria-hidden="true">↗</span>
        </a>
        <p class="pie-nota">Solicitud de demostración para compras simuladas.</p>
      </section>
      <section aria-labelledby="pie-redes">
         <h2 id="pie-redes">Redes sociales</h2>

            <ul class="redes-footer">
            <li>
                <a href="https://www.instagram.com"  target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <img src="./Icon/instagram.png" alt="" width="22" height="22">
                </a>
            </li>
            <li>
                <a href="https://www.facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
                <img src="./Icon/facebook.png" alt="" width="22" height="22">
                </a>
            </li>
            </ul>
            </section>  
        </div>

        <div class="pie-legal">
        <p>© 2026 · Todos los derechos reservados.</p>
        <p>Proyecto final Front-End JS · <strong>Talento Tech</strong></p>
        </div>
    </div>
   <a class="whatsapp-flotante"
        href="https://wa.me/1234567890"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribir por WhatsApp (abre en otra pestaña)">
        <img src="./Icon/whatsapp.png" alt="" width="32" height="32">
    </a>
  `;

  document.body.insertAdjacentHTML("beforeend", `
    <dialog id="carrito" aria-labelledby="titulo-carrito">
      <div class="cabecera-carrito mb-3">
        <h2 class="mb-0" id="titulo-carrito">Tu carrito</h2>
        <form method="dialog">
          <button class="btn btn-outline-light" id="cerrar-carrito" type="submit">
            Cerrar
          </button>
        </form>
      </div>

      <p id="carrito-vacio">Tu carrito está vacío.</p>
      <ul class="lista-carrito" id="lista-carrito"></ul>

      <p class="total-carrito">
        <span>Total</span>
        <output id="total-carrito"></output>
      </p>

      <button class="btn btn-primary" id="simular-compra" type="button">
        Simular compra
      </button>
      <p class="mb-0 mt-3" id="estado-carrito" role="status"></p>
    </dialog>

    <p class="aviso" id="aviso" role="status"></p>

    <template id="plantilla-item">
      <li class="item-carrito">
        <h3></h3>
        <p class="texto-secundario precio-unitario"></p>
        <div class="controles-carrito">
          <label>
            Cantidad
            <input class="form-control" type="number" min="1" step="1" required>
          </label>
          <button class="btn btn-outline-danger" type="button">Quitar</button>
        </div>
        <p class="subtotal"></p>
      </li>
    </template>
  `);
}

async function pedirJson(url) {
  const respuesta = await fetch(url, {
    signal: AbortSignal.timeout(6000)
  });

  if (!respuesta.ok) {
    throw new Error(`Error HTTP ${respuesta.status}`);
  }

  return respuesta.json();
}

async function leerCatalogoPublicado() {
  const archivo = await pedirJson(API_CATALOGO);

  if (archivo.encoding !== "base64" || typeof archivo.content !== "string") {
    throw new Error("La API devolvió un archivo con formato inesperado.");
  }

  const bytes = Uint8Array.from(
    atob(archivo.content),
    (caracter) => caracter.charCodeAt(0)
  );

  return JSON.parse(new TextDecoder().decode(bytes));
}

function validarCatalogo(datos) {
  const valido = Array.isArray(datos) && datos.length > 0 &&
    datos.every((producto) =>
      esItemValido(producto) &&
      typeof producto.categoria === "string" &&
      typeof producto.descripcion === "string" &&
      typeof producto.licencia === "string" &&
      typeof producto.portada === "string"
    );

  if (!valido || new Set(datos.map((producto) => producto.id)).size !== datos.length) {
    throw new Error("El catálogo tiene datos inválidos.");
  }

  return datos;
}

async function cargarCatalogo() {
  const estado = porId("estado-catalogo");
  const reintentar = porId("reintentar");
  const cargaLocal = () => pedirJson(CATALOGO_LOCAL).then(validarCatalogo);

  estado.textContent = "Cargando productos…";
  reintentar.hidden = true;
  busqueda.disabled = true;
  categoria.disabled = true;

  try {
    const publicadoEnGitHub = location.hostname.endsWith(".github.io");

    productos = publicadoEnGitHub
      ? await leerCatalogoPublicado().then(validarCatalogo).catch(cargaLocal)
      : await cargaLocal();

    const categorias = [...new Set(productos.map((producto) => producto.categoria))];
    categorias.sort((a, b) => a.localeCompare(b, "es"));

    categoria.replaceChildren(new Option("Todas las categorías", ""));
    categorias.forEach((nombre) => categoria.add(new Option(nombre, nombre)));

    const seleccion = parametros.get("categoria");
    categoria.value = categorias.includes(seleccion) ? seleccion : "";
    busqueda.disabled = false;
    categoria.disabled = false;

    mostrarProductos();
  } catch {
    estado.textContent =
      "No se pudo cargar el catálogo. En VS Code, abrí la carpeta con Live Server.";
    reintentar.hidden = false;
  }
}

function normalizar(texto) {
  return texto.trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function mostrarProductos() {
  const consulta = normalizar(busqueda.value);

  const resultados = productos.filter((producto) => {
    const coincideCategoria = !categoria.value || categoria.value === producto.categoria;
    const texto = normalizar(`${producto.nombre} ${producto.categoria} ${producto.descripcion}`);
    return coincideCategoria && texto.includes(consulta);
  });

  porId("lista-productos").replaceChildren(...resultados.map(crearTarjeta));

  const estado = porId("estado-catalogo");

  if (resultados.length === 0) {
    estado.textContent = "No encontramos productos para esa búsqueda.";
  } else {
    estado.textContent = resultados.length === 1 ? "1 producto" : `${resultados.length} productos`;
  }
}

function crearPortada(producto) {
  if (portadas.has(producto.id)) {
    return portadas.get(producto.id);
  }

  const lienzo = document.createElement("canvas");
  lienzo.width = 480;
  lienzo.height = 260;

  const contexto = lienzo.getContext("2d");
  if (!contexto) return "";

  const fondo = contexto.createLinearGradient(0, 0, 480, 260);
  fondo.addColorStop(0, "#101b2f");
  fondo.addColorStop(1, colores[producto.categoria] ?? "#364967");

  contexto.fillStyle = fondo;
  contexto.fillRect(0, 0, 480, 260);

  contexto.strokeStyle = "#ffffff55";
  contexto.lineWidth = 2;
  contexto.strokeRect(28, 30, 424, 200);

  contexto.fillStyle = "#ffffff";
  contexto.font = "bold 54px system-ui";
  contexto.fillText(producto.portada, 50, 135, 380);

  contexto.font = "22px system-ui";
  contexto.fillText(producto.categoria, 52, 183, 376);

  const url = lienzo.toDataURL("image/png");
  portadas.set(producto.id, url);
  return url;
}

function crearTarjeta(producto) {
  const tarjeta = porId("plantilla-producto").content.cloneNode(true);
  const imagen = tarjeta.querySelector("img");
  const portada = crearPortada(producto);
  const boton = tarjeta.querySelector("button");

  imagen.alt = `Portada ilustrativa de ${producto.nombre}`;

  if (portada) {
    imagen.src = portada;
  } else {
    imagen.hidden = true;
  }

  tarjeta.querySelector("h2").textContent = producto.nombre;
  tarjeta.querySelector(".categoria-producto").textContent = producto.categoria;
  tarjeta.querySelector(".descripcion-producto").textContent = producto.descripcion;
  tarjeta.querySelector(".detalle-licencia").textContent = producto.licencia;
  tarjeta.querySelector(".precio-producto").textContent = dinero(producto.precioCentavos);

  boton.setAttribute("aria-label", `Agregar ${producto.nombre} al carrito`);
  boton.addEventListener("click", () => agregarProducto(producto));

  return tarjeta;
}

function esItemValido(item) {
  return item &&
    typeof item.id === "string" &&
    typeof item.nombre === "string" &&
    Number.isSafeInteger(item.precioCentavos) &&
    item.precioCentavos >= 0;
}

function leerCarrito() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO));

    return Array.isArray(guardado)
      ? guardado.filter((item) =>
          esItemValido(item) &&
          Number.isInteger(item.cantidad) &&
          item.cantidad >= 1 &&
          item.cantidad <= MAXIMO_CANTIDAD
        )
      : [];
  } catch {
    return [];
  }
}

function guardarCarrito(mensaje) {
  try {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    return mensaje;
  } catch {
    return `${mensaje} El navegador no pudo guardar el cambio.`;
  }
}

function mostrarAviso(mensaje) {
  const aviso = porId("aviso");
  clearTimeout(temporizadorAviso);
  aviso.textContent = mensaje;

  temporizadorAviso = setTimeout(() => {
    aviso.textContent = "";
  }, 3500);
}

function agregarProducto(producto) {
  const item = carrito.find((entrada) => entrada.id === producto.id);

  if (item?.cantidad === MAXIMO_CANTIDAD) {
    mostrarAviso(`El máximo es de ${MAXIMO_CANTIDAD} unidades por producto.`);
    return;
  }

  if (item) {
    item.cantidad += 1;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precioCentavos: producto.precioCentavos,
      cantidad: 1
    });
  }

  mostrarCarrito();
  mostrarAviso(guardarCarrito(`${producto.nombre} se agregó al carrito.`));
}

function calcularTotal() {
  return carrito.reduce(
    (total, item) => total + item.precioCentavos * item.cantidad,
    0
  );
}

function actualizarResumen() {
  const unidades = carrito.reduce((total, item) => total + item.cantidad, 0);
  porId("contador").textContent = unidades;
  porId("total-carrito").textContent = dinero(calcularTotal());
  porId("carrito-vacio").hidden = unidades > 0;
  botonCompra.disabled = unidades === 0;
}

function crearFila(item, indice) {
  const fila = porId("plantilla-item").content.cloneNode(true);
  const cantidad = fila.querySelector("input");
  const quitar = fila.querySelector("button");
  const subtotal = fila.querySelector(".subtotal");

  const actualizarSubtotal = () => {
    subtotal.textContent = `Subtotal ${dinero(item.precioCentavos * item.cantidad)}`;
  };

  fila.querySelector("h3").textContent = item.nombre;
  fila.querySelector(".precio-unitario").textContent =
    `${dinero(item.precioCentavos)} por unidad`;

  cantidad.value = item.cantidad;
  cantidad.max = MAXIMO_CANTIDAD;
  cantidad.setAttribute("aria-label", `Cantidad de ${item.nombre}`);
  quitar.setAttribute("aria-label", `Quitar ${item.nombre} del carrito`);
  actualizarSubtotal();

  cantidad.addEventListener("change", () => {
    if (!cantidad.validity.valid) {
      cantidad.value = item.cantidad;
      estadoCarrito.textContent =
        `Ingresá una cantidad entera entre 1 y ${MAXIMO_CANTIDAD}.`;
      return;
    }

    item.cantidad = cantidad.valueAsNumber;
    actualizarSubtotal();
    actualizarResumen();
    estadoCarrito.textContent = guardarCarrito("Cantidad actualizada.");
  });

  quitar.addEventListener("click", () => {
    carrito.splice(indice, 1);
    mostrarCarrito();
    estadoCarrito.textContent = guardarCarrito(`${item.nombre} se quitó del carrito.`);

    const botones = listaCarrito.querySelectorAll("button");
    const siguiente = botones[indice] ?? botones[indice - 1] ?? porId("cerrar-carrito");
    siguiente.focus();
  });

  return fila;
}

function mostrarCarrito() {
  listaCarrito.replaceChildren(...carrito.map(crearFila));
  actualizarResumen();
}

function simularCompra() {
  if (!carrito.length) return;

  const total = dinero(calcularTotal());
  carrito = [];
  mostrarCarrito();

  estadoCarrito.textContent = guardarCarrito(
    `Compra simulada por ${total}. No se realizó ningún cobro.`
  );

  porId("cerrar-carrito").focus();
}

async function enviarConsulta(evento) {
  evento.preventDefault();

  const estado = porId("estado-contacto");
  const boton = formulario.querySelector('button[type="submit"]');

  for (const id of ["nombre", "email", "mensaje"]) {
    const campo = porId(id);
    campo.value = campo.value.trim();
    campo.setCustomValidity(campo.value ? "" : "Completá este campo.");
  }

  if (!formulario.reportValidity()) return;

  boton.disabled = true;
  estado.textContent = "Enviando consulta…";

  try {
    const respuesta = await fetch(formulario.action, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(formulario),
      signal: AbortSignal.timeout(10000)
    });

    if (!respuesta.ok) {
      throw new Error("Formspree no confirmó el envío.");
    }

    formulario.reset();
    estado.textContent = "Tu consulta se envió correctamente.";
  } catch {
    estado.textContent = "No pudimos confirmar el envío. Volvé a intentarlo.";
  } finally {
    boton.disabled = false;
  }
}