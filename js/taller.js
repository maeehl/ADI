/* ADI: el taller.
   Doce pasos repartidos en seis sesiones. Cada cambio se guarda al instante (nucleo.js) y el borrador
   de la derecha se vuelve a armar con lo escrito. La ruta del paso vive en el hash: taller.html#fuentes. */
(function () {
  "use strict";
  var A = window.ADI;
  if (!A) return;
  var d = A.leer();
  var esc = A.esc, limpio = A.limpio;
  function $(s, r) { return (r || document).querySelector(s); }

  var SESIONES = ["Decide qué defender o averiguar", "Busca y guarda tus fuentes", "Ordena tus ideas", "Escribe un párrafo por idea", "Abre y cierra", "Revisa y entrega"];
  var PASOS = [
    { id: "tipo", ses: 1, nombre: "Tipo de trabajo" },
    { id: "tema", ses: 1, nombre: "Tema" },
    { id: "recorte", ses: 1, nombre: "Recorta el tema" },
    { id: "eje", ses: 1, nombre: "Tesis o pregunta" },
    { id: "buscar", ses: 2, nombre: "Dónde buscar" },
    { id: "fuentes", ses: 2, nombre: "Tus fuentes" },
    { id: "puntos", ses: 3, nombre: "Tus puntos" },
    { id: "parrafos", ses: 4, nombre: "Párrafos" },
    { id: "intro", ses: 5, nombre: "Introducción" },
    { id: "cierre", ses: 5, nombre: "Conclusión" },
    { id: "titulo", ses: 5, nombre: "Título y datos" },
    { id: "revisar", ses: 6, nombre: "Revisión" }
  ];
  var MANUAL = [
    ["leer", "Leí el artículo en voz alta, de principio a fin"],
    ["orto", "Revisé la ortografía y las tildes"],
    ["consigna", "Lo comparé con la consigna: extensión, formato y fecha de entrega"],
    ["comillas", "Las frases copiadas van entre comillas y con su cita"],
    ["ia", "Si usé inteligencia artificial, lo hice como lo permite mi profesor y puedo explicar todo lo que entrego"]
  ];

  var paso = $("#paso"), rail = $("#rail"), selector = $("#selector"), aviso = $("#guardado");
  var vivo = $("#vivo"), vivoMovil = $("#vivo-movil"), vivoPalabras = $("#vivo-palabras");
  var dialogo = $("#dialogo"), ultimoConteo = "";
  // editando es la ficha de fuente abierta. Vive también en d.fichaEnCurso, así se guarda con todo lo demás
  // y no se pierde al cambiar de paso ni al cerrar la página.
  var parrafoActual = 0, editando = d.fichaEnCurso;
  function ponerFicha(x) { editando = d.fichaEnCurso = x; }

  function pasoPorId(id) { for (var i = 0; i < PASOS.length; i++) if (PASOS[i].id === id) return PASOS[i]; return null; }
  function inv() { return d.tipo === "investigacion"; }
  function nombreEje() { return inv() ? "pregunta" : "tesis"; }
  function mayus(s) { s = limpio(s); return s.charAt(0).toLocaleUpperCase("es") + s.slice(1); }
  function sinEn(s) { return limpio(s).replace(/^en\s+/i, ""); }
  function minFuentes() { return inv() ? 3 : 2; }

  /* ---------- Guardar y avisar ---------- */

  var tVivo, tAviso;
  var sinGuardar = false;
  var AVISO_FALLO = "No se pudo guardar en este navegador. Descarga una copia para no perder lo que escribiste.";
  function guardar() {
    clearTimeout(tVivo);
    tVivo = setTimeout(function () { pintarVivo(); pintarRail(); }, 150);
    sinGuardar = !A.guardar(d);
    clearTimeout(tAviso);
    if (sinGuardar) { aviso.textContent = AVISO_FALLO; aviso.classList.add("mal"); return; }
    aviso.classList.remove("mal");
    tAviso = setTimeout(function () { aviso.textContent = "Guardado en este navegador"; }, 500);
  }
  function decir(t) {
    clearTimeout(tAviso);
    aviso.classList.toggle("mal", sinGuardar);
    aviso.textContent = sinGuardar ? t + ". " + AVISO_FALLO : t;
  }

  /* ---------- Revisiones ---------- */

  // Una pregunta abierta empieza con una palabra de pregunta; las de sí o no empiezan con un verbo.
  var ABIERTA = /^¿?\s*(?:(?:y|pero|entonces),?\s+)?(?:(?:a|de|en|con|para|por|desde|hasta|según)\s+)?(?:qué|cómo|por qué|cuál|cuáles|cuánto|cuánta|cuántos|cuántas|quién|quiénes|dónde|cuándo|en qué medida|de qué (?:manera|forma|modo))(?=[\s?,]|$)/i;

  function chequeosEje() {
    var t = limpio(d.eje), n = A.palabras(t);
    if (inv()) return [
      { ok: /^¿[^?]+\?$/.test(t), txt: "Es una pregunta: empieza con ¿ y termina con ?" },
      { ok: ABIERTA.test(t), txt: "No se responde con sí o no" },
      { ok: n >= 8, txt: "Es concreta: tiene al menos 8 palabras" },
      { ok: !!t && !/(^|\s)(mejor|peor|te gusta|prefieres|deber[ií]a)(\s|\?|$)/i.test(t), txt: "Se responde con fuentes, no con gustos" }
    ];
    return [
      { ok: /(^|\s)(deber[ií]an?|debe|deben|es mejor|es peor|conviene|hay que|tendr[ií]an? que|perjudica|beneficia|mejora|empeora|necesita|necesitan|no es|s[ií] es|vale la pena|no sirve|sirve)(\s|,|$)/i.test(t), txt: "Toma una postura: dice qué debería pasar o qué es mejor" },
      { ok: /(^|\s)(porque|ya que|pues|debido a|dado que)(\s|$)/i.test(t), txt: "Da una razón: lleva «porque», «ya que» o «pues»" },
      { ok: !!t && t.indexOf("?") < 0, txt: "Es una afirmación, no una pregunta" },
      { ok: n >= 10 && n <= 45, txt: "Cabe en una o dos frases: entre 10 y 45 palabras" }
    ];
  }

  var PARTES = [["idea", "la idea"], ["evidencia", "la evidencia"], ["explicacion", "la explicación"]];
  function faltanEn(p) { return PARTES.filter(function (x) { return !limpio(p[x[0]]); }).map(function (x) { return x[1]; }); }
  function puntoVacio(p) { return !limpio(p.idea) && !limpio(p.evidencia) && !limpio(p.explicacion) && !limpio(p.conexion); }
  function enLista(a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " y " + a[a.length - 1]; }
  function nombrePunto(p) { var t = limpio(p.idea); if (!t) return ""; var w = t.split(" "); return " (“" + (w.length > 6 ? w.slice(0, 6).join(" ") + "…" : t.replace(/[.:;,]$/, "")) + "”)"; }
  // La extensión que pidió el profesor, si la anotó: [mínimo, máximo] o null.
  function extension() {
    var a = parseInt(d.extMin, 10), b = parseInt(d.extMax, 10);
    a = a > 0 ? a : 0; b = b > 0 ? b : 0;
    if (!a && !b) return null;
    if (a && b && a > b) { var x = a; a = b; b = x; }
    return [a, b];
  }
  function rango(e) { return e[0] && e[1] ? e[0] + "–" + e[1] : e[0] ? "al menos " + e[0] : "hasta " + e[1]; }

  function citaEn(t) { return d.fuentes.some(function (f) { return A.apa.citada(f, t); }) || /\([^)]*\d{4}[^)]*\)/.test(t); }

  function chequeosFinales() {
    var doc = A.armar(d), c = [], fallos = 0;
    c.push({ ok: !!doc.titulo, txt: doc.titulo ? "Tiene título" : "Falta el título (sesión 5)" });
    var introOk = !!limpio(d.gancho) && !!limpio(d.contexto) && !!limpio(d.eje);
    c.push({ ok: introOk, txt: introOk ? "La introducción termina con tu " + nombreEje() : "La introducción necesita gancho, contexto y tu " + nombreEje() + " (sesiones 1 y 5)" });
    var completos = 0;
    d.puntos.forEach(function (p, i) {
      if (puntoVacio(p)) { c.push({ ok: false, txt: "El punto " + (i + 1) + " está vacío: escríbelo o quítalo en la sesión 3." }); return; }
      var f = faltanEn(p);
      if (!f.length) { completos++; return; }
      c.push({ ok: false, txt: "Párrafo " + (i + 1) + nombrePunto(p) + ": " + (f.length === 1 ? "falta " : "faltan ") + enLista(f) + ". " + (f.length === 1 ? "Escríbela" : "Escríbelas") + " en la sesión 4." });
    });
    var escritos = d.puntos.filter(function (p) { return !puntoVacio(p); }).length;
    if (escritos < 2) c.push({ ok: false, txt: "Necesita al menos 2 párrafos de desarrollo; ahora tiene " + escritos + ". Agrega otro punto en la sesión 3." });
    else if (completos >= 2) c.push({ ok: true, txt: "Tiene " + completos + " párrafos de desarrollo completos" });
    d.puntos.forEach(function (p, i) {
      var t = doc.cuerpo[i];
      if (!t) return;
      if (!citaEn(t)) { fallos++; c.push({ ok: false, txt: "El párrafo " + (i + 1) + " no cita ninguna fuente" }); }
      var n = A.palabras(t);
      if (n > 200) { fallos++; c.push({ ok: false, txt: "El párrafo " + (i + 1) + " tiene " + n + " palabras: divídelo o recórtalo" }); }
    });
    if (!fallos && doc.cuerpo.some(Boolean)) c.push({ ok: true, txt: "Cada párrafo cita una fuente y tiene un largo razonable" });
    if (!d.fuentes.length) c.push({ ok: false, txt: "No tienes fuentes guardadas (sesión 2)" });
    else if (doc.sinCitar.length) c.push({ ok: false, txt: "Fuentes que guardaste pero no citas: " + doc.sinCitar.map(function (f) { return A.apa.cita(f); }).join(", ") + ". Cítalas o quítalas" });
    else c.push({ ok: true, txt: "Todas tus fuentes están citadas y aparecen en las referencias" });
    c.push({ ok: !!doc.cierre, txt: doc.cierre ? "Tiene conclusión" : "Falta la conclusión (sesión 5)" });
    var r = inv() ? [1000, 3000] : [500, 1200], n = doc.palabras, e = extension();
    if (!e) c.push({ ok: n >= r[0] && n <= r[1], txt: "Tiene " + n + " palabras. Un primer artículo de " + (inv() ? "investigación" : "opinión") + " suele pedir entre " + r[0] + " y " + r[1] + ", pero manda lo que diga tu profesor. Si tu profesor pidió un largo, anótalo en «¿Qué te pidieron?»." });
    else if (e[0] && n < e[0]) c.push({ ok: false, txt: "Tiene " + n + " palabras: te faltan " + (e[0] - n) + " para el mínimo de " + e[0] + " que pidió tu profesor." });
    else if (e[1] && n > e[1]) c.push({ ok: false, txt: "Tiene " + n + " palabras: te sobran " + (n - e[1]) + " para el máximo de " + e[1] + " que pidió tu profesor." });
    else c.push({ ok: true, txt: "Tiene " + n + " palabras: está dentro de lo que pidió tu profesor (" + rango(e) + ")." });
    return c;
  }

  function listo(id) {
    switch (id) {
      case "tipo": return !!d.tipo;
      case "tema": return !!limpio(d.tema);
      case "recorte": return !!(limpio(d.quien) || limpio(d.donde) || limpio(d.cuando));
      case "eje": return !!d.tipo && chequeosEje().every(function (c) { return c.ok; });
      case "buscar": return !!d.manual.buscar || d.fuentes.length > 0;
      case "fuentes": return d.fuentes.length >= minFuentes();
      case "puntos": return d.puntos.filter(function (p) { return limpio(p.idea); }).length >= 2;
      case "parrafos": return d.puntos.length >= 2 && d.puntos.every(function (p) { return !faltanEn(p).length; });
      case "intro": return !!(limpio(d.gancho) && limpio(d.contexto));
      case "cierre": return !!limpio(d.respuesta);
      case "titulo": return !!limpio(d.titulo);
      case "revisar": return chequeosFinales().every(function (c) { return c.ok; }) && MANUAL.every(function (m) { return d.manual[m[0]]; });
    }
    return false;
  }

  /* ---------- Piezas de HTML ---------- */

  function campoExtension() {
    function n(c, l) { return campo({ id: "f-" + c, label: l, tipo: "number", attrs: 'data-c="' + c + '" inputmode="numeric" min="0" step="50"', val: d[c] }); }
    return '<fieldset class="extension mt-32"><legend>¿Cuántas palabras te pidieron?</legend><p class="ayuda">Míralo en la consigna. Si no lo dice, déjalo vacío.</p>' +
      '<div class="fila-campos dos">' + n("extMin", "Mínimo") + n("extMax", "Máximo") + "</div></fieldset>";
  }

  function h1(t) { return '<h1 id="titulo-paso" tabindex="-1">' + t + "</h1>"; }
  function intro(t) { return '<p class="intro-paso">' + t + "</p>"; }
  function consejo(titulo, t) { return '<div class="consejo"><span class="lapiz">' + titulo + "</span><p>" + t + "</p></div>"; }
  function revisionHtml(lista) {
    return lista.map(function (c) { return '<li class="' + (c.ok ? "ok" : "mal") + '">' + esc(c.txt) + '<span class="vh">' + (c.ok ? " (cumplido)" : " (pendiente)") + "</span></li>"; }).join("");
  }

  // Campo genérico. o: {id, label, ayuda, area, ph, attrs, val, clase, tipo}
  function campo(o) {
    var ayuda = o.ayuda ? '<span class="ayuda" id="ay-' + o.id + '">' + o.ayuda + "</span>" : "";
    var desc = o.ayuda ? ' aria-describedby="ay-' + o.id + '"' : "";
    var ph = o.ph ? ' placeholder="' + esc(o.ph) + '"' : "";
    var control = o.area
      ? '<textarea id="' + o.id + '"' + (o.clase ? ' class="' + o.clase + '"' : "") + ' maxlength="' + (o.max || 6000) + '"' + desc + ph + " " + o.attrs + ">" + esc(o.val || "") + "</textarea>"
      : '<input type="' + (o.tipo || "text") + '" id="' + o.id + '" maxlength="' + (o.max || 6000) + '"' + desc + ph + ' value="' + esc(o.val || "") + '" ' + o.attrs + ">";
    return '<div class="campo"><label for="' + o.id + '">' + o.label + "</label>" + ayuda + control + "</div>";
  }
  function campoD(c, label, ayuda, area, ph, clase, extra) {
    return campo({ id: "f-" + c, label: label, ayuda: ayuda, area: area, ph: ph, clase: clase, attrs: 'data-c="' + c + '"' + (extra ? " " + extra : ""), val: d[c] });
  }
  function sugerencias(c, lista, modo, etiqueta) {
    return '<ul role="list" class="sugerencias" aria-label="' + esc(etiqueta || "Ideas para empezar") + '">' + lista.map(function (s) {
      var lbl = Array.isArray(s) ? s[0] : s, val = Array.isArray(s) ? s[1] : s;
      return '<li><button type="button" class="sug" data-poner="' + c + '" data-modo="' + modo + '" data-valor="' + esc(val) + '">' + esc(lbl) + "</button></li>";
    }).join("") + "</ul>";
  }
  function ir(id, texto) { return '<button type="button" class="boton-texto" data-ir="' + id + '">' + texto + "</button>"; }
  var ICONOS = {
    subir: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>',
    bajar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    quitar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'
  };

  // Contracciones que salen al armar frases: «a el» → «al», «de el» → «del».
  function contrae(t) { return t.replace(/\b([Aa]) el\b/g, "$1l").replace(/\b([Dd])e el\b/g, "$1el"); }
  // Si el tema une dos cosas con «y» («el celular y el sueño de los jóvenes»), devuelve las dos.
  function dosPartes(t) { var m = t.match(/^(.+?)\s+y\s+((?:el|la|los|las|lo|su|sus|mi|mis)\s.+)$/i); return m ? [m[1], m[2]] : null; }
  function moldesPregunta() {
    var t = limpio(d.tema) || "tu tema", q = sinEn(d.quien), donde = sinEn(d.donde), cuando = limpio(d.cuando);
    var enDonde = donde && t.toLocaleLowerCase("es").indexOf(donde.toLocaleLowerCase("es")) < 0 ? " en " + donde : "";
    var ab = dosPartes(t), m;
    if (ab) m = [
      "¿Cómo influye " + ab[0] + " en " + ab[1] + "?",
      "¿Qué relación hay entre " + ab[0] + " y " + ab[1] + "?",
      "¿Qué dicen los estudios sobre " + ab[0] + " y " + ab[1] + "?"
    ];
    else m = [
      "¿Qué efectos tiene " + t + " en " + (q || "los estudiantes") + "?",
      "¿Qué factores explican " + t + enDonde + "?",
      "¿Qué relación hay entre " + t + " y el rendimiento escolar" + (q ? " de " + q : "") + "?",
      "¿Cómo ha cambiado " + t + (cuando ? " " + cuando : enDonde) + "?"
    ];
    return m.map(contrae);
  }
  // Ideas de título: solo las que tienen entre 5 y 12 palabras.
  function titulosSugeridos() {
    var sug = [], e = limpio(d.eje), t = limpio(d.tema), ab = dosPartes(t);
    if (inv()) {
      sug.push(e);
      if (ab) sug.push(contrae("¿Cómo influye " + ab[0] + " en " + ab[1] + "?"));
      sug.push(mayus(temaRecortado()), mayus(t));
    } else {
      sug.push(mayus(e.split(/,?\s+(?:porque|ya que|pues|debido a|dado que)\s/i)[0].replace(/[.,]$/, "")));
      sug.push(mayus(d.postura), mayus(t));
    }
    return sug.filter(function (x, i, a) { var n = A.palabras(x); return x && n >= 5 && n <= 12 && a.indexOf(x) === i; });
  }

  // Palabras clave para buscar: sin artículos ni palabras de enlace, y sin «mi».
  var VACIAS = /^(el|la|los|las|lo|un|una|unos|unas|de|del|al|a|y|e|o|u|en|con|por|para|que|se|su|sus|mi|mis|tu|tus|como|sobre|entre|más|muy|hay|es|son)$/i;
  function clave(s) { return limpio(s).replace(/[¿?¡!.,;:«»"“”()]/g, " ").split(/\s+/).filter(function (w) { return w && !VACIAS.test(w); }).join(" "); }

  function temaRecortado() {
    var t = limpio(d.tema);
    if (!t) return "";
    return [t, limpio(d.quien) && "en " + sinEn(d.quien), limpio(d.donde) && "en " + sinEn(d.donde), limpio(d.cuando)].filter(Boolean).join(", ");
  }

  /* ---------- Los doce pasos ---------- */

  var VISTAS = {
    tipo: function () {
      function op(v, b, s) {
        return '<label class="opcion"><input type="radio" name="tipo" value="' + v + '" data-c="tipo"' + (d.tipo === v ? " checked" : "") + '><span class="caja"><b>' + b + "</b><span>" + s + "</span></span></label>";
      }
      return h1("¿Qué te pidieron?") +
        intro("Mira la consigna. Si dice opinar, argumentar o defender, es de opinión. Si dice investigar, informar o averiguar, es de investigación.") +
        '<fieldset><legend class="vh">Tipo de trabajo</legend><div class="opciones">' +
        op("opinion", "Opinión", "Ensayo, columna o artículo de opinión: defiendes una idea con razones y pruebas.") +
        op("investigacion", "Investigación", "Informe, monografía o artículo de investigación: respondes una pregunta con lo que encuentras en fuentes.") +
        '<p class="aviso-campo" id="aviso-tipo" role="alert"></p>' +
        "</div></fieldset>" + campoExtension() +
        consejo("Si dudas", "Pregúntale a tu profesor si quiere que des tu opinión o que expliques lo que encontraste. Esa respuesta decide todo lo demás.");
    },
    tema: function () {
      return h1("¿Sobre qué vas a escribir?") +
        intro("Por ahora basta con un tema amplio. En el paso siguiente lo achicamos.") +
        campoD("tema", "Tu tema", "Escríbelo como lo dirías en voz alta.", false, "por ejemplo: el horario de entrada al colegio") +
        '<p class="chico gris">¿Sin ideas? Toca una para usarla como punto de partida.</p>' +
        sugerencias("tema", ["el horario de entrada al colegio", "la comida que venden en el colegio", "el reciclaje en mi barrio", "los videojuegos y el estudio", "la inteligencia artificial en las tareas", "el transporte para llegar al colegio"], "reemplazar", "Temas de ejemplo") +
        consejo("Un consejo", "Elige algo que te dé curiosidad de verdad: vas a pasar varias semanas con este tema.");
    },
    recorte: function () {
      return h1("Achica tu tema") +
        intro("Un tema grande no cabe en pocas páginas. Responde al menos una de estas tres preguntas.") +
        '<div class="fila-campos">' +
        campoD("quien", "¿En quiénes?", "", false, "estudiantes de secundaria") +
        campoD("donde", "¿Dónde?", "", false, "mi colegio, Lima, Perú") +
        campoD("cuando", "¿Cuándo?", "", false, "en los últimos cinco años") +
        "</div>" +
        '<div class="vista"><span class="lbl">Tu tema recortado</span><p class="borrador-texto" id="vista-recorte"></p></div>' +
        (limpio(d.tema) ? "" : "<p>Todavía no escribiste tu tema. " + ir("tema", "Escribirlo") + "</p>");
    },
    eje: function () {
      if (!d.tipo) return h1("Primero, el tipo de trabajo") + "<p>La tesis es para opinión y la pregunta es para investigación. " + ir("tipo", "Elegir el tipo de trabajo") + "</p>";
      var tema = temaRecortado();
      var vista = tema ? '<div class="vista"><span class="lbl">Tu tema</span><p class="borrador-texto">' + esc(tema) + "</p></div>" : "";
      if (inv()) {
        var moldes = moldesPregunta();
        return h1("Escribe tu pregunta") +
          intro("Tu pregunta es lo que vas a averiguar. Una buena pregunta no se responde con sí o no y se puede contestar con fuentes.") +
          vista + '<h2>Empieza con un molde</h2><p class="chico gris">Toca uno y después corrígelo con tus palabras.</p>' +
          sugerencias("eje", moldes, "reemplazar", "Moldes de pregunta") +
          '<div class="mt-32">' + campoD("eje", "Tu pregunta", "", true, "¿Cómo…?") + "</div>" +
          '<h2>Revisión</h2><ul role="list" class="revision" id="rev-eje"></ul>' +
          consejo("Ojo", "«¿Es malo el celular?» se responde con sí o no. «¿Cómo afecta el uso del celular en clase a la atención de estudiantes de secundaria?» te obliga a buscar.");
      }
      return h1("Escribe tu tesis") +
        intro("Tu tesis es tu postura en una o dos frases, con tu razón principal. Todo el artículo la va a defender.") +
        vista + "<h2>Ármala en dos partes</h2>" +
        '<div class="fila-campos dos">' +
        campoD("postura", "Lo que piensas", "Qué debería pasar, o qué es mejor o peor.", false, "el colegio debería empezar a las 8:30") +
        campoD("razon", "Por qué", "Tu razón principal.", false, "dormir poco hace que aprendamos peor") +
        "</div>" +
        '<p><button type="button" class="boton sec chico" data-accion="armar-tesis">Pasarla a mi tesis</button></p>' +
        '<div class="mt-32">' + campoD("eje", "Tu tesis", "Puedes escribirla aquí directamente o corregir la que armaste.", true, "") + "</div>" +
        '<h2>Revisión</h2><ul role="list" class="revision" id="rev-eje"></ul>' +
        consejo("Ojo", "Una tesis no es un tema. «El horario escolar» es un tema; «el colegio debería empezar a las 8:30, porque dormir poco nos hace aprender peor» es una tesis.");
    },
    buscar: function () {
      var t = clave(d.tema), lugar = clave(d.donde);
      var consultas = t ? [t, t + " estudio", lugar ? t + " " + lugar : ""].filter(function (x, i, a) { return x && a.indexOf(x) === i; }) : [];
      var lista = consultas.length
        ? '<ul role="list" class="lista-limpia">' + consultas.map(function (c) {
          return '<li class="ficha busqueda"><p>' + esc(c) + '</p><div class="acciones"><button type="button" class="boton sec chico" data-copiar="' + esc(c) + '">Copiar</button><a class="boton-texto" href="https://scholar.google.com/scholar?hl=es&amp;q=' + encodeURIComponent(c) + '" target="_blank" rel="noopener">Buscar en Google Académico<span class="vh"> (se abre en otra pestaña)</span></a></div></li>';
        }).join("") + "</ul>"
        : "<p>Escribe tu tema y aquí aparecen búsquedas listas. " + ir("tema", "Escribir mi tema") + "</p>";
      return h1("Dónde buscar") +
        intro("Busca primero en sitios que revisan lo que publican. Estas búsquedas ya llevan tu tema.") +
        "<h2>Búsquedas listas</h2>" + lista +
        "<h2>Dónde más</h2>" +
        '<ul class="lista-sitios">' +
        '<li><a href="https://scielo.org/es/" target="_blank" rel="noopener">SciELO<span class="vh"> (se abre en otra pestaña)</span></a>: artículos revisados de América Latina, España y Portugal.</li>' +
        '<li><a href="https://www.redalyc.org/" target="_blank" rel="noopener">Redalyc<span class="vh"> (se abre en otra pestaña)</span></a>: revistas científicas de Iberoamérica, gratis.</li>' +
        '<li><a href="https://dialnet.unirioja.es/" target="_blank" rel="noopener">Dialnet<span class="vh"> (se abre en otra pestaña)</span></a>: artículos y tesis en español.</li>' +
        "<li>Sitios oficiales: ministerios y organismos como la OMS o la UNESCO.</li>" +
        "<li>La biblioteca de tu colegio o universidad: ayudar a buscar es parte de su trabajo.</li></ul>" +
        "<h2>Trucos</h2><ol>" +
        "<li>Pon entre comillas solo un término de dos o tres palabras, como “rendimiento académico”. Si pones toda tu frase entre comillas, casi no salen resultados.</li>" +
        "<li>Agrega «estudio», «encuesta» o «investigación» para encontrar datos y no solo opiniones.</li>" +
        "<li>Si no sale nada, usa sinónimos o el término técnico: «rendimiento académico» en vez de «notas».</li>" +
        "<li>Antes de leer algo entero, mira quién lo escribió y de cuándo es.</li></ol>";
    },
    fuentes: function () {
      return h1("Guarda tus fuentes") +
        intro("Por cada fuente útil, llena su ficha. ADI arma la referencia en APA 7 y la cita (Autor, año) para que la pegues donde la uses.") +
        '<p class="gris" id="cuenta-fuentes"></p><ul role="list" class="lista-limpia" id="lista-fuentes"></ul>' +
        (editando ? formFuente() : '<p><button type="button" class="boton" data-accion="nueva-fuente" id="nueva-fuente">Añadir una fuente</button></p>') +
        consejo("Para no perder tiempo", "Copia los datos de la fuente apenas la encuentras. Buscarla otra vez la noche antes de entregar es donde más tiempo se pierde.");
    },
    puntos: function () {
      var titulo = inv() ? "Las partes de tu respuesta" : "Tus razones";
      var texto = inv() ? "Divide tu pregunta en dos a cuatro partes. Cada una será un párrafo." : "Escribe de dos a cuatro razones que defienden tu tesis, en el orden en que mejor se entiendan.";
      var eje = limpio(d.eje) ? '<div class="vista"><span class="lbl">Tu ' + nombreEje() + '</span><p class="borrador-texto">' + esc(d.eje) + "</p></div>" : "";
      return h1(titulo) + intro(texto) + eje +
        '<ol role="list" class="lista-limpia" id="lista-puntos"></ol>' +
        '<p><button type="button" class="boton sec" data-accion="nuevo-punto" id="nuevo-punto">Añadir un punto</button></p>' +
        (inv() ? consejo("Cómo dividirla", "Hazte preguntas más chicas que, juntas, respondan la grande. Para «¿Cómo influye el celular en el sueño de los jóvenes?»: 1) ¿Cuánto duermen los jóvenes y cuánto deberían dormir? 2) ¿Qué hace el celular antes de dormir: la luz, las notificaciones, el tiempo? 3) ¿Qué encontraron los estudios que compararon a quienes lo usan y a quienes no?") +
            '<p><a href="atascado.html#partes">Más ayuda en “Me atasqué”</a></p>' +
            consejo("Un orden que funciona", "De lo general a lo particular: primero qué se sabe del tema, después los datos de tu caso.")
          : consejo("Suma puntos", "Incluir un contraargumento muestra que conoces la otra postura. Ponlo como penúltimo párrafo y respóndelo con evidencia."));
    },
    parrafos: function () {
      var total = d.puntos.length;
      if (!total) return h1("Escribe un párrafo por punto") + "<p>Primero escribe tus puntos: cada uno se convierte en un párrafo.</p>" + '<p><button type="button" class="boton" data-ir="puntos">Ir a «Tus puntos»</button></p>';
      if (parrafoActual >= total) parrafoActual = total - 1;
      var k = parrafoActual, p = d.puntos[k];
      var tabs = '<div class="pestanas-parrafo" role="group" aria-label="Elige el párrafo">' + d.puntos.map(function (x, i) {
        return '<button type="button" data-accion="parrafo" data-k="' + i + '" aria-pressed="' + (i === k) + '">Párrafo ' + (i + 1) + "</button>";
      }).join("") + "</div>";
      var fuente = null;
      d.fuentes.forEach(function (f) { if (f.id === p.fuente) fuente = f; });
      var citables = fuente ? [fuente] : d.fuentes;
      var citas = citables.length
        ? '<ul role="list" class="sugerencias" aria-label="Insertar una cita">' + citables.map(function (f) {
          return '<li><button type="button" class="sug" data-accion="insertar-cita" data-id="' + esc(f.id) + '">Insertar ' + esc(A.apa.cita(f)) + "</button></li>";
        }).join("") + "</ul>"
        : '<p class="chico gris">Aún no tienes fuentes guardadas. ' + ir("fuentes", "Guardar una") + "</p>";
      var nota = fuente && limpio(fuente.nota) ? '<p class="chico gris">Lo que anotaste de esta fuente: «' + esc(fuente.nota) + "»</p>" : "";
      function letra(l) { return '<span class="ieec-letra" aria-hidden="true">' + l + "</span>"; }
      var a = 'data-i="' + k + '"';
      return h1("Escribe un párrafo por punto") +
        intro("Cada párrafo sigue cuatro pasos: idea, evidencia, explicación y conexión.") + tabs +
        campo({ id: "pi", label: letra("I") + "Idea", ayuda: "La primera frase: de qué trata el párrafo.", area: true, clase: "corto", attrs: 'data-p="idea" ' + a, val: p.idea }) +
        campo({ id: "pe", label: letra("E") + "Evidencia", ayuda: "Un dato, un ejemplo o una frase de tu fuente, con su cita entre paréntesis.", area: true, attrs: 'data-p="evidencia" ' + a, val: p.evidencia }) +
        '<div class="campo">' + citas + nota + "</div>" +
        campo({ id: "px", label: letra("E") + "Explicación", ayuda: "Qué significa esa evidencia y por qué apoya tu idea. Aquí va lo que piensas tú.", area: true, attrs: 'data-p="explicacion" ' + a, val: p.explicacion }) +
        campo({ id: "pc", label: letra("C") + "Conexión", ayuda: "Una frase que cierra el párrafo o lleva al siguiente.", area: true, clase: "corto", attrs: 'data-p="conexion" ' + a, val: p.conexion }) +
        sugerencias("pc", ["Por eso,", "Esto muestra que", "En resumen,", "Esto lleva a"], "inicio", "Conectores") +
        '<p class="contador num mt-32" id="cont-parrafo"></p>' +
        (k < total - 1 ? '<p><button type="button" class="boton sec" data-accion="parrafo" data-k="' + (k + 1) + '">Seguir con el párrafo ' + (k + 2) + "</button></p>" : "");
    },
    intro: function () {
      var eje = limpio(d.eje)
        ? '<div class="vista"><span class="lbl">Y al final va tu ' + nombreEje() + '</span><p class="borrador-texto">' + esc(d.eje) + "</p></div><p>" + ir("eje", "Editar mi " + nombreEje()) + "</p>"
        : "<p>Todavía no escribiste tu " + nombreEje() + ". " + ir("eje", "Escribirla") + "</p>";
      return h1("Escribe la introducción") +
        intro("Casi todos la escriben al final, y funciona: ahora ya sabes qué dice tu artículo.") +
        campoD("gancho", "Gancho", "La primera frase: algo que despierte curiosidad.", true, "", "corto") +
        sugerencias("gancho", [["Empezar con un dato", "Según "], ["Empezar con una escena", "Son las "], ["Empezar con una pregunta", "¿Qué pasaría si "]], "si-vacio", "Moldes de gancho") +
        '<div class="mt-32">' + campoD("contexto", "Contexto", "Dos o tres frases: qué está pasando y por qué importa ahora.", true, "") + "</div>" + eje +
        consejo("Evita", "Empezar con «Desde tiempos remotos» o «En la actualidad»: no dicen nada y el lector se aburre antes de llegar a tu idea.");
    },
    cierre: function () {
      return h1("Escribe la conclusión") +
        intro("La conclusión no repite: remata. Tres partes cortas bastan.") +
        (inv() ? campoD("respuesta", "Responde tu pregunta", "Con lo que encontraste en tus fuentes, en dos o tres frases.", true, "")
          : campoD("respuesta", "Vuelve a tu tesis con otras palabras", "Sin copiarla tal cual.", true, "")) +
        campoD("importancia", "Por qué importa", "Qué cambia si alguien te hace caso, o qué aprendiste.", true, "") +
        (inv() ? campoD("pendiente", "Qué falta averiguar (opcional)", "Lo que tu investigación no alcanzó a responder.", true, "", "corto")
          : campoD("pendiente", "Una propuesta o un llamado (opcional)", "Algo concreto que se podría hacer.", true, "", "corto")) +
        consejo("Ojo", "No metas ideas ni fuentes nuevas en la conclusión: si algo es importante, va en un párrafo de desarrollo.");
    },
    titulo: function () {
      var sug = titulosSugeridos();
      return h1("Ponle título") +
        intro("Un buen título dice el tema y tu postura o tu pregunta, en 5 a 12 palabras.") +
        campoD("titulo", "Título", "", false, "") +
        (sug.length ? '<p class="chico gris">Ideas sacadas de lo que ya escribiste:</p>' + sugerencias("titulo", sug, "reemplazar", "Títulos sugeridos") : "") +
        '<div class="fila-campos dos mt-32">' + campoD("autor", "Tu nombre", "", false, "", "", 'autocomplete="name"') + campoD("curso", "Curso o materia (opcional)", "", false, "") + "</div>";
    },
    revisar: function () {
      return h1("Revisa antes de entregar") +
        intro("Lo primero lo revisa ADI. Lo segundo solo puedes revisarlo tú.") +
        campoExtension() +
        '<h2>Lo que revisa ADI</h2><ul role="list" class="revision" id="rev-final"></ul>' +
        '<h2>Lo que revisas tú</h2><ul role="list" class="chequeos">' + MANUAL.map(function (m) {
          return '<li><label><input type="checkbox" data-m="' + m[0] + '"' + (d.manual[m[0]] ? " checked" : "") + ">" + esc(m[1]) + "</label></li>";
        }).join("") + "</ul>";
    }
  };

  var ACTUALIZA = {
    recorte: function () { var v = $("#vista-recorte"); if (v) v.textContent = temaRecortado() || "Aquí aparece tu tema recortado."; },
    eje: function () { var r = $("#rev-eje"); if (r) r.innerHTML = revisionHtml(chequeosEje()); },
    fuentes: function () { pintarFuentes(); },
    parrafos: function () {
      var c = $("#cont-parrafo"), p = d.puntos[parrafoActual];
      if (!c || !p) return;
      var n = A.palabras([p.idea, p.evidencia, p.explicacion, p.conexion].join(" "));
      c.textContent = n + (n === 1 ? " palabra" : " palabras") + ". Un buen párrafo tiene entre 80 y 180.";
    },
    revisar: function () { var r = $("#rev-final"); if (r) r.innerHTML = revisionHtml(chequeosFinales()); }
  };

  /* ---------- Fuentes ---------- */

  // El año de una fuente con más de diez años, o 0.
  function vieja(f) { var y = parseInt(limpio(f.anio), 10); return y > 1000 && y < new Date().getFullYear() - 10 ? y : 0; }

  function confianza(f) {
    var n = ["autor", "fecha", "respaldo"].filter(function (c) { return f.checks && f.checks[c]; }).length;
    if (n === 3) return "Pasa el chequeo rápido";
    if (n === 2) return "Chequeo: 2 de 3";
    return "Confianza baja: busca otra fuente que la respalde";
  }

  function pintarFuentes() {
    var lista = $("#lista-fuentes"), cuenta = $("#cuenta-fuentes");
    if (!lista) return;
    var n = d.fuentes.length, m = minFuentes();
    cuenta.textContent = (n === 0 ? "Todavía no guardas fuentes." : "Tienes " + n + (n === 1 ? " fuente." : " fuentes.")) +
      (n < m ? " Para un artículo de " + (inv() ? "investigación" : "opinión") + " te recomendamos al menos " + m + "." : "");
    lista.innerHTML = d.fuentes.map(function (f) {
      var c = esc(A.apa.cita(f));
      return '<li class="ficha"><p class="ref">' + A.apa.referencia(f) + '</p><div class="meta"><span>Cita: ' + c + "</span><span>" + confianza(f) + "</span>" + (vieja(f) ? "<span>Más de diez años</span>" : "") +
        '<button type="button" class="boton-texto" data-accion="editar-fuente" data-id="' + esc(f.id) + '">Editar<span class="vh"> ' + c + "</span></button>" +
        '<button type="button" class="boton-texto peligro" data-accion="quitar-fuente" data-id="' + esc(f.id) + '">Quitar<span class="vh"> ' + c + "</span></button></div>" +
        (limpio(f.nota) ? '<p class="chico gris">Lo que anotaste: ' + esc(f.nota) + "</p>" : "") + "</li>";
    }).join("");
  }

  function formFuente() {
    var f = editando, t = f.tipo;
    function fc(c, label, ayuda, area, ph, clase) { return campo({ max: 2000, id: "ff-" + c, label: label, ayuda: ayuda, area: area, ph: ph, clase: clase, attrs: 'data-f="' + c + '"', val: f[c] }); }
    function radio(v, l) { return '<label class="chequeo-linea"><input type="radio" name="tipo-fuente" value="' + v + '" data-f="tipo"' + (t === v ? " checked" : "") + ">" + l + "</label>"; }
    function chk(c, l) { return '<label class="chequeo-linea"><input type="checkbox" data-chk="' + c + '"' + (f.checks[c] ? " checked" : "") + ">" + l + "</label>"; }
    return '<div class="formulario-fuente" id="form-fuente">' +
      "<h2>" + (f.nuevo ? "Nueva fuente" : "Editar fuente") + "</h2>" +
      "<fieldset><legend>¿Qué es?</legend>" + radio("articulo", "Artículo de revista") + radio("libro", "Libro") + radio("web", "Página web o informe en línea") + "</fieldset>" +
      fc("autores", "Autores", "Uno por línea, así: Apellido, Nombre. Si es una institución, escribe solo su nombre, por ejemplo: Ministerio de Educación.", true, "Pérez, Ana\nGómez, Luis", "corto") +
      '<p class="aviso-campo" id="aviso-autores" aria-live="polite"></p>' +
      '<div class="fila-campos">' + fc("anio", "Año", "Si no tiene fecha, déjalo vacío.", false, "2022") +
      (t === "articulo" ? fc("volumen", "Volumen", "", false, "14") + fc("numero", "Número", "", false, "2") : "") + "</div>" +
      '<p class="aviso-campo" id="aviso-anio" aria-live="polite"></p>' +
      fc("titulo", "Título (obligatorio)", "", false, "") +
      (t === "articulo" ? '<div class="fila-campos dos">' + fc("medio", "Revista", "", false, "") + fc("paginas", "Páginas", "", false, "45–60") + "</div>" : "") +
      (t === "libro" ? fc("editorial", "Editorial", "", false, "") : "") +
      (t === "web" ? fc("medio", "Nombre del sitio", "Si es el mismo que el autor, déjalo vacío.", false, "") : "") +
      fc("enlace", "DOI o enlace", "Si tiene DOI (empieza con 10.), úsalo en vez del enlace.", false, "") +
      '<div class="vista"><span class="lbl">Así queda en APA 7</span><p class="borrador-texto" id="prev-ref"></p><span class="lbl">Y así la citas en el texto</span><p class="borrador-texto" id="prev-cita"></p></div>' +
      "<fieldset><legend>Chequeo rápido de confianza</legend>" +
      chk("autor", "Sé quién lo escribió: una persona o una institución") +
      chk("fecha", "Es de los últimos diez años, o es un clásico del tema") +
      chk("respaldo", "Otra fuente dice algo parecido") + "</fieldset>" +
      fc("nota", "Qué dice que te sirve, en tus palabras", "Escríbelo sin copiar. Si copias una frase exacta, ponla entre comillas y anota la página.", true, "") +
      '<p class="estado mal" id="estado-fuente" role="alert"></p>' +
      '<div class="acciones"><button type="button" class="boton" data-accion="guardar-fuente">Guardar fuente</button><button type="button" class="boton sec" data-accion="cancelar-fuente">Cancelar</button></div>' +
      "</div>";
  }

  function previaFuente() {
    var r = $("#prev-ref"), c = $("#prev-cita");
    if (!r || !editando) return;
    if (limpio(editando.titulo) || limpio(editando.autores)) r.innerHTML = A.apa.referencia(editando);
    else r.textContent = "Llena los datos y aquí aparece la referencia.";
    c.textContent = A.apa.cita(editando);
    var ava = $("#aviso-anio"), y = vieja(editando);
    if (ava) ava.textContent = y ? "Esta fuente es de " + y + ": tiene más de diez años. Sirve si es un clásico del tema; si no, busca una más reciente." : "";
    // Aviso junto al campo de autores cuando la línea no se entiende o trae "et al."
    var av = $("#aviso-autores");
    if (av) {
      var x = A.apa.avisosAutores(editando.autores);
      av.textContent = x.ambiguo ? "¿Son varios autores? Pon uno por línea." : x.etAl ? "En las referencias van todos los autores, hasta 20. Escribe los demás, uno por línea." : "";
    }
  }

  var CAMPOS_FICHA = ["autores", "anio", "titulo", "medio", "volumen", "numero", "paginas", "editorial", "enlace", "nota"];
  function copiaFuente(f) {
    var o = JSON.parse(JSON.stringify(f));
    o.checks = o.checks || {};
    return o;
  }

  /* ---------- Puntos ---------- */

  function pintarPuntos() {
    var lista = $("#lista-puntos");
    if (!lista) return;
    var total = d.puntos.length;
    function opciones(sel) {
      return '<option value="">Todavía ninguna</option>' + d.fuentes.map(function (f) {
        return '<option value="' + esc(f.id) + '"' + (f.id === sel ? " selected" : "") + ">" + esc(A.apa.cita(f)) + "</option>";
      }).join("");
    }
    lista.innerHTML = d.puntos.map(function (p, i) {
      var a = 'data-i="' + i + '"';
      return '<li class="punto"><span class="num-punto" aria-hidden="true">' + (i + 1) + "</span><div>" +
        campo({ id: "pt-" + i, label: "Punto " + (i + 1), area: true, clase: "corto", ph: inv() ? "Por ejemplo: qué dicen los estudios sobre el sueño y la memoria" : "Por ejemplo: dormir poco afecta la memoria", attrs: 'data-p="idea" ' + a, val: p.idea }) +
        '<div class="campo"><label for="pf-' + i + '">Fuente que lo respalda</label><select id="pf-' + i + '" data-p="fuente" ' + a + ">" + opciones(p.fuente) + "</select></div>" +
        (inv() ? "" : '<label class="chequeo-linea"><input type="checkbox" data-p="contra" ' + a + (p.contra ? " checked" : "") + ">Este punto responde a quien piensa distinto (contraargumento)</label>") +
        '</div><div class="orden">' +
        '<button type="button" class="icono-boton" data-accion="subir" ' + a + ' aria-label="Subir el punto ' + (i + 1) + '"' + (i === 0 ? " disabled" : "") + ">" + ICONOS.subir + "</button>" +
        '<button type="button" class="icono-boton" data-accion="bajar" ' + a + ' aria-label="Bajar el punto ' + (i + 1) + '"' + (i === total - 1 ? " disabled" : "") + ">" + ICONOS.bajar + "</button>" +
        '<button type="button" class="icono-boton" data-accion="quitar-punto" ' + a + ' aria-label="Quitar el punto ' + (i + 1) + '">' + ICONOS.quitar + "</button>" +
        "</div></li>";
    }).join("");
    var nuevo = $("#nuevo-punto");
    if (nuevo) nuevo.disabled = total >= 6;
  }

  /* ---------- Movimiento (Web Animations API: corre fuera del hilo principal y se puede cortar) ---------- */

  // La curva sale del mismo token que usa el CSS (--ease-out), para que JS y CSS no se separen.
  var CURVA = getComputedStyle(document.documentElement).getPropertyValue("--ease-out").trim() || "cubic-bezier(.23,1,.32,1)";
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)");
  // Lo que se hace con el teclado no se anima: se repite mucho y la animación solo lo haría sentir lento.
  function conTeclado() { return document.documentElement.hasAttribute("data-teclado"); }
  // Entrada: solo opacidad, o opacidad y 6 px de subida si el sistema no pide menos movimiento.
  function entra(el, ms, subir) {
    if (!el || !el.animate || conTeclado()) return;
    var desde = { opacity: 0 };
    if (subir && !reducido.matches) desde.transform = "translateY(6px)";
    el.animate([desde, { opacity: 1, transform: "none" }], { duration: ms, easing: CURVA });
  }
  // Salida: el dato ya cambió; la lista queda inerte 150 ms mientras el elemento se va y luego se repinta.
  function sale(el, despues) {
    var hecho = false;
    function fin() { if (hecho) return; hecho = true; if (lista) lista.inert = false; despues(); }
    if (!el || !el.animate) { despues(); return; }
    var lista = el.parentNode; if (lista) lista.inert = true;
    var a = el.animate([{ opacity: 1, transform: "none" }, { opacity: 0, transform: reducido.matches ? "none" : "scale(.98)" }], { duration: 150, easing: CURVA, fill: "forwards" });
    a.onfinish = fin; a.oncancel = fin; setTimeout(fin, 250);
  }

  /* ---------- Borrador vivo ---------- */

  function htmlVivo() {
    var doc = A.armar(d), h = "";
    function falta(t) { return '<p class="falta">' + A.marcaSesion(t) + "</p>"; }
    h += doc.titulo ? "<h3>" + esc(doc.titulo) + "</h3>" : falta("Aquí va tu título (sesión 5)");
    if (doc.autor || doc.curso) h += '<p class="datos-doc">' + esc([doc.autor, doc.curso].filter(Boolean).join(", ")) + "</p>";
    if (doc.intro) {
      h += "<p>" + esc(doc.intro) + "</p>";
      if (!limpio(d.gancho) || !limpio(d.contexto)) h += falta("Falta el comienzo de tu introducción: gancho y contexto (sesión 5)");
      if (!limpio(d.eje)) h += falta("Tu introducción tiene que terminar con tu " + nombreEje() + " (sesión 1)");
    } else h += falta("Tu introducción termina con tu tesis o tu pregunta (sesiones 1 y 5)");
    if (!d.puntos.length) h += falta("Tus párrafos aparecen aquí cuando escribas tus puntos (sesión 3)");
    d.puntos.forEach(function (p, i) {
      var t = doc.cuerpo[i];
      if (!t) { h += falta("Párrafo " + (i + 1) + ": se escribe en la sesión 4"); return; }
      h += "<p>" + esc(t) + "</p>";
      if (!limpio(p.evidencia)) h += falta("A este párrafo le falta la evidencia");
      else if (!citaEn(t)) h += falta("Este párrafo no cita ninguna fuente");
      else if (!limpio(p.explicacion)) h += falta("¿Y qué significa ese dato? Falta tu explicación");
    });
    h += doc.cierre ? "<p>" + esc(doc.cierre) + "</p>" : falta("Tu conclusión (sesión 5)");
    if (doc.referencias.length) h += '<p class="titulo-refs">Referencias</p><div class="refs">' + doc.referencias.map(function (r) { return "<p>" + r.html + "</p>"; }).join("") + "</div>";
    else if (d.fuentes.length) h += falta("Tus referencias aparecen cuando cites tus fuentes en los párrafos");
    else h += falta("Referencias: guarda tus fuentes en la sesión 2");
    if (doc.sinCitar.length && doc.referencias.length) h += falta(doc.sinCitar.length === 1 ? "Una fuente guardada todavía no está citada" : doc.sinCitar.length + " fuentes guardadas todavía no están citadas");
    return { html: h, palabras: doc.palabras };
  }

  function pintarVivo() {
    var r = htmlVivo(), e = extension();
    var txt = e && e[0] && e[1] ? r.palabras + " de " + e[0] + "–" + e[1] + " palabras" : r.palabras + (r.palabras === 1 ? " palabra" : " palabras");
    vivo.innerHTML = r.html;
    vivoPalabras.textContent = txt;
    ultimoConteo = txt;
    var cuenta = paso.querySelector(".abrir-borrador .nav-paso"); if (cuenta) cuenta.textContent = "(" + txt + ")";
    if (dialogo.open) vivoMovil.innerHTML = r.html;
  }

  /* ---------- Rail y selector ---------- */

  function pintarRail() {
    var html = "";
    SESIONES.forEach(function (s, i) {
      var items = PASOS.filter(function (p) { return p.ses === i + 1; }).map(function (p) {
        var ok = listo(p.id);
        return '<li class="' + (ok ? "listo" : "") + '"><a href="#' + p.id + '"' + (p.id === d.paso ? ' aria-current="step"' : "") + '><span class="marca-paso" aria-hidden="true"></span>' + esc(p.nombre) + (ok ? '<span class="vh"> (hecho)</span>' : "") + "</a></li>";
      }).join("");
      html += '<li class="ses"><div class="ses-titulo"><span class="n">' + (i + 1) + "</span>" + esc(s) + '</div><ol role="list" class="pasos-ses">' + items + "</ol></li>";
    });
    rail.innerHTML = html;
    selector.innerHTML = PASOS.map(function (p) {
      return '<option value="' + p.id + '"' + (p.id === d.paso ? " selected" : "") + ">Sesión " + p.ses + ": " + esc(p.nombre) + (listo(p.id) ? " (hecho)" : "") + "</option>";
    }).join("");
  }

  /* ---------- Pintar el paso ---------- */

  function navega(i) {
    var prev = PASOS[i - 1], next = PASOS[i + 1];
    return '<div class="navega">' +
      (prev ? '<button type="button" class="boton sec nav-ant" data-ir="' + prev.id + '"><span class="nav-dir">Anterior<span class="nav-oculto">:</span></span> <span class="nav-paso nav-oculto">' + esc(prev.nombre) + "</span></button>" : '<span class="nav-ant"></span>') +
      '<button type="button" class="boton sec abrir-borrador" data-accion="borrador"><span class="nav-dir">Ver mi borrador</span> <span class="nav-paso num">(' + (ultimoConteo || "0 palabras") + ")</span></button>" +
      (next ? '<button type="button" class="boton nav-sig" data-ir="' + next.id + '"><span class="nav-dir">Siguiente:</span> <span class="nav-paso">' + esc(next.nombre) + "</span></button>" : '<a class="boton nav-sig" href="borrador.html"><span class="nav-paso">Ver mi documento</span></a>') +
      "</div>";
  }

  function pintarPaso(enfocar) {
    var p = pasoPorId(d.paso) || PASOS[0], i = PASOS.indexOf(p);
    paso.innerHTML = '<p class="ses-de">Sesión ' + p.ses + " de 6: " + esc(SESIONES[p.ses - 1]) + "</p>" + VISTAS[p.id]() + navega(i);
    if (p.id === "puntos") pintarPuntos();
    if (ACTUALIZA[p.id]) ACTUALIZA[p.id]();
    if (p.id === "fuentes") previaFuente();
    pintarRail();
    pintarVivo();
    document.title = p.nombre + " | Taller | ADI";
    if (enfocar) {
      // Un toque que llega justo después de cambiar de paso venía dirigido al paso anterior: se ignora.
      tocadoHasta = Date.now() + 350;
      for (var k = 0; k < paso.children.length; k++) if (!paso.children[k].classList.contains("navega")) entra(paso.children[k], 150, false);
      var h = $("#titulo-paso");
      window.scrollTo(0, 0);
      if (h) h.focus({ preventScroll: true });
    }
  }

  function irA(id) {
    if (!pasoPorId(id)) return;
    if (location.hash.slice(1) === id) { d.paso = id; pintarPaso(true); }
    else location.hash = id;
  }

  /* ---------- Eventos ---------- */

  function onInput(e) {
    var t = e.target, ds = t.dataset;
    if (t.tagName === "SELECT" || t.type === "radio" || t.type === "checkbox") return;
    if (ds.c) { d[ds.c] = t.value; guardar(); if (ACTUALIZA[d.paso]) ACTUALIZA[d.paso](); }
    else if (ds.p) { var p = d.puntos[+ds.i]; if (!p) return; p[ds.p] = t.value; guardar(); if (ACTUALIZA[d.paso]) ACTUALIZA[d.paso](); }
    else if (ds.f && editando) { editando[ds.f] = t.value; guardar(); previaFuente(); if (ds.f === "titulo" && limpio(t.value)) { t.removeAttribute("aria-invalid"); $("#estado-fuente").textContent = ""; } }
  }

  function onChange(e) {
    var t = e.target, ds = t.dataset;
    if (ds.c && t.type === "radio") { d[ds.c] = t.value; guardar(); var avt = $("#aviso-tipo"); if (avt) avt.textContent = ""; }
    else if (ds.p === "fuente") { d.puntos[+ds.i].fuente = t.value; guardar(); }
    else if (ds.p === "contra") { d.puntos[+ds.i].contra = t.checked; guardar(); }
    else if (ds.f === "tipo" && editando) {
      editando.tipo = t.value; guardar();
      pintarPaso(false);
      var r = paso.querySelector('input[name="tipo-fuente"][value="' + t.value + '"]'); if (r) r.focus();
    }
    else if (ds.chk && editando) { editando.checks[ds.chk] = t.checked; guardar(); }
    else if (ds.m) { d.manual[ds.m] = t.checked; guardar(); ACTUALIZA.revisar(); }
  }

  function insertarEn(area, texto, alInicio) {
    if (alInicio) {
      var v = area.value.replace(/^\s+/, "");
      if (v.toLocaleLowerCase("es").indexOf(texto.toLocaleLowerCase("es")) === 0) { area.focus(); return; }
      var primera = v.split(/\s/)[0];
      if (/^(el|la|los|las|lo|un|una|esto|eso|este|esta|estos|estas|así|en|de|por|para|se|no|también|además|hay|es|son|cuando|si|como|aunque)$/i.test(primera)) v = v.charAt(0).toLocaleLowerCase("es") + v.slice(1);
      area.value = texto + " " + v;
      area.setSelectionRange(area.value.length, area.value.length);
    } else {
      var ini = area.selectionStart, fin = area.selectionEnd, antes = area.value.slice(0, ini), despues = area.value.slice(fin);
      var pieza = (antes && !/\s$/.test(antes) ? " " : "") + texto;
      area.value = antes + pieza + despues;
      var pos = (antes + pieza).length;
      area.setSelectionRange(pos, pos);
    }
    area.focus();
    area.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function porId(id) { var r = null; d.fuentes.forEach(function (x) { if (x.id === id) r = x; }); return r; }

  var tocadoHasta = 0, deshacer = null;
  function onClick(e) {
    var b = e.target.closest("button");
    if (!b || !paso.contains(b)) return;
    if (e.detail > 0 && Date.now() < tocadoHasta) { e.preventDefault(); return; }
    if (b.closest("[inert]")) return; // una lista que está terminando de animar no acepta otro toque
    var ds = b.dataset;
    // Sin tipo de trabajo no se sigue: los pasos siguientes dependen de él.
    if (ds.ir && d.paso === "tipo" && !d.tipo && b.classList.contains("nav-sig")) {
      var av = $("#aviso-tipo"); if (av) av.textContent = "Elige Opinión o Investigación para seguir.";
      var r0 = paso.querySelector('input[name="tipo"]'); if (r0) { r0.focus({ preventScroll: true }); r0.closest(".opciones").scrollIntoView({ block: "center" }); }
      return;
    }
    if (ds.ir) { irA(ds.ir); return; }
    if (ds.copiar) {
      if (!d.manual.buscar) { d.manual.buscar = true; guardar(); }
      A.copiar(ds.copiar).then(function () {
        decir("Búsqueda copiada: pégala en el buscador");
        b.textContent = "Copiada"; clearTimeout(b._t);
        b._t = setTimeout(function () { b.textContent = "Copiar"; }, 2000);
      }, function () { decir("No se pudo copiar. Selecciona el texto y cópialo a mano."); });
      return;
    }
    if (ds.poner) {
      var el = document.getElementById(ds.poner === "pc" ? "pc" : "f-" + ds.poner);
      if (!el) return;
      if (ds.modo === "inicio") { insertarEn(el, ds.valor, true); return; }
      if (ds.modo === "si-vacio" && limpio(el.value)) { el.focus(); decir("Ya escribiste tu gancho. Bórralo si quieres usar otro molde."); return; }
      var antes = el.value;
      el.value = ds.valor;
      el.focus();
      // Si la idea reemplazó algo que el estudiante ya había escrito, se puede deshacer.
      var avp = el.parentNode.querySelector(".aviso-poner"); if (avp) avp.remove();
      if (limpio(antes) && antes !== ds.valor) {
        deshacer = { id: el.id, valor: antes };
        el.insertAdjacentHTML("afterend", '<p class="aviso-campo aviso-poner" role="status">Cambiamos tu ' + (ds.poner === "tema" ? "tema" : "texto") + ' por la idea que tocaste. <button type="button" class="boton-texto" data-accion="deshacer-poner">Deshacer</button></p>');
      }
      if (el.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }
    var i = +ds.i, f, p;
    switch (ds.accion) {
      case "deshacer-poner":
        var de = deshacer && document.getElementById(deshacer.id);
        b.closest(".aviso-poner").remove();
        if (!de) return;
        de.value = deshacer.valor; deshacer = null;
        de.dispatchEvent(new Event("input", { bubbles: true }));
        de.focus();
        decir("Listo: volvió lo que habías escrito");
        break;
      case "borrador":
        vivoMovil.innerHTML = htmlVivo().html; dialogo.style.removeProperty("transform"); dialogo.showModal();
        break;
      case "armar-tesis":
        var po = limpio(d.postura), ra = limpio(d.razon).replace(/\.$/, "");
        if (!po || !ra) { decir("Escribe lo que piensas y por qué; después pásalo a tu tesis."); $("#f-" + (po ? "razon" : "postura")).focus(); return; }
        d.eje = mayus(po.replace(/[.,]$/, "")) + ", porque " + ra + ".";
        $("#f-eje").value = d.eje; guardar(); ACTUALIZA.eje(); $("#f-eje").focus();
        decir("Listo: tu tesis quedó escrita abajo. Corrígela si hace falta.");
        break;
      case "nueva-fuente":
        ponerFicha({ nuevo: true, id: A.nuevoId(), tipo: "articulo", autores: "", anio: "", titulo: "", medio: "", volumen: "", numero: "", paginas: "", editorial: "", enlace: "", nota: "", checks: {} });
        pintarPaso(false); $("#ff-autores").focus();
        break;
      case "editar-fuente":
        f = porId(ds.id);
        if (!f) return;
        ponerFicha(copiaFuente(f)); editando.nuevo = false; guardar();
        pintarPaso(false); $("#form-fuente").scrollIntoView({ block: "start" }); $("#ff-autores").focus();
        break;
      case "cancelar-fuente":
        ponerFicha(null); guardar(); pintarPaso(false); $("#nueva-fuente").focus();
        break;
      case "guardar-fuente":
        if (!limpio(editando.titulo)) {
          $("#estado-fuente").textContent = "Falta el título: es lo mínimo para encontrar la fuente otra vez.";
          var ti = $("#ff-titulo"); ti.setAttribute("aria-invalid", "true"); ti.setAttribute("aria-describedby", "estado-fuente");
          ti.focus(); return;
        }
        var limpia = copiaFuente(editando); delete limpia.nuevo;
        if (editando.nuevo) d.fuentes.push(limpia);
        else d.fuentes = d.fuentes.map(function (x) { return x.id === limpia.id ? limpia : x; });
        var eraNueva = editando.nuevo;
        ponerFicha(null); guardar(); pintarPaso(false); $("#nueva-fuente").focus();
        if (eraNueva) { var nf = paso.querySelector('[data-accion="editar-fuente"][data-id="' + limpia.id + '"]'); entra(nf && nf.closest("li"), 200, true); }
        decir("Fuente guardada: " + A.apa.cita(limpia));
        break;
      case "quitar-fuente":
        f = porId(ds.id);
        if (!f || !window.confirm("¿Quitar la fuente " + A.apa.cita(f) + "? Si la citaste en un párrafo, la cita se queda en el texto.")) return;
        d.fuentes = d.fuentes.filter(function (x) { return x !== f; });
        d.puntos.forEach(function (x) { if (x.fuente === f.id) x.fuente = ""; });
        if (editando && editando.id === f.id) ponerFicha(null);
        guardar();
        var fichaQ = b.closest("li"), nb0 = $("#nueva-fuente") || $("#ff-autores"); if (nb0) nb0.focus();
        sale(fichaQ, function () {
          if (d.paso !== "fuentes") return;
          pintarPaso(false);
          var nb = $("#nueva-fuente") || $("#ff-autores"); if (nb) nb.focus();
        });
        decir("Fuente quitada");
        break;
      case "nuevo-punto":
        if (d.puntos.length >= 6) return;
        d.puntos.push({ id: A.nuevoId(), idea: "", fuente: "", evidencia: "", explicacion: "", conexion: "", contra: false });
        guardar(); pintarPuntos(); $("#pt-" + (d.puntos.length - 1)).focus();
        var lp = paso.querySelectorAll(".punto"); entra(lp[lp.length - 1], 200, true);
        break;
      case "subir": case "bajar":
        var j = ds.accion === "subir" ? i - 1 : i + 1;
        if (j < 0 || j >= d.puntos.length) return;
        var tmp = d.puntos[i]; d.puntos[i] = d.puntos[j]; d.puntos[j] = tmp;
        guardar(); pintarPuntos();
        var mismo = paso.querySelector('[data-accion="' + ds.accion + '"][data-i="' + j + '"]');
        (mismo && !mismo.disabled ? mismo : $("#pt-" + j)).focus();
        decir("Punto movido al lugar " + (j + 1));
        break;
      case "quitar-punto":
        p = d.puntos[i];
        if (!p) return;
        if ((limpio(p.idea) || limpio(p.evidencia) || limpio(p.explicacion)) && !window.confirm("¿Quitar el punto " + (i + 1) + "? También se borra su párrafo.")) return;
        d.puntos.splice(i, 1); guardar();
        var puntoQ = b.closest("li"), np = $("#nuevo-punto"); if (np) np.focus();
        sale(puntoQ, function () { pintarPuntos(); var n2 = $("#nuevo-punto"); if (n2 && d.paso === "puntos") n2.focus(); });
        decir("Punto quitado");
        break;
      case "parrafo":
        parrafoActual = +ds.k; pintarPaso(false);
        var tab = paso.querySelector('.pestanas-parrafo [data-k="' + parrafoActual + '"]'); if (tab) tab.focus();
        break;
      case "insertar-cita":
        f = porId(ds.id);
        if (f) insertarEn($("#pe"), A.apa.cita(f), false);
        break;
    }
  }

  paso.addEventListener("input", onInput);
  paso.addEventListener("change", onChange);
  paso.addEventListener("click", onClick);
  // Abrir un buscador o un sitio desde «Dónde buscar» también cuenta como haber usado el paso.
  paso.addEventListener("click", function (e) {
    if (d.paso === "buscar" && !d.manual.buscar && e.target.closest('a[target="_blank"]')) { d.manual.buscar = true; guardar(); }
  });
  $("#ir-paso").addEventListener("click", function () { irA(selector.value); });
  // Con el dedo o el ratón, elegir un paso ya lleva a él. Con el teclado no: las flechas cambian la opción
  // en algunos navegadores y moverían de paso sin querer; ahí se usa el botón «Ir».
  selector.addEventListener("change", function () { if (!document.documentElement.hasAttribute("data-teclado")) irA(selector.value); });

  window.addEventListener("hashchange", function () {
    var id = location.hash.slice(1);
    if (!pasoPorId(id)) return;
    // Una ficha nueva que quedó vacía no vale la pena guardarla; una con algo escrito se queda para cuando vuelvas.
    if (d.paso === "buscar" && id !== "buscar") d.manual.buscar = true;
    if (id !== d.paso && editando && editando.nuevo && !CAMPOS_FICHA.some(function (c) { return limpio(editando[c]); })) ponerFicha(null);
    d.paso = id;
    sinGuardar = !A.guardar(d);
    pintarPaso(true);
  });

  /* ---------- Copia, abrir copia y empezar de nuevo ---------- */

  $("#exportar").addEventListener("click", function () {
    var blob = new Blob([JSON.stringify(d, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "mi-articulo-adi.json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    decir("Copia descargada: mi-articulo-adi.json");
  });
  var archivo = $("#archivo");
  $("#importar").addEventListener("click", function () { archivo.click(); });
  archivo.addEventListener("change", function () {
    var f = archivo.files && archivo.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var datos;
      try { datos = JSON.parse(r.result); } catch (err) { datos = null; }
      if (!datos || typeof datos !== "object" || datos.version !== 1) { aviso.classList.add("mal"); aviso.textContent = "Ese archivo no es una copia de ADI."; return; }
      if (!window.confirm("Esto reemplaza lo que tienes ahora en el taller por la copia. ¿Seguir?")) return;
      d = A.normaliza(datos); editando = d.fichaEnCurso; parrafoActual = 0;
      guardar();
      if (location.hash.slice(1) === d.paso) pintarPaso(true); else location.hash = d.paso;
      decir("Copia abierta");
    };
    r.readAsText(f);
    archivo.value = "";
  });
  $("#reiniciar").addEventListener("click", function () {
    if (!window.confirm("¿Borrar todo tu artículo y empezar de cero? No se puede deshacer. Si quieres conservarlo, descarga antes una copia.")) return;
    A.borrar(); d = A.vacio(); editando = null; parrafoActual = 0;
    if (location.hash.slice(1) === "tipo") pintarPaso(true); else location.hash = "tipo";
    decir("Empezaste de nuevo");
  });

  $("#cerrar-dialogo").addEventListener("click", function () { dialogo.close(); });

  /* Arrastrar la hoja hacia abajo para cerrarla (solo en el móvil, donde es una hoja).
     Mientras el dedo está abajo, la hoja sigue al dedo 1:1; al soltar, se cierra si bajó más de un
     tercio o si el gesto fue rápido, y si no vuelve a su sitio con la transición de la hoja. */
  (function () {
    var cab = dialogo.querySelector(".dialogo-cab"), hoja = matchMedia("(max-width:680px)"), quieto = matchMedia("(prefers-reduced-motion: reduce)");
    var y0 = 0, dy = 0, alto = 1, marcas = [], activo = false;
    cab.addEventListener("pointerdown", function (e) {
      if (!hoja.matches || e.target.closest("button") || (e.pointerType === "mouse" && e.button !== 0) || activo) return;
      activo = true; y0 = e.clientY; dy = 0; alto = dialogo.offsetHeight || 1; marcas = [[e.timeStamp, e.clientY]];
      try { cab.setPointerCapture(e.pointerId); } catch (err) { /* puntero ya soltado */ }
      dialogo.classList.add("arrastrando");
    });
    cab.addEventListener("pointermove", function (e) {
      if (!activo) return;
      dy = e.clientY - y0;
      var mov = dy < 0 ? dy * 0.2 : dy; // hacia arriba no hay más hoja: resiste
      dialogo.style.transform = "translateY(" + mov + "px)";
      dialogo.style.setProperty("--arrastre", Math.max(0, Math.min(1, dy / alto)).toFixed(3));
      marcas.push([e.timeStamp, e.clientY]); if (marcas.length > 5) marcas.shift();
    });
    function soltar() {
      if (!activo) return;
      activo = false;
      var a = marcas[0], b = marcas[marcas.length - 1];
      var vel = b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0; // px por ms
      var cierra = dy > alto / 3 || (dy > 10 && vel > 0.5);
      dialogo.classList.remove("arrastrando");
      dialogo.style.removeProperty("--arrastre");
      // Con movimiento reducido la hoja no se desliza: se desvanece donde la soltaste, sin volver arriba primero.
      if (cierra && quieto.matches) {
        dialogo.close();
        setTimeout(function () { dialogo.style.removeProperty("transform"); }, 250);
        return;
      }
      dialogo.style.removeProperty("transform");
      if (cierra) dialogo.close();
    }
    cab.addEventListener("pointerup", soltar);
    cab.addEventListener("pointercancel", soltar);
  })();
  // Al cerrar la hoja, el foco vuelve al botón que la abrió (con Cerrar o con Escape).
  // Escape cierra la hoja al instante (teclado: sin animación).
  dialogo.addEventListener("cancel", function () { dialogo.classList.add("sin-mov"); });
  dialogo.addEventListener("close", function () {
    setTimeout(function () { dialogo.classList.remove("sin-mov"); }, 50);
    var b = paso.querySelector(".abrir-borrador"); if (b && getComputedStyle(b).display !== "none") b.focus();
  });

  /* ---------- Varias pestañas ----------
     Si el taller está abierto en otra pestaña y allí se guarda algo, esta pestaña toma esa versión
     para no pisarla después. Cada pestaña se queda en su propio paso. */
  window.addEventListener("storage", function (e) {
    if (e.key !== null && e.key !== "adi-taller") return;
    var aqui = d.paso;
    d = A.leer(); d.paso = aqui; editando = d.fichaEnCurso;
    var activo = document.activeElement;
    if (activo && paso.contains(activo) && /^(INPUT|TEXTAREA|SELECT)$/.test(activo.tagName)) { pintarVivo(); pintarRail(); return; }
    pintarPaso(false);
  });

  /* ---------- Arranque ---------- */

  var inicial = location.hash.slice(1);
  if (pasoPorId(inicial)) d.paso = inicial;
  else history.replaceState(null, "", "#" + d.paso);
  sinGuardar = !A.guardar(d);
  if (sinGuardar) { aviso.textContent = AVISO_FALLO; aviso.classList.add("mal"); }
  pintarPaso(false);
})();
