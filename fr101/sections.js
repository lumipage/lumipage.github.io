// FR-101 : les sections du livre, dans l'ordre du nouveau plan (Écriture FR-101, 02/12 17 h 00).
var W_NAMES = { debout: "Les traits debout", couches: "Les traits couchés", penches: "Les traits penchés", zigzags: "Les zigzags", ronds: "Les ronds", spirales: "Les spirales", boucles: "Les boucles", ponts: "Les ponts", coupes: "Les coupes", vagues: "Les vagues" };
// Les adresses /fr101/fr/<nom>/ sont imprimées : ne jamais renommer un nom ci-dessous une fois le livre publié.
window.SECTIONS = {
  "fr": {
    "back": "Toutes les parties",
    "partsTitle": "Les parties du livre",
    "order": ["echauffement", "lettres", "pieges", "liaisons", "mots", "chiffres", "coloriage", "jeux"],
    "parts": {
      "echauffement": { "title": "Graphisme et échauffement", "hint": "Regarde le geste, puis fais-le avec ton doigt, sans lever.", "model": "fr-echauffement",
        "items": ["debout", "couches", "penches", "zigzags", "ronds", "spirales", "boucles", "ponts", "coupes", "vagues"],
        "short": function (k) { return W_NAMES[k]; }, "label": function (k) { return W_NAMES[k]; } },
      "lettres": { "title": "Les lettres", "hint": "Pars du point vert, suis les flèches.", "model": "fr",
        "items": "abcdefghijklmnopqrstuvwxyz".split(""), "pairs": true, "label": function (k) { return "Lettre " + k.toUpperCase() + " " + k; } },
      "pieges": { "title": "Les lettres pièges", "hint": "Ces deux lettres se ressemblent : regarde bien la différence.", "model": "fr",
        "items": ["b", "d", "p", "q", "m", "n", "u", "n", "e", "l", "f", "t"], "groups": true, "label": function (k) { return "Lettre " + k; } },
      "liaisons": { "title": "Les liaisons", "hint": "Les lettres s’attachent : regarde le crayon passer de l’une à l’autre.", "model": "fr-liaisons", "groups": true },
      "majuscules": { "title": "Les majuscules", "hint": "Pars du point vert, suis les flèches.", "model": "fr",
        "items": "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""), "pairs": true, "label": function (k) { return "Majuscule " + k + " et minuscule " + k.toLowerCase(); } },
      "mots": { "title": "Les mots et les phrases", "hint": "Le crayon se lève entre deux mots. Les points, les accents et les barres du t se font à la fin du mot.", "model": "fr-mots",
        "items": ["avion", "mer", "bateau", "sable", "chameau", "girafe", "igloo", "koala", "lion", "montagne", "bonnet", "ours", "rivière", "panda", "neige", "renne", "tortue", "île", "volcan", "zèbre", "Ilan et Nora", "volent en avion.", "Au revoir !", "Sur la mer,", "un dauphin saute", "près du bateau.", "Nora monte", "sur un chameau.", "Le sable est chaud.", "La girafe tend", "son long cou", "vers Ilan.", "Au pays des glaces,", "ils dorment", "dans un igloo.", "Un koala dort", "dans son arbre.", "Chut !", "Le lion rugit.", "Ilan et Nora", "rugissent aussi.", "En haut", "de la montagne,", "Nora met", "son bonnet.", "Un ours brun pêche", "dans la rivière.", "Sur la neige,", "le panda glisse", "avec Ilan.", "Le renne tire", "le traîneau", "des enfants.", "Sur la plage,", "une tortue avance", "doucement.", "Sur une île,", "Nora joue", "du ukulélé.", "Au loin,", "un volcan fume.", "Vite, au bateau !", "Dans la plaine,", "un zèbre fait", "la course avec Ilan.", "Ilan et Nora", "connaissent", "toutes les lettres."],
        "sepBefore": [20, 23, 26, 29, 32, 35, 38, 41, 45, 47, 50, 53, 56, 59, 62, 65] },
      "chiffres": { "title": "Les chiffres", "hint": "Pars du point vert, suis les flèches.", "model": "fr",
        "items": "0123456789".split(""), "label": function (k) { return "Chiffre " + k; } },
      "coloriage": { "title": "Le coloriage", "kind": "coloriage" },
      "jeux": { "title": "Le jeu du bon départ", "kind": "jeu" }
    }
  }
};
// Dessins du livre à colorier (images au trait, models/coloriage/<fichier>) : à remplir avec les dessins du nouveau livre.
window.COLORIAGES = [{"key": "enfants", "file": "enfants.svg", "label": "Ilan et Nora"}, {"key": "ilan", "file": "ilan.svg", "label": "Ilan"}, {"key": "nora", "file": "nora.svg", "label": "Nora"}, {"key": "carte", "file": "carte.svg", "label": "La carte"}, {"key": "lettre", "file": "lettre.svg", "label": "La lettre"}, {"key": "maison", "file": "maison.svg", "label": "La maison"}, {"key": "cerfvolant", "file": "cerfvolant.svg", "label": "Le cerf-volant"}, {"key": "avion", "file": "avion.svg", "label": "Avion"}, {"key": "bateau", "file": "bateau.svg", "label": "Bateau"}, {"key": "cactus", "file": "cactus.svg", "label": "Cactus"}, {"key": "dauphin", "file": "dauphin.svg", "label": "Dauphin"}, {"key": "escargot", "file": "escargot.svg", "label": "Escargot"}, {"key": "flamant", "file": "flamant.svg", "label": "Flamant"}, {"key": "gorille", "file": "gorille.svg", "label": "Gorille"}, {"key": "hibou", "file": "hibou.svg", "label": "Hibou"}, {"key": "igloo", "file": "igloo.svg", "label": "Igloo"}, {"key": "jumelles", "file": "jumelles.svg", "label": "Jumelles"}, {"key": "koala", "file": "koala.svg", "label": "Koala"}, {"key": "lion", "file": "lion.svg", "label": "Lion"}, {"key": "montagne", "file": "montagne.svg", "label": "Montagne"}, {"key": "nid", "file": "nid.svg", "label": "Nid"}, {"key": "otarie", "file": "otarie.svg", "label": "Otarie"}, {"key": "panda", "file": "panda.svg", "label": "Panda"}, {"key": "quille", "file": "quille.svg", "label": "Quille"}, {"key": "renne", "file": "renne.svg", "label": "Renne"}, {"key": "soleil", "file": "soleil.svg", "label": "Soleil"}, {"key": "tortue", "file": "tortue.svg", "label": "Tortue"}, {"key": "usine", "file": "usine.svg", "label": "Usine"}, {"key": "volcan", "file": "volcan.svg", "label": "Volcan"}, {"key": "wagon", "file": "wagon.svg", "label": "Wagon"}, {"key": "xylophone", "file": "xylophone.svg", "label": "Xylophone"}, {"key": "yourte", "file": "yourte.svg", "label": "Yourte"}, {"key": "zebre", "file": "zebre.svg", "label": "Zèbre"}, {"key": "chameau", "file": "chameau.svg", "label": "Chameau"}, {"key": "girafe", "file": "girafe.svg", "label": "Girafe"}, {"key": "ours", "file": "ours.svg", "label": "Ours"}];
// liens vers toutes les parties (pages coloriage et jeu)
window.partsNav = function (here) {
  var S = window.SECTIONS.fr, nav = document.getElementById("parts");
  S.order.forEach(function (k) { var a = document.createElement("a"); a.href = "../" + k + "/"; a.textContent = S.parts[k].title; if (k === here) a.setAttribute("aria-current", "page"); nav.appendChild(a); });
};
