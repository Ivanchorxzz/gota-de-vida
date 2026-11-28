// ===== Gota de Vida - lógica de la app =====
const GRUPOS = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];

// A quién puede donar cada grupo (glóbulos rojos)
const PUEDE_DONAR_A = {
  "O-": GRUPOS,
  "O+": ["O+", "A+", "B+", "AB+"],
  "A-": ["A-", "A+", "AB-", "AB+"],
  "A+": ["A+", "AB+"],
  "B-": ["B-", "B+", "AB-", "AB+"],
  "B+": ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"],
};

const MITOS = [
  ["Donar sangre engorda o adelgaza.", "Falso. No altera el peso corporal."],
  ["Se puede contagiar una enfermedad al donar.", "Falso. Todo el material es estéril y descartable."],
  ["Donar debilita el cuerpo por mucho tiempo.", "Falso. El volumen se recupera en 24-48 horas."],
  ["Si tengo un tatuaje nunca podré donar.", "Falso. Solo hay que esperar 6 meses desde que te lo hiciste."],
  ["La sangre se puede fabricar.", "Falso. No existe sustituto: solo se obtiene de donantes."],
  ["Una sola donación ayuda a varias personas.", "Verdadero. Se separa en glóbulos rojos, plasma y plaquetas."],
];

// ---------- Navegación ----------
function irA(id) {
  document.querySelectorAll(".vista").forEach(v => v.classList.toggle("activa", v.id === id));
  document.querySelectorAll(".navbar button").forEach(b => b.classList.toggle("activo", b.dataset.ir === id));
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.querySelectorAll("[data-ir]").forEach(b => b.addEventListener("click", () => irA(b.dataset.ir)));

// ---------- Almacenamiento seguro ----------
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const leer = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };

// ---------- Recordatorio de donación ----------
function mostrarEstadoDonacion() {
  const datos = leer("donacion");
  const p = document.getElementById("estadoDonacion");
  if (!datos) return;
  document.getElementById("fechaDonacion").value = datos.fecha;
  document.getElementById("sexo").value = datos.sexo;
  const proxima = new Date(datos.fecha + "T00:00:00");
  proxima.setMonth(proxima.getMonth() + (datos.sexo === "H" ? 3 : 4));
  const dias = Math.ceil((proxima - new Date()) / 86400000);
  const fmt = proxima.toLocaleDateString("es-PY", { day: "numeric", month: "long", year: "numeric" });
  p.innerHTML = dias <= 0
    ? '<svg class="ico"><use href="#i-check"/></svg> <strong>¡Ya podés volver a donar!</strong> Acercate a tu banco de sangre.'
    : `Podrás volver a donar el <strong>${fmt}</strong> (faltan ${dias} días).`;
}
document.getElementById("guardarFecha").addEventListener("click", () => {
  const fecha = document.getElementById("fechaDonacion").value;
  if (!fecha) return alert("Elegí una fecha.");
  guardar("donacion", { fecha, sexo: document.getElementById("sexo").value });
  mostrarEstadoDonacion();
});

// ---------- Test de aptitud ----------
document.getElementById("formApto").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const motivos = [];
  if (f.get("q1") === "no") motivos.push("Debés tener entre 18 y 65 años.");
  if (f.get("q2") === "no") motivos.push("Necesitás pesar más de 50 kg.");
  if (f.get("q3") === "no") motivos.push("Esperá a sentirte completamente bien.");
  if (f.get("q4") === "si") motivos.push("Esperá 6 meses desde el tatuaje o piercing.");
  if (f.get("q5") === "si") motivos.push("Esperá al menos 1 mes tras recuperarte.");
  if (f.get("q6") === "si") motivos.push("No es posible durante el embarazo o la lactancia.");
  const r = document.getElementById("resultadoApto");
  r.className = "resultado " + (motivos.length ? "no" : "ok");
  r.innerHTML = motivos.length
    ? `<svg class="ico"><use href="#i-alerta"/></svg> <strong>Por ahora no podés donar:</strong><ul style='padding-left:20px;margin-top:6px'>` + motivos.map(m => `<li>${m}</li>`).join("") + "</ul>Pero podés ayudar compartiendo pedidos de sangre."
    : '<svg class="ico"><use href="#i-check"/></svg> <strong>¡Probablemente sos apto para donar!</strong><br>Acercate a un banco de sangre con tu cédula. El personal hará la evaluación final.';
  r.scrollIntoView({ behavior: "smooth" });
});

// ---------- Compatibilidad ----------
const cont = document.getElementById("grupos");
GRUPOS.forEach(g => {
  const b = document.createElement("button");
  b.className = "grupo"; b.textContent = g;
  b.addEventListener("click", () => {
    document.querySelectorAll(".grupo").forEach(x => x.classList.remove("sel"));
    b.classList.add("sel");
    const recibe = GRUPOS.filter(x => PUEDE_DONAR_A[x].includes(g));
    const chips = arr => `<div class="chips">${arr.map(x => `<span class="chip">${x}</span>`).join("")}</div>`;
    const r = document.getElementById("resultadoCompat");
    r.classList.remove("oculto");
    r.innerHTML = `<h3>Grupo ${g}</h3>
      <p class="con-ico"><svg class="ico"><use href="#i-flecha"/></svg><span>Puede <strong>donar</strong> a:</span></p>${chips(PUEDE_DONAR_A[g])}
      <p class="con-ico"><svg class="ico"><use href="#i-entrada"/></svg><span>Puede <strong>recibir</strong> de:</span></p>${chips(recibe)}
      ${g === "O-" ? '<p class="con-ico destacado"><svg class="ico"><use href="#i-estrella"/></svg><span>Sos <strong>donante universal</strong>.</span></p>' : ""}
      ${g === "AB+" ? '<p class="con-ico destacado"><svg class="ico"><use href="#i-estrella"/></svg><span>Sos <strong>receptor universal</strong>.</span></p>' : ""}`;
  });
  cont.appendChild(b);
});

// ---------- Pedido de sangre ----------
const sel = document.getElementById("grupoPedido");
["Cualquier grupo", ...GRUPOS].forEach(g => sel.add(new Option(g, g)));
document.getElementById("formPedido").addEventListener("submit", e => {
  e.preventDefault();
  const v = id => document.getElementById(id).value.trim();
  const texto =
`*SE NECESITAN DONANTES DE SANGRE - URGENTE*

Paciente: ${v("paciente")}
Grupo sanguíneo: ${v("grupoPedido")}
Lugar: ${v("hospital")}
Donantes necesarios: ${v("cantidad")}
Contacto: ${v("contacto")}

Requisitos: 18 a 65 años, más de 50 kg, buena salud y cédula de identidad.
Por favor, compartí este mensaje. Tu ayuda salva vidas.
_Generado con Gota de Vida_`;
  document.getElementById("textoPedido").textContent = texto;
  document.getElementById("btnWhatsapp").href = "https://wa.me/?text=" + encodeURIComponent(texto);
  document.getElementById("vistaPedido").classList.remove("oculto");
  document.getElementById("vistaPedido").scrollIntoView({ behavior: "smooth" });
});
document.getElementById("btnCopiar").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(document.getElementById("textoPedido").textContent); alert("Texto copiado."); }
  catch (e) { alert("No se pudo copiar. Seleccioná el texto manualmente."); }
});

// ---------- Mitos ----------
document.getElementById("listaMitos").innerHTML = MITOS.map(([m, r]) =>
  `<details class="mito"><summary><svg class="ico"><use href="#i-ayuda"/></svg>${m}</summary><p>${r}</p></details>`).join("");

// ---------- Inicio ----------
mostrarEstadoDonacion();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
