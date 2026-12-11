/* US-013 : invitation neutre à laisser un avis sur Amazon (règles Amazon : rien en échange, aucune note demandée, aucune pression). */
(function () {
  "use strict";
  var URL = "https://www.amazon.com/review/create-review?asin=B0HVFRX564";
  var T = {
    en: ["Enjoying the book? A short review on Amazon helps other puzzle lovers find it.", "Leave a review on Amazon"],
    fr: ["Le livre vous plaît ? Un petit avis sur Amazon aide d’autres amateurs de jeux à le trouver.", "Laisser un avis sur Amazon"],
    de: ["Gefällt Ihnen das Buch? Eine kurze Rezension auf Amazon hilft anderen Rätselfans, es zu finden.", "Rezension auf Amazon schreiben"],
    es: ["¿Te gusta el libro? Una breve reseña en Amazon ayuda a otros aficionados a los pasatiempos a encontrarlo.", "Dejar una reseña en Amazon"],
    it: ["Ti piace il libro? Una breve recensione su Amazon aiuta altri appassionati di giochi a trovarlo.", "Lascia una recensione su Amazon"]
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
