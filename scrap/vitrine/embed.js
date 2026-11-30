/* Les panneaux de la vitrine dans le portfolio.
 * embed.html?m=scrapbook   → le scrapbook à essayer (fonctions de vitrine.js)
 * embed.html?m=collections → la collection Concerts à finir, puis l'écran du pack de l'app
 * embed.html?m=vivante     → l'affiche vivante « Terrain vague », capturée puis réveillée
 */
"use strict";
(function () {
  const MODE = (location.search.match(/[?&]m=([a-z]+)/) || [])[1] || "scrapbook";

  /* une seule fois, quand le panneau arrive à l'écran du portfolio */
  const quandVisible = (el, fn, seuil = 0.35) => {
    let fait = false;
    const go = () => { if (!fait) { fait = true; fn(); } };
    if (!("IntersectionObserver" in window)) return go();
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); go(); } }, { threshold: seuil });
    io.observe(el);
  };

  /* ───────── Le scrapbook */
  if (MODE === "scrapbook") quandVisible($("#planche"), () => { scrapbook(); ScrollTrigger.refresh(); });

  /* ───────── Les collections : à la dernière capture, l'app prend le relais */
  if (MODE === "collections") {
    collections();
    ouvrirPack = function () {
      // dans le portfolio, le pack s'ouvre en grand par-dessus la page
      if (window.parent !== window) { try { window.parent.postMessage({ scrap: "pack" }, location.origin); return; } catch (e) { /* sinon dans le panneau */ } }
      const boite = $("#pack-app"), cadre = $("#pack-app-cadre");
      cadre.src = "../app.html?m=pack&t=" + Date.now();
      // l'écran du pack est fait pour un téléphone : on le met à l'échelle du panneau
      const ajuster = () => boite.style.setProperty("--k", Math.min(1, (innerHeight - 16) / 780, (innerWidth - 16) / 420).toFixed(3));
      ajuster(); addEventListener("resize", ajuster);
      boite.classList.add("ouvert");
      boite.setAttribute("aria-hidden", "false");
      gsap.fromTo(boite, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "power2.out" });
    };
    $("#pack-app-rejouer").addEventListener("click", () => location.reload());
  }

  /* ───────── L'affiche vivante */
  if (MODE === "vivante") {
    const scene = $("#vivante-scene"), etat = $("#viv-etat"), btn = $("#viv-capturer");
    const coins = $$(".viv-coin"), flash = $("#viv-flash"), tampon = $("#viv-tampon");
    let source = "", vivante = false, enCours = false;
    const poser = (reveil) => {
      scene.classList.remove("reveil");
      scene.innerHTML = source;
      const svg = $("svg", scene);
      if (svg) { svg.removeAttribute("width"); svg.removeAttribute("height"); svg.setAttribute("preserveAspectRatio", "xMidYMid meet"); }
      scene.classList.toggle("dort", !reveil);
      if (reveil) requestAnimationFrame(() => requestAnimationFrame(() => scene.classList.add("reveil")));
    };
    const dire = (txt, vif) => { etat.lastChild.textContent = txt; etat.classList.toggle("vivante", vif); };
    const capturer = () => {
      if (enCours || !source) return;
      enCours = true; vivante = false;
      poser(false);
      dire("Cadrage…", false);
      gsap.set(tampon, { opacity: 0 });
      coins.forEach((c) => c.classList.remove("cale"));
      gsap.timeline({ onComplete: () => { enCours = false; } })
        .set(coins, { opacity: 0, scale: 1, x: (i) => (i % 2 ? 46 : -46), y: (i) => (i < 2 ? -46 : 46) })
        .to(coins, { opacity: 1, x: 0, y: 0, duration: 0.6, ease: "power3.out", stagger: 0.05 })
        .add(() => { coins.forEach((c) => c.classList.add("cale")); dire("Affiche reconnue", false); }, "+=0.15")
        .to(coins, { scale: 0.86, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.inOut" })
        .to(flash, { opacity: 1, duration: 0.07 }, "+=0.1")
        .add(() => { poser(true); vivante = true; dire("Affiche vivante · bouge la souris, clique dessus", true); btn.textContent = "Rejouer la capture"; })
        .to(flash, { opacity: 0, duration: 0.7, ease: "power2.out" })
        .to(coins, { opacity: 0, duration: 0.3 }, "<0.1")
        .add(() => pluieEtoiles(scene, 26, "#fff", 320), "<")
        .fromTo(tampon, { opacity: 0, scale: 2.2, rotation: -30 }, { opacity: 1, scale: 1, rotation: -6, duration: 0.4, ease: "claque" }, "+=1.6");
    };
    fetch("../assets/affiches/terrain-vague.svg").then((r) => r.text()).then((t) => {
      source = t; poser(false);
      quandVisible(scene, () => setTimeout(capturer, 500), 0.5);
    }).catch(() => { scene.innerHTML = '<p class="meta" style="color:#9A9A96">Affiche indisponible</p>'; });
    btn.addEventListener("click", capturer);
    scene.addEventListener("click", () => {
      if (!vivante) return capturer();
      scene.classList.remove("secousse"); void scene.offsetWidth; scene.classList.add("secousse");
      pluieEtoiles(scene, 18, "#fff", 280);
      setTimeout(() => scene.classList.remove("secousse"), 900);
    });
    // la souris joue le rôle du téléphone qu'on penche
    const racine = document.documentElement, p = { x: 0, y: 0 };
    $(".s-viv").addEventListener("pointermove", (e) => {
      gsap.to(p, { x: (e.clientX / innerWidth - 0.5) * 2, y: (e.clientY / innerHeight - 0.5) * 2, duration: 0.6, ease: "power3",
        onUpdate: () => { racine.style.setProperty("--px", p.x.toFixed(3)); racine.style.setProperty("--py", p.y.toFixed(3)); } });
    });
  }
})();
