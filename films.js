// Scènes animées vues du guidon, dessinées sur un canvas.
// Repère en mètres : x = écart à droite de la moto, z = distance devant elle.
{
const W = 960, H = 540, F = 620, HOR = 205, EYE = 1.35;
const X = (x, z) => W / 2 + x * F / z, Y = (h, z) => HOR + (EYE - h) * F / z;
const NEAR = 1.2, FAR = 160;

function make(ctx) {
  const poly = (c, ...p) => { ctx.fillStyle = c; ctx.beginPath(); p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); };
  // Rectangle posé au sol
  const flat = (c, x1, x2, z1, z2) => { z1 = Math.max(z1, NEAR); z2 = Math.min(z2, FAR); if (z2 <= z1) return; poly(c, [X(x1, z1), Y(0, z1)], [X(x2, z1), Y(0, z1)], [X(x2, z2), Y(0, z2)], [X(x1, z2), Y(0, z2)]); };
  // Rectangle face à moi
  const face = (c, x1, x2, h1, h2, z) => { ctx.fillStyle = c; ctx.fillRect(X(x1, z), Y(h2, z), (x2 - x1) * F / z, (h2 - h1) * F / z); };
  // Volume : côté visible puis face arrière
  const box = (c, side, x1, x2, h1, h2, z, len) => {
    const z2 = z + len, s = x1 > 0 ? x1 : x2 < 0 ? x2 : null;
    if (s !== null) poly(side, [X(s, z), Y(h1, z)], [X(s, z2), Y(h1, z2)], [X(s, z2), Y(h2, z2)], [X(s, z), Y(h2, z)]);
    if (h2 < EYE) poly(side, [X(x1, z), Y(h2, z)], [X(x2, z), Y(h2, z)], [X(x2, z2), Y(h2, z2)], [X(x1, z2), Y(h2, z2)]);
    face(c, x1, x2, h1, h2, z);
  };
  const dot = (c, x, h, z, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X(x, z), Y(h, z), Math.max(r * F / z, .6), 0, 7); ctx.fill(); };
  const limb = (c, x1, h1, x2, h2, z, w) => { ctx.strokeStyle = c; ctx.lineCap = "round"; ctx.lineWidth = Math.max(w * F / z, 1); ctx.beginPath(); ctx.moveTo(X(x1, z), Y(h1, z)); ctx.lineTo(X(x2, z), Y(h2, z)); ctx.stroke(); };
  const wheel = (x, z, r) => { dot("#15181c", x, r, z, r); dot("#9aa3ad", x, r, z, r * .5); };
  return {
    flat, box, face,
    house(o, z) { box(o.c, o.s, o.x < 0 ? o.x - 6 : o.x, o.x < 0 ? o.x : o.x + 6, 0, o.h, z, 11); const s = o.x; for (let f = 0; f < 2; f++) for (let k = 0; k < 3; k++) { const a = z + 1.5 + k * 3.3, b = a + 1.5, h = 1 + f * 3; if (a > NEAR) poly("#33465c", [X(s, a), Y(h, a)], [X(s, b), Y(h, b)], [X(s, b), Y(h + 1.6, b)], [X(s, a), Y(h + 1.6, a)]); } },
    tree(o, z) { limb("#5d4430", o.x, 0, o.x, 2.6, z, .35); dot("#2f6b3a", o.x - .5, 3.9, z, 1.7); dot("#3c7f47", o.x + .5, 4.6, z, 1.5); },
    // Voiture vue de derrière, ou de face si front
    car(o, z) {
      const x = o.x, w = .88; if (z + 4 < NEAR) return; const q = Math.max(z, NEAR);
      flat("rgba(0,0,0,.28)", x - w - .1, x + w + .1, q - .2, z + 4.3);
      box(o.c, o.s, x - w, x + w, .3, .95, q, 4); box("#24303d", "#1a232d", x - w * .82, x + w * .82, .95, 1.45, q + .7, 2.2);
      face(o.c, x - w * .82, x + w * .82, 1.4, 1.48, q + .7);
      face("#111", x - w, x - w + .24, 0, .36, q); face("#111", x + w - .24, x + w, 0, .36, q);
      const l = o.front ? "#fff6cf" : o.brake ? "#ff2a1f" : "#8d1712", r = o.brake ? .15 : .1;
      dot(l, x - w + .18, .74, q, r); dot(l, x + w - .18, .74, q, r);
      if (!o.front) face("#f4f4f4", x - .26, x + .26, .5, .62, q);
      if (o.brake) face("#ff2a1f", x - .25, x + .25, 1.38, 1.43, q + .7);
      if (o.blink) dot("#ffae00", x + (o.blink < 0 ? -w + .1 : w - .1), .95, q, .14);
      if (o.door) { const a = q + 1.6, e = x - w; poly(o.s, [X(e, a + 1), Y(.35, a + 1)], [X(e - o.door, a), Y(.35, a)], [X(e - o.door, a), Y(1.4, a)], [X(e, a + 1), Y(1.4, a + 1)]); }
    },
    // Voiture vue de profil, nez vers la gauche, ou vers la droite si flip
    side(o, z) {
      const x = o.x; if (z < NEAR) return;
      ctx.save(); if (o.flip) { ctx.translate(2 * X(x + 2.1, z), 0); ctx.scale(-1, 1); }
      flat("rgba(0,0,0,.28)", x, x + 4.2, z - .2, z + 1.6);
      face(o.c, x, x + 4.2, .32, .92, z);
      poly(o.c, [X(x + .9, z), Y(.92, z)], [X(x + 1.6, z), Y(1.46, z)], [X(x + 3.3, z), Y(1.46, z)], [X(x + 4, z), Y(.92, z)]);
      poly("#2b3947", [X(x + 1.15, z), Y(.95, z)], [X(x + 1.7, z), Y(1.38, z)], [X(x + 2.3, z), Y(1.38, z)], [X(x + 2.3, z), Y(.95, z)]);
      poly("#2b3947", [X(x + 2.42, z), Y(.95, z)], [X(x + 2.42, z), Y(1.38, z)], [X(x + 3.2, z), Y(1.38, z)], [X(x + 3.7, z), Y(.95, z)]);
      dot("#fff6cf", x + .12, .7, z, .1); wheel(x + .85, z, .33); wheel(x + 3.3, z, .33); ctx.restore();
    },
    truck(o, z) {
      const x = o.x, q = Math.max(z, NEAR);
      flat("rgba(0,0,0,.3)", x - 1.35, x + 1.35, q - .3, z + 9);
      box("#e8ecef", "#bcc5cc", x - 1.25, x + 1.25, .9, 3.5, q, 9); face("#9aa4ac", x - .03, x + .03, 1, 3.4, q); face("#333", x - 1.25, x + 1.25, .7, .9, q);
      face("#111", x - 1.2, x - .6, 0, .75, q); face("#111", x + .6, x + 1.2, 0, .75, q);
      dot("#8d1712", x - 1.05, .8, q, .1); dot("#8d1712", x + 1.05, .8, q, .1); if (o.blink) dot("#ffae00", x + 1.1, 1.08, q, .17);
    },
    person(o, z) {
      if (z < NEAR) return; const x = o.x, k = o.size || 1, s = Math.sin(o.step || 0) * .22 * k;
      limb("#27344a", x, .85 * k, x + s, .05, z, .15 * k); limb("#27344a", x, .85 * k, x - s, .05, z, .15 * k);
      limb(o.c, x, 1.35 * k, x, .9 * k, z, .34 * k); limb(o.c, x - .1 * k, 1.35 * k, x - s * 1.3 - .1 * k, .9 * k, z, .1 * k); limb(o.c, x + .1 * k, 1.35 * k, x + s * 1.3 + .1 * k, .9 * k, z, .1 * k);
      dot("#d9a27c", x, 1.66 * k, z, .13 * k);
    },
    bike(o, z) {
      if (z < NEAR) return; const x = o.x, s = Math.sin(o.step) * .14;
      limb("#15181c", x, .05, x, .68, z, .07); limb("#15181c", x, .68, x, 1, z, .05);
      limb("#27344a", x - .1, .98, x - .13, .4 + s, z, .13); limb("#27344a", x + .1, .98, x + .13, .4 - s, z, .13);
      limb("#e2472f", x, 1.5, x, 1.05, z, .38); dot("#f4f4f4", x, 1.76, z, .15); dot("#ff2a1f", x, .82, z, .05);
    },
    ball(o, z) { if (z > NEAR) { flat("rgba(0,0,0,.25)", o.x - .15, o.x + .15, z - .1, z + .1); dot("#e2472f", o.x, .17 + Math.abs(Math.sin(o.x * 2)) * .35, z, .26); } },
    light(o, z) {
      if (z < NEAR) return; limb("#4b545d", o.x, 0, o.x, 3.2, z, .14); face("#15181c", o.x - .42, o.x + .42, 2, 4.3, z);
      [["red", "#ff2a1f"], ["amber", "#ffb000"], ["green", "#26d367"]].forEach(([n, c], i) => dot(o.on === n ? c : "#39424b", o.x, 3.9 - i * .74, z, .3));
    },
    bus(o, z) {
      const x = o.x, q = Math.max(z, NEAR);
      flat("rgba(0,0,0,.3)", x - 1.35, x + 1.35, q - .3, z + 11);
      box("#2c8f7b", "#1f6a5b", x - 1.25, x + 1.25, .35, 3, q, 11); face("#22303c", x - 1.05, x + 1.05, 1.5, 2.6, q);
      if (x > 1.25) for (let k = 0; k < 5; k++) { const a = z + .6 + k * 2.1, b = a + 1.7, s = x - 1.25; if (a > NEAR) poly("#22303c", [X(s, a), Y(1.5, a)], [X(s, b), Y(1.5, b)], [X(s, b), Y(2.6, b)], [X(s, a), Y(2.6, a)]); }
      face("#fff", x - .5, x + .5, 2.68, 2.92, q); face("#111", x - 1.2, x - .8, 0, .4, q); face("#111", x + .8, x + 1.2, 0, .4, q);
      dot("#8d1712", x - 1.02, .9, q, .1); dot("#8d1712", x + 1.02, .9, q, .1); if (o.blink) dot("#ffae00", x - 1.02, 1.2, q, .18);
    },
    cone(o, z) { if (z < NEAR) return; const x = o.x; poly("#ef5a1f", [X(x - .2, z), Y(0, z)], [X(x + .2, z), Y(0, z)], [X(x + .04, z), Y(.8, z)], [X(x - .04, z), Y(.8, z)]); poly("#fff", [X(x - .13, z), Y(.33, z)], [X(x + .13, z), Y(.33, z)], [X(x + .09, z), Y(.53, z)], [X(x - .09, z), Y(.53, z)]); },
    works(o, z) { if (z < NEAR) return; const x = o.x; limb("#555", x, 0, x, .8, z, .08); poly("#d0121b", [X(x - .6, z), Y(.7, z)], [X(x + .6, z), Y(.7, z)], [X(x, z), Y(1.8, z)]); poly("#f7c600", [X(x - .4, z), Y(.82, z)], [X(x + .4, z), Y(.82, z)], [X(x, z), Y(1.55, z)]); limb("#111", x, .95, x, 1.25, z, .1); },
    // Chevreuil de profil, tête vers la gauche
    deer(o, z) {
      if (z < NEAR) return; const x = o.x, s = Math.sin(o.step) * .3, c = "#a5672f";
      for (const [a, b] of [[.2, s], [.32, -s], [1.15, -s], [1.27, s]]) { limb("#7d4b20", x + a, .8, x + a + b * .4, .4, z, .09); limb("#7d4b20", x + a + b * .4, .4, x + a + b, .04, z, .06); }
      limb(c, x + .25, .95, x + 1.2, .98, z, .46); limb(c, x + .2, 1.05, x - .15, 1.6, z, .22); limb(c, x - .18, 1.66, x - .45, 1.56, z, .18); dot("#111", x - .52, 1.55, z, .05); limb(c, x - .1, 1.75, x + .06, 1.92, z, .08);
      limb("#4b2f1b", x - .16, 1.78, x - .22, 2.1, z, .04); limb("#4b2f1b", x - .2, 1.95, x - .34, 2.06, z, .04); dot("#fff", x + 1.42, 1.05, z, .11);
    },
    scooter(o, z) { if (z < NEAR) return; const x = o.x; limb("#15181c", x - .5, .14, x + .45, .14, z, .09); limb("#15181c", x - .5, .14, x - .4, 1.1, z, .06); dot("#15181c", x - .55, .12, z, .12); dot("#15181c", x + .5, .12, z, .12); limb("#27344a", x, .95, x - .05, .2, z, .16); limb("#8b3fb0", x + .02, 1.5, x, 1, z, .36); limb("#8b3fb0", x, 1.4, x - .38, 1.1, z, .1); dot("#d9a27c", x - .02, 1.8, z, .13); },
    stop(o, z) { if (z > NEAR) { limb("#7d868f", o.x, 0, o.x, 2.2, z, .07); dot("#fff", o.x, 2.4, z, .42); dot("#d0121b", o.x, 2.4, z, .38); } },
  };
}

// Décor selon le lieu. gauche et droite : bords de la chaussée.
const PLACES = {
  ville: { l: -5.25, r: 4.1, sky: ["#8fb9dc", "#e6eef4"], ground: "#a9a59c", lines: [-1.75], edge: false },
  route: { l: -5.25, r: 1.75, sky: ["#6ea8dc", "#dbeaf5"], ground: "#7f9c56", lines: [-1.75], edge: true },
  auto: { l: -4.2, r: 7.6, sky: ["#86a9c6", "#e3e9ee"], ground: "#8a9a63", lines: [0, 3.8], edge: true },
};
const C = { white: ["#eef1f3", "#c3cad0"], blue: ["#2c62a8", "#1d4579"], red: ["#b5302a", "#82211d"], grey: ["#7c8791", "#596169"], green: ["#3d6b57", "#2a4b3d"] };
const car = (x, z, c, o = {}) => ({ k: "car", x, z, c: C[c][0], s: C[c][1], ...o });
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const parked = (d, skip = []) => [18, 25, 32, 39, 46, 53, 60, 67, 74].map((z, i) => skip.includes(i) ? null : car(3.05, z - d, ["grey", "red", "white", "blue", "green"][i % 5])).filter(Boolean);

// Chaque scène : durée, lieu, vitesse en km/h selon le temps, objets selon le temps t et la distance d déjà parcourue.
// La scène se fige juste avant la décision à prendre.
const SCENES = {
  ballon: { dur: 5.4, place: "ville", v: () => 38, alt: "Rue bordée de voitures garées, un ballon surgit de la droite.", objs: (t, d) => [...parked(d, [7]), { k: "ball", z: 69 - d, x: 3.6 - 4.6 * ramp(t, 3.7, 5.5) }, t > 4.7 && { k: "person", z: 69.5 - d, x: 4.4 - 1.5 * ramp(t, 4.7, 5.5), size: .7, c: "#f0b429", step: t * 11 }] },
  croisement: { dur: 5.6, place: "ville", v: () => 45, cross: 84, alt: "À une intersection, une voiture blanche arrêtée à droite s'avance dans ma voie.", objs: (t, d) => [{ k: "stop", x: 5, z: 78 - d }, { k: "side", x: 4.6 - 2.9 * ramp(t, 3.9, 5.6), z: 84 - d, c: C.white[0] }, car(-3.5, 120 - d - t * 9, "blue", { front: true })] },
  portiere: { dur: 4.6, place: "ville", v: () => 35, off: .9, alt: "Je longe des voitures garées, une portière s'ouvre devant moi.", objs: (t, d) => parked(d).map((o, i) => i === 5 ? { ...o, c: C.red[0], s: C.red[1], door: .95 * ramp(t, 3.9, 4.5) } : o) },
  pieton: { dur: 5.6, place: "ville", v: t => 40 - 10 * ramp(t, 3, 5), zebra: 66, alt: "Un piéton à droite avance vers un passage piéton.", objs: (t, d) => [{ k: "person", z: 67.5 - d, x: 6.6 - 2.7 * ramp(t, 2, 5), c: "#b5302a", step: t < 5 ? t * 7 : 0 }, { k: "person", z: 60 - d, x: 7.2, c: "#3d6b57", step: 1 }] },
  camion: { dur: 6, place: "ville", v: t => 38 - 16 * ramp(t, 1, 5), alt: "Un camion devant moi se décale à gauche, clignotant droit allumé.", objs: (t) => [{ k: "truck", x: .1 - 1.5 * ramp(t, 2.6, 5.4), z: 19 - 7 * ramp(t, .5, 5.5), blink: t > 1.4 && t % .8 < .45 }] },
  feu: { dur: 4.4, place: "ville", v: () => 35, zebra: 76, alt: "Un feu vert passe à l'orange alors que je suis encore loin.", objs: (t, d) => [{ k: "light", x: 4.7, z: 74 - d, on: t < 3.3 ? "green" : "amber" }, car(-3.5, 88 - d, "grey", { front: true })] },
  interfile: { dur: 6, place: "auto", v: t => 45 - 8 * ramp(t, 3, 6), alt: "Je roule entre deux files de voitures. Celle de droite s'arrête, feux stop allumés.", objs: (t, d) => { const gap = 9, stop = 2.6, L = d - t * 9.5, R = d - (t < stop ? t * 9 : stop * 9 + 4 * ramp(t, stop, stop + 1)), out = []; for (let i = -1; i < 11; i++) { out.push(car(-2.05, 7 + i * gap - L, ["blue", "white", "grey", "red"][(i + 4) % 4])); out.push(car(2.05, 9 + i * gap - R, ["white", "green", "red", "grey", "blue"][(i + 5) % 5], { brake: t > stop })); out.push(car(5.7, 11 + i * gap - R, ["grey", "blue", "white"][(i + 3) % 3], { brake: t > stop })); } return out; } },
  cycliste: { dur: 5.6, place: "route", v: t => 70 - 30 * ramp(t, 2.5, 5), alt: "Je rattrape un cycliste sur une route de campagne, une voiture arrive en face.", objs: (t, d) => [{ k: "bike", x: 1, z: 76 + t * 5.5 - d, step: t * 8 }, car(-3.5, 232 - t * 20 - d, "red", { front: true })] },
  freinage: { dur: 4.6, place: "route", v: () => 72, alt: "La voiture que je suis freine, feux stop allumés, et se rapproche.", objs: (t) => [car(0, 27 - 15 * ramp(t, 2.7, 4.9), "blue", { brake: t > 2.6 })] },
  gravillons: { dur: 5, place: "route", v: t => 65 - 5 * ramp(t, 3, 5), gravel: [98, 122], alt: "Des gravillons recouvrent ma voie sur une route de campagne.", objs: () => [] },
  bus: { dur: 5.4, place: "ville", v: () => 38, alt: "Un bus arrêté à droite met son clignotant gauche et commence à partir.", objs: (t, d) => [{ k: "bus", x: 2.95 - .7 * ramp(t, 4.3, 5.4), z: 68 - d + 2 * ramp(t, 4.3, 5.4), blink: t > 2.6 && t % .8 < .45 }, car(-3.5, 130 - d - t * 9, "grey", { front: true })] },
  anglemort: { dur: 5.4, place: "auto", off: 1.9, v: () => 90, alt: "Sur une route à trois voies, une voiture à droite se décale vers ma voie.", objs: (t, d) => [car(5.7 - 2.4 * ramp(t, 3, 5.4), 11 - 3 * ramp(t, 0, 4), "blue"), car(1.9, 60 - t * 1.5, "white"), car(-2.05, 45 + t * 2, "grey")] },
  faceaface: { dur: 4.4, place: "route", v: t => 75 - 12 * ramp(t, 3, 4.4), alt: "Deux voitures arrivent en face, l'une dépasse l'autre et occupe ma voie.", objs: (t, d) => [car(-3.5, 200 - d - t * 18, "white", { front: true }), car(-3.5 + 3.3 * ramp(t, 1, 2.2), 209 - d - t * 22, "red", { front: true })] },
  lignecontinue: { dur: 5, place: "route", solid: true, v: t => 70 - 18 * ramp(t, .5, 4), alt: "Je rattrape un camion, une ligne continue sépare les deux sens.", objs: t => [{ k: "truck", x: 0, z: 34 - 19 * ramp(t, 0, 4.6) }] },
  feuvert: { dur: 4.6, place: "ville", v: () => 0, zebra: 11, alt: "Arrêté au feu rouge, je vois le feu passer au vert alors qu'un piéton traverse encore.", objs: t => [{ k: "light", x: 4.7, z: 12.9, on: t < 3.2 ? "red" : "green" }, { k: "person", x: 4.6 - 1 * t, z: 12.5, c: "#b5302a", step: t * 7 }] },
  brouillard: { dur: 5, place: "route", fog: 48, v: () => 50, alt: "Route de campagne dans un brouillard épais, les feux d'une voiture apparaissent tard.", objs: t => [car(0, 58 - 28 * ramp(t, 1, 5), "grey", { brake: t > 3.4 })] },
  nuit: { dur: 4.8, place: "route", night: true, v: () => 60, alt: "De nuit, un piéton en vêtements sombres apparaît au bord de la route dans la lumière du phare.", objs: (t, d) => [{ k: "person", x: 1.5 - .5 * ramp(t, 3.4, 4.8), z: 95 - d, c: "#2b3038", step: t * 6 }] },
  animal: { dur: 4.8, place: "route", v: t => 68 - 10 * ramp(t, 3.8, 4.8), alt: "Un chevreuil sort du bas-côté droit et traverse la route.", objs: (t, d) => [{ k: "deer", x: 6 - 5.6 * ramp(t, 2.9, 4.8), z: 98 - d, step: t * 14 }] },
  chantier: { dur: 5.2, place: "route", v: t => 55 - 20 * ramp(t, 2, 5), alt: "Des cônes ferment ma voie pour un chantier, une voiture arrive en face.", objs: (t, d) => [{ k: "works", x: 2.6, z: 52 - d }, ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ k: "cone", x: Math.max(-1.5, 1.5 - i * .75), z: 74 + i * 3 - d })), { k: "person", x: .6, z: 90 - d, c: "#ff8a00", step: 1 }, car(-3.5, 164 - d - t * 14, "blue", { front: true })] },
  bouchon: { dur: 5, place: "auto", off: 1.9, v: t => 100 - 35 * ramp(t, 2.8, 5), alt: "Sur autoroute, les voitures devant freinent et mettent leurs feux de détresse.", objs: (t, d) => { const on = t > 2.2, b = on && t % .8 < .45; return [0, 1, 2].flatMap(i => [-2.05, 1.9, 5.7].map((x, j) => car(x, 78 + i * 9 + j * 3 - 57 * ramp(t, 1.5, 5), ["white", "blue", "grey", "red"][(i + j) % 4], { brake: on, blink: b ? (j % 2 ? 1 : -1) : 0 }))); } },
  pluie: { dur: 4.8, place: "route", rain: true, v: () => 65, alt: "Sous la pluie, la voiture devant moi freine.", objs: t => [car(0, 30 - 15 * ramp(t, 2.8, 4.9), "red", { brake: t > 2.7 })] },
  deboite: { dur: 5, place: "ville", v: () => 38, alt: "Une voiture garée à droite met son clignotant et sort de sa place devant moi.", objs: (t, d) => parked(d, [7]).map((o, i) => i === 6 ? { ...o, c: C.blue[0], s: C.blue[1], x: 3.05 - 1.7 * ramp(t, 3.7, 5), blink: t > 2 && t % .8 < .45 ? -1 : 0 } : o) },
  tournegauche: { dur: 5.2, place: "ville", v: () => 42, cross: 76, alt: "À une intersection, la voiture d'en face tourne à gauche et me coupe la route.", objs: (t, d) => [t < 4.2 ? car(-3.5, 116 - d - t * 9, "red", { front: true, blink: t > 1.5 && t % .8 < .45 ? 1 : 0 }) : { k: "side", flip: true, x: -5.2 + 3.4 * ramp(t, 4.2, 5.2), z: 77 - d, c: C.red[0] }] },
  trottinette: { dur: 5, place: "ville", v: () => 38, alt: "Une personne en trottinette quitte le trottoir de droite et s'engage devant moi.", objs: (t, d) => [{ k: "scooter", x: 9 - 8 * ramp(t, 2, 5), z: 64 - d }, { k: "person", x: 6.4, z: 50 - d, c: "#3d6b57", step: 1 }] },
};

function draw(ctx, s, t) {
  const g = make(ctx), P = PLACES[s.place];
  let d = 0; for (let u = 0; u < t; u += .02) d += s.v(u) / 3.6 * Math.min(.02, t - u);
  const off = s.off || 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const sky = ctx.createLinearGradient(0, 0, 0, HOR); P.sky.forEach((c, i) => sky.addColorStop(i, c));
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, HOR + 2); ctx.fillStyle = P.ground; ctx.fillRect(0, HOR, W, H - HOR);
  if (s.place !== "ville") { ctx.fillStyle = "#7d9aa8"; ctx.beginPath(); ctx.moveTo(0, HOR); ctx.quadraticCurveTo(200, HOR - 60, 420, HOR - 8); ctx.quadraticCurveTo(700, HOR - 75, W, HOR - 14); ctx.lineTo(W, HOR); ctx.fill(); }
  // La moto est décalée de « off » mètres vers la droite : tout le reste glisse à gauche.
  const sx = x => x - off;
  g.flat("#4f555c", sx(P.l), sx(P.r), NEAR, FAR);
  if (s.place === "ville") { g.flat("#c9c5bb", sx(P.l - .25), sx(P.l), NEAR, FAR); g.flat("#c9c5bb", sx(P.r), sx(P.r + .25), NEAR, FAR); }
  if (s.cross) g.flat("#4f555c", sx(-40), sx(40), s.cross - 3.5 - d, s.cross + 4 - d);
  if (P.edge) for (const x of [P.l + .2, P.r - .2]) g.flat("#e9ecee", sx(x - .07), sx(x + .07), NEAR, FAR);
  for (const x of P.lines) for (let z = -(d % 9); z < 90; z += 9) { const a = z + d; if (s.cross && a + 3 > s.cross - 5 && a < s.cross + 5) continue; if (s.zebra && Math.abs(a - s.zebra) < 5) continue; g.flat("#e9ecee", sx(x - .07), sx(x + .07), z, z + (s.solid ? 9 : 3)); }
  if (s.zebra) for (let x = P.l + .4; x < P.r - .4; x += 1) g.flat("#f1f3f4", sx(x), sx(x + .5), s.zebra - d, s.zebra + 3 - d);
  if (s.gravel) { const [a, b] = s.gravel; g.flat("#8d8577", sx(-1.5), sx(1.75), a - d, b - d); for (let i = 0; i < 420; i++) { const r = k => { const v = Math.sin(i * k) * 43758.5; return v - Math.floor(v); }, z = a + r(12.9) * (b - a) - d, x = -1.7 + r(78.2) * 3.6; if (z > NEAR) g.flat(i % 2 ? "#d2cabb" : "#5f594e", sx(x), sx(x + .09), z, z + .14); } }
  const items = [];
  if (s.place === "ville") for (let i = Math.floor(d / 13) - 1; i < d / 13 + 9; i++) { const z = i * 13 - d, a = i * 13; if (s.cross && a + 11 > s.cross - 6 && a < s.cross + 6) continue; const n = ((i % 4) + 4) % 4; items.push({ k: "house", x: 7.6, z, h: 7 + n, c: ["#d8c3a0", "#c9b2a0", "#e0d5c0", "#b9a890"][n], s: ["#c2ad8b", "#b39c8b", "#cabfaa", "#a3937c"][n] }, { k: "house", x: -7.6, z, h: 9 - n, c: ["#c9b2a0", "#e0d5c0", "#d8c3a0", "#cfc4b4"][n], s: ["#b39c8b", "#cabfaa", "#c2ad8b", "#b8ad9e"][n] }); }
  else for (let i = Math.floor(d / 14); i < d / 14 + 10; i++) items.push({ k: "tree", x: P.r + 4 + (i * 7 % 5), z: i * 14 - d }, { k: "tree", x: P.l - 4 - (i * 5 % 6), z: i * 14 + 6 - d });
  items.push(...s.objs(t, d).filter(Boolean));
  if (s.fog) { const h = ctx.createLinearGradient(0, HOR, 0, Y(0, 9)); h.addColorStop(0, "#cfd4d6"); h.addColorStop((Y(0, s.fog) - HOR) / (Y(0, 9) - HOR), "#cfd4d6"); h.addColorStop(1, "rgba(207,212,214,.15)"); ctx.fillStyle = "#cfd4d6"; ctx.fillRect(0, 0, W, HOR); ctx.fillStyle = h; ctx.fillRect(0, HOR, W, H - HOR); }
  items.map(o => ({ ...o, x: sx(o.x) })).filter(o => o.z < FAR && o.z > (o.k === "house" ? -9 : o.k === "car" || o.k === "truck" ? -3 : NEAR)).sort((a, b) => b.z - a.z).forEach(o => { if (s.fog) ctx.globalAlpha = clamp(1.15 - o.z / s.fog, 0, 1); g[o.k](o, o.k === "house" ? Math.max(o.z, NEAR) : o.z); });
  ctx.globalAlpha = 1;
  if (s.night) { // Le faisceau éclaire une trentaine de mètres devant la moto
    const n = ctx.createRadialGradient(W / 2 + 20, 330, 30, W / 2 + 20, 330, 420); n.addColorStop(0, "rgba(6,10,22,.12)"); n.addColorStop(.3, "rgba(6,10,22,.45)"); n.addColorStop(.7, "rgba(6,10,22,.9)"); n.addColorStop(1, "rgba(6,10,22,.95)");
    ctx.fillStyle = n; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "rgba(6,10,22,.75)"; ctx.fillRect(0, 0, W, HOR - 12);
  }
  if (s.rain) { ctx.fillStyle = "rgba(60,75,92,.38)"; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = "rgba(225,235,245,.5)"; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 130; i++) { const x = i * 197.3 % W, y = (i * 311.7 + t * 1400) % (H + 40) - 40; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 30); } ctx.stroke(); }
  cockpit(ctx, Math.round(s.v(t)));
}

function cockpit(ctx, kmh) {
  const line = (w, c, ...p) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.stroke(); };
  for (const s of [-1, 1]) {
    const x = v => W / 2 + s * v;
    line(9, "#16191d", x(250), 480, x(300), 385);
    ctx.fillStyle = "#16191d"; ctx.beginPath(); ctx.ellipse(x(325), 372, 66, 34, s * -.12, 0, 7); ctx.fill();
    ctx.fillStyle = "#9db4c6"; ctx.beginPath(); ctx.ellipse(x(325), 372, 57, 26, s * -.12, 0, 7); ctx.fill();
    line(30, "#1b1f24", x(90), 500, x(230), 492, x(390), 530); line(38, "#0d0f12", x(285), 505, x(400), 535);
  }
  ctx.fillStyle = "#1b1f24"; ctx.beginPath(); ctx.moveTo(W / 2 - 130, H); ctx.quadraticCurveTo(W / 2 - 120, 425, W / 2, 420); ctx.quadraticCurveTo(W / 2 + 120, 425, W / 2 + 130, H); ctx.fill();
  ctx.fillStyle = "#dfe7ea"; ctx.fillRect(W / 2 - 75, 446, 150, 66);
  ctx.fillStyle = "#111"; ctx.textAlign = "center"; ctx.font = "800 46px Overpass,Arial,sans-serif"; ctx.fillText(kmh, W / 2 - 16, 496);
  ctx.font = "600 16px Overpass,Arial,sans-serif"; ctx.fillText("km/h", W / 2 + 46, 494);
}

// API : playFilm(canvas, nom, fin) lance la scène et renvoie une fonction d'arrêt.
window.FILMS = Object.fromEntries(Object.entries(SCENES).map(([k, s]) => [k, s.alt]));
window.drawFilm = (canvas, name, t) => { canvas.width = W; canvas.height = H; draw(canvas.getContext("2d"), SCENES[name], t ?? SCENES[name].dur); };
window.playFilm = (canvas, name, end) => {
  const s = SCENES[name], ctx = canvas.getContext("2d"); canvas.width = W; canvas.height = H;
  let id = 0, t0 = performance.now(), on = true;
  const step = now => { if (!on) return; const t = clamp((now - t0) / 1000, 0, s.dur); draw(ctx, s, t); if (t < s.dur) id = requestAnimationFrame(step); else { on = false; end?.(); } };
  draw(ctx, s, 0); id = requestAnimationFrame(step);
  return () => { on = false; cancelAnimationFrame(id); };
};
}
