/**
 * ============================================================================
 * BASE DE DATOS EDITABLE DE PIEZAS — FAMILY arte y muebles
 * ============================================================================
 *
 * CÓMO AGREGAR NUEVAS PIEZAS EN EL FUTURO:
 * 1. Copia la fotografía real dentro de la carpeta `img/` (en minúsculas y sin espacios).
 * 2. Duplica cualquiera de los bloques { ... } dentro de `PRODUCTOS`.
 * 3. Asigna `categoria` (por ejemplo: "Esculturas y Animales", "Camas y Mobiliario",
 *    "Sillas y Butacas" o "Marcos de Espejo"). Los botones de filtro del catálogo se
 *    generan automáticamente según las categorías que tengan al menos 1 producto.
 * 4. `precio` es OPCIONAL:
 *      - Si lo dejas vacío (""), se mostrará "Consultar precio y disponibilidad".
 *      - Si escribes un precio (ej. "$380.000 COP"), se mostrará en la tarjeta.
 * 5. Opcional: usa `ajuste: "contain"` para fotos verticales altas donde quieras
 *    mostrar la obra completa de arriba abajo dentro de la tarjeta.
 */

const CONFIG_NEGOCIO = {
  nombre: "FAMILY arte y muebles",
  direccion: "Cl. 2 #3-4, Sutamarchán, Boyacá",
  horario: "Lunes a Domingo de 10:00 a. m. a 9:00 p. m.",
};

const PRODUCTOS = [
  {
    id: 1,
    referencia: "FAM-ESC-01",
    nombre: "Puercoespín Tallado en Madera",
    categoria: "Esculturas y Animales",
    madera: "Madera maciza seleccionada",
    dimensiones: "Consultar medidas por WhatsApp",
    acabado: "Madera natural tallada a mano",
    precio: "", // Vacío = muestra "Consultar precio y disponibilidad"
    destacado: "Talla 100% manual",
    descripcion:
      "Escultura expresiva creada a mano en nuestro taller de Sutamarchán. Destaca por sus decenas de púas talladas e insertadas una a una, los trazos finos de gubia en rostro y patas y el acabado cálido en madera maciza.",
    imagen: "img/puercoespin-escultura.jpg",
    encuadre: "center 44%",
    placeholderTipo: "puercoespin",
  },
  {
    id: 2,
    referencia: "FAM-ESC-02",
    nombre: "Tortuga Tallada en Madera",
    categoria: "Esculturas y Animales",
    madera: "Madera maciza de veta natural",
    dimensiones: "Consultar medidas por WhatsApp",
    acabado: "Talla artesanal en relieve",
    precio: "", // Vacío = muestra "Consultar precio y disponibilidad"
    destacado: "Pieza de taller",
    descripcion:
      "Escultura de tortuga labrada a gubia sobre madera maciza, con relieves detallados en cada placa del caparazón y escamas en las patas que realzan la veta natural y orgánica de cada tronco.",
    imagen: "img/tortuga-escultura.jpg",
    encuadre: "center 52%",
    placeholderTipo: "tortuga",
  },
  {
    id: 3,
    referencia: "FAM-CAM-01",
    nombre: "Cama Tallada Girasol",
    categoria: "Camas y Mobiliario",
    madera: "Madera maciza curada",
    dimensiones: "Bajo pedido: Sencilla, Doble, Queen o King",
    acabado: "Nogal oscuro envejecido a mano",
    precio: "", // Vacío = muestra "Consultar precio y disponibilidad"
    destacado: "Bajo pedido a medida",
    descripcion:
      "Cabecero y estructura en madera maciza con talla artística en relieve de girasol y follaje simétrico. Trabajo 100 % manual pensado para durar generaciones, fabricado bajo pedido en medida sencilla, doble, queen o king.",
    imagen: "img/cama-tallada-girasol.jpg",
    encuadre: "center 50%",
    placeholderTipo: "cama",
  },
  {
    id: 4,
    referencia: "FAM-ESC-03",
    nombre: "Escultura Torso de Dama",
    categoria: "Esculturas y Animales",
    madera: "Madera maciza de autor",
    dimensiones: "Consultar medidas por WhatsApp",
    acabado: "Pulido fino con pátina contrastada",
    precio: "", // Vacío = muestra "Consultar precio y disponibilidad"
    destacado: "Obra de autor",
    descripcion:
      "Obra escultórica de autor tallada en madera maciza, con líneas orgánicas, relieve sutil y pulido fino que resalta la veta natural. Una pieza con presencia de galería pensada para salas, estudios o recibidores.",
    imagen: "img/escultura-torso-dama.jpg",
    ajuste: "contain",
    placeholderTipo: "torso",
  },
  {
    id: 5,
    referencia: "FAM-ESC-04",
    nombre: "Pingüino Ojos de Corazón",
    categoria: "Esculturas y Animales",
    madera: "Madera maciza tallada a mano",
    dimensiones: "Consultar medidas por WhatsApp",
    acabado: "Veta natural y contraste artesanal",
    precio: "", // Vacío = muestra "Consultar precio y disponibilidad"
    destacado: "Ideal para regalo",
    descripcion:
      "Figura decorativa tallada a mano con expresión tierna y detalle de ojos en forma de corazón. Pieza única en madera natural, ideal para un regalo especial o para aportar calidez a cualquier espacio del hogar.",
    imagen: "img/pinguino-ojos-corazon.jpg",
    encuadre: "center 74%",
    placeholderTipo: "pinguino",
  },
  {
    id: 6,
    referencia: "FAM-CAM-02",
    nombre: "Camarote Artesanal en Madera Maciza",
    categoria: "Camas y Mobiliario",
    madera: "Madera maciza seleccionada y tendido en madera",
    dimensiones: "Fabricación a medida bajo pedido (sencillo, semidoble o combinado)",
    acabado: "Laca satinada en tono cedro cálido",
    precio: "", // Vacío = muestra "Consultar precio y disponibilidad"
    destacado: "Fabricación a medida",
    descripcion:
      "Camarote de estructura sólida y altamente resistente construido 100 % en madera maciza, con postes firmes, tendido en madera natural y acabados finos hechos a mano. Ideal para habitaciones familiares o cabañas, fabricado bajo pedido a la medida que necesites.",
    imagen: "img/camarote.jpg",
    ajuste: "contain",
    placeholderTipo: "cama",
  },
];
