# Plan: ADI, el taller de tu primer artículo

**Complejidad**: media-alta (sitio estático, sin servidor, todo en el navegador)

## Resumen
ADI ya no es una guía para leer: es un **taller donde se escribe**. Un estudiante de 15 a 20 años
entra sin saber por dónde empezar y sale con un borrador completo (título, introducción, párrafos
con evidencia citada, conclusión y referencias APA 7), escrito por él, en seis sesiones cortas.
Todo se guarda en su navegador; no hay cuentas ni servidor.

Las versiones anteriores están en `_anteriores/` y no se reutiliza nada de ellas.

## Rutas
| Archivo | Para qué |
|---|---|
| `index.html` | Qué es el taller, cómo son las seis sesiones y un borrador corregido de muestra. Una acción: empezar |
| `taller.html` | La herramienta: seis sesiones con pasos; a un lado, el borrador que se va armando con lo que escribes |
| `borrador.html` | El documento terminado: copiar, descargar en Word (.doc) o imprimir / guardar como PDF |
| `ejemplo.html` | Un artículo de opinión terminado, con notas en lápiz rojo que explican por qué está cada parte |
| `ejemplo-investigacion.html` | Un artículo de investigación terminado, con las mismas notas al margen |
| `atascado.html` | «Me atasqué»: los ocho bloqueos más comunes, cada uno con qué hacer y a qué paso del taller volver |
| `404.html` | Página no encontrada |

## Las seis sesiones del taller
1. **Decide qué vas a defender o averiguar**: tipo de trabajo, tema, recorte (quién, dónde, cuándo) y tesis o pregunta, con revisión automática.
2. **Busca y guarda tus fuentes**: dónde buscar, búsquedas listas para copiar, ficha de cada fuente con su referencia APA generada, chequeo rápido de confianza y lo que dice en tus palabras.
3. **Ordena tus ideas**: de dos a cuatro puntos, cada uno ligado a una fuente, en el orden que elijas.
4. **Escribe un párrafo por idea**: método IEEC (idea, evidencia, explicación, conexión) con la cita (Autor, año) insertada por ti.
5. **Abre y cierra**: introducción, conclusión y título.
6. **Revisa y entrega**: revisión automática (extensión, citas, fuentes sin usar, párrafos largos) y la lista que solo tú puedes revisar.

## Dirección visual
- **Mundo**: un borrador que corrige una profesora amable. Escritorio, hojas, lápiz rojo.
- **Color**: escritorio lila grisáceo `#E8E6EF`, hoja `#FDFDFE`, tinta `#1E1A2B`, gris `#5A5570`, lápiz rojo `#C8302B` (solo para las notas al margen), resaltador lila `#E2DCFA`.
- **Letra**: Atkinson Hyperlegible Next (interfaz y títulos; hecha para leerse fácil), Courier Prime (el texto del borrador: lo tuyo se ve como un borrador a máquina), Kalam (las notas en lápiz rojo).
- **Sello**: las notas de lápiz rojo al margen. Aparecen en el borrador de muestra, en el ejemplo y en el borrador vivo del taller, solo para señalar algo concreto.
- **Principios**: lo que escribe el estudiante es lo protagonista; la interfaz queda callada; los pasos son una secuencia de verdad (por eso llevan número); nada de tarjetas iguales por todas partes.

## Archivos
| Archivo | Acción |
|---|---|
| `css/adi.css` | crear: tokens, base, componentes, taller, documento, impresión |
| `js/nucleo.js` | crear: estado guardado, APA 7, conteo de palabras, menú |
| `js/taller.js` | crear: las seis sesiones y el borrador vivo |
| `js/borrador.js` | crear: documento final y exportaciones |
| `img/favicon.svg`, `img/og.png` | crear |

## Validación
- `node --check` en cada JS.
- Navegador integrado: 375 px y 1280 px, consola sin errores, sin desbordes, teclado y foco visibles.
- Recorrido completo como alguien nuevo: de cero a borrador descargado.
- Revisión con agentes de ECC: código (JS), accesibilidad y SEO.

## Riesgos
| Riesgo | Mitigación |
|---|---|
| Perder lo escrito | Guardado automático en cada cambio y botón para descargar una copia |
| Citas mal formadas | Formato APA probado con autores personales, organizaciones, 1, 2 y 3+ autores, sin fecha |
| Fuentes inventadas en el ejemplo | El ejemplo avisa que sus fuentes son inventadas para mostrar la forma |
