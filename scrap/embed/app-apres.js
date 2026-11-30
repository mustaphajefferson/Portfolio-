/* Après le démarrage : le portfolio peut retourner la carte (message « retourner »). */
"use strict";
window.addEventListener("message", (e) => {
  if (e.origin !== location.origin) return;
  if (e.data === "retourner") { const r = document.getElementById("retourne"); if (r) r.click(); }
});
/* Échap dans la scène ferme le pack ouvert en grand dans le portfolio */
window.addEventListener("keydown", (e) => { if (e.key === "Escape" && window.parent !== window) window.parent.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" })); });
