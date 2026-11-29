// Terrain tables. world.json v2 ships its own `tables` (water / relief / cover); these are the fallbacks used
// when a field is missing, and the v1 `terrain` codes, which are translated into the v2 arrays.
import { parseHex } from "./color.js";

// v1 terrain codes (pipeline/build/world.py before v2). Only used to derive water/relief from old files.
export const V1_TERRAIN = [
  { id: 0, name: "Océan", water: 1 }, { id: 1, name: "Côte", water: 2 }, { id: 2, name: "Lac", water: 3 },
  { id: 3, name: "Basses terres" }, { id: 4, name: "Plaines" }, { id: 5, name: "Hautes plaines" }, { id: 6, name: "Plateau" },
  { id: 7, name: "Collines", relief: 1 }, { id: 8, name: "Montagnes", relief: 2 }, { id: 9, name: "Haute montagne", relief: 3 },
];

export const DEFAULT_TABLES = {
  water: [
    { id: 0, name: "Terre" },
    { id: 1, name: "Océan", color: "#1b4266", rule: "Eau de plus de 200 m de profondeur environ, loin des terres." },
    { id: 2, name: "Côte", color: "#2d6d97", rule: "Eau proche des terres ou de moins de 200 m de profondeur." },
    { id: 3, name: "Plan d’eau", color: "#3a80b0", rule: "Centre de la case dans un plan d’eau." },
  ],
  relief: [
    { id: 0, name: "Plat", rule: "Terrain doux." },
    { id: 1, name: "Collines", rule: "Terrain accidenté dans la case." },
    { id: 2, name: "Montagnes", rule: "Terrain très accidenté ou élevé." },
    { id: 3, name: "Sommets", rule: "Hauteurs alpines." },
  ],
  cover: [
    { id: 0, key: "none", name: "Inconnu" },
    { id: 1, key: "forest_deciduous", name: "Forêt de feuillus", color: "#4f7a35" },
    { id: 2, key: "forest_evergreen", name: "Forêt de conifères", color: "#2f5f3a" },
    { id: 3, key: "forest_mixed", name: "Forêt mixte", color: "#436d36" },
    { id: 4, key: "scrub", name: "Landes et broussailles", color: "#b8a26a" },
    { id: 5, key: "grassland", name: "Prairies naturelles", color: "#9fb35a" },
    { id: 6, key: "pasture", name: "Prairies et fourrage", color: "#a8b862" },
    { id: 7, key: "cropland", name: "Cultures", color: "#c2b65c" },
    { id: 8, key: "wetland", name: "Zones humides", color: "#4f7f68" },
    { id: 9, key: "urban", name: "Zones urbanisées", color: "#8c8780" },
    { id: 10, key: "barren", name: "Sols nus", color: "#b9ab94" },
    { id: 11, key: "ice", name: "Glace et neige", color: "#e8eef2" },
  ],
};

// Cover ids (fixed by the data contract).
export const COVER = {
  NONE: 0, DECIDUOUS: 1, EVERGREEN: 2, MIXED: 3, SCRUB: 4, GRASS: 5, PASTURE: 6, CROP: 7, WETLAND: 8, URBAN: 9,
  BARREN: 10, ICE: 11,
};

// Merge the file's tables over the defaults (by id), so a missing colour or name never breaks rendering.
export function resolveTables(tables) {
  const out = {};
  for (const key of ["water", "relief", "cover"]) {
    const byId = new Map(DEFAULT_TABLES[key].map((t) => [t.id, { ...t }]));
    for (const t of tables?.[key] || []) byId.set(t.id, { ...(byId.get(t.id) || {}), ...t });
    out[key] = [...byId.values()].sort((a, b) => a.id - b.id);
  }
  return out;
}

// Elevation colour ramp for land without land-cover data (Canada, Mexico, v1 files).
const ELEV_STOPS = [
  [-100, "#5d8a39"], [250, "#7c9744"], [700, "#a39c58"], [1400, "#b09366"], [2200, "#9a8068"], [3000, "#8c8078"],
  [3800, "#d8dde0"],
].map(([e, c]) => [e, parseHex(c)]);

export function elevColor(elev) {
  if (elev <= ELEV_STOPS[0][0]) return ELEV_STOPS[0][1];
  for (let k = 1; k < ELEV_STOPS.length; k++) {
    const [e1, c1] = ELEV_STOPS[k];
    if (elev <= e1) {
      const [e0, c0] = ELEV_STOPS[k - 1];
      const t = (elev - e0) / (e1 - e0);
      return [c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t];
    }
  }
  return ELEV_STOPS[ELEV_STOPS.length - 1][1];
}

export const OCEAN_DEEP = parseHex("#0d2a47");
export const OCEAN_DEEP_CSS = "#0d2a47";
