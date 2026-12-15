/* ADI: el documento final.
   Arma el artículo con lo escrito en el taller y lo deja listo para copiar, bajar para Word o imprimir.
   La versión para Word e impresión usa Times New Roman 12, doble espacio y sangría francesa en las
   referencias, como pide APA 7 para trabajos de estudiantes. */
(function () {
  "use strict";
  var A = window.ADI;
  if (!A) return;
  // Si se escribe en el taller en otra pestaña, el documento se vuelve a armar.
  window.addEventListener("storage", function (e) { if (e.key === null || e.key === "adi-taller") location.reload(); });
  var d = A.leer(), doc = A.armar(d), esc = A.esc;
  function $(s) { return document.querySelector(s); }

  var hay = !!(doc.titulo || doc.intro || doc.cuerpo.some(Boolean) || doc.cierre);
  if (!hay) { document.getElementById("vacio").classList.add("visto"); return; }

  var hoy = new Date().toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric" });
  var parrafos = [doc.intro].concat(doc.cuerpo, [doc.cierre]).filter(Boolean);

  function falta(t) { return '<p class="falta lapiz no-imprimir">' + t + "</p>"; }

  var h = doc.titulo ? "<h2>" + esc(doc.titulo) + "</h2>" : falta("Falta el título. Ponlo en el taller, sesión 5.");
  [doc.autor, doc.curso, hoy].filter(Boolean).forEach(function (x) { h += '<p class="datos-doc">' + esc(x) + "</p>"; });
  h += '<div class="mt-32"></div>';
  h += parrafos.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  if (!doc.cierre) h += falta("Falta la conclusión. Escríbela en el taller, sesión 5.");
  if (doc.referencias.length) h += '<p class="titulo-refs">Referencias</p><div class="refs">' + doc.referencias.map(function (r) { return "<p>" + r.html + "</p>"; }).join("") + "</div>";
  else h += falta("Todavía no hay referencias: aparecen cuando citas tus fuentes en los párrafos.");
  if (doc.sinCitar.length) h += falta(doc.sinCitar.length === 1 ? "Guardaste una fuente que no citas. Cítala o quítala." : "Guardaste " + doc.sinCitar.length + " fuentes que no citas. Cítalas o quítalas.");

  var art = $("#documento");
  art.innerHTML = h;
  art.hidden = false;
  $("#vacio").hidden = true;
  $("#barra-doc").hidden = false;
  $("#conteo").textContent = doc.palabras + (doc.palabras === 1 ? " palabra" : " palabras") + " sin contar título ni referencias";
  $("#bajada-doc").textContent = "Tu artículo, armado con todo lo que escribiste en el taller. Lo que falta aparece en rojo y no sale al imprimir.";
  var estado = $("#estado-doc");

  function textoPlano() {
    var t = [];
    if (doc.titulo) t.push(doc.titulo);
    [doc.autor, doc.curso, hoy].filter(Boolean).forEach(function (x) { t.push(x); });
    t.push("", parrafos.join("\n\n"));
    if (doc.referencias.length) t.push("", "Referencias", "", doc.referencias.map(function (r) { return r.plano; }).join("\n"));
    return t.join("\n");
  }

  $("#copiar").addEventListener("click", function () {
    if (!navigator.clipboard) { estado.textContent = "Tu navegador no deja copiar desde aquí. Usa «Descargar para Word»."; return; }
    navigator.clipboard.writeText(textoPlano()).then(function () {
      estado.textContent = "Texto copiado. Al pegarlo, revisa las cursivas de las referencias: el texto plano no las guarda.";
    }, function () { estado.textContent = "No se pudo copiar. Usa «Descargar para Word»."; });
  });

  $("#descargar").addEventListener("click", function () {
    var p = "font-family:'Times New Roman',serif;font-size:12pt;line-height:200%;margin:0;";
    var cuerpo = (doc.titulo ? '<p style="' + p + 'text-align:center;font-weight:bold">' + esc(doc.titulo) + "</p>" : "") +
      [doc.autor, doc.curso, hoy].filter(Boolean).map(function (x) { return '<p style="' + p + 'text-align:center">' + esc(x) + "</p>"; }).join("") +
      '<p style="' + p + '">&nbsp;</p>' +
      parrafos.map(function (x) { return '<p style="' + p + 'text-indent:1.27cm">' + esc(x) + "</p>"; }).join("") +
      (doc.referencias.length ? '<br style="page-break-before:always"><p style="' + p + 'text-align:center;font-weight:bold">Referencias</p>' +
        doc.referencias.map(function (r) { return '<p style="' + p + 'margin-left:1.27cm;text-indent:-1.27cm">' + r.html + "</p>"; }).join("") : "");
    var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>' + esc(doc.titulo || "Mi artículo") + "</title><style>@page{margin:2.54cm}</style></head><body>" + cuerpo + "</body></html>";
    var blob = new Blob(["﻿", html], { type: "application/msword" });
    var nombre = (doc.titulo || "mi-articulo").toLocaleLowerCase("es").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "mi-articulo";
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nombre + ".doc";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    estado.textContent = "Descargado: " + nombre + ".doc. Ábrelo con Word o súbelo a Google Docs.";
  });

  $("#imprimir").addEventListener("click", function () { window.print(); });
})();
