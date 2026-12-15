# Diseño: ADI

El sistema fijo de ADI. Toda página nueva y todo cambio lo lee primero. Se cambia a propósito: este archivo es la regla.

## Sistema
- Género: editorial, con el taller como pantalla de app.
- Mundo: un borrador sobre el escritorio que corrige una profesora amable. Escritorio lila grisáceo, hojas casi blancas, tinta violeta oscura, lápiz rojo solo para notas y subrayados.
- Logo: la letra griega ψ (psi minúscula) en `--gris`, dibujada en SVG para que se vea igual en todos los equipos, junto a «ADI».
- Pesos: títulos y botones en 650 (no 700); números de sesión en 300 y gris.
- Público: estudiantes de 15 a 20 años, casi siempre en el móvil. Moderno y cuidado, pero el texto que escriben es lo importante.
- Límites: HTML, CSS y JavaScript sin frameworks, sin dependencias, sin compilar. Se abre con doble clic, funciona sin conexión y no pierde lo guardado en `localStorage` (`adi-taller`, versión 1).

## Tokens
`css/adi.css` (`:root`) manda. Los papeles:
```css
:root {
  --escritorio: #E8E6EF; --superficie: #F4F3F8; --hoja: #FDFDFE;      /* fondo, capa media, hoja */
  --tinta: #1E1A2B; --gris: #57526C; --linea: rgba(30,26,43,.14);     /* texto, texto secundario, filetes */
  --lapiz: #B32923; --resalte: #E2DCFA; --bien: #1D6A45; --foco: #5B45D6;
  --t-ui: "Atkinson Hyperlegible Next";  /* interfaz */
  --t-borrador: "Courier Prime";         /* lo que escribe el estudiante */
  --t-lapiz: "Kalam";                    /* notas de la profesora, solo en rojo */
  --r-chico: 6px; --r: 10px; --r-grande: 16px;
  --sombra-hoja, --sombra-tarjeta, --sombra-control, --sombra-pulsable, --sombra-menu;
  --ease-out: cubic-bezier(.23,1,.32,1); --ease-drawer: cubic-bezier(.32,.72,0,1);
}
```
El modo oscuro redefine los mismos nombres dentro de `@media screen and (prefers-color-scheme: dark)`. Ningún color ni familia de letra va suelto fuera de los tokens.

## Controles
- Principal: relleno de tinta, letra de hoja, radio `--r`, alto mínimo 48 px.
- Secundario: borde de tinta, mismo radio y alto.
- Todo lo que se toca mide al menos 44 × 44 px. El foco se ve siempre (`--foco`) y aparece al instante.
- Elegido: la tarjeta o el enlace elegido marca su borde con una sombra interior (`box-shadow: inset`), nunca cambiando el grosor del borde, para que nada se mueva.
- Campos: lo que escribe el estudiante (tema, título, preguntas) va en `--t-borrador`, también en una línea; los datos (nombre, curso, fichas de fuente) van en la letra de la interfaz.
- Grupos de botones en el móvil: uno debajo del otro y a lo ancho, todos del mismo tamaño.
- Filas que llevan a otra parte: terminan en una flecha dibujada en CSS, nunca en el texto. Apunta a la derecha si cambia de página y hacia abajo si baja a una sección de la misma página.
- Barra de abajo: «Anterior» sin el nombre del paso; «Siguiente» con el nombre en hasta dos líneas, nunca cortado con puntos suspensivos.

## Reglas
1. **El texto del estudiante es el protagonista.** El color fuerte vive solo en el lápiz rojo y en lo que el estudiante escribe; el resto es tinta y grises tranquilos.
2. **Profundidad con sombras suaves, no con bordes duros.** Hoja, tarjeta y control tienen cada una su sombra; los bordes visibles quedan para los campos.
3. **Móvil primero.** En el móvil la navegación del paso es una barra fija abajo (anterior, borrador, siguiente) que respeta la zona segura y se esconde mientras escribes. La hoja del borrador sube desde abajo.
4. **Nada salta.** El taller y el documento reservan su lugar antes de que JavaScript los pinte; las cuentas usan cifras del mismo ancho; los avisos tienen su línea reservada.
5. **Datos reales, no de muestra.** Los textos largos se ajustan (nunca se cortan las cifras), los campos crecen con lo que escribes hasta el 60 % de la pantalla, y cada campo tiene `maxlength` igual al límite que se guarda.
6. **Las letras viven en `fonts/`.** Sin peticiones externas; la principal se precarga.
7. **No se cambian los textos** al tocar el diseño. Los textos nuevos siguen el tono de los que ya hay: cortos, en tú y con la sesión donde se arregla.
8. **Los avisos de lo que falta no gritan.** Borde punteado y texto en gris; el lápiz rojo marca solo dónde se arregla («sesión 5»).
9. **Ningún toque se pierde ni se cuela.** Lo que se está escribiendo se guarda solo, también una ficha a medio llenar; los toques que llegan en los 350 ms después de cambiar de paso se ignoran; una sugerencia que reemplaza texto escrito se puede deshacer; no se avanza sin lo que el paso siguiente necesita.
10. **Una sola regla por concepto.** El índice («hecho») y la revisión final usan la misma función para decidir si algo está completo, y la revisión dice exactamente qué falta y en qué sesión.
11. **Los datos guardados no se pierden.** La clave es `adi-taller`, versión 1. Un campo nuevo entra en `vacio()` con valor vacío, así los datos viejos cargan sin migrar; si alguna vez cambia la forma de guardar, se sube la versión y se migra.

## Movimiento
- Carácter: breve y tranquilo. Solo se anima lo que explica un cambio: la hoja del borrador (300 ms al entrar, 200 ms al salir), el menú del móvil (200 / 150 ms), el fundido de contenido al cambiar de paso (150 ms), fuentes y puntos que entran o salen (200 / 150 ms), y el pulsado (`scale(.97)`, 120 ms).
- Siempre `transform` y `opacity`, con `--ease-out` o `--ease-drawer`. Nunca `transition: all`, nunca desde `scale(0)`.
- Todo se puede interrumpir: lo que se está cerrando deja pasar los toques y vuelve atrás desde donde está.
- Con el teclado no hay animación (`html[data-teclado]`); Escape cierra al instante.
- Hoja del borrador en el móvil: tiene una agarradera y se arrastra hacia abajo desde la cabecera (nunca desde el texto, que se desplaza). Mientras el dedo está abajo, la hoja lo sigue 1:1 y el fondo se aclara a la par; hacia arriba resiste. Al soltar se cierra si bajó más de un tercio o si el gesto superó 0,5 px/ms; si no, vuelve con su propia transición.
- Con `prefers-reduced-motion: reduce` solo quedan fundidos (la hoja arrastrada se desvanece donde se soltó), sin desplazamientos ni escalas. El hover vive dentro de `(hover: hover) and (pointer: fine)`.

## Pruebas
- `_pruebas/peor-caso.json` y `_pruebas/cuarenta-fuentes.json` se cargan con «Abrir una copia» para probar textos larguísimos, vacíos y listas grandes.
- `_capturas/antes`, `_capturas/despues` y `_capturas/comparar` guardan las capturas a 375 y 1280 px.
- `_pruebas/` y `_capturas/` no se publican.
