// The Almanac: what every number means and exactly where it comes from.
import { resolveTables } from "../terrain.js";
import { esc } from "../format.js";
import { parseHex, luminance } from "../color.js";
import { icon, glyph } from "./icon.js";

const COVER_ICON = { forest_deciduous: "l-forest", forest_evergreen: "l-forest", forest_mixed: "l-forest", cropland: "l-farmland", pasture: "l-farmland", urban: "l-developed" };
// Glyph colour that reads on a resource medallion (dark on light faces such as nuclear yellow or silver).
const inkOn = (hex) => {
  try { return /^#[0-9a-f]{6}$/i.test(hex || "") && luminance(parseHex(hex)) > 0.4 ? "#1c1710" : "#f8f0d8"; } catch { return "#f8f0d8"; }
};
const CATEGORY = { energy: "Énergie", mineral: "Minéraux", agri: "Agriculture" };
// Page keys are stable ids (main.js and the advisors call open("Yields")); these are the labels shown.
const PAGE_LABEL = { "About this map": "À propos", Yields: "Rendements", States: "Départements", Terrain: "Relief", Lenses: "Lentilles", Resources: "Ressources", Sources: "Sources" };

export function initPedia(data) {
  const modal = document.getElementById("pedia");
  const card = modal.querySelector(".modal-card");
  const nav = document.getElementById("pedia-nav");
  const body = document.getElementById("pedia-body");
  const srcName = (id) => data.sources?.find((s) => s.id === id)?.title || id || "";
  let restoreFocus = null;

  const h2 = (ic, fb, text) => `<h2>${icon(ic, fb, { size: 24 })}<span>${esc(text)}</span></h2>`;

  const pages = {
    "About this map": () => {
      const g = data.world.grid;
      const across = g.radius * (data.world.unit_km ?? 0) * Math.sqrt(3);
      const nHex = (data.world.owner || []).filter((o) => o >= 0).length;
      const acrossTxt = across > 0 ? `${across.toFixed(0)} km de large` : "2 km de large";
      return `
      ${h2("pedia", "📖", "À propos de cette carte")}
      <p>Breizh Civ dessine la Bretagne administrative (les quatre départements) comme un jeu de stratégie. Rien n’est
      inventé : chaque case, chaque ville et chaque chiffre vient de données publiques, listées dans <i>Sources</i>.</p>
      <h4>Comment la carte est construite</h4>
      <p>La Bretagne est projetée en Lambert-93 et découpée en ${nHex ? nHex.toLocaleString("fr-FR") : "environ 7 900"} cases hexagonales
      (grille de ${g.cols}×${g.rows}), chacune ${acrossTxt}, soit environ 3,5 km². Une case est terrestre si la moitié au moins de sa surface
      est dans une commune bretonne, et elle prend la commune qui en couvre la plus grande part ; toute commune a au moins
      une case, sauf 25 petites communes enclavées. Le relief vient de la BD ALTI (IGN) et l’occupation du sol de Corine Land Cover 2018.</p>
      <p><b>Les villes</b> sont les aires d’attraction des villes (INSEE) ayant un pôle breton : 45 au total. Leurs chiffres couvrent
      toute l’aire, pas seulement la commune-centre.</p>
      <h4>Merveilles et districts</h4>
      <p>Les <b>Merveilles</b> sont les monuments bretons classés dès la première liste des monuments historiques de 1840 (base Mérimée),
      un par commune. C’est une règle d’ancienneté, pas de fréquentation. Les <b>districts</b> d’une ville sont ses secteurs de
      spécialisation, calculés à partir des emplois salariés privés URSSAF (indice de spécialisation par rapport à la Bretagne) ;
      la règle exacte est publiée avec les données.</p>
      <h4>Ce que cette version ne contient pas</h4>
      <p>Pas de PIB, pas de croissance démographique, pas de chômage ni de loyers : ces données ne sont pas dans cette première
      version. La mer porte déjà sa profondeur (bathymétrie HOMONIM du Shom, niveau moyen) ; et ses courants de marée (modèles MARS2D de l’Ifremer, vives-eaux de coefficient 95, lentille « Courants de marée »). Valeurs simulées et indicatives : pas pour la navigation.</p>
      <h4>Commandes</h4>
      <p>Glisser ou flèches / WASD pour se déplacer · molette, +/– ou double-clic pour zoomer · cliquer sur une ville ou un département pour l’ouvrir ·
      / ou ⌘K pour chercher · L pour parcourir les lentilles · R pour afficher ou masquer les ressources · ? pour tous les raccourcis · Échap pour fermer.</p>
      <p>La barre d’adresse contient toujours un lien vers ce que vous regardez (lentille, sélection et vue) ; <i>Partager</i> permet de le copier
      ou de télécharger une image.</p>
      <p class="muted">Moteur de carte : usaciv d’Andrej Karpathy (licence MIT).</p>`;
    },
    Yields: () => `
      ${h2("y-production", "⚙️", "Rendements")}
      <p>Les rendements de Civilization sont ici associés à des mesures réelles. Nourriture et Production comptent des
      <i>emplois au lieu de travail</i> (recensement INSEE 2023) ; Science et Culture comptent des étudiants et des monuments.</p>
      <table>${data.nation.yields.map((y) => `<tr><td class="ic" style="color:${esc(y.color)}">${glyph(y, 26)}</td><td><b style="color:${esc(y.color)}">${esc(y.label)}</b><br>${esc(y.description)}</td></tr>`).join("")}</table>
      <h4>Attention à l’Or</h4>
      <p>L’Or est un <b>niveau de vie médian</b> (euros par an et par unité de consommation, INSEE Filosofi 2023) : un revenu par
      personne, pas un PIB. Il ne s’additionne pas d’une ville à l’autre ; les rapports le présentent donc comme une médiane par
      territoire, jamais comme un total.</p>`,
    States: () => `
      ${h2("terrain", "🗺️", "Départements")}
      <p>Cliquez sur une case de terre sans ville pour ouvrir son département (Côtes-d’Armor, Finistère, Ille-et-Vilaine,
      Morbihan). Ses chiffres sont ceux du département (${esc(data.nation.vintage)}), et non la somme de ses villes : les zones rurales comptent aussi.</p>
      <p>Les aires d’attraction à cheval sur plusieurs départements (Rennes, par exemple) sont listées sous chacun d’eux, avec les
      chiffres de toute l’aire.</p>
      ${data.states ? "" : `<p class="muted">Cette version des données n’a pas de fichier states.json : les panneaux de département n’affichent que les noms et les villes.</p>`}`,
    Terrain: () => {
      const t = data.w?.tables || resolveTables(data.world.tables);
      const hasCover = Array.isArray(data.world.cover);
      const row = (x) => `<tr><td class="nm">${x.color ? `<span class="swatch" style="background:${esc(x.color)}"></span>` : ""}${
        COVER_ICON[x.key] ? icon(COVER_ICON[x.key], "", { size: 15 }) + " " : ""}<b>${esc(x.name)}</b></td><td>${esc(x.rule || "")}</td></tr>`;
      return `
      ${h2("terrain", "🗺️", "Relief et occupation du sol")}
      <p>Chaque case moyenne les points d’altitude de la BD ALTI (IGN) qu’elle contient. Le relief vient de l’altitude moyenne et de
      la rugosité (écart type) de ces points ; l’ombrage vient des écarts d’altitude avec les cases voisines, éclairées depuis le nord-ouest.</p>
      <h4>${icon("l-forest", "🌲", { size: 16 })} Occupation du sol</h4>
      ${hasCover
        ? `<p>La couleur de base de chaque case est son groupe d’occupation du sol dominant (Corine Land Cover 2018) : le plus
           représenté parmi les points de terre de la case. De petits symboles montrent le mélange : les arbres suivent la part de forêt,
           et champs, roseaux, buissons et touffes d’herbe signalent cultures, zones humides, landes et prairies.</p>
           <table>${t.cover.filter((x) => x.id > 0).map(row).join("")}</table>`
        : `<p class="muted">Cette version des données n’a pas encore de couche d’occupation du sol : la terre est colorée selon l’altitude.</p>`}
      <h4>Relief</h4>
      <table>${t.relief.map(row).join("")}</table>
      <h4>${icon("r-hydro", "💧", { size: 16 })} Eau</h4>
      <table>${t.water.filter((x) => x.id > 0).map(row).join("")}</table>
      <h4>Au-delà des limites</h4>
      <p class="muted">Les terres hors de Bretagne sont dessinées sous un léger voile : elles servent de contexte et ne sont pas cartographiées en détail.</p>`;
    },
    Lenses: () => `
      ${h2("layers", "▤", "Lentilles")}
      <p>Les lentilles recolorent la carte selon une seule mesure, construite à partir de données communales (${esc(data.lenses.vintage)}). Chaque case est
      échantillonnée en 7 points. Une commune qui en couvre certains est supposée couvrir cette part de la case. Les petites communes denses qu’aucun
      point ne touche sont ajoutées à la case qui contient leur centre. Le niveau de vie est moyenné sur les communes d’une case, pondéré par la population.</p>
      <p>La légende montre combien de cases tombent à chaque valeur. Survolez-la ou faites-la glisser pour n’afficher que cette plage sur la carte.</p>
      ${(data.lenses.groups || [{ id: null, name: "" }]).map((g) => {
        const ls = data.lenses.lenses.filter((l) => !g.id || l.group === g.id);
        if (!ls.length) return "";
        return `${g.name ? `<h3 class="grp">${icon(`g-${g.id}`, "", { size: 16 })} ${esc(g.name)}</h3>` : ""}${ls.map((l) => `
          <div class="lens-entry"><div class="le-ic">${glyph(l, 26)}</div><div>
          <h4>${esc(l.name)}</h4><p>${esc(l.description)}<br>
          <i class="le-ramp" style="background:linear-gradient(90deg, ${(l.ramp || []).map(esc).join(",")})"></i>
          <span class="muted">Échelle : ${l.scale === "log" ? "logarithmique" : l.scale === "linear" ? "linéaire" : esc(l.scale)}, ${l.domain[0].toLocaleString("fr-FR")}–${l.domain[1].toLocaleString("fr-FR")} ${esc(l.unit?.startsWith("people") ? "hab./km²" : l.unit)}${
            l.higher_is === "good" ? " · plus haut = mieux" : l.higher_is === "bad" ? " · plus haut = pire" : ""}${l.source ? " · " + esc(srcName(l.source)) : ""}</span></p></div></div>`).join("")}`;
      }).join("")}`,
    Resources: () => {
      const r = data.resources;
      if (!r?.types?.length) return `${h2("resources", "⛏️", "Ressources")}<p class="muted">Cette version des données n’a pas de couche de ressources.</p>`;
      const count = new Map();
      for (const it of r.items || []) count.set(it.type, (count.get(it.type) || 0) + 1);
      const cats = [...new Set(r.types.map((t) => t.category || "other"))];
      return `
      ${h2("resources", "⛏️", "Ressources")}
      <p>Les ressources marquent les principaux sites sur les cases où ils se trouvent. Seuls les sites significatifs sont affichés : le seuil de chaque type est dans sa description. Dézoomée, une case montre sa ressource la mieux classée ; zoomez pour en voir davantage. Touche <b>R</b> pour les afficher ou les masquer.</p>
      ${cats.map((c) => `<h4>${esc(CATEGORY[c] || c)}</h4><table class="res-table">
        <tr><th></th><th>Type</th><th>Ce qui compte</th><th>Sites</th></tr>
        ${r.types.filter((t) => (t.category || "other") === c).map((t) => `<tr>
          <td class="ic"><span class="res-ic" style="background:${esc(t.color || "#24384f")};color:${inkOn(t.color)}">${glyph(t, 20)}</span></td>
          <td class="nm"><b>${esc(t.name)}</b>${t.unit ? `<br><span class="muted">valeur en ${esc(t.unit)}</span>` : ""}</td>
          <td>${esc(t.description || "")}<br><span class="muted">Source : ${esc(srcName(t.source))}</span></td>
          <td class="num">${count.get(t.id) || 0}</td></tr>`).join("")}</table>`).join("")}`;
    },
    Sources: () => `
      ${h2("pedia", "📖", "Sources")}
      ${data.sources.map((s) => `
        <h4>${esc(s.title)}</h4>
        <p>${esc(s.description)}${s.used_for ? `<br><i>Utilisé pour :</i> ${esc(s.used_for)}` : ""}<br>
        <span class="muted">${esc(s.publisher)} · ${esc(s.license)}${s.vintage ? " · " + esc(s.vintage) : ""} ·
        <a href="${esc(s.homepage)}" target="_blank" rel="noopener">site web</a></span></p>
        <table>${(s.files || []).map((f) => `<tr><td><code>${esc(f.url)}</code></td><td class="muted" style="white-space:nowrap">${esc((f.retrieved || "").slice(0, 10))}<br>${((f.bytes || 0) / 1e6).toFixed(1).replace(".", ",")} Mo</td></tr>`).join("")}</table>`).join("")}`,
  };

  const show = (name) => {
    if (!pages[name]) name = "About this map";
    body.innerHTML = pages[name]();
    body.scrollTop = 0;
    nav.querySelectorAll("button").forEach((b) => {
      const on = b.dataset.page === name;
      b.classList.toggle("active", on);
      b.setAttribute("aria-current", on ? "page" : "false");
    });
  };
  nav.innerHTML = `<div class="hd">Almanach</div>` + Object.keys(pages).filter((p) => p !== "Resources" || data.resources?.types?.length).map((p) => `<button data-page="${esc(p)}">${esc(PAGE_LABEL[p] || p)}</button>`).join("");
  nav.onclick = (e) => {
    const b = e.target.closest("button[data-page]");
    if (b) show(b.dataset.page);
  };
  const close = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    if (restoreFocus && document.contains(restoreFocus)) restoreFocus.focus();
    restoreFocus = null;
  };
  modal.onclick = (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) close();
  };
  // Keep Tab inside the dialog.
  modal.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = [...card.querySelectorAll("button, a[href], [tabindex]:not([tabindex='-1'])")].filter((x) => x.offsetParent);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  return {
    open(page = "About this map") {
      if (modal.hidden) restoreFocus = document.activeElement;
      show(page);
      modal.hidden = false;
      (nav.querySelector("button.active") || card.querySelector("[data-close]"))?.focus();
    },
    close,
    get isOpen() {
      return !modal.hidden;
    },
  };
}
