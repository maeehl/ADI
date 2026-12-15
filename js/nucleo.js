/* ADI: núcleo compartido por todas las páginas.
   - Guarda el proyecto del taller en localStorage ("adi-taller").
   - Formatea referencias y citas en APA 7 (adaptación en español: "y", "s. f.").
   - Arma el documento (título, introducción, párrafos, cierre, referencias) a partir del proyecto.
   - Abre y cierra el menú en pantallas chicas. */
(function () {
  "use strict";
  // Marca si lo último que hizo la persona fue con el teclado o con el dedo o el ratón.
  // Con teclado, el menú, la hoja y el cambio de paso se muestran al instante (ver css: html[data-teclado]).
  document.addEventListener("keydown", function (e) {
    if (e.key === "Tab" || e.key === "Enter" || e.key === " " || e.key === "Escape" || e.key.indexOf("Arrow") === 0) document.documentElement.setAttribute("data-teclado", "");
  }, true);
  document.addEventListener("pointerdown", function () { document.documentElement.removeAttribute("data-teclado"); }, true);

  var CLAVE = "adi-taller";

  var PASOS_VALIDOS = ["tipo", "tema", "recorte", "eje", "buscar", "fuentes", "puntos", "parrafos", "intro", "cierre", "titulo", "revisar"];

  function vacio() {
    return {
      version: 1, paso: "tipo",
      tipo: "", tema: "", quien: "", donde: "", cuando: "", postura: "", razon: "", eje: "",
      fuentes: [], puntos: [],
      gancho: "", contexto: "", respuesta: "", importancia: "", pendiente: "",
      titulo: "", autor: "", curso: "", manual: {},
      extMin: "", extMax: "", // las palabras que pidió el profesor (vacío si no lo dijo)
      fichaEnCurso: null // la ficha de fuente a medio llenar, para no perderla al cambiar de paso
    };
  }

  var CAMPOS_FUENTE = ["id", "tipo", "autores", "anio", "titulo", "medio", "volumen", "numero", "paginas", "editorial", "enlace", "nota"];
  var CAMPOS_PUNTO = ["id", "idea", "fuente", "evidencia", "explicacion", "conexion"];

  function texto(v, max) { return typeof v === "string" ? v.slice(0, max || 4000) : ""; }

  function normFuente(f) {
    var o = { checks: {} };
    CAMPOS_FUENTE.forEach(function (c) { o[c] = texto(f[c], 2000); });
    if (["articulo", "libro", "web"].indexOf(o.tipo) < 0) o.tipo = "web";
    if (!o.id) o.id = nuevoId();
    if (f.checks && typeof f.checks === "object") ["autor", "fecha", "respaldo"].forEach(function (c) { o.checks[c] = !!f.checks[c]; });
    return o;
  }

  function normaliza(d) {
    var v = vacio();
    if (!d || typeof d !== "object") return v;
    Object.keys(v).forEach(function (k) {
      if (k === "fuentes" || k === "puntos" || k === "manual" || k === "version" || k === "fichaEnCurso") return;
      v[k] = texto(d[k], 6000);
    });
    if (PASOS_VALIDOS.indexOf(v.paso) < 0) v.paso = "tipo";
    if (d.manual && typeof d.manual === "object") {
      Object.keys(d.manual).slice(0, 20).forEach(function (k) { v.manual[k] = !!d.manual[k]; });
    }
    if (Array.isArray(d.fuentes)) {
      v.fuentes = d.fuentes.slice(0, 40).filter(function (f) { return f && typeof f === "object"; }).map(normFuente);
    }
    if (d.fichaEnCurso && typeof d.fichaEnCurso === "object") { v.fichaEnCurso = normFuente(d.fichaEnCurso); v.fichaEnCurso.nuevo = !!d.fichaEnCurso.nuevo; }
    if (Array.isArray(d.puntos)) {
      v.puntos = d.puntos.slice(0, 6).filter(function (p) { return p && typeof p === "object"; }).map(function (p) {
        var o = {};
        CAMPOS_PUNTO.forEach(function (c) { o[c] = texto(p[c], 6000); });
        if (!o.id) o.id = nuevoId();
        o.contra = !!p.contra;
        return o;
      });
    }
    if (["opinion", "investigacion", ""].indexOf(v.tipo) < 0) v.tipo = "";
    return v;
  }

  function leer() {
    try { return normaliza(JSON.parse(localStorage.getItem(CLAVE))); } catch (e) { return vacio(); }
  }
  function guardar(d) {
    try { localStorage.setItem(CLAVE, JSON.stringify(d)); return true; } catch (e) { return false; }
  }
  function borrar() { try { localStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ } }

  function nuevoId() { return "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function limpio(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
  function palabras(s) { var t = limpio(s); return t ? t.split(" ").length : 0; }
  function cierraPunto(s) { s = limpio(s); return !s || /[.?!…:]$/.test(s) ? s : s + "."; }

  /* ---------- APA 7 ---------- */

  // Una persona por línea, escrita "Apellido, Nombre". Una línea sin coma es una organización.
  /* Autores: se aceptan uno por línea (lo recomendado) y también varios en una línea, como los copian
     de las bases de datos: "Carter, B., Rees, P., & Paradkar, M. S.", "García, Ana y López, Pedro",
     "Paruthi, S., et al." o "American Academy of Pediatrics, Council on Communications and Media".
     Si una línea no encaja en ningún formato, se deja como estaba y se avisa (avisosAutores). */
  var CONECTOR = /^(?:of|on|for|the|and|de|del|la|las|los|para|en)$/i;
  var INSTITUCION = /^(?:ministerio|organizaci[oó]n|instituto|universidad|asociaci[oó]n|academia|departamento|secretar[ií]a|fundaci[oó]n|consejo|comit[eé]|centro|sociedad|agencia|oficina|federaci[oó]n|red|grupo|american|national|world|council|committee|department|association|institute|university|society|centers?|office|agency)\b/i;
  var SUFIJO = /^(?:Jr\.?|Sr\.?|I{2,3}|IV)$/;
  var ET_AL = /,?\s*(?:et\.?\s*al\.?|y\s+otros|y\s+col\.?)\s*$/i;
  function esIniciales(t) { return /\./.test(t) && /^(?:\p{Lu}\.?(?:\s*-\s*\p{Lu}\.?)?\s*)+$/u.test(t); }
  function esNombre(t) {
    var w = t.split(/\s+/);
    return w.length <= 3 && w.every(function (x) { return /^\p{Lu}[\p{Ll}'’-]+$/u.test(x); });
  }
  function persona(apellido, nombre, sufijo) {
    var ini = limpio(nombre).replace(/\.?\s*-\s*/g, "-").split(/[\s.,]+/).filter(Boolean).map(function (q) {
      return q.split("-").filter(Boolean).map(function (r) { return r.charAt(0).toLocaleUpperCase("es") + "."; }).join("-");
    }).join(" ");
    if (sufijo) sufijo = /^[JS]r\.?$/.test(sufijo) ? sufijo.replace(/\.?$/, ".") : sufijo;
    return { org: false, apellido: limpio(apellido), iniciales: ini + (sufijo ? ", " + sufijo : "") };
  }
  // La lectura de siempre: "Apellido, Nombre" con un posible sufijo al final.
  function unaPersona(linea) {
    var i = linea.indexOf(","), nombre = limpio(linea.slice(i + 1)), sufijo = "";
    var m = nombre.match(/(?:,\s*|\s+)(Jr\.?|Sr\.?|I{2,3}|IV)$/);
    if (m) { sufijo = m[1]; nombre = limpio(nombre.slice(0, m.index)); }
    return persona(linea.slice(0, i), nombre, sufijo);
  }
  function leerLinea(linea) {
    var r = { lista: [], etAl: false, ambiguo: false };
    if (ET_AL.test(linea)) { r.etAl = true; linea = limpio(linea.replace(ET_AL, "")); }
    if (!linea) return r;
    var coma = linea.indexOf(",");
    if (coma < 0) { r.lista.push({ org: true, apellido: linea, iniciales: "" }); return r; }
    var resto = linea.slice(coma + 1);
    if (INSTITUCION.test(linea) || !/\p{Lu}\./u.test(resto) && resto.split(/\s+/).some(function (w) { return CONECTOR.test(w); })) {
      r.lista.push({ org: true, apellido: linea, iniciales: "" }); return r;
    }
    var t = linea.replace(/\s*,?\s*(?:&|\by\b|\be\b)\s+/g, ", ").split(/\s*,\s*/).filter(Boolean), k = 0, ok = true, sal = [];
    while (k < t.length) {
      var ap = t[k], no = t[k + 1];
      if (!no || /\s\p{Lu}$/u.test(ap) || !(esIniciales(no) || esNombre(no))) { ok = false; break; }
      var suf = t[k + 2] && SUFIJO.test(t[k + 2]) ? t[k + 2] : "";
      sal.push(persona(ap, no, suf)); k += suf ? 3 : 2;
    }
    if (ok && sal.length) { r.lista = sal; return r; }
    // No encaja: se lee como antes (una persona) y se avisa si parece que hay más de un autor.
    r.lista.push(unaPersona(linea));
    r.ambiguo = t.length > 2 || /\s\p{Lu}\.?$/u.test(t[0]);
    return r;
  }
  function leerAutores(texto) {
    var r = { lista: [], etAl: false, ambiguo: false };
    String(texto || "").split(/\n|;/).map(limpio).filter(Boolean).forEach(function (l) {
      var x = leerLinea(l); r.lista = r.lista.concat(x.lista); r.etAl = r.etAl || x.etAl; r.ambiguo = r.ambiguo || x.ambiguo;
    });
    r.lista = r.lista.slice(0, 25);
    return r;
  }
  function autores(f) { return leerAutores(f.autores).lista; }
  function avisosAutores(texto) { var r = leerAutores(texto); return { etAl: r.etAl, ambiguo: r.ambiguo }; }
  // Rango de páginas con raya corta: 1202–1208.
  function paginas(t) { return limpio(t).replace(/(\d)\s*[-‐‑‒—]\s*(\d)/g, "$1–$2"); }

  function autorRef(a) { return a.org || !a.iniciales ? a.apellido : a.apellido + ", " + a.iniciales; }

  function listaAutores(lista) {
    var r = lista.map(autorRef);
    if (r.length === 0) return "";
    if (r.length === 1) return r[0];
    if (r.length === 2) return r[0] + ", y " + r[1];
    if (r.length <= 20) return r.slice(0, -1).join(", ") + ", y " + r[r.length - 1];
    return r.slice(0, 19).join(", ") + ", . . . " + r[r.length - 1];
  }

  function anio(f) { var a = limpio(f.anio); return a || "s. f."; }

  function autorCita(f) {
    var l = autores(f);
    if (l.length === 0) {
      var w = limpio(f.titulo).replace(/[.?!¿¡]/g, "").split(" ").slice(0, 4);
      while (w.length > 1 && /^(a|al|de|del|el|en|la|las|los|para|por|un|una|y|o|que|con)$/i.test(w[w.length - 1])) w.pop();
      var t = w.join(" ");
      if (!t) return "Sin autor";
      return f.tipo === "articulo" ? "«" + t + "»" : t;
    }
    if (l.length === 1) return l[0].apellido;
    if (l.length === 2) return l[0].apellido + " y " + l[1].apellido;
    return l[0].apellido + " et al.";
  }

  function cita(f) { return "(" + autorCita(f) + ", " + anio(f) + ")"; }

  function enlace(f) {
    var e = limpio(f.enlace).replace(/^doi:\s*/i, "");
    var m = e.match(/^https?:\/\/(?:dx\.)?doi\.org\/(.+)$/i);
    if (m) return "https://doi.org/" + m[1];
    if (/^10\.\d{4,}\//.test(e)) return "https://doi.org/" + e;
    return e;
  }

  // Devuelve HTML seguro (todo escapado) con cursivas donde APA las pide.
  function referencia(f) {
    var l = autores(f), quien = listaAutores(l), titulo = limpio(f.titulo), medio = limpio(f.medio);
    var fecha = "(" + anio(f) + ").", url = enlace(f), partes = [];
    var tituloHtml;
    if (f.tipo === "articulo") tituloHtml = esc(cierraPunto(titulo));
    else tituloHtml = titulo ? "<i>" + esc(titulo.replace(/\.$/, "")) + "</i>" + (/[?!]$/.test(titulo) ? "" : ".") : "";

    if (quien) { partes.push(esc(cierraPunto(quien)), fecha); if (tituloHtml) partes.push(tituloHtml); }
    else { if (tituloHtml) partes.push(tituloHtml); partes.push(fecha); }

    if (f.tipo === "articulo" && medio) {
      var r = "<i>" + esc(medio);
      if (limpio(f.volumen)) r += ", " + esc(limpio(f.volumen));
      r += "</i>";
      if (limpio(f.numero)) r += "(" + esc(limpio(f.numero)) + ")";
      if (limpio(f.paginas)) r += ", " + esc(paginas(f.paginas));
      partes.push(r + ".");
    } else if (f.tipo === "libro" && limpio(f.editorial)) {
      partes.push(esc(cierraPunto(f.editorial)));
    } else if (f.tipo === "web" && medio && medio !== quien) {
      partes.push(esc(cierraPunto(medio)));
    }
    if (url) partes.push(esc(url));
    return partes.join(" ");
  }

  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function sinEtiquetas(html) { var d = document.createElement("div"); d.innerHTML = html; return d.textContent; }

  // Una fuente cuenta como citada si su autor (como aparece en la cita) y su año están en el texto.
  function citada(f, cuerpo) {
    var quien = autorCita(f).replace(/[«»]/g, "").replace(/ et al\.$/, "").split(" y ")[0];
    if (!quien) return false;
    // El apellido como palabra entera y, a poca distancia, el año: (Ruiz y Paredes, 2021) o Ruiz y Paredes (2021).
    var re = new RegExp("(^|[^\\p{L}])" + escRe(quien) + "(?![\\p{L}])[^;]{0,60}?" + escRe(anio(f)), "u");
    return re.test(cuerpo);
  }

  /* ---------- Documento ---------- */

  function unir(lista) { return lista.map(limpio).filter(Boolean).map(cierraPunto).join(" "); }

  function armar(d) {
    var intro = unir([d.gancho, d.contexto, d.eje]);
    var cuerpo = d.puntos.map(function (p) { return unir([p.idea, p.evidencia, p.explicacion, p.conexion]); });
    var cierre = unir([d.respuesta, d.importancia, d.pendiente]);
    var todo = [intro].concat(cuerpo, [cierre]).join(" ");
    var usadas = d.fuentes.filter(function (f) { return citada(f, todo); });
    var refs = usadas.map(function (f) { var h = referencia(f); return { html: h, plano: sinEtiquetas(h) }; })
      .sort(function (a, b) { return a.plano.localeCompare(b.plano, "es"); });
    return {
      titulo: limpio(d.titulo), autor: limpio(d.autor), curso: limpio(d.curso),
      intro: intro, cuerpo: cuerpo, cierre: cierre, referencias: refs,
      sinCitar: d.fuentes.filter(function (f) { return usadas.indexOf(f) < 0; }),
      palabras: palabras(todo)
    };
  }

  /* ---------- Menú y pie ---------- */

  function menu() {
    var b = document.querySelector(".menu-boton"), nav = document.querySelector(".nav");
    if (!b || !nav) return;
    function cerrar() { nav.classList.remove("abierto"); b.setAttribute("aria-expanded", "false"); }
    b.addEventListener("click", function () {
      var abre = !nav.classList.contains("abierto");
      nav.classList.toggle("abierto", abre); b.setAttribute("aria-expanded", String(abre));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("abierto")) {
        // Desde el teclado se cierra al instante: la animación solo acompaña al toque.
        nav.classList.add("sin-mov"); cerrar(); b.focus();
        requestAnimationFrame(function () { requestAnimationFrame(function () { nav.classList.remove("sin-mov"); }); });
      }
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) cerrar(); });
    // Tocar fuera del menú lo cierra, como en una app.
    document.addEventListener("pointerdown", function (e) {
      if (nav.classList.contains("abierto") && !nav.contains(e.target) && !b.contains(e.target)) cerrar();
    });
  }

  function arrancar() {
    menu();
    var y = document.getElementById("anio"); if (y) y.textContent = new Date().getFullYear();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar); else arrancar();

  window.ADI = {
    leer: leer, guardar: guardar, borrar: borrar, vacio: vacio, normaliza: normaliza, nuevoId: nuevoId,
    esc: esc, limpio: limpio, palabras: palabras, cierraPunto: cierraPunto,
    // En los avisos de lo que falta, solo la sesión donde se arregla va en lápiz rojo.
    marcaSesion: function (t) { return String(t).replace(/(\(?sesi[oó]n(?:es)? [\d y]+\)?)/, '<span class="lapiz">$1</span>'); },
    // Copia texto al portapapeles. Si el navegador no deja usar la API moderna (por ejemplo, al abrir
    // el archivo con doble clic), prueba con una selección escondida. Devuelve una promesa.
    copiar: function (texto) {
      function aMano() {
        var t = document.createElement("textarea"), ok = false;
        t.value = texto; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
        document.body.appendChild(t); t.select();
        try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
        t.remove();
        return ok ? Promise.resolve() : Promise.reject(new Error("sin copia"));
      }
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(texto).catch(aMano);
      return aMano();
    },
    apa: { autores: autores, avisosAutores: avisosAutores, referencia: referencia, cita: cita, autorCita: autorCita, anio: anio, citada: citada },
    armar: armar, sinEtiquetas: sinEtiquetas
  };
})();
