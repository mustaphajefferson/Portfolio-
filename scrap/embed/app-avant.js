/* Avant le démarrage de l'app : une scène seule, avec le compte démo remis à neuf.
 * app.html?m=scrap&s=maldeojo → le scrap (écran 21) ; app.html?m=pack → le pack (écran 32). */
"use strict";
(function () {
  const q = new URLSearchParams(location.search);
  const m = q.get("m") === "pack" ? "pack" : "scrap";
  document.documentElement.classList.add("embed", "embed-" + m);
  try { reinitialiser(); } catch (e) { /* rien */ }
  if (m === "pack") {
    ETAT.ctx.collection = "concerts";
    ETAT.ctx.packOuvert = null;
    history.replaceState(null, "", location.pathname + location.search + "#/32");
  } else {
    const id = q.get("s") || "maldeojo";
    ETAT.ctx.scrap = id;
    ETAT.ctx.frais = id;   // le tampon se pose, comme juste après la capture
    history.replaceState(null, "", location.pathname + location.search + "#/21");
  }
})();
