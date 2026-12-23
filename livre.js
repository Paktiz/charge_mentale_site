/* Le livre « Qui y pense ? » (21/12/2026) : encart avec couverture et alerte de sortie par e-mail.
   Une seule source pour toutes les pages : la page /livre/, sous le résultat, l'accueil, « Oser en parler » et l'article
   sur la façon d'en parler. Le livre est en français : rien ne s'affiche sur une page anglaise.

   Deux adresses à renseigner ci-dessous, et rien d'autre à toucher :
   - EBOOK : la page Amazon de l'ebook, dès qu'elle est en ligne. Vide : « à paraître », alerte pour toute la sortie.
     Renseignée : bouton vers Amazon, et l'alerte ne porte plus que sur le livre papier.
   - BROCHE : la page Amazon du livre papier (ISBN attendu vers le 11/01/2027). Renseignée : plus d'alerte, deux boutons.

   L'e-mail part vers l'Apps Script de l'étude (type « livre », Turnstile d'action « livre »), qui le range dans un
   classeur à part, jamais avec les réponses. Rien ne se charge chez Cloudflare avant que le champ e-mail soit touché.

   Emplacements : un conteneur vide suffit, le script le remplit.
   <div data-livre-carte="resultat"></div>  carte complète (couverture, texte, actions) ; l'attribut donne l'origine
   <div data-livre-actions="page"></div>    actions seules (boutons et alerte), pour la page /livre/ */
(function () {
  "use strict";
  const EBOOK = "https://www.amazon.fr/dp/B0HXGS1F9L";   // en vente depuis le 23/12/2026
  const BROCHE = "";
  const PRIX_EBOOK = "6,99&nbsp;€", PRIX_BROCHE = "14,90&nbsp;€";
  const ETUDE_URL = "https://script.google.com/macros/s/AKfycbyk8TDF1GhBwTm6lantMqRlig0cPWCFl3j2yC4ow_5Qknlxvd0Jmf-F_4dTEJqneFlJ/exec";
  const TURNSTILE_SITEKEY = "0x4AAAAAAE-qa9jJxGWCyc5B";
  const COUVERTURE = "/img/livre-couverture.webp?v=20261221";

  if ((document.documentElement.lang || "fr").slice(0, 2) !== "fr") return;
  const cartes = document.querySelectorAll("[data-livre-carte]"), actions = document.querySelectorAll("[data-livre-actions]");
  if (!cartes.length && !actions.length) return;

  const ga = (nom, p) => { try { if (window.__ga && window.gtag) window.gtag("event", nom, p); } catch (e) {} };
  const utm = o => "utm_source=quiypense&utm_medium=" + encodeURIComponent(o) + "&utm_campaign=livre";
  const versAmazon = (url, o) => url + (url.indexOf("?") < 0 ? "?" : "&") + utm(o);

  const style = document.createElement("style");
  style.textContent = `
  .lv-carte { display: grid; grid-template-columns: 136px 1fr; gap: 0 1.4rem; align-items: start; margin: 2rem 0; padding: 1.3rem 1.4rem; background: var(--bg-2); border-radius: 12px; }
  .lv-carte > a:first-child { grid-row: span 3; }
  .lv-carte > :not(:first-child) { grid-column: 2; }
  .lv-carte img { display: block; width: 100%; height: auto; border-radius: 3px; box-shadow: 0 6px 18px rgba(42,33,24,.18); }
  .lv-sur { margin: 0 0 .25rem; font-size: .8rem; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }
  .lv-carte h2, .lv-carte h3 { margin: 0 0 .35rem; font-family: var(--serif); font-size: 1.35rem; line-height: 1.25; }
  .lv-carte p.lv-txt { margin: 0; color: var(--muted); }
  .lv-actions { margin-top: 1rem; }
  .lv-boutons { display: flex; flex-wrap: wrap; gap: .6rem; align-items: center; }
  .lv-prix { margin: 0 0 .9rem; font-size: .95rem; }
  .lv-boutons + .lv-form { margin-top: 1rem; }
  .lv-form { margin: 0; }
  .lv-form label { display: block; font-weight: 600; margin-bottom: .4rem; }
  .lv-ligne { display: flex; flex-wrap: wrap; gap: .5rem; }
  .lv-ligne input { flex: 1 1 14rem; min-width: 0; min-height: 44px; padding: .55rem .8rem; font: inherit; color: var(--ink); background: var(--paper); border: 1.5px solid var(--border); border-radius: var(--r); }
  .lv-ligne .btn { min-height: 44px; }
  .lv-note { margin: .5rem 0 0; font-size: .85rem; color: var(--muted); }
  .lv-note a { color: inherit; }
  .lv-msg { margin: .5rem 0 0; font-size: .95rem; }
  .lv-msg:empty { display: none; }
  .lv-ok { font-weight: 600; }
  .lv-cf:empty { display: none; }
  .lv-cf { margin-top: .5rem; }
  .lv-barre { position: fixed; left: 0; right: 0; bottom: 0; z-index: 40; background: var(--paper); border-top: 1px solid var(--border); box-shadow: 0 -6px 18px rgba(42,33,24,.08); padding: .75rem 1rem calc(.75rem + env(safe-area-inset-bottom)); transform: translateY(110%); transition: transform .25s ease; }
  .lv-barre.visible { transform: none; }
  .lv-barre > div { max-width: 44rem; margin: 0 auto; }
  .lv-barre .lv-actions { margin: 0; }
  .lv-barre .lv-prix, .lv-barre .lv-boutons + .lv-form { margin: 0 0 .5rem; }
  .lv-barre .lv-form label { font-size: .95rem; margin-bottom: .35rem; }
  .lv-barre .lv-ligne { flex-wrap: nowrap; }
  .lv-barre .lv-ligne input { flex: 1 1 auto; }
  .lv-barre .lv-ligne .btn { white-space: nowrap; }
  .lv-barre .lv-note { font-size: .8rem; margin-top: .35rem; }
  @media (prefers-reduced-motion: reduce) { .lv-barre { transition: none; } }
  @media (max-width: 560px) { .lv-carte { grid-template-columns: 76px 1fr; gap: 0 1rem; padding: 1.1rem; } .lv-carte > a:first-child { grid-row: auto; } .lv-carte > .lv-tete { align-self: center; } .lv-carte > .lv-txt, .lv-carte > .lv-actions { grid-column: 1 / -1; } .lv-carte > .lv-txt { margin-top: .8rem; } }`;
  document.head.appendChild(style);

  // Turnstile : sur l'accueil, on passe par le chargeur de la page (un seul script Cloudflare) ; ailleurs, le nôtre.
  let chargeur = null;
  function avecTurnstile(fn) {
    if (window.__qypAvecTurnstile) return window.__qypAvecTurnstile(fn);
    if (window.turnstile && typeof window.turnstile.render === "function") return fn();
    if (!chargeur) {
      chargeur = [];
      window.__livreTurnstile = () => { const l = chargeur; chargeur = []; l.forEach(f => f()); };
      const sc = document.createElement("script"); sc.async = true; sc.defer = true;
      sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=__livreTurnstile&render=explicit";
      sc.onerror = () => { const l = chargeur; chargeur = []; l.forEach(f => f(new Error("chargement"))); };
      document.head.appendChild(sc);
    }
    chargeur.push(fn);
  }

  function html(origine, compact) {
    const boutons = [];
    if (EBOOK) boutons.push(`<a class="btn" href="${versAmazon(EBOOK, origine)}" target="_blank" rel="noopener" data-lv="ebook">Lire l'ebook, ${PRIX_EBOOK}</a>`);
    if (BROCHE) boutons.push(`<a class="btn${EBOOK ? " secondary" : ""}" href="${versAmazon(BROCHE, origine)}" target="_blank" rel="noopener" data-lv="broche">Le livre papier, ${PRIX_BROCHE}</a>`);
    let h = boutons.length ? `<div class="lv-boutons">${boutons.join("")}</div>` : "";
    if (EBOOK && BROCHE) return h + `<p class="lv-prix small muted">Sur Amazon.</p>`;
    const format = EBOOK ? "broche" : "tous";
    const libelle = EBOOK ? `Le livre papier (${PRIX_BROCHE}) arrive en janvier. Être prévenu de sa sortie&nbsp;:` : `Être prévenu de la sortie&nbsp;:`;
    const id = "lv-email-" + origine + (compact ? "-barre" : "");
    h += (boutons.length || compact ? "" : `<p class="lv-prix">En ebook à ${PRIX_EBOOK} dans les prochains jours, en livre papier à ${PRIX_BROCHE} en janvier.</p>`) + `
      <form class="lv-form" novalidate data-format="${format}">
        <label for="${id}">${libelle}</label>
        <div class="lv-ligne"><input type="email" id="${id}" name="email" required autocomplete="email" placeholder="votre@adresse.fr" maxlength="254"><button class="btn" type="submit">Me prévenir</button></div>
        <div class="lv-cf"></div>
        <p class="lv-msg" aria-live="polite"></p>
        <p class="lv-note">${compact ? "Un seul e-mail, à la sortie, puis votre adresse est effacée." : "Un seul e-mail, à la sortie, puis votre adresse est effacée. Elle ne part jamais avec vos réponses."} <a href="/confidentialite/">Confidentialité</a></p>
      </form>`;
    return h;
  }

  function brancher(boite, origine) {
    boite.querySelectorAll("[data-lv]").forEach(a => a.addEventListener("click", () => ga("livre_clic", { origine, format: a.dataset.lv })));
    const f = boite.querySelector(".lv-form");
    if (!f) return;
    const champ = f.querySelector("input"), bouton = f.querySelector("button"), msg = f.querySelector(".lv-msg"), cf = f.querySelector(".lv-cf");
    const o = { widget: null, jeton: null, attend: false, envoye: false };
    const prete = () => {
      if (o.widget !== null || o.jeton || !ETUDE_URL) return;
      o.widget = "en-cours";
      avecTurnstile(err => {
        if (err) { o.widget = null; if (o.attend) { o.attend = false; bouton.disabled = false; msg.textContent = "Envoi impossible pour l'instant (vérification anti-robot bloquée). Réessayez plus tard."; } return; }
        o.widget = window.turnstile.render(cf, {
          sitekey: TURNSTILE_SITEKEY, action: "livre", language: "fr", theme: "light", size: "flexible", appearance: "interaction-only",
          callback: t => { o.jeton = t; if (o.attend) { o.attend = false; envoyer(); } },
          "expired-callback": () => { o.jeton = null; },
          "error-callback": () => { if (o.attend) { o.attend = false; bouton.disabled = false; msg.textContent = "Envoi impossible pour l'instant. Réessayez plus tard."; } return true; }
        });
      });
    };
    champ.addEventListener("focus", prete);
    champ.addEventListener("input", prete);
    function envoyer() {
      const data = new URLSearchParams({
        type: "livre", email: champ.value.trim(), format: f.dataset.format, origine,
        source: new URLSearchParams(location.search).get("utm_source") || "", page: location.origin + location.pathname,
        "cf-turnstile-response": o.jeton || ""
      });
      o.envoye = true; o.jeton = null;
      if (ETUDE_URL) { try { fetch(ETUDE_URL, { method: "POST", body: data, keepalive: true, mode: "no-cors", credentials: "omit" }).catch(() => {}); } catch (e) {} }
      ga("livre_alerte", { origine, format: f.dataset.format });
      const ok = `<p class="lv-msg lv-ok" aria-live="polite">C'est noté. Vous recevrez un seul e-mail, le jour de la sortie${f.dataset.format === "broche" ? " du livre papier" : ""}.</p>`;
      document.querySelectorAll(".lv-form").forEach(x => { if (x.closest("[data-livre-actions],.lv-barre") && boite.closest("[data-livre-actions],.lv-barre")) x.innerHTML = ok; });
      f.innerHTML = ok;
      document.dispatchEvent(new Event("livre-inscrit"));
    }
    f.addEventListener("submit", e => {
      e.preventDefault();
      if (o.envoye) return;
      const v = champ.value.trim();
      if (!/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[A-Za-z]{2,24}$/.test(v)) { msg.textContent = "Vérifiez l'adresse e-mail."; champ.focus(); return; }
      msg.textContent = "";
      if (!ETUDE_URL || o.jeton) return envoyer();
      o.attend = true; bouton.disabled = true; msg.textContent = "Vérification anti-robot…"; prete();
    });
  }

  cartes.forEach(boite => {
    const origine = boite.getAttribute("data-livre-carte") || "page";
    const titre = boite.getAttribute("data-titre") || "Et maintenant, on en parle&nbsp;?";
    const niveau = boite.getAttribute("data-niveau") === "3" ? "h3" : "h2";
    const texte = boite.getAttribute("data-texte") || "Le livre de Qui y pense&nbsp;? prolonge le point que vous venez de faire&nbsp;: plus de 250 idées concrètes pour en parler sans se blesser et partager autrement, avec un plan sur 30&nbsp;jours et des phrases pour ouvrir la conversation.";
    boite.innerHTML = `<div class="lv-carte"><a href="/livre/" data-lv="page" tabindex="-1" aria-hidden="true"><img src="${COUVERTURE}" alt="" width="600" height="960" loading="lazy" decoding="async"></a>
      <div class="lv-tete"><p class="lv-sur">Le livre${EBOOK ? "" : ", à paraître"}</p><${niveau}>${titre}</${niveau}></div><p class="lv-txt">${texte} <a href="/livre/" data-lv="page">Ce qu'il y a dedans</a></p>
      <div class="lv-actions">${html(origine)}</div></div>`;
    brancher(boite, origine);
  });
  actions.forEach(boite => {
    const origine = boite.getAttribute("data-livre-actions") || "page";
    boite.innerHTML = `<div class="lv-actions">${html(origine)}</div>`;
    brancher(boite, origine);
    if (boite.hasAttribute("data-livre-collant")) barre(boite, origine);
  });

  // Page /livre/ (21/12/2026) : la saisie de l'e-mail reste à portée de main. Une barre en bas de
  // l'écran apparaît dès que le formulaire du haut est sorti de l'écran, et se retire au pied de page et après l'envoi.
  function barre(haut, origine) {
    if (!haut.querySelector(".lv-form") || !("IntersectionObserver" in window)) return;
    const b = document.createElement("div");
    b.className = "lv-barre"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Être prévenu de la sortie du livre");
    b.innerHTML = `<div><div class="lv-actions">${html(origine, true)}</div></div>`;
    document.body.appendChild(b);
    brancher(b, origine);
    const pied = document.querySelector("footer");
    let hautVu = true, piedVu = false, fini = false, fige = false;
    const maj = () => {
      const montrer = !fini && (fige || (!hautVu && haut.getBoundingClientRect().top < 0 && !piedVu));
      b.classList.toggle("visible", montrer);
      b.inert = !montrer;
    };
    // Tant que le champ de la barre a le focus ou un texte, elle reste (le clavier du téléphone fait défiler la page).
    b.addEventListener("focusin", () => { fige = true; maj(); });
    b.addEventListener("focusout", () => { setTimeout(() => { const c = b.querySelector("input"); fige = !!(c && (c === document.activeElement || c.value.trim())); maj(); }, 0); });
    new IntersectionObserver(e => { hautVu = e[0].isIntersecting; maj(); }).observe(haut);
    if (pied) new IntersectionObserver(e => { piedVu = e[0].isIntersecting; maj(); }).observe(pied);
    document.addEventListener("livre-inscrit", () => { setTimeout(() => { fini = true; fige = false; maj(); }, 2500); });
    maj();
  }
})();
