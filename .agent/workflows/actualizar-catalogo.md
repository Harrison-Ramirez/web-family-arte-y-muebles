---
description: Optimiza imágenes nuevas en img/ y actualiza automáticamente productos.js para FAMILY arte y muebles
---

# Workflow `/actualizar-catalogo`

Sigue estos pasos cada vez que el usuario pida revisar `img/`, actualizar lo nuevo del catálogo o ejecute `/actualizar-catalogo`:

1. **Optimizar imágenes de productos**
   - Ejecuta `python optimizar_imagenes.py` desde la raíz del proyecto.
   - Verifica que todos los archivos `.jpg`, `.jpeg` y `.png` dentro de las subcarpetas de `img/` se hayan convertido a `.webp` (máximo 1200 px de ancho, calidad 82) y que los originales pesados hayan sido eliminados.
   - No modifiques logos ni íconos generales fuera de las subcarpetas de productos.

2. **Auditar subcarpetas de `img/` contra `productos.js`**
   - Lista todas las subcarpetas dentro de `img/` y los archivos `.webp` contenidos en cada una (ordenados de forma natural: `1.webp`, `2.webp`, etc.).
   - Compara contra el arreglo `PRODUCTOS` en `productos.js`.

3. **Actualizar productos existentes**
   - Si una subcarpeta que ya corresponde a un producto en `productos.js` tiene nuevas fotos `.webp`, actualiza su arreglo `imagenes` agregando las rutas faltantes (ej. `"img/carpeta/2.webp"`).

4. **Registrar productos de subcarpetas nuevas**
   - Para cada subcarpeta nueva que aún no exista en `productos.js`:
     - Inspecciona visualmente las imágenes `.webp` de esa carpeta.
     - Agrega un nuevo objeto a `PRODUCTOS` con:
       - `id` incremental y `referencia` correlativa (`FAM-ESC-XX`, `FAM-CAM-XX`, `FAM-SIL-XX`, `FAM-MAR-XX`, etc.).
       - `nombre`: nombre comercial claro y coherente con el catálogo artesanal.
       - `categoria`: reutiliza una categoría existente (`"Esculturas y Animales"`, `"Camas y Mobiliario"`, `"Sillas y Butacas"`, `"Marcos de Espejo"`) o define una coherente, salvo que el usuario indique otra.
       - `descripcion`: breve y fiel a los detalles observados en las fotos.
       - `madera`, `dimensiones`, `acabado`, `destacado` y `placeholderTipo`.
       - `imagenes`: arreglo completo con todas las `.webp` de la subcarpeta.
       - `encuadre` (o `ajuste: "contain"` si es vertical alta).
       - `precio: null` (salvo que el usuario haya indicado un precio específico).

5. **Validar antes de entregar**
   - Ejecuta `node --check productos.js` y `node --check app.js`.
   - Confirma que todas las rutas en `productos.js` existan exactamente en `img/` (respetando mayúsculas/minúsculas).
   - Informa al usuario el resumen de imágenes optimizadas, fotos agregadas a piezas existentes y piezas nuevas incorporadas. Si el usuario solicita desplegar, realiza `git add`, `git commit` y `git push origin main`.
