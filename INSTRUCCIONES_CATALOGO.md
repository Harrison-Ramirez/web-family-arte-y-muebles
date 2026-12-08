# Instrucciones de Actualización del Catálogo — FAMILY arte y muebles

Este documento define la regla permanente y el flujo automático (`/actualizar-catalogo`) para optimizar fotografías y actualizar el catálogo de **FAMILY arte y muebles**.

- **Sitio en producción (Netlify):** https://familyarteymuebles.netlify.app/
- **Repositorio de GitHub:** https://github.com/Harrison-Ramirez/web-family-arte-y-muebles
- **Rama de despliegue automático:** `main` (cada `git push` a `origin main` publica automáticamente los cambios en Netlify)

---

## Estructura de Carpetas de Imágenes

Cada producto tiene su propia subcarpeta dentro de `img/` con nombre en minúsculas y sin espacios (slug), y sus fotografías optimizadas en formato `.webp`:

```text
img/
├── cama-tallada-girasol/
│   └── 1.webp
├── camarote/
│   ├── 1.webp
│   └── 2.webp
├── escultura-torso-dama/
│   └── 1.webp
├── pinguino-ojos-corazon/
│   └── 1.webp
├── puercoespin-escultura/
│   └── 1.webp
└── tortuga-escultura/
    └── 1.webp
```

> **Importante:** No mover, renombrar ni optimizar logos o íconos generales (como `Logo (FAMILY arte y muebles)(Borde blanco).svg`). El script `optimizar_imagenes.py` solo procesa subcarpetas de productos dentro de `img/`.

---

## Regla Permanente: Workflow `/actualizar-catalogo`

Cada vez que el usuario pida **revisar `img/`**, **actualizar lo nuevo** o ejecute **`/actualizar-catalogo`**, se debe seguir este flujo automáticamente:

### 1. Optimización automática de fotografías (`optimizar_imagenes.py`)
- Ejecutar en la raíz del proyecto:
  ```bash
  python optimizar_imagenes.py
  ```
- El script recorre todas las subcarpetas de productos dentro de `img/`, convierte cualquier `.jpg`, `.jpeg` o `.png` a `.webp` (máximo 1200 px de ancho, calidad 82, corrigiendo orientación EXIF) y elimina los originales pesados.

### 2. Actualización de productos existentes (galería multi-imagen)
- Comparar las imágenes `.webp` existentes en cada subcarpeta de `img/` contra el arreglo `imagenes` del producto correspondiente en `productos.js`.
- Si se agregaron nuevas fotos a una subcarpeta existente, incorporar todas las rutas nuevas al arreglo `imagenes: ["img/carpeta/1.webp", "img/carpeta/2.webp", ...]` en orden natural (respetando exactamente mayúsculas y minúsculas para compatibilidad con servidores Linux de Netlify).
- Al tener más de una foto, el catálogo mostrará automáticamente el contador discreto en la tarjeta (`1/N`) y activará flechas (`‹` / `›`), miniaturas clicables y swipe táctil en el modal de detalle.

### 3. Alta automática de subcarpetas nuevas (inspección visual)
- Si aparece una subcarpeta nueva en `img/` que aún no existe en `productos.js`:
  1. **Inspeccionar visualmente** las imágenes `.webp` de la subcarpeta antes de redactar la ficha.
  2. Asignar automáticamente (manteniendo el tono artesanal, cálido y profesional de la marca):
     - **`nombre`**: nombre comercial claro y atractivo basado en la pieza observada.
     - **`referencia`**: código correlativo según categoría (`FAM-ESC-XX`, `FAM-CAM-XX`, `FAM-SIL-XX`, `FAM-MAR-XX`, etc.).
     - **`categoria`**: categoría coherente reutilizando las existentes (`"Esculturas y Animales"`, `"Camas y Mobiliario"`, `"Sillas y Butacas"`, `"Marcos de Espejo"`) o creando una nueva si la pieza lo amerita (los filtros en la web se generan automáticamente), salvo que el usuario indique una categoría específica.
     - **`descripcion`**: descripción breve y cuidada destacando la talla manual, la madera maciza y los detalles reales observados en las fotos.
     - **`madera`**, **`dimensiones`**, **`acabado`** y **`destacado`**: coherentes con lo visible en la obra.
     - **`imagenes`**: arreglo con todas las rutas `.webp` de la subcarpeta.
     - **Encuadre**: usar `encuadre` (ej. `"center 50%"`) para fotos horizontales/cuadradas o `ajuste: "contain"` si la foto es vertical alta y conviene mostrar la obra completa sin recortes.
     - **`precio: null`**: por defecto siempre `null` (salvo que el usuario indique otro precio). Cuando `precio` es `null` o `0`, la web muestra la etiqueta limpia **"Consultar precio"** y cambia el botón de WhatsApp a **"Cotizar por WhatsApp"** con el mensaje `"Hola, me interesa cotizar: [Nombre del producto]"`.

### 4. Validación técnica y publicación
- Verificar sintaxis de JavaScript:
  ```bash
  node --check productos.js
  node --check app.js
  ```
- Confirmar que todas las rutas listadas en `imagenes` dentro de `productos.js` existan exactamente en disco y sin imágenes rotas.
- Si el usuario solicita publicar a producción:
  1. `git add` (incluyendo las nuevas carpetas/imágenes en `img/` y `productos.js`)
  2. `git commit` describiendo las piezas o fotos agregadas
  3. `git push origin main` para desplegar automáticamente en Netlify.

---

## Plantilla de Referencia para `productos.js`

```js
  {
    id: 7,
    referencia: "FAM-ESC-05",
    nombre: "Nombre Comercial de la Obra",
    categoria: "Esculturas y Animales",
    madera: "Madera maciza seleccionada",
    dimensiones: "Consultar medidas por WhatsApp",
    acabado: "Acabado artesanal observado",
    precio: null, // null o 0 = muestra "Consultar precio" y botón "Cotizar por WhatsApp"
    destacado: "Talla 100% manual",
    descripcion:
      "Descripción breve destacando la talla manual, la veta natural y los detalles observados en la pieza.",
    imagenes: [
      "img/nombre-carpeta/1.webp",
      "img/nombre-carpeta/2.webp",
    ],
    encuadre: "center 50%", // O reemplaza por `ajuste: "contain"` si la foto es vertical alta
    placeholderTipo: "puercoespin",
  },
```

---

## Sincronización Masiva desde Google Sheets

Para actualizar precios, textos, especificaciones y disponibilidad de todas las piezas sin editar `productos.js` manualmente ni tocar fotografías:

### 1. Exportar el inventario base (solo la primera vez o tras sumar piezas nuevas)
```bash
python exportar_sheets.py
```
Genera `inventario_base.csv` en la raíz (ignorado por Git) listo para importar en Google Sheets con tildes y `ñ` intactos.

### 2. Editar en Google Sheets
- No cambies los códigos de la columna **`referencia`** (ej. `FAM-ESC-01`), ya que vinculan cada fila con sus fotos, encuadre e `id` en `productos.js`.
- **`precio`**: déjalo vacío o en `0` para mostrar *"Consultar precio"*; escribe un número (ej. `850000`) o texto con formato (ej. `$850.000 COP`) para mostrar el valor en la ficha.
- **`estado`**: escribe `activo` para mostrar la pieza en la web, o `agotado` / `oculto` para ocultarla temporalmente del catálogo y buscador sin perder sus fotos ni su configuración.
- **`madera`**, **`acabado`**, **`medidas`**, **`nombre`**, **`categoria`**, **`destacado`** y **`descripcion`**: edítalos libremente en la hoja (las especificaciones vacías conservan su valor actual).

### 3. Sincronizar con `productos.js` y publicar
```bash
python sincronizar_sheets.py
node --check productos.js
node --check app.js
```
El script descarga automáticamente el CSV publicado de Google Sheets, actualiza `productos.js` conservando intactos `CONFIG_NEGOCIO`, `id`, `imagenes`, `encuadre`, `ajuste` y `placeholderTipo`, y valida la sintaxis de JavaScript. Luego haz `git add productos.js`, `git commit` y `git push origin main` para publicar en Netlify.

