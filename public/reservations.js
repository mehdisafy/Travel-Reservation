/* ======================================================
   CHAPITRE 1 : IMPORT DES OUTILS
   ====================================================== */
import { qs, escapeHtml, toast } from "./utils.js";

/* ======================================================
   CHAPITRE 2 : RÉCUPÉRATION DES ÉLÉMENTS HTML
   ====================================================== */
const form = qs("form");
const list = qs("list");
const refresh = qs("refresh");

const fullName = qs("fullName");
const email = qs("email");
const transportType = qs("transportType");
const from = qs("from");
const to = qs("to");
const date = qs("date");
const passengers = qs("passengers");

/* ======================================================
   CHAPITRE 3 : REMPLISSAGE AUTOMATIQUE VIA L’URL
   ====================================================== */
function applyQueryParams() {
  const params = new URLSearchParams(location.search);
  if (params.get("to")) to.value = params.get("to");
  if (params.get("transport")) transportType.value = params.get("transport");
}

/* ======================================================
   CHAPITRE 4 : FORMATAGE DU TRANSPORT
   ====================================================== */
function prettyTransport(t) {
  if (t === "bus") return "Bus";
  if (t === "train") return "Train";
  if (t === "plane") return "Avion";
  return t;
}

/* ======================================================
   CHAPITRE 5 : CHARGEMENT DES RÉSERVATIONS
   ====================================================== */
async function loadReservations() {

  list.innerHTML = `<p class="muted">Chargement...</p>`;

  const res = await fetch("/api/reservations");
  const data = await res.json();

  if (!data.length) {
    list.innerHTML = `<p>Aucune réservation</p>`;
    return;
  }

  list.innerHTML = data.map(r => `
    <div class="item">
      <strong>${escapeHtml(r.to)}</strong>
      <span>${prettyTransport(r.transportType)}</span>
      <button data-id="${r.id}" class="btn btn-danger">Annuler</button>
    </div>
  `).join("");

  document.querySelectorAll("[data-id]").forEach(btn => {
    btn.addEventListener("click", () => cancelReservation(btn.dataset.id));
  });
}

/* ======================================================
   CHAPITRE 6 : CRÉATION D’UNE RÉSERVATION
   ====================================================== */
async function createReservation(payload) {
  const res = await fetch("/api/reservations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
}

/* ======================================================
   CHAPITRE 7 : ANNULATION D’UNE RÉSERVATION
   ====================================================== */
async function cancelReservation(id) {
  await fetch(`/api/reservations/${id}`, { method: "DELETE" });
  toast("Réservation annulée", "success");
  loadReservations();
}

/* ======================================================
   CHAPITRE 8 : ENVOI DU FORMULAIRE
   ====================================================== */
form.addEventListener("submit", async e => {  // cALLBACk
  e.preventDefault();

  const payload = {
    fullName: fullName.value,
    email: email.value,
    transportType: transportType.value,
    from: from.value,
    to: to.value,
    date: date.value,
    passengers: passengers.value
  };

  await createReservation(payload);
  toast("Réservation confirmée", "success");
  form.reset();
  loadReservations();
});

/* ======================================================
   CHAPITRE 9 : BOUTON RAFRAÎCHIR
   ====================================================== */
refresh.addEventListener("click", loadReservations);

/* ======================================================
   CHAPITRE 10 : AU CHARGEMENT DE LA PAGE
   ====================================================== */
applyQueryParams();
loadReservations();
