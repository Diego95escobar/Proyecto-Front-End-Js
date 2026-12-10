# Licencia Digital

Proyecto final de Front-End JS de Talento Tech. Es una tienda de demostración
de licencias de software. Permite explorar productos, buscarlos por nombre,
filtrarlos por categoría y simular una compra.

## Cómo probarlo

1. Abrir la carpeta completa en VS Code.
2. Ejecutar `index.html` con Live Server.
3. Agregar productos al carrito, editar cantidades y probar la compra simulada.

## Tecnologías

- HTML semántico y navegación entre cinco páginas.
- Bootstrap, CSS externo y Google Fonts.
- Flexbox para las tarjetas, Grid para las reseñas y Media Queries para el contacto.
- JavaScript para manipular el DOM, usar `fetch` y persistir el carrito con `localStorage`.
- Formspree para recibir consultas.
- Canvas para generar las portadas ilustrativas del catálogo.

## Catálogo y publicación

En local, el catálogo se carga desde `datos/productos.json`. En GitHub Pages
se intenta leer ese mismo archivo mediante la API REST de GitHub Contents.
Si falla la API, el sitio usa la copia del JSON publicada junto a la página.

Publicar la rama `entrega-final-front-js` desde la carpeta raíz en GitHub Pages.
Si se cambia de repositorio o rama, actualizar `API_CATALOGO` en `script.js`.

Los precios y las reseñas son ilustrativos. La compra es una simulación y no
procesa cobros ni entrega licencias.