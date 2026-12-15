# ADI: el taller de tu primer artículo

**Úsalo aquí:** https://maeehl.github.io/ADI/

Sitio estático en español para estudiantes de 15 a 20 años que tienen que escribir su primer artículo
de opinión o de investigación. No es una guía para leer: es un taller donde el estudiante **escribe**
su artículo, sesión a sesión, y termina con un documento completo con citas y referencias APA 7.

## Páginas

| Archivo | Qué es |
|---|---|
| `index.html` | Inicio: qué es el taller, las seis sesiones y un borrador corregido de muestra |
| `taller.html` | La herramienta: 12 pasos en 6 sesiones y el borrador vivo al lado |
| `borrador.html` | El documento armado: copiar, descargar para Word (.doc) o imprimir / PDF |
| `ejemplo.html` | Un artículo de opinión terminado con notas en lápiz rojo al margen |
| `ejemplo-investigacion.html` | Un artículo de investigación terminado, con las mismas notas al margen |
| `atascado.html` | «Me atasqué»: ocho bloqueos comunes y a qué paso del taller volver |
| `404.html` | Página no encontrada |

## Cómo funciona

- Todo vive en el navegador (`localStorage`, clave `adi-taller`). No hay servidor, cuentas ni analítica.
- El estudiante puede descargar una copia (`.json`) de su trabajo y abrirla en otro equipo.
- `js/nucleo.js`: estado, formato APA 7 (adaptación en español) y armado del documento.
- `js/taller.js`: los pasos, las revisiones automáticas y el borrador vivo. Cada paso tiene su
  dirección: `taller.html#tema`, `taller.html#fuentes`, etc.
- `js/borrador.js`: el documento final y sus exportaciones.

## Diseño

Un borrador sobre el escritorio que corrige una profesora amable: escritorio lila grisáceo, hojas
casi blancas, tinta violeta oscura y lápiz rojo solo para las notas al margen. Letras: Atkinson
Hyperlegible Next (interfaz), Courier Prime (lo que escribe el estudiante) y Kalam (lápiz rojo).

## Antes de publicar en GitHub Pages

- Cambiar `og:image` por la dirección completa de `img/og.png` en el sitio publicado.
- No subir la carpeta `_anteriores/` (versiones viejas, solo como archivo).

## Probar en local

```
python -m http.server 5175
```

y abrir `http://127.0.0.1:5175/`.
