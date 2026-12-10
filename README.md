# Catálogo de licencias de software

Proyecto final de Front-End JS de Talento Tech. Permite explorar licencias de ejemplo, buscar productos y simular una compra. Está hecho con HTML, CSS, Bootstrap y JavaScript. La compra es una demostración académica.

## Ejecutar en local

Abrí la carpeta con Live Server en VS Code o servila con `python -m http.server 8000` y visitá `http://localhost:8000`. El catálogo se solicita con `fetch` a la API REST pública de GitHub Contents. Si GitHub no responde, se carga el mismo catálogo desde el archivo local `datos/productos.json`. Los importes de ejemplo se guardan como centavos de dólar.

El carrito conserva cantidades en `localStorage`. El formulario valida los datos en el navegador y utiliza el endpoint de Formspree de la preentrega.

## Estructura

- `index.html` contiene las secciones, la navegación y las plantillas reutilizables.
- `styles.css` define el diseño adaptable, con Flexbox para productos, Grid para reseñas y Media Queries para contacto.
- `script.js` maneja el catálogo, la búsqueda, la validación y el carrito.
- `datos/productos.json` contiene los datos del catálogo.

## GitHub Pages

En **Settings → Pages**, seleccioná **Deploy from a branch** y elegí la rama `entrega-final-front-js` con carpeta `/ (root)`. Cuando el despliegue termine, abrí la URL que muestra GitHub Pages.
