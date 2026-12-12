/* US-013 : invitation neutre à laisser un avis sur Amazon (règles Amazon : rien en échange, aucune note demandée, aucune pression). */
(function () {
  "use strict";
  var URL = "https://www.amazon.com/dp/B0HVFRX564";  // fiche du livre (Halet 12/12 : jamais review/create-review, l’appli Amazon ouvre l’accueil)
  var T = {
    en: ["Enjoying the book? A short review on Amazon helps other puzzle lovers find it.", "Open the book on Amazon to leave a review"],
    fr: ["Le livre vous plaît ? Un petit avis sur Amazon aide d’autres amateurs de jeux à le trouver.", "Ouvrir le livre sur Amazon pour laisser un avis"],
    de: ["Gefällt Ihnen das Buch? Eine kurze Rezension auf Amazon hilft anderen Rätselfans, es zu finden.", "Das Buch auf Amazon öffnen, um eine Rezension zu schreiben"],
    es: ["¿Te gusta el libro? Una breve reseña en Amazon ayuda a otros aficionados a los pasatiempos a encontrarlo.", "Abrir el libro en Amazon para dejar una reseña"],
    it: ["Ti piace il libro? Una breve recensione su Amazon aiuta altri appassionati di giochi a trovarlo.", "Apri il libro su Amazon per lasciare una recensione"]
  };
  var lang = document.documentElement.lang || "en", t = T[lang] || T.en;
  var main = document.querySelector("main"); if (!main) return;
  var discreet = document.body.getAttribute("data-page") === "dest";
  var box = document.createElement("div"); box.className = "review" + (discreet ? " small" : "");
  var p = document.createElement("p"); p.textContent = t[0];
  var a = document.createElement("a"); a.href = URL; a.rel = "noopener"; a.target = "_blank"; a.textContent = t[1];
  a.className = discreet ? "review-link" : "btn review-btn";
  box.appendChild(p); box.appendChild(a);
  var foot = main.querySelector(".foot");
  if (foot) main.insertBefore(box, foot); else main.appendChild(box);
  if (discreet) main.appendChild(box);  // pages destination : tout en bas, après les petites lignes
})();
