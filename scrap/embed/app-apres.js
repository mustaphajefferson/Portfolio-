/* Après le démarrage : le portfolio peut retourner la carte (message « retourner »). */
"use strict";
window.addEventListener("message", (e) => {
  if (e.origin !== location.origin) return;
  if (e.data === "retourner") { const r = document.getElementById("retourne"); if (r) r.click(); }
});
