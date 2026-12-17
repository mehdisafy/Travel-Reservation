
/* ======================================================
   CHAPITRE 1 : IMPORT DES OUTILS
   ====================================================== */
import { qs, escapeHtml, toast } from "./utils.js";

/* ======================================================
   CHAPITRE 2 : RÉCUPÉRATION DES ÉLÉMENTS HTML
   ====================================================== */
const grid = qs("grid");      // Zone où afficher les destinations
const count = qs("count");    // Texte du nombre de résultats

const q = qs("q");            // Champ recherche
const type = qs("type");      // Type de destination
const budget = qs("budget");  // Budget
const season = qs("season");  // Saison
const btnSearch = qs("btnSearch"); // Bouton filtrer

/* ======================================================
   CHAPITRE 3 : CRÉATION D’UNE CARTE DESTINATION
   ====================================================== */
function destinationCard(d) {

  /* Image (si elle existe) */
  const img = d.image
    ? `<img class="card-img" src="${escapeHtml(d.image)}" alt="${escapeHtml(d.name)}">`
    : "";

  /* On garde seulement 3 points forts */
  const highlights = Array.isArray(d.highlights)
    ? d.highlights.slice(0, 3)
    : [];

  /* Retourne le HTML de la carte */
  return `
    <article class="card">
      ${img}
      <div class="card-body">

        <div class="card-title">
          <h3>${escapeHtml(d.name)}</h3>
          <span class="badge">${escapeHtml(d.country)}</span>
        </div>

        <div class="tags">
          <span class="tag">${escapeHtml(d.type)}</span>
          <span class="tag">${escapeHtml(d.budget)}</span>
          <span class="tag">${escapeHtml(d.bestSeason)}</span>
        </div>

        <p class="card-desc">${escapeHtml(d.description)}</p>

        <div class="highlights">
          ${highlights.map(h => `<span class="mini">${escapeHtml(h)}</span>`).join("")}
        </div>

        <div class="card-actions">
          <a class="btn" href="reservations.html?to=${encodeURIComponent(d.name)}">
            Réserver
          </a>
        </div>

      </div>
    </article>
  `;
}

/* ======================================================
   CHAPITRE 4 : CHARGEMENT DES DESTINATIONS
   ====================================================== */
async function loadDestinations() {

  /* Message de chargement */
  grid.innerHTML = `<p class="muted">Chargement...</p>`;

  /* Création des paramètres de recherche */
  const params = new URLSearchParams({
    q: q.value.trim(),
    type: type.value,
    budget: budget.value,
    season: season.value
  });

  /* Appel de l’API backend */
  const res = await fetch(`/api/destinations?${params.toString()}`);
  const data = await res.json();

  /* Mise à jour du compteur */
  count.textContent = `${data.length} destination(s) trouvée(s)`;

  /* Aucun résultat */
  if (!data.length) {
    grid.innerHTML = `
      <div class="empty">
        <h3>Aucune destination trouvée</h3>
      </div>
    `;
    return;
  }

  /* Affichage des cartes */
  grid.innerHTML = data.map(destinationCard).join("");
}

/* ======================================================
   CHAPITRE 5 : BOUTON FILTRER
   ====================================================== */
btnSearch.addEventListener("click", () => {
  toast("Filtres appliqués ✅", "success");
  loadDestinations();
});

/* ======================================================
   CHAPITRE 6 : CHARGEMENT AU DÉMARRAGE
   ====================================================== */
loadDestinations();
