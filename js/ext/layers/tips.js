// Hover tooltips for the map-art layers (HTML strings; every data value is escaped). Each says where the number comes
// from and the caveat that matters for it (FAF values are model estimates; bases have no published headcount; the
// trade arc is a drawing aid; curated landmarks are an editorial pick).
import { esc, compact, int, pct } from "../../format.js";
import { FORT_KINDS, fortKind, WONDER_KINDS } from "../../render/art/sites.js";
import { MODE_STYLE } from "../../render/art/improvements.js";

const muted = (s) => `<span class="muted">${s}</span>`;
const num = (n, d = 1) => (n == null || !Number.isFinite(n) ? "–" : compact(n));
const sign = (x) => (x > 0 ? "+" : x < 0 ? "−" : "±");

function eur(n) {
  if (n == null || !Number.isFinite(n)) return "–";
  const a = Math.abs(n);
  if (a >= 1e12) return `${(n / 1e12).toFixed(2).replace(".", ",")}\u00a0Bn€`;
  if (a >= 1e9) return `${(n / 1e9).toFixed(a >= 1e10 ? 1 : 2).replace(".", ",")}\u00a0Md€`;
  if (a >= 1e6) return `${(n / 1e6).toFixed(1).replace(".", ",")}\u00a0M€`;
  return `${int(n)}\u00a0€`;
}

const HUB_NAME = { L: "Grand aéroport", M: "Aéroport moyen", S: "Petit aéroport", N: "Aéroport secondaire" };
const PORT_TYPE = { coastal: "Port maritime", great_lakes: "Port des Grands Lacs", inland: "Port fluvial" };
const WONDER_NAME = { natural: "Merveille naturelle", university: "Grande université", landmark: "Monument historique" };
// Wonders carry a département code in `state`; show its name when world.json knows it.
const deptName = (m, code) => m.w?.raw?.states?.find((d) => d.fips === code || d.abbr === code)?.name || code || "";

export const tips = {
  port(p, m) {
    const yr = p.year ?? "";
    const lines = [
      `<b>${esc(p.name)}</b> ${muted(`${esc(PORT_TYPE[p.type] || "Port")}`)}`,
      `n° ${esc(p.rank)} en tonnage · <b>${num(p.tons)}</b> t (${esc(yr)})`,
    ];
    if (p.foreign != null || p.domestic != null) lines.push(`International ${num(p.foreign)} · national ${num(p.domestic)}`);
    if (p.imports != null || p.exports != null) lines.push(`Importations ${num(p.imports)} · exportations ${num(p.exports)}`);
    lines.push(muted("Principaux ports ; placés au centre de la zone portuaire (position approximative pour les ports fluviaux étendus)."));
    return lines.join("<br>");
  },
  airport(a) {
    const lines = [`<b>${esc(a.id)} · ${esc(a.name)}</b> ${muted(esc([a.city, a.state].filter(Boolean).join(", ")))}`];
    lines.push(a.hub ? esc(HUB_NAME[a.hub] || a.hub) : "Aéroport de fret (pas un aéroport principal de passagers)");
    if (a.enplanements != null) {
      let ch = "";
      if (a.enplanements_prev > 0) {
        const r = a.enplanements / a.enplanements_prev - 1;
        ch = ` (${sign(r)}${Math.abs(r * 100).toFixed(1).replace(".", ",")}\u00a0% par rapport à ${a.year - 1})`;
      }
      lines.push(`<b>${num(a.enplanements)}</b> passagers en ${esc(a.year)}${ch}`);
    }
    if (a.cargo_lbs != null) lines.push(`Fret débarqué ${num(a.cargo_lbs)} lb`);
    lines.push(muted("Données de trafic passagers et fret."));
    return lines.join("<br>");
  },
  fort(f, m) {
    const comp = m.data.military?.components?.find((c) => c.id === f.component);
    const name = comp?.name || FORT_KINDS[fortKind(f.component)]?.name || "Site de défense";
    const tier = { major: "Installation majeure", base: "Base", site: "Site" }[f.tier] || "";
    const status = { act: "", semi: " · semi-actif", care: " · gardiennage" }[f.status] ?? "";
    const lines = [
      `<b>${esc(f.name)}</b> ${muted(esc(f.state || ""))}`,
      `${esc(name)}${f.joint ? " · base interarmées" : ""} · ${esc(tier)}${esc(status)}`,
    ];
    if (f.area_km2 != null) lines.push(`Emprise ${int(f.area_km2)} km²`);
    lines.push(muted("Taille selon l’emprise : aucun effectif par base n’est publié."));
    return lines.join("<br>");
  },
  range(r, m) {
    const comp = m.data.military?.components?.find((c) => c.id === r.component);
    return [
      `<b>${esc(r.name)}</b> ${muted(esc(r.state || ""))}`,
      `Terrain réservé · ${esc(comp?.name || "")} · ${int(r.area_km2)} km²`,
      muted("Dessiné sur les cases qu’il couvre."),
    ].join("<br>");
  },
  wonder(x, m) {
    const k = WONDER_NAME[x.kind] || WONDER_KINDS[x.kind]?.name || "Merveille";
    const rule = m.data.wonders?.rules?.find((r) => r.id === x.rule);
    const mt = x.metrics || {};
    const lines = [`<b>${esc(x.name)}</b> ${muted(esc(deptName(m, x.state)))}`];
    if (x.kind === "university") {
      lines.push(`${esc(k)} · n° ${esc(x.rank)} en dépenses de recherche`);
      if (mt.rd_usd != null) lines.push(`R&amp;D ${eur(mt.rd_usd)} (${esc(mt.year)})${mt.federal_usd != null ? `, ${pct(mt.federal_usd / mt.rd_usd, 0)} public` : ""}`);
      if (mt.enrollment != null) lines.push(`${int(mt.enrollment)} étudiants (${esc(mt.enrollment_year)})`);
    } else if (x.curated) {
      lines.push(`${esc(k)} · choix éditorial (non classé par les données)`);
      if (mt.visits != null) lines.push(`${num(mt.visits)} visites (${esc(mt.year)})`);
      if (mt.designated) lines.push(`Monument protégé depuis ${esc(mt.designated)}`);
    } else if (x.kind === "landmark") {
      lines.push(`${esc(k)} · classé dès ${esc(mt.designated ?? "")}`);
      if (mt.protection) lines.push(`Protection : ${esc(mt.protection)}`);
      if (mt.epoque) lines.push(`Époque : ${esc(mt.epoque.replaceAll(";", ", "))}`);
      if (mt.reference) lines.push(muted(`Base Mérimée, réf. ${esc(mt.reference)}`));
    } else {
      lines.push(`${esc(k)} · n° ${esc(x.rank)} en fréquentation`);
      if (mt.visits != null) lines.push(`<b>${num(mt.visits)}</b> visites (${esc(mt.year)})`);
      if (mt.area_km2 != null) lines.push(`${int(mt.area_km2)} km²`);
    }
    if (rule?.text) lines.push(muted(esc(rule.text)));
    return lines.join("<br>");
  },
  route(rt, m) {
    const r = rt.route;
    const t = m.data.trade || {};
    const a = rt.a?.short || rt.a?.name || r.a, b = rt.b?.short || rt.b?.name || r.b;
    const modes = Object.entries(r.modes || {}).filter(([, v]) => v >= 0.05).sort((p, q) => q[1] - p[1])
      .map(([k, v]) => `${esc(MODE_STYLE[k]?.label || k)} ${Math.round(v * 100)}%`).join(" · ");
    const com = t.commodities?.[r.top_commodity];
    const lines = [
      `<b>${esc(a)} ⇄ ${esc(b)}</b> ${muted(`route commerciale n° ${esc(r.rank)}`)}`,
      `<b>${eur(r.value_musd * 1e6)}</b> de fret par an, ${num(r.tons_k * 1e3)} t (estimation ${esc(t.year ?? "")})`,
    ];
    if (modes) lines.push(modes);
    if (com) lines.push(`Principal produit : ${esc(com)}`);
    lines.push(muted("Les deux sens cumulés. Arc tracé entre les plus grandes villes de chaque zone : il ne représente pas l’itinéraire réel."));
    return lines.join("<br>");
  },
};
