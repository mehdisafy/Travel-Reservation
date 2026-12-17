export function qs(id) {
  return document.getElementById(id);
}

export function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

/* ======================================================
   CHAPITRE 1 : FONCTION TOAST (NOTIFICATION)
   Cette fonction affiche un message temporaire à l’écran
   ====================================================== */
export function toast(message, type = "info") {

  /* --------------------------------------------------
     CHAPITRE 2 : CRÉATION DE L'ÉLÉMENT HTML
     On crée une <div> en mémoire (pas encore visible)
     -------------------------------------------------- */
  const box = document.createElement("div");

  /* --------------------------------------------------
     CHAPITRE 3 : AJOUT DES CLASSES CSS
     - toast          → style général
     - toast-info     → info (par défaut)
     - toast-success  → succès
     - toast-error    → erreur
     -------------------------------------------------- */
  box.className = `toast toast-${type}`;

  /* --------------------------------------------------
     CHAPITRE 4 : INSÉRER LE MESSAGE
     textContent empêche l’exécution de code HTML/JS
     (sécurité XSS)
     -------------------------------------------------- */
  box.textContent = message;

  /* --------------------------------------------------
     CHAPITRE 5 : AJOUTER LA TOAST À LA PAGE
     La notification devient visible
     -------------------------------------------------- */
  document.body.appendChild(box);

  /* --------------------------------------------------
     CHAPITRE 6 : DÉMARRER L’ANIMATION D’APPARITION
     Petit délai pour activer la transition CSS
     -------------------------------------------------- */
  setTimeout(() => box.classList.add("show"), 10);

  /* --------------------------------------------------
     CHAPITRE 7 : SUPPRIMER LA TOAST APRÈS 2.5 SECONDES
     -------------------------------------------------- */
  setTimeout(() => {

    /* ----------------------------------------------
       CHAPITRE 8 : ANIMATION DE DISPARITION
       ---------------------------------------------- */
    box.classList.remove("show");

    /* ----------------------------------------------
       CHAPITRE 9 : SUPPRESSION DÉFINITIVE DU DOM
       On attend la fin de l’animation (300 ms)
       ---------------------------------------------- */
    setTimeout(() => box.remove(), 300);

  }, 2500);
}

