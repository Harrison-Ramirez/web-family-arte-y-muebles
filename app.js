/**
 * ============================================================================
 * CONFIGURACIÓN RÁPIDA — WHATSAPP Y REDES SOCIALES OFICIALES
 * ============================================================================
 * Cambia `WHATSAPP_NUMERO` aquí y se actualizará automáticamente en toda la web
 * (navbar, hero, catálogo, modal, footer y botón flotante).
 */
const WHATSAPP_NUMERO = "573202542144"; // Formato visible automático: +57 320 254 2144

/**
 * URLs directas de los perfiles oficiales de FAMILY Arte y muebles.
 */
const REDES_SOCIALES = {
  instagram:
    "https://www.instagram.com/family_arte_y_muebles?utm_source=ig_web_button_share_sheet&knvt=ZDNlZDc0MzIxNw==",
  facebook: "https://www.facebook.com/profile.php?id=61567164563923",
  tiktok:
    "https://www.tiktok.com/@family.arte.y.mue?is_from_webapp=1&sender_device=pc",
  youtube: "https://youtube.com/@familyarteymuebles?si=LtQlJdLNC7Xo8LPV",
};

/**
 * ============================================================================
 * LÓGICA INTERACTIVA — FAMILY arte y muebles
 * - Conexión de redes sociales oficiales
 * - Renderizado del catálogo y filtros por categoría desde productos.js
 * - Galería multi-imagen (con compatibilidad retroactiva con `imagen: "..."`)
 * - Soporte para productos sin precio (`precio: null` o `precio: 0`)
 * - Respaldo automático (onerror) de fotografías en carpeta img/
 * - Enlaces y mensajes prellenados de WhatsApp desde WHATSAPP_NUMERO
 * - Modal de ficha detallada con flechas, miniaturas y swipe táctil
 * ============================================================================
 */

(function () {
  "use strict";

  const WA_NUMBER = String(WHATSAPP_NUMERO).replace(/\D/g, "");

  let categoriaActiva = "Todos";
  let terminoBusqueda = "";
  const varianteSeleccionadaPorProducto = new Map();

  // ---------------------------------------------------------------------------
  // 1. REDES SOCIALES OFICIALES
  // ---------------------------------------------------------------------------
  function initRedesSociales() {
    document.querySelectorAll("[data-social]").forEach((link) => {
      const red = link.getAttribute("data-social");
      const url =
        red && typeof REDES_SOCIALES[red] === "string"
          ? REDES_SOCIALES[red].trim()
          : "";

      if (url) {
        link.setAttribute("href", url);
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
      } else {
        link.setAttribute("href", "#");
        link.removeAttribute("target");
        link.setAttribute(
          "title",
          `Agrega la URL oficial de ${red} en REDES_SOCIALES dentro de app.js`
        );
        link.addEventListener("click", (event) => {
          event.preventDefault();
        });
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 2. UTILIDADES DE WHATSAPP, PRECIOS E IMÁGENES
  // ---------------------------------------------------------------------------
  function formatWhatsAppVisible(numero) {
    const digits = String(numero).replace(/\D/g, "");
    const matchCo = digits.match(/^57(\d{3})(\d{3})(\d{4})$/);
    if (matchCo) {
      return `+57 ${matchCo[1]} ${matchCo[2]} ${matchCo[3]}`;
    }
    return `+${digits}`;
  }

  function buildWhatsAppUrl(mensaje) {
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(mensaje)}`;
  }

  function buildMensajeGeneral() {
    return (
      "Hola FAMILY arte y muebles, me gustaría recibir asesoría sobre sus piezas talladas en madera maciza y conocer disponibilidad."
    );
  }

  /**
   * Devuelve el listado normalizado de variantes de color/acabado de un producto.
   * Cada variante conserva `nombre`, `hex` e `imagenes` válidas.
   */
  function getVariantesProducto(producto) {
    if (!producto || !Array.isArray(producto.variantes)) {
      return [];
    }

    return producto.variantes
      .map((variante) => {
        if (!variante || typeof variante !== "object") return null;
        const nombre = typeof variante.nombre === "string" ? variante.nombre.trim() : "";
        const hexCrudo = typeof variante.hex === "string" ? variante.hex.trim() : "";
        const hex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hexCrudo)
          ? hexCrudo
          : "#8C6239";
        const imagenes = Array.isArray(variante.imagenes)
          ? variante.imagenes
              .filter((ruta) => typeof ruta === "string" && ruta.trim() !== "")
              .map((ruta) => ruta.trim())
          : [];
        if (!nombre || imagenes.length === 0) return null;
        return { nombre, hex, imagenes };
      })
      .filter(Boolean);
  }

  function getIndiceVarianteSeleccionada(producto) {
    const variantes = getVariantesProducto(producto);
    if (variantes.length === 0) return 0;
    const key = String(producto.id);
    const guardado = varianteSeleccionadaPorProducto.get(key);
    if (Number.isInteger(guardado) && guardado >= 0 && guardado < variantes.length) {
      return guardado;
    }
    return 0;
  }

  function getVarianteActiva(producto, indiceVariante = null) {
    const variantes = getVariantesProducto(producto);
    if (variantes.length === 0) return null;
    const idx =
      Number.isInteger(indiceVariante) && indiceVariante >= 0 && indiceVariante < variantes.length
        ? indiceVariante
        : getIndiceVarianteSeleccionada(producto);
    return variantes[idx] || variantes[0];
  }

  /**
   * Devuelve el listado normalizado de rutas de imágenes de un producto.
   * Si el producto cuenta con variantes válidas, devuelve las fotos de la
   * variante activa; de lo contrario prioriza `imagenes: [...]` y mantiene
   * compatibilidad retroactiva con `imagen: "..."`.
   */
  function getImagenesProducto(producto, indiceVariante = null) {
    const varianteActiva = getVarianteActiva(producto, indiceVariante);
    if (varianteActiva && varianteActiva.imagenes.length > 0) {
      return varianteActiva.imagenes;
    }

    if (producto && Array.isArray(producto.imagenes)) {
      const validas = producto.imagenes
        .filter((ruta) => typeof ruta === "string" && ruta.trim() !== "")
        .map((ruta) => ruta.trim());
      if (validas.length > 0) {
        return validas;
      }
    }

    if (
      producto &&
      typeof producto.imagen === "string" &&
      producto.imagen.trim() !== ""
    ) {
      return [producto.imagen.trim()];
    }

    return [];
  }

  /**
   * Determina si un producto tiene precio definido o debe mostrarse como
   * "Consultar precio" (cuando `precio` es null, 0, vacío o <= 0).
   * Si el producto tiene variantes, incluye el acabado seleccionado en el mensaje de WhatsApp.
   */
  function getInfoPrecio(producto, varianteActiva = null) {
    const valor = producto ? producto.precio : null;
    const variantes = getVariantesProducto(producto);
    const variante =
      varianteActiva && typeof varianteActiva.nombre === "string" && varianteActiva.nombre.trim() !== ""
        ? varianteActiva
        : variantes.length > 0
          ? getVarianteActiva(producto)
          : null;
    const textoAcabado = variante ? `Acabado: ${variante.nombre}` : "";

    if (typeof valor === "number") {
      if (Number.isFinite(valor) && valor > 0) {
        const formateado =
          "$" + new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(valor) + " COP";
        const detalle = [
          `Ref: ${producto.referencia}`,
          textoAcabado,
          `precio: ${formateado}`,
        ]
          .filter(Boolean)
          .join(", ");
        return {
          tienePrecio: true,
          textoPrecio: formateado,
          textoBotonWa: "Consultar por WhatsApp",
          mensajeWa:
            `Hola FAMILY arte y muebles, estoy interesado(a) en la pieza "${producto.nombre}" ` +
            `(${detalle}). ¿Me podrían confirmar disponibilidad y envío?`,
        };
      }
    } else if (typeof valor === "string") {
      const limpio = valor.trim();
      const numeroPlano = Number(limpio.replace(/[.,$\s]/g, ""));
      if (limpio !== "" && limpio !== "0" && !(limpio.match(/^[\d.,$\s]+$/) && numeroPlano <= 0)) {
        const detalle = [
          `Ref: ${producto.referencia}`,
          textoAcabado,
          `precio: ${limpio}`,
        ]
          .filter(Boolean)
          .join(", ");
        return {
          tienePrecio: true,
          textoPrecio: limpio,
          textoBotonWa: "Consultar por WhatsApp",
          mensajeWa:
            `Hola FAMILY arte y muebles, estoy interesado(a) en la pieza "${producto.nombre}" ` +
            `(${detalle}). ¿Me podrían confirmar disponibilidad y envío?`,
        };
      }
    }

    return {
      tienePrecio: false,
      textoPrecio: "Consultar precio",
      textoBotonWa: "Cotizar por WhatsApp",
      mensajeWa: textoAcabado
        ? `Hola, me interesa cotizar: ${producto.nombre} (${textoAcabado})`
        : `Hola, me interesa cotizar: ${producto.nombre}`,
    };
  }

  function initWhatsAppGeneralLinks() {
    const urlGeneral = buildWhatsAppUrl(buildMensajeGeneral());
    const numeroVisible = formatWhatsAppVisible(WA_NUMBER);

    document.querySelectorAll("[data-wa-general]").forEach((el) => {
      el.setAttribute("href", urlGeneral);
      if (el.classList.contains("wa-float")) {
        el.setAttribute("aria-label", `Escribir por WhatsApp al ${numeroVisible}`);
      }
    });

    document.querySelectorAll("[data-wa-display]").forEach((el) => {
      el.textContent = numeroVisible;
    });
  }

  // ---------------------------------------------------------------------------
  // 3. ILUSTRACIONES DE RESPALDO Y CARGA SEGURA DE FOTOS (img/)
  // ---------------------------------------------------------------------------
  function getPlaceholderSvg(tipo, referencia) {
    const figuras = {
      puercoespin: `
        <g stroke="var(--placeholder-ink)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <ellipse cx="200" cy="226" rx="102" ry="11" fill="var(--accent)" fill-opacity="0.14" stroke-opacity="0.35"/>
          <path d="M126 178 C136 146 164 128 214 130 C252 132 276 154 276 184 L268 194 H146 L112 184 C114 176 120 174 126 178 Z" fill="var(--accent)" fill-opacity="0.16"/>
          <path d="M156 132 L144 82 M172 128 L166 72 M190 126 L194 68 M208 128 L222 72 M226 132 L252 82 M244 140 L282 100 M260 152 L302 124 M270 166 L312 150 M274 180 L314 176" stroke-width="1.8"/>
          <path d="M154 194 L148 220 M184 194 L182 222 M238 194 L242 220" stroke-width="2.4"/>
          <circle cx="140" cy="166" r="2.2" fill="var(--placeholder-ink)"/>
        </g>`,
      liebre: `
        <g stroke="var(--placeholder-ink)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <rect x="132" y="226" width="136" height="14" rx="4" fill="var(--accent)" fill-opacity="0.22" />
          <path d="M188 226 C164 226 150 209 152 182 C154 156 168 139 175 124 C179 114 174 104 171 95 C167 83 172 69 183 64 C178 44 171 22 178 13 C184 6 193 18 196 38 C198 48 198 56 198 62 C204 49 212 24 221 21 C228 19 224 42 214 66 C221 71 225 79 223 89 C221 100 212 106 207 116 C219 135 234 159 232 190 C230 213 213 226 188 226 Z" fill="var(--accent)" fill-opacity="0.14"/>
          <path d="M184 128 C196 146 206 171 204 202" stroke-opacity="0.55" stroke-width="1.4"/>
          <circle cx="209" cy="80" r="2.2" fill="var(--placeholder-ink)"/>
        </g>`,
      tortuga: `
        <g stroke="var(--placeholder-ink)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <ellipse cx="200" cy="224" rx="108" ry="12" fill="var(--accent)" fill-opacity="0.14" stroke-opacity="0.35"/>
          <path d="M116 194 C122 126 164 98 202 98 C242 98 278 128 282 194 Z" fill="var(--accent)" fill-opacity="0.16"/>
          <path d="M278 184 C298 178 318 164 322 152 C326 140 312 134 300 142 C292 148 286 158 276 164" fill="var(--accent)" fill-opacity="0.12"/>
          <path d="M138 194 L126 218 M174 194 L168 220 M236 194 L242 220 M264 194 L276 218" stroke-width="2.4"/>
          <path d="M150 156 L184 134 L218 134 L250 156 L232 182 L168 182 Z" stroke-opacity="0.65" stroke-width="1.5"/>
          <path d="M184 134 L168 182 M218 134 L232 182 M200 98 L200 134" stroke-opacity="0.5" stroke-width="1.3"/>
          <circle cx="311" cy="147" r="2" fill="var(--placeholder-ink)"/>
        </g>`,
      armadillo: `
        <g stroke="var(--placeholder-ink)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <ellipse cx="204" cy="226" rx="112" ry="11" fill="var(--accent)" fill-opacity="0.14" stroke-opacity="0.35"/>
          <path d="M112 198 C126 130 170 104 222 108 C264 112 288 144 294 186 L326 196 C328 202 316 206 296 202 L268 198 L138 198 Z" fill="var(--accent)" fill-opacity="0.16"/>
          <path d="M116 196 C94 198 76 192 64 184 C78 182 94 180 114 176" fill="var(--accent)" fill-opacity="0.1"/>
          <path d="M168 118 C162 146 162 172 166 198 M192 110 C186 142 186 170 190 198 M216 108 C212 140 212 170 216 198 M240 114 C238 144 238 172 242 198" stroke-opacity="0.65" stroke-width="1.5"/>
          <path d="M152 198 L146 220 M184 198 L182 222 M236 198 L238 222 M262 198 L268 220" stroke-width="2.2"/>
          <path d="M276 144 L288 122 L294 148" stroke-width="1.6"/>
        </g>`,
      butaca: `
        <g stroke="var(--placeholder-ink)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <ellipse cx="200" cy="112" rx="76" ry="20" fill="var(--accent)" fill-opacity="0.22"/>
          <path d="M124 112 V126 C124 138 158 146 200 146 C242 146 276 138 276 126 V112" fill="var(--accent)" fill-opacity="0.12"/>
          <path d="M148 139 L126 236 M174 144 L162 242 M226 144 L238 242 M252 139 L274 236" stroke-width="3.2"/>
          <path d="M135 202 H265 M166 218 H234" stroke-width="2.2" stroke-opacity="0.8"/>
          <path d="M156 108 C178 102 222 102 244 108" stroke-opacity="0.5" stroke-width="1.3"/>
        </g>`,
      silla: `
        <g stroke="var(--placeholder-ink)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M152 56 H248 V158 H152 Z" fill="var(--accent)" fill-opacity="0.12"/>
          <path d="M168 72 H232 V142 H168 Z" stroke-opacity="0.65" stroke-width="1.4"/>
          <path d="M200 84 C212 96 212 118 200 130 C188 118 188 96 200 84 Z" fill="var(--accent)" fill-opacity="0.22" stroke-width="1.4"/>
          <path d="M136 158 H264 L274 176 H126 Z" fill="var(--accent)" fill-opacity="0.24"/>
          <path d="M144 176 L138 246 M256 176 L262 246 M162 176 L158 236 M238 176 L242 236" stroke-width="3"/>
          <path d="M142 216 H258" stroke-width="2"/>
        </g>`,
      marco: `
        <g stroke="var(--placeholder-ink)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <rect x="122" y="42" width="156" height="206" rx="14" fill="var(--accent)" fill-opacity="0.16"/>
          <rect x="140" y="60" width="120" height="170" rx="8" fill="var(--bg)" fill-opacity="0.55"/>
          <rect x="150" y="70" width="100" height="150" rx="4" stroke-opacity="0.55" stroke-width="1.3"/>
          <path d="M166 196 L232 96 M186 204 L236 128" stroke-opacity="0.35" stroke-width="1.4"/>
          <path d="M174 51 C188 44 212 44 226 51 M174 239 C188 246 212 246 226 239" stroke-width="1.6"/>
        </g>`,
      cama: `
        <g stroke="var(--placeholder-ink)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M72 72 H102 V236 H72 Z M298 72 H328 V236 H298 Z" fill="var(--accent)" fill-opacity="0.16"/>
          <path d="M102 84 C146 60 254 60 298 84 V178 H102 Z" fill="var(--accent)" fill-opacity="0.14"/>
          <circle cx="200" cy="126" r="22" fill="var(--accent)" fill-opacity="0.24"/>
          <circle cx="200" cy="126" r="10" stroke-width="1.4"/>
          <path d="M102 188 H298 V218 H102 Z" fill="var(--accent)" fill-opacity="0.2"/>
        </g>`,
      torso: `
        <g stroke="var(--placeholder-ink)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M156 58 C176 52 224 52 244 58 C236 86 226 106 224 134 C234 156 242 184 238 232 H208 L200 198 L192 232 H162 C158 184 166 156 176 134 C174 106 164 86 156 58 Z" fill="var(--accent)" fill-opacity="0.18"/>
          <path d="M176 134 C188 144 212 144 224 134" stroke-opacity="0.6" stroke-width="1.4"/>
        </g>`,
      pinguino: `
        <g stroke="var(--placeholder-ink)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d="M200 72 C232 72 252 114 252 162 C252 204 234 228 200 228 C166 228 148 204 148 162 C148 114 168 72 200 72 Z" fill="var(--accent)" fill-opacity="0.18"/>
          <path d="M188 124 L200 144 L212 124 Z" fill="var(--accent)" fill-opacity="0.28"/>
          <path d="M182 106 C182 100 190 100 190 106 C190 100 198 100 198 106 C198 112 190 118 190 118 C190 118 182 112 182 106 Z" stroke-width="1.4"/>
          <path d="M202 106 C202 100 210 100 210 106 C210 100 218 100 218 106 C218 112 210 118 210 118 C210 118 202 112 202 106 Z" stroke-width="1.4"/>
        </g>`,
    };

    const dibujo = figuras[tipo] || figuras.liebre;

    return `
      <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ilustración referencial de la pieza ${referencia}">
        <g stroke="var(--placeholder-ink)" stroke-opacity="0.09" stroke-width="1" fill="none">
          <path d="M0 48 C110 26, 270 72, 400 40" />
          <path d="M0 105 C130 82, 260 128, 400 94" />
          <path d="M0 248 C120 226, 280 270, 400 238" />
        </g>
        <rect x="16" y="16" width="368" height="268" rx="12" fill="none" stroke="var(--placeholder-ink)" stroke-opacity="0.16" stroke-width="1"/>
        ${dibujo}
        <text x="30" y="272" text-anchor="start" fill="var(--placeholder-ink)" fill-opacity="0.62" font-size="9.5" letter-spacing="1.8" font-family="sans-serif">
          FOTO EN img/ PRÓXIMAMENTE
        </text>
      </svg>
    `;
  }

  /**
   * Renderiza siempre la ilustración artesanal como respaldo y superpone la foto real
   * desde `img/`. Si la foto existe, aparece con transición suave (onload); si aún no
   * ha sido copiada a `img/`, el manejador `onerror` elimina el <img> sin mostrar
   * íconos rotos ni alterar el diseño.
   */
  function renderMediaContent(producto, modo, indiceImagen = 0, indiceVariante = null) {
    const placeholderHtml = `
      <div class="product-card__placeholder">
        ${getPlaceholderSvg(producto.placeholderTipo, producto.referencia)}
      </div>
    `;

    const varianteActiva = getVarianteActiva(producto, indiceVariante);
    const imagenes = getImagenesProducto(producto, indiceVariante);
    const rutaImagen = imagenes[indiceImagen] || imagenes[0] || "";

    if (!rutaImagen) {
      return `<div class="product-card__media-slot">${placeholderHtml}</div>`;
    }

    const esContain = modo !== "modal" && producto.ajuste === "contain";
    const imgClasses = esContain
      ? "product-card__img product-card__img--contain"
      : "product-card__img";

    const encuadre =
      modo === "modal" || esContain
        ? "center center"
        : typeof producto.encuadre === "string" && producto.encuadre.trim() !== ""
          ? producto.encuadre.trim()
          : "center center";

    const nombreConVariante = varianteActiva
      ? `${producto.nombre} (${varianteActiva.nombre})`
      : producto.nombre;

    const altTexto =
      imagenes.length > 1
        ? `${nombreConVariante} — Foto ${indiceImagen + 1} de ${imagenes.length}`
        : nombreConVariante;

    return `
      <div class="product-card__media-slot">
        ${placeholderHtml}
        <img
          src="${escapeHtml(rutaImagen)}"
          alt="${escapeHtml(altTexto)}"
          class="${imgClasses}"
          style="object-position: ${escapeHtml(encuadre)};"
          loading="${modo === "modal" ? "eager" : "lazy"}"
          ${modo === "modal" ? 'id="modal-main-img"' : ""}
          onload="this.classList.add('is-loaded'); this.parentElement.classList.add('has-photo');"
          onerror="this.remove()"
        />
      </div>
    `;
  }

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const WA_ICON_SVG = `
    <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.81 14.13c-.24.68-1.42 1.3-1.97 1.38-.52.08-1.18.11-1.91-.12-.44-.14-1.01-.33-1.74-.65-3.06-1.32-5.06-4.42-5.21-4.63-.15-.21-1.24-1.65-1.24-3.15 0-1.5.78-2.24 1.06-2.54.28-.3.61-.38.81-.38.2 0 .41 0 .59.01.19.01.44-.07.69.53.25.6.86 2.1.94 2.25.08.15.13.33.03.54-.1.2-.15.33-.3.5-.15.18-.32.4-.46.53-.15.15-.31.32-.13.62.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.37 2.46 1.52.3.15.48.13.66-.08.18-.2.76-.89.96-1.19.2-.3.4-.25.68-.15.28.1 1.77.83 2.08.98.3.15.51.23.58.35.08.13.08.73-.17 1.42z"/>
    </svg>
  `;

  // ---------------------------------------------------------------------------
  // 4. RENDERIZADO, BÚSQUEDA Y FILTRO DEL CATÁLOGO
  // ---------------------------------------------------------------------------
  function getProductosActivos() {
    return Array.isArray(PRODUCTOS)
      ? PRODUCTOS.filter((item) => item && item.activo !== false)
      : [];
  }

  function normalizarTexto(texto) {
    return String(texto || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function coincideBusqueda(producto, tokens) {
    if (!tokens.length) return true;
    const nombresVariantes = getVariantesProducto(producto)
      .map((variante) => variante.nombre)
      .join(" ");
    const textoBuscable = normalizarTexto(
      [
        producto.nombre,
        producto.categoria,
        producto.descripcion,
        producto.referencia,
        producto.madera,
        producto.acabado,
        producto.destacado,
        nombresVariantes,
      ].join(" ")
    );
    return tokens.every((token) => textoBuscable.includes(token));
  }

  function actualizarBotonesFiltro() {
    const filterBar = document.getElementById("filter-bar");
    if (!filterBar) return;
    filterBar.querySelectorAll(".filter-btn").forEach((btn) => {
      const active = (btn.getAttribute("data-category") || "Todos") === categoriaActiva;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function limpiarFiltrosCatalogo() {
    categoriaActiva = "Todos";
    terminoBusqueda = "";

    const searchInput = document.getElementById("catalog-search-input");
    const clearBtn = document.getElementById("catalog-search-clear");
    if (searchInput) {
      searchInput.value = "";
    }
    if (clearBtn) {
      clearBtn.hidden = true;
    }

    actualizarBotonesFiltro();
    renderCatalogo();
  }

  function renderCatalogo() {
    const grid = document.getElementById("catalog-grid");
    const countEl = document.getElementById("catalog-count");
    if (!grid) return;

    const lista = getProductosActivos();
    const consultaNormalizada = normalizarTexto(terminoBusqueda);
    const tokens = consultaNormalizada ? consultaNormalizada.split(/\s+/).filter(Boolean) : [];

    const filtrados = lista.filter((item) => {
      const pasaCategoria =
        categoriaActiva === "Todos" || item.categoria === categoriaActiva;
      if (!pasaCategoria) return false;
      return coincideBusqueda(item, tokens);
    });

    if (countEl) {
      const etiqueta = filtrados.length === 1 ? "pieza" : "piezas";
      const hayFiltroActivo = categoriaActiva !== "Todos" || tokens.length > 0;
      countEl.textContent = hayFiltroActivo
        ? `Mostrando ${filtrados.length} de ${lista.length} ${lista.length === 1 ? "pieza" : "piezas"}`
        : `Mostrando ${filtrados.length} ${etiqueta}`;
    }

    if (filtrados.length === 0) {
      const detalleContexto =
        tokens.length > 0
          ? categoriaActiva !== "Todos"
            ? `No hay coincidencias para "${escapeHtml(terminoBusqueda.trim())}" dentro de la categoría ${escapeHtml(categoriaActiva)}.`
            : `Prueba con otra palabra clave o limpia los filtros para explorar todo el catálogo artesanal.`
          : "Aún no hay piezas registradas en esta categoría. Escríbenos por WhatsApp para encargos a medida.";

      grid.innerHTML = `
        <div class="catalog-empty" role="status">
          <span class="catalog-empty__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.8" />
              <path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" d="m20 20-3.8-3.8" />
            </svg>
          </span>
          <h3 class="catalog-empty__title">No encontramos piezas con ese término</h3>
          <p class="catalog-empty__text">${detalleContexto}</p>
          <button type="button" class="btn btn--secondary catalog-empty__btn" data-clear-filters>
            Limpiar filtros y ver todo
          </button>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtrados
      .map((producto) => {
        const variantes = getVariantesProducto(producto);
        const tieneSelectorVariantes = variantes.length >= 2;
        const indiceVariante = getIndiceVarianteSeleccionada(producto);
        const varianteActiva = getVarianteActiva(producto, indiceVariante);
        const imagenes = getImagenesProducto(producto, indiceVariante);
        const infoPrecio = getInfoPrecio(producto, varianteActiva);

        const precioHtml = infoPrecio.tienePrecio
          ? `<span class="product-card__price">${escapeHtml(infoPrecio.textoPrecio)}</span>`
          : `<span class="product-card__price product-card__price--consult">${escapeHtml(infoPrecio.textoPrecio)}</span>`;

        const photoCountHtml = `<span class="product-card__photo-count" data-card-photo-count aria-label="1 de ${imagenes.length} fotos"${imagenes.length > 1 ? "" : " hidden"}>1/${imagenes.length}</span>`;

        const variantesHtml = tieneSelectorVariantes
          ? `
            <div class="variant-picker variant-picker--card" role="group" aria-label="Acabados disponibles para ${escapeHtml(producto.nombre)}">
              <div class="variant-picker__swatches">
                ${variantes
                  .map(
                    (variante, idx) => `
                      <button
                        type="button"
                        class="variant-swatch${idx === indiceVariante ? " is-active" : ""}"
                        data-card-variant="${idx}"
                        data-product-id="${producto.id}"
                        style="--swatch-color: ${escapeHtml(variante.hex)};"
                        aria-label="Seleccionar acabado ${escapeHtml(variante.nombre)}"
                        aria-pressed="${idx === indiceVariante ? "true" : "false"}"
                        title="${escapeHtml(variante.nombre)}"
                      ></button>
                    `
                  )
                  .join("")}
              </div>
              <span class="variant-picker__label" data-card-variant-label>${escapeHtml(varianteActiva.nombre)}</span>
            </div>
          `
          : "";

        const waUrl = buildWhatsAppUrl(infoPrecio.mensajeWa);

        return `
          <article class="product-card" data-product-id="${producto.id}">
            <div class="product-card__media" data-open-modal="${producto.id}" role="button" tabindex="0" aria-label="Ver detalles de ${escapeHtml(producto.nombre)}">
              <div class="product-card__media-frame" data-card-media-frame>
                ${renderMediaContent(producto, "card", 0, indiceVariante)}
              </div>
              <div class="product-card__badges">
                ${producto.destacado ? `<span class="badge">${escapeHtml(producto.destacado)}</span>` : "<span></span>"}
                <span class="badge badge--ref">Ref. ${escapeHtml(producto.referencia)}</span>
              </div>
              ${photoCountHtml}
              <span class="product-card__zoom-hint">Ver ficha</span>
            </div>

            <div class="product-card__body">
              <span class="product-card__category">${escapeHtml(producto.categoria)}</span>
              <h3 class="product-card__title">${escapeHtml(producto.nombre)}</h3>
              ${variantesHtml}
              <p class="product-card__desc">${escapeHtml(producto.descripcion)}</p>

              <div class="product-card__meta">
                <span><strong>Madera:</strong> ${escapeHtml(producto.madera)}</span>
                <span><strong>Medidas:</strong> ${escapeHtml(producto.dimensiones)}</span>
              </div>

              <div class="product-card__price-row">
                ${precioHtml}
              </div>

              <div class="product-card__actions">
                <a
                  href="${waUrl}"
                  class="btn btn--primary product-card__cta"
                  data-card-wa
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ${WA_ICON_SVG}
                  ${escapeHtml(infoPrecio.textoBotonWa)}
                </a>
                <button
                  type="button"
                  class="product-card__detail-btn"
                  data-open-modal="${producto.id}"
                >
                  Detalles
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function actualizarVarianteEnTarjeta(productId, nuevoIndice) {
    const producto = getProductosActivos().find(
      (item) => String(item.id) === String(productId)
    );
    if (!producto) return;

    const variantes = getVariantesProducto(producto);
    if (variantes.length < 2) return;

    const indiceSeguro = Math.max(0, Math.min(nuevoIndice, variantes.length - 1));
    varianteSeleccionadaPorProducto.set(String(producto.id), indiceSeguro);

    const card = document.querySelector(`.product-card[data-product-id="${producto.id}"]`);
    if (!card) return;

    const varianteActiva = variantes[indiceSeguro];
    const imagenes = varianteActiva.imagenes;

    const mediaFrame = card.querySelector("[data-card-media-frame]");
    if (mediaFrame) {
      mediaFrame.innerHTML = renderMediaContent(producto, "card", 0, indiceSeguro);
    }

    const photoCountEl = card.querySelector("[data-card-photo-count]");
    if (photoCountEl) {
      if (imagenes.length > 1) {
        photoCountEl.hidden = false;
        photoCountEl.textContent = `1/${imagenes.length}`;
        photoCountEl.setAttribute("aria-label", `1 de ${imagenes.length} fotos`);
      } else {
        photoCountEl.hidden = true;
      }
    }

    const labelEl = card.querySelector("[data-card-variant-label]");
    if (labelEl) {
      labelEl.textContent = varianteActiva.nombre;
    }

    card.querySelectorAll("[data-card-variant]").forEach((btn) => {
      const activa = Number(btn.getAttribute("data-card-variant")) === indiceSeguro;
      btn.classList.toggle("is-active", activa);
      btn.setAttribute("aria-pressed", activa ? "true" : "false");
    });

    const waBtn = card.querySelector("[data-card-wa]");
    if (waBtn) {
      const infoPrecio = getInfoPrecio(producto, varianteActiva);
      waBtn.setAttribute("href", buildWhatsAppUrl(infoPrecio.mensajeWa));
    }
  }

  function initSelectorVariantesTarjetas() {
    const grid = document.getElementById("catalog-grid");
    if (!grid) return;

    grid.addEventListener("click", (event) => {
      const swatchBtn = event.target.closest("[data-card-variant]");
      if (!swatchBtn) return;

      event.preventDefault();
      event.stopPropagation();

      const productId = swatchBtn.getAttribute("data-product-id");
      const nuevoIndice = Number(swatchBtn.getAttribute("data-card-variant"));
      if (productId && Number.isInteger(nuevoIndice)) {
        actualizarVarianteEnTarjeta(productId, nuevoIndice);
      }
    });
  }

  function initFiltros() {
    const filterBar = document.getElementById("filter-bar");
    if (!filterBar) return;

    const lista = getProductosActivos();
    const categoriasDisponibles = [];

    lista.forEach((item) => {
      const cat = typeof item.categoria === "string" ? item.categoria.trim() : "";
      if (cat && !categoriasDisponibles.includes(cat)) {
        categoriasDisponibles.push(cat);
      }
    });

    const botones = ["Todos", ...categoriasDisponibles];

    filterBar.innerHTML = botones
      .map((categoria) => {
        const activa = categoria === categoriaActiva;
        return `
          <button
            type="button"
            class="filter-btn${activa ? " is-active" : ""}"
            role="tab"
            aria-selected="${activa ? "true" : "false"}"
            data-category="${escapeHtml(categoria)}"
          >
            ${escapeHtml(categoria)}
          </button>
        `;
      })
      .join("");

    const filterButtons = filterBar.querySelectorAll(".filter-btn");
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const categoria = btn.getAttribute("data-category") || "Todos";
        categoriaActiva = categoria;
        actualizarBotonesFiltro();
        renderCatalogo();
      });
    });
  }

  function initBuscador() {
    const searchInput = document.getElementById("catalog-search-input");
    const clearBtn = document.getElementById("catalog-search-clear");
    const grid = document.getElementById("catalog-grid");

    if (searchInput) {
      const syncSearch = () => {
        terminoBusqueda = searchInput.value;
        if (clearBtn) {
          clearBtn.hidden = terminoBusqueda.length === 0;
        }
        renderCatalogo();
      };

      searchInput.addEventListener("input", syncSearch);

      searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && searchInput.value !== "") {
          event.preventDefault();
          searchInput.value = "";
          syncSearch();
        }
      });

      if (clearBtn) {
        clearBtn.addEventListener("click", () => {
          searchInput.value = "";
          syncSearch();
          searchInput.focus();
        });
      }
    }

    if (grid) {
      grid.addEventListener("click", (event) => {
        const clearFiltersTrigger = event.target.closest("[data-clear-filters]");
        if (clearFiltersTrigger) {
          limpiarFiltrosCatalogo();
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 5. MODAL DE FICHA DE PIEZA CON GALERÍA MULTI-IMAGEN Y SWIPE
  // ---------------------------------------------------------------------------
  function initModal() {
    const modal = document.getElementById("product-modal");
    const modalBody = document.getElementById("modal-body");
    const grid = document.getElementById("catalog-grid");
    if (!modal || !modalBody || !grid) return;

    let galeriaEstado = {
      producto: null,
      variantes: [],
      indiceVariante: 0,
      imagenes: [],
      indice: 0,
    };

    function renderGaleriaModalHtml(producto, imagenes, indiceVariante) {
      const tieneMultiples = imagenes.length > 1;
      const varianteActiva = getVarianteActiva(producto, indiceVariante);
      const etiquetaAlt = varianteActiva
        ? `${producto.nombre} (${varianteActiva.nombre})`
        : producto.nombre;

      const controlesHtml = tieneMultiples
        ? `
          <button
            type="button"
            class="modal__nav modal__nav--prev"
            data-gallery-prev
            aria-label="Foto anterior"
          >
            <span aria-hidden="true">&#8249;</span>
          </button>
          <button
            type="button"
            class="modal__nav modal__nav--next"
            data-gallery-next
            aria-label="Foto siguiente"
          >
            <span aria-hidden="true">&#8250;</span>
          </button>
          <span class="modal__counter" id="modal-gallery-counter" aria-live="polite">1/${imagenes.length}</span>
        `
        : "";

      const miniaturasHtml = tieneMultiples
        ? `
          <div class="modal__thumbs" role="list" aria-label="Miniaturas de ${escapeHtml(etiquetaAlt)}">
            ${imagenes
              .map(
                (ruta, idx) => `
                  <button
                    type="button"
                    class="modal__thumb${idx === 0 ? " is-active" : ""}"
                    data-gallery-index="${idx}"
                    aria-label="Ver foto ${idx + 1} de ${imagenes.length}"
                    aria-current="${idx === 0 ? "true" : "false"}"
                  >
                    <img
                      src="${escapeHtml(ruta)}"
                      alt="${escapeHtml(etiquetaAlt)} — Miniatura ${idx + 1}"
                      loading="lazy"
                      onerror="this.parentElement.style.display='none'"
                    />
                  </button>
                `
              )
              .join("")}
          </div>
        `
        : "";

      return `
        <div class="modal__stage">
          <div class="modal__media" id="modal-stage-media">
            ${renderMediaContent(producto, "modal", 0, indiceVariante)}
          </div>
          ${controlesHtml}
        </div>
        ${miniaturasHtml}
      `;
    }

    function actualizarImagenModal(nuevoIndice) {
      const { producto, imagenes, indiceVariante } = galeriaEstado;
      if (!producto || imagenes.length === 0) return;

      const total = imagenes.length;
      const indiceSeguro = ((nuevoIndice % total) + total) % total;
      galeriaEstado.indice = indiceSeguro;

      const stageMedia = modalBody.querySelector("#modal-stage-media");
      if (stageMedia) {
        stageMedia.innerHTML = renderMediaContent(producto, "modal", indiceSeguro, indiceVariante);
      }

      const counterEl = modalBody.querySelector("#modal-gallery-counter");
      if (counterEl) {
        counterEl.textContent = `${indiceSeguro + 1}/${total}`;
      }

      modalBody.querySelectorAll(".modal__thumb").forEach((thumbBtn, idx) => {
        const activa = idx === indiceSeguro;
        thumbBtn.classList.toggle("is-active", activa);
        thumbBtn.setAttribute("aria-current", activa ? "true" : "false");
        if (activa) {
          thumbBtn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        }
      });
    }

    function actualizarVarianteModal(nuevoIndice) {
      const { producto, variantes } = galeriaEstado;
      if (!producto || variantes.length < 2) return;

      const indiceSeguro = Math.max(0, Math.min(nuevoIndice, variantes.length - 1));
      const varianteActiva = variantes[indiceSeguro];
      const nuevasImagenes = varianteActiva.imagenes;

      galeriaEstado.indiceVariante = indiceSeguro;
      galeriaEstado.imagenes = nuevasImagenes;
      galeriaEstado.indice = 0;

      // Sincroniza también la selección en la tarjeta del catálogo
      actualizarVarianteEnTarjeta(producto.id, indiceSeguro);

      const galleryEl = modalBody.querySelector("#modal-gallery");
      if (galleryEl) {
        galleryEl.classList.toggle("modal__gallery--multi", nuevasImagenes.length > 1);
        galleryEl.innerHTML = renderGaleriaModalHtml(producto, nuevasImagenes, indiceSeguro);
        bindModalGalleryEvents();
      }

      const variantNameEl = modalBody.querySelector("#modal-variant-name");
      if (variantNameEl) {
        variantNameEl.textContent = varianteActiva.nombre;
      }

      modalBody.querySelectorAll("[data-modal-variant]").forEach((btn) => {
        const activa = Number(btn.getAttribute("data-modal-variant")) === indiceSeguro;
        btn.classList.toggle("is-active", activa);
        btn.setAttribute("aria-pressed", activa ? "true" : "false");
      });

      const waBtn = modalBody.querySelector("#modal-wa-cta");
      if (waBtn) {
        const infoPrecio = getInfoPrecio(producto, varianteActiva);
        waBtn.setAttribute("href", buildWhatsAppUrl(infoPrecio.mensajeWa));
      }
    }

    function bindModalVariantEvents() {
      modalBody.querySelectorAll("[data-modal-variant]").forEach((swatchBtn) => {
        swatchBtn.addEventListener("click", () => {
          const idx = Number(swatchBtn.getAttribute("data-modal-variant"));
          if (Number.isInteger(idx)) {
            actualizarVarianteModal(idx);
          }
        });
      });
    }

    function bindModalGalleryEvents() {
      const { imagenes } = galeriaEstado;
      if (imagenes.length <= 1) return;

      const prevBtn = modalBody.querySelector("[data-gallery-prev]");
      const nextBtn = modalBody.querySelector("[data-gallery-next]");
      const stage = modalBody.querySelector(".modal__stage");

      if (prevBtn) {
        prevBtn.addEventListener("click", () => {
          actualizarImagenModal(galeriaEstado.indice - 1);
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", () => {
          actualizarImagenModal(galeriaEstado.indice + 1);
        });
      }

      modalBody.querySelectorAll("[data-gallery-index]").forEach((thumbBtn) => {
        thumbBtn.addEventListener("click", () => {
          const idx = Number(thumbBtn.getAttribute("data-gallery-index"));
          if (Number.isInteger(idx)) {
            actualizarImagenModal(idx);
          }
        });
      });

      if (stage) {
        let touchStartX = 0;
        let touchStartY = 0;
        let trackingTouch = false;

        stage.addEventListener(
          "touchstart",
          (event) => {
            if (event.touches.length !== 1) return;
            touchStartX = event.touches[0].clientX;
            touchStartY = event.touches[0].clientY;
            trackingTouch = true;
          },
          { passive: true }
        );

        stage.addEventListener(
          "touchend",
          (event) => {
            if (!trackingTouch || event.changedTouches.length === 0) return;
            trackingTouch = false;
            const dx = event.changedTouches[0].clientX - touchStartX;
            const dy = event.changedTouches[0].clientY - touchStartY;

            if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
              if (dx < 0) {
                actualizarImagenModal(galeriaEstado.indice + 1);
              } else {
                actualizarImagenModal(galeriaEstado.indice - 1);
              }
            }
          },
          { passive: true }
        );
      }
    }

    function openModal(productId) {
      const producto = getProductosActivos().find(
        (item) => String(item.id) === String(productId)
      );
      if (!producto) return;

      const variantes = getVariantesProducto(producto);
      const tieneSelectorVariantes = variantes.length >= 2;
      const indiceVariante = getIndiceVarianteSeleccionada(producto);
      const varianteActiva = getVarianteActiva(producto, indiceVariante);
      const imagenes = getImagenesProducto(producto, indiceVariante);
      const tieneMultiples = imagenes.length > 1;
      galeriaEstado = {
        producto,
        variantes,
        indiceVariante,
        imagenes,
        indice: 0,
      };

      const infoPrecio = getInfoPrecio(producto, varianteActiva);
      const precioHtml = infoPrecio.tienePrecio
        ? `<p class="product-card__price">${escapeHtml(infoPrecio.textoPrecio)}</p>`
        : `<p class="product-card__price product-card__price--consult">${escapeHtml(infoPrecio.textoPrecio)}</p>`;

      const waUrl = buildWhatsAppUrl(infoPrecio.mensajeWa);

      const variantesModalHtml = tieneSelectorVariantes
        ? `
          <div class="variant-picker variant-picker--modal" role="group" aria-label="Seleccionar acabado de ${escapeHtml(producto.nombre)}">
            <p class="variant-picker__heading">
              Acabado: <strong id="modal-variant-name">${escapeHtml(varianteActiva.nombre)}</strong>
            </p>
            <div class="variant-picker__swatches">
              ${variantes
                .map(
                  (variante, idx) => `
                    <button
                      type="button"
                      class="variant-swatch variant-swatch--modal${idx === indiceVariante ? " is-active" : ""}"
                      data-modal-variant="${idx}"
                      style="--swatch-color: ${escapeHtml(variante.hex)};"
                      aria-label="Seleccionar acabado ${escapeHtml(variante.nombre)}"
                      aria-pressed="${idx === indiceVariante ? "true" : "false"}"
                      title="${escapeHtml(variante.nombre)}"
                    ></button>
                  `
                )
                .join("")}
            </div>
          </div>
        `
        : "";

      modalBody.innerHTML = `
        <div class="modal__gallery${tieneMultiples ? " modal__gallery--multi" : ""}" id="modal-gallery">
          ${renderGaleriaModalHtml(producto, imagenes, indiceVariante)}
        </div>
        <div class="modal__content">
          <span class="product-card__category">${escapeHtml(producto.categoria)} · Ref. ${escapeHtml(producto.referencia)}</span>
          <h2 id="modal-title">${escapeHtml(producto.nombre)}</h2>
          <p class="product-card__desc">${escapeHtml(producto.descripcion)}</p>
          ${variantesModalHtml}
          <dl class="modal__specs">
            <div>
              <dt>Madera</dt>
              <dd>${escapeHtml(producto.madera)}</dd>
            </div>
            <div>
              <dt>Medidas aprox.</dt>
              <dd>${escapeHtml(producto.dimensiones)}</dd>
            </div>
            <div>
              <dt>Acabado</dt>
              <dd>${escapeHtml(producto.acabado || "Artesanal a mano")}</dd>
            </div>
            <div>
              <dt>Referencia</dt>
              <dd>${escapeHtml(producto.referencia)}</dd>
            </div>
          </dl>
          <div class="modal__price-row">
            ${precioHtml}
          </div>
          <a
            href="${waUrl}"
            id="modal-wa-cta"
            class="btn btn--primary"
            target="_blank"
            rel="noopener noreferrer"
          >
            ${WA_ICON_SVG}
            ${escapeHtml(infoPrecio.textoBotonWa)}
          </a>
          <p class="modal__shipping-note">
            Envíos a toda Colombia por Servientrega e Inter Rapidísimo (flete asumido por el cliente) o recogida en nuestro taller en Sutamarchán, Boyacá.
          </p>
        </div>
      `;

      bindModalGalleryEvents();
      bindModalVariantEvents();

      modal.hidden = false;
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function closeModal() {
      modal.hidden = true;
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      galeriaEstado = { producto: null, variantes: [], indiceVariante: 0, imagenes: [], indice: 0 };
    }

    grid.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-open-modal]");
      if (trigger) {
        openModal(trigger.getAttribute("data-open-modal"));
      }
    });

    grid.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        const trigger = event.target.closest("[data-open-modal]");
        if (trigger && trigger.tagName !== "BUTTON") {
          event.preventDefault();
          openModal(trigger.getAttribute("data-open-modal"));
        }
      }
    });

    modal.querySelectorAll("[data-modal-close]").forEach((el) => {
      el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", (event) => {
      if (modal.hidden) return;
      if (event.key === "Escape") {
        closeModal();
      } else if (galeriaEstado.imagenes.length > 1) {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          actualizarImagenModal(galeriaEstado.indice - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          actualizarImagenModal(galeriaEstado.indice + 1);
        }
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 6. NAVEGACIÓN MÓVIL
  // ---------------------------------------------------------------------------
  function initMobileNav() {
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("main-nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute(
        "aria-label",
        open ? "Cerrar menú de navegación" : "Abrir menú de navegación"
      );
    }

    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.contains("is-open");
      setOpen(!isOpen);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });
  }

  // ---------------------------------------------------------------------------
  // 7. INICIALIZACIÓN GENERAL
  // ---------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    initRedesSociales();
    initWhatsAppGeneralLinks();
    initFiltros();
    initBuscador();
    initSelectorVariantesTarjetas();
    renderCatalogo();
    initModal();
    initMobileNav();
  });
})();
