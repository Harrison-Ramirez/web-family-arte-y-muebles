# Instrucciones de Actualización del Catálogo — FAMILY arte y muebles

Este documento define el flujo estándar de trabajo para incorporar nuevas piezas al sitio web oficial de **FAMILY arte y muebles** en futuras sesiones.

- **Sitio en producción (Netlify):** https://familyarteymuebles.netlify.app/
- **Repositorio de GitHub:** https://github.com/Harrison-Ramirez/web-family-arte-y-muebles
- **Rama de despliegue automático:** `main` (cada `git push` a `origin main` publica automáticamente los cambios en Netlify)

---

## Reglas de Trabajo Obligatorias

### 1. Detección automática de fotografías nuevas en `img/`
- Cada vez que se guarden nuevas fotos dentro de la carpeta `img/` y se solicite actualizar el catálogo, se debe comparar el listado real de archivos en `img/` contra las rutas ya registradas en `productos.js`.
- Detectar automáticamente todas las imágenes nuevas que aún no existan en el arreglo `PRODUCTOS` (respetando exactamente mayúsculas y minúsculas para compatibilidad con servidores Linux de Netlify).

### 2. Análisis visual y redacción artesanal consistente
- Inspeccionar visualmente cada nueva fotografía antes de escribir su ficha en `productos.js`.
- Redactar automáticamente, manteniendo el mismo tono artesanal, cálido y profesional de las piezas actuales:
  - **`nombre`**: claro, atractivo y descriptivo de la obra.
  - **`referencia`**: código correlativo según categoría (ej. `FAM-ESC-XX`, `FAM-CAM-XX`, `FAM-SIL-XX`, `FAM-MAR-XX`, etc.).
  - **`categoria`**: reutilizar las categorías existentes (`"Esculturas y Animales"`, `"Camas y Mobiliario"`, `"Sillas y Butacas"`, `"Marcos de Espejo"`) o crear una nueva si la pieza lo amerita. Los botones de filtro en la web se generan dinámicamente en `app.js` a partir de las categorías que tengan al menos 1 producto.
  - **`madera`**, **`dimensiones`**, **`acabado`**, **`destacado`** y **`descripcion`**: destacando la talla manual, la madera maciza, el acabado real observado en la foto y la posibilidad de fabricación a medida o bajo pedido cuando aplique.
  - **Encuadre de imagen**:
    - Si la foto es horizontal (`4:3` o `16:9`) o el sujeto entra completo en `4:3`, usar `encuadre` (ej. `"center 50%"`).
    - Si la foto es vertical y la pieza ocupa gran parte de la altura (como esculturas altas o camarotes), usar `ajuste: "contain"` para mostrar la obra completa sin recortes tanto en la tarjeta como en el modal.

### 3. Regla de precios
- Dejar siempre el campo `precio` vacío (`""`) para que la web muestre automáticamente **"Consultar precio y disponibilidad"**, a menos que el dueño indique explícitamente un valor específico para esa pieza.

### 4. Validación y despliegue automático a producción
- Verificar la sintaxis de `productos.js` (`node --check productos.js`) y confirmar que todas las rutas en `img/` existan exactamente con el mismo nombre en disco.
- Al terminar de actualizar `productos.js`, ejecutar automáticamente:
  1. `git add` (incluyendo las nuevas fotografías en `img/` y `productos.js`)
  2. `git commit` con un mensaje claro indicando las piezas agregadas
  3. `git push origin main` para que Netlify despliegue los cambios en vivo en https://familyarteymuebles.netlify.app/

---

## Plantilla de Referencia para `productos.js`

```js
  {
    id: 7,
    referencia: "FAM-ESC-05",
    nombre: "Nombre de la Obra en Madera",
    categoria: "Esculturas y Animales",
    madera: "Madera maciza seleccionada",
    dimensiones: "Consultar medidas por WhatsApp",
    acabado: "Acabado artesanal observado",
    precio: "", // Vacío = muestra "Consultar precio y disponibilidad"
    destacado: "Talla 100% manual",
    descripcion:
      "Descripción artesanal destacando los detalles tallados a mano, la veta natural y la calidad en madera maciza.",
    imagen: "img/nombre-archivo.jpg",
    encuadre: "center 50%", // O reemplaza por `ajuste: "contain"` si la foto es vertical alta
    placeholderTipo: "puercoespin",
  },
```
