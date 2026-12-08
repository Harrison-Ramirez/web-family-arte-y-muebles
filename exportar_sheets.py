"""
Exportador inicial de inventario a CSV para Google Sheets — FAMILY arte y muebles.

Lee el arreglo `PRODUCTOS` desde `productos.js` (usando Node.js para un parseo
exacto sin errores) y genera `inventario_base.csv` en la raíz del proyecto con
codificación UTF-8 con BOM (`utf-8-sig`) para que Google Sheets y Excel lean
tildes y la letra `ñ` correctamente.

Uso:
    python exportar_sheets.py
"""

from __future__ import annotations

import csv
import json
import subprocess
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
PRODUCTOS_JS = ROOT_DIR / "productos.js"
OUTPUT_CSV = ROOT_DIR / "inventario_base.csv"

COLUMNAS_CSV = [
    "referencia",
    "nombre",
    "categoria",
    "precio",
    "destacado",
    "madera",
    "acabado",
    "medidas",
    "estado",
    "descripcion",
]

NODE_LOADER_SCRIPT = r"""
const fs = require("fs");
const vm = require("vm");

const filePath = process.argv[1];
const code = fs.readFileSync(filePath, "utf8");
const context = {};
vm.runInNewContext(
  code + "\n;this.__EXPORT__ = typeof PRODUCTOS !== 'undefined' ? PRODUCTOS : [];",
  context
);
process.stdout.write(JSON.stringify(context.__EXPORT__));
"""


def cargar_productos_desde_js(ruta_js: Path) -> list[dict]:
    """Evalúa `productos.js` con Node.js en un contexto aislado y devuelve `PRODUCTOS`."""
    if not ruta_js.is_file():
        raise FileNotFoundError(f"No se encontró el archivo: {ruta_js}")

    try:
        resultado = subprocess.run(
            ["node", "-e", NODE_LOADER_SCRIPT, str(ruta_js)],
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=True,
        )
    except FileNotFoundError as exc:
        raise RuntimeError(
            "Node.js no está instalado o no se encuentra en el PATH del sistema."
        ) from exc
    except subprocess.CalledProcessError as exc:
        detalle = (exc.stderr or exc.stdout or "").strip()
        raise RuntimeError(f"Error al leer productos.js con Node.js: {detalle}") from exc

    datos = json.loads(resultado.stdout)
    if not isinstance(datos, list):
        raise ValueError("La constante PRODUCTOS en productos.js no es un arreglo válido.")
    return datos


def formatear_precio_csv(precio: object) -> str:
    """Devuelve cadena vacía si `precio` es null/0; en caso contrario su representación."""
    if precio is None:
        return ""
    if isinstance(precio, (int, float)):
        if precio <= 0:
            return ""
        return str(int(precio)) if float(precio).is_integer() else str(precio)
    texto = str(precio).strip()
    if texto == "" or texto == "0":
        return ""
    return texto


def exportar_csv(productos: list[dict], ruta_csv: Path) -> int:
    """Escribe `inventario_base.csv` en codificación `utf-8-sig`."""
    with ruta_csv.open("w", encoding="utf-8-sig", newline="") as archivo:
        escritor = csv.DictWriter(archivo, fieldnames=COLUMNAS_CSV)
        escritor.writeheader()

        for prod in productos:
            activo = prod.get("activo", True)
            estado = "oculto" if activo is False else "activo"

            escritor.writerow(
                {
                    "referencia": str(prod.get("referencia") or "").strip(),
                    "nombre": str(prod.get("nombre") or "").strip(),
                    "categoria": str(prod.get("categoria") or "").strip(),
                    "precio": formatear_precio_csv(prod.get("precio")),
                    "destacado": str(prod.get("destacado") or "").strip(),
                    "madera": str(prod.get("madera") or "").strip(),
                    "acabado": str(prod.get("acabado") or "").strip(),
                    "medidas": str(prod.get("dimensiones") or "").strip(),
                    "estado": estado,
                    "descripcion": str(prod.get("descripcion") or "").strip(),
                }
            )

    return len(productos)


def main() -> int:
    try:
        productos = cargar_productos_desde_js(PRODUCTOS_JS)
        total = exportar_csv(productos, OUTPUT_CSV)
    except Exception as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        return 1

    print(f"[OK] Exportadas {total} piezas a {OUTPUT_CSV.name} (codificación UTF-8-SIG).")
    print(f"Columnas: {', '.join(COLUMNAS_CSV)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
