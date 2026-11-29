// Map-art extension: tile improvements (Interstates and major highways, railroads, ports, airports),
// military forts and restricted ground, wonders and protected land, and freight trade routes, each as a static layer
// drawn into the cached map (nothing animates; an idle map draws no frames), with a switch in the "Map" menu.
//
// Data: infrastructure.json, military.json, wonders.json and trade.json (loaded eagerly by main.js right after the
// first frame; app.loadData returns the same promise). A missing file (null) leaves its layers off and their switches
// harmless. Defaults: roads, rail, ports & airports, military and wonders on (roads, rail and hubs only from the region
// view in: see each layer's minRpx), trade routes off.
import { createModel } from "./model.js";
import { makeLayers } from "./layers.js";
import { tips } from "./tips.js";

// `data` is the file a toggle depends on: when it is absent (null), the toggle is removed again.
const TOGGLES = [
  { id: "roads", data: "infrastructure", label: "Routes", icon: "t-road", def: true, title: "Autoroutes et grands axes routiers", layers: ["roads"] },
  { id: "rail", data: "infrastructure", label: "Voies ferrées", icon: "t-rail", def: true, title: "Lignes ferroviaires principales et secondaires", layers: ["rail"] },
  { id: "hubs", data: "infrastructure", label: "Ports et aéroports", icon: "d-harbor", def: true, title: "Principaux ports et aéroports", layers: ["hubs"] },
  { id: "military", data: "military", label: "Défense", icon: "m-army", def: true, title: "Sites militaires et terrains réservés", layers: ["forts", "restricted", "plates"] },
  { id: "wonders", data: "wonders", label: "Merveilles", icon: "w-landmark", def: true, title: "Monuments historiques classés dès la première liste de 1840", layers: ["wonders", "protected", "plates"] },
  { id: "trade", data: "trade", label: "Routes commerciales", icon: "t-trade", def: false, title: "Principaux flux de marchandises", layers: ["trade"] },
];

export function install(app) {
  const model = createModel(app.w);
  const on = Object.fromEntries(TOGGLES.map((t) => [t.id, t.def]));
  const layers = makeLayers(model, on, { tips, app });
  for (const l of layers) app.registerStaticLayer(l);

  const removers = new Map();
  for (const t of TOGGLES) {
    removers.set(t.id, app.ui.addMapToggle({
      id: t.id, label: t.label, icon: t.icon, title: t.title, default: t.def,
      get: () => on[t.id],
      set: (v) => {
        on[t.id] = !!v;
        app.requestDraw();
      },
    }));
  }

  const apply = (name, data) => {
    model.setData(name, data);
    if (data == null) for (const t of TOGGLES) if (t.data === name) removers.get(t.id)?.();
    app.requestDraw();
  };
  for (const name of ["infrastructure", "military", "wonders", "trade"]) {
    if (app.data[name] !== undefined) apply(name, app.data[name]);
    else app.loadData(name).then((d) => apply(name, d), (err) => { console.warn(`map layers: ${name} failed to load`, err); apply(name, null); });
  }

  // For debugging and the gallery: the model and switches.
  app.mapArt = { model, on, layers };
}
