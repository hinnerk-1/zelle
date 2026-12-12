// Räumliches Zellmodell (three.js): untere Hälfte einer Zelle, waagerecht
// aufgeschnitten wie ein Präparat. Alles oberhalb der Schnittebene ist weg,
// geschnittene Bestandteile zeigen ihr Inneres.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const CUT = 0;
const reduziert = matchMedia("(prefers-reduced-motion: reduce)");
const lerp = (a, b, t) => a + (b - a) * t;
const glatt = (t) => t * t * (3 - 2 * t);

// Färbung wie im Präparat: Eosin (rosa), Methylenblau, Hämatoxylin (violett)
const F = {
  membran: 0xd9789a, membranRand: 0xc04a76, plasma: 0xe9a9bf, schale: 0xf0c9d6,
  wand: 0xcfcb98, wandRand: 0xa7a463,
  kern: 0x8a66b8, kernInnen: 0x6a4c9a, kernRand: 0xc6a8e6, nucleolus: 0x3b2763, chromatin: 0x4a3378,
  mito: 0xdc7a62, mitoInnen: 0xf4c3aa, cristae: 0xb04a46,
  chloro: 0x5f9c49, chloroInnen: 0xb7d88c, grana: 0x2d6a32,
  vakuole: 0x8cb9dc, vakuoleInnen: 0xc3dcef, tonoplast: 0x4f80b9,
  er: 0x4f76c2, golgi: 0xc46aa3, blaeschen: 0xdc93c0,
  ribo: 0x2c3c7c, lyso: 0xb45a8c, lysoInnen: 0x6e2f58,
  blass: 0xf3e7eb
};

// Form der Zellhülle: Superellipsoid. n = 2 rundlich (Tier), n groß kastig (Pflanze)
const FORM = {
  animal: { a: 2.3, b: 0.95, c: 1.62, n: 2.3, w: 1 },
  plant: { a: 2.55, b: 1.0, c: 1.6, n: 5.5, w: 0.2 }
};
function welle(x, y, z) { return 0.045 * Math.sin(3.1 * x + 1.3) * Math.cos(2.3 * z - 0.4) + 0.025 * Math.sin(4.7 * z + 2 * y); }
function radius(dx, dy, dz, f) {
  const k = Math.abs(dx / f.a) ** f.n + Math.abs(dy / f.b) ** f.n + Math.abs(dz / f.c) ** f.n;
  return k ** (-1 / f.n) * (1 + f.w * welle(dx, dy, dz));
}

// Lage der Bestandteile je Zellart: [x, y, z, Drehung um y, Größe]
const LAGE = {
  nucleus: { animal: [-0.15, -0.12, 0.05, 0, 1], plant: [-1.3, -0.12, -0.5, 0, 0.82] },
  golgi: { animal: [1.05, -0.06, -0.55, 2.4, 1], plant: [-1.75, -0.06, 0.85, 0.9, 0.85] },
  vacuole: { animal: [0.45, -0.18, 0.05, 0, 0], plant: [0.55, -0.18, 0.05, 0, 1] },
  m1: { animal: [1.45, -0.04, 0.6, 0.5, 1], plant: [2.2, -0.04, -0.75, 1.2, 1] },
  m2: { animal: [-1.5, -0.04, -0.55, -0.7, 1], plant: [-0.35, -0.04, -1.22, 0.05, 1] },
  m3: { animal: [0.55, -0.04, 1.08, 1.35, 1], plant: [2.05, -0.04, 1.05, -0.2, 1] },
  m4: { animal: [-1.25, -0.04, 0.95, 0.25, 1], plant: [-2.15, -0.04, -0.2, 1.5, 0.9] },
  c1: { animal: [0.6, -0.02, -1.22, 0, 0], plant: [0.55, -0.02, -1.2, 0.05, 1] },
  c2: { animal: [1.6, -0.02, -1.1, 0, 0], plant: [1.5, -0.02, -1.15, -0.1, 1] },
  c3: { animal: [2.0, -0.02, 0.0, 1.5, 0], plant: [2.15, -0.02, 0.15, 1.57, 1] },
  c4: { animal: [1.2, -0.02, 1.2, 0, 0], plant: [1.2, -0.02, 1.2, -0.1, 1] },
  c5: { animal: [0.25, -0.02, 1.25, 0, 0], plant: [0.25, -0.02, 1.25, 0.08, 1] },
  c6: { animal: [-0.75, -0.02, 1.15, 0, 0], plant: [-0.75, -0.02, 1.2, -0.12, 1] },
  l1: { animal: [1.75, -0.08, -0.25, 0, 1], plant: [1.5, -0.08, -0.25, 0, 0] },
  l2: { animal: [-0.85, -0.1, -1.05, 0, 1], plant: [-0.85, -0.1, -1.05, 0, 0] },
  l3: { animal: [0.3, -0.1, -1.15, 0, 1], plant: [0.3, -0.1, -1.15, 0, 0] },
  l4: { animal: [-1.85, -0.09, 0.3, 0, 1], plant: [-1.85, -0.09, 0.3, 0, 0] }
};

export function baueModell(host, { onPick, onReady, namen = {}, etikett, fuehrung }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    return null;
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.localClippingEnabled = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);
  host.append(renderer.domElement);
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.fog = new THREE.Fog(0xf1e6ea, 11, 22);

  scene.add(new THREE.HemisphereLight(0xfff6f8, 0xc9b3c6, 0.9));
  const sonne = new THREE.DirectionalLight(0xffffff, 1.6);
  sonne.position.set(-3, 8, 4);
  scene.add(sonne);
  const gegen = new THREE.DirectionalLight(0xdfe8ff, 0.5);
  gegen.position.set(4, 3, -5);
  scene.add(gegen);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const ziel = new THREE.Vector3(0, -0.25, 0);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(ziel);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minPolarAngle = 0.3;
  controls.maxPolarAngle = 1.12;
  controls.minAzimuthAngle = -0.75;
  controls.maxAzimuthAngle = 0.75;
  controls.rotateSpeed = 0.6;
  controls.enableZoom = false;
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: null };

  const schnitt = new THREE.Plane(new THREE.Vector3(0, -1, 0), CUT);
  const clip = [schnitt];

  // Alle Materialien eines Bestandteils merken, um sie hervorzuheben
  const teilMats = {};
  const pickbar = [];
  function mat(teil, farbe, opt = {}) {
    const m = new THREE.MeshPhysicalMaterial({
      color: farbe, roughness: 0.48, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.45,
      sheen: 0.3, sheenColor: new THREE.Color(0xffffff), envMapIntensity: 0.6, clippingPlanes: clip, ...opt
    });
    m.userData.basis = new THREE.Color(farbe);
    m.userData.deckkraft = m.opacity;
    (teilMats[teil] ||= []).push(m);
    return m;
  }
  function netz(teil, geo, m, ziel) {
    const n = new THREE.Mesh(geo, m);
    n.userData.teil = teil;
    pickbar.push(n);
    ziel.add(n);
    return n;
  }
  // Schnittkante: Ellipsenring in Höhe der Schnittebene (lokal y0)
  function ring(teil, rx, rz, dicke, y0, farbe, ziel) {
    if (rx <= dicke) return;
    const s = new THREE.Shape(); s.absellipse(0, 0, rx, rz, 0, Math.PI * 2, false);
    const h = new THREE.Path(); h.absellipse(0, 0, rx - dicke, rz - dicke * (rz / rx), 0, Math.PI * 2, true);
    s.holes.push(h);
    const g = new THREE.ShapeGeometry(s, 64);
    g.rotateX(-Math.PI / 2);
    const m = mat(teil, farbe, { clippingPlanes: [], side: THREE.DoubleSide, roughness: 0.6, clearcoat: 0 });
    const r = netz(teil, g, m, ziel);
    r.position.y = y0 + 0.002;
    return r;
  }

  // ---------- Zellhülle ----------
  const kugel = new THREE.SphereGeometry(1, 128, 80);
  const richtungen = kugel.attributes.position.array.slice();
  function huelle(teil, farbe, opt) {
    const g = kugel.clone();
    const m = mat(teil, farbe, opt);
    const n = netz(teil, g, m, scene);
    return n;
  }
  const membranAussen = huelle("membrane", F.membran, { transparent: true, opacity: 0.5, depthWrite: false, roughness: 0.3, clearcoat: 0.8, transmission: 0 });
  membranAussen.renderOrder = 3;
  const schale = huelle("plasma", F.schale, { side: THREE.BackSide, roughness: 0.7, clearcoat: 0 });
  const wandAussen = huelle("wall", F.wand, { transparent: true, opacity: 0.55, depthWrite: false, roughness: 0.75, clearcoat: 0.1 });
  wandAussen.renderOrder = 4;
  const wandInnen = huelle("wall", F.wand, { side: THREE.BackSide, transparent: true, opacity: 0.5, depthWrite: false, roughness: 0.8 });

  // Körnung des Zellplasmas als Textur für die Schnittfläche
  const koerner = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(150,70,110,${Math.random() * 0.16})`;
      g.beginPath(); g.arc(Math.random() * 256, Math.random() * 256, Math.random() * 2.2 + 0.4, 0, 7); g.fill();
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.9, 0.9);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const deckelMat = mat("plasma", F.plasma, { clippingPlanes: [], transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, map: koerner, roughness: 0.25, clearcoat: 0.6 });
  let deckel, membranRand, wandRand;
  const randMembran = mat("membrane", F.membranRand, { clippingPlanes: [], side: THREE.DoubleSide, roughness: 0.55, clearcoat: 0.2 });
  const randWand = mat("wall", F.wandRand, { clippingPlanes: [], side: THREE.DoubleSide, roughness: 0.85, clearcoat: 0 });

  function kontur(f, s, n = 160) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const dx = Math.cos(t), dz = Math.sin(t);
      const r = radius(dx, 0, dz, f) * s;
      pts.push(new THREE.Vector2(dx * r, -dz * r));
    }
    return pts;
  }
  function flaeche(aussen, innen) {
    const s = new THREE.Shape(aussen);
    if (innen) s.holes.push(new THREE.Path(innen.slice().reverse()));
    const g = new THREE.ShapeGeometry(s, 1);
    g.rotateX(-Math.PI / 2);
    return g;
  }
  function setzeForm(f, wand) {
    const ziele = [[membranAussen, 1], [schale, 0.975], [wandAussen, 1.08], [wandInnen, 1.012]];
    for (const [n, s] of ziele) {
      const pos = n.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = richtungen[i * 3], y = richtungen[i * 3 + 1], z = richtungen[i * 3 + 2];
        const r = radius(x, y, z, f) * s;
        pos.setXYZ(i, x * r, y * r, z * r);
      }
      pos.needsUpdate = true;
      n.geometry.computeVertexNormals();
      n.geometry.computeBoundingSphere();
    }
    for (const n of [deckel, membranRand, wandRand]) if (n) { n.geometry.dispose(); scene.remove(n); pickbar.splice(pickbar.indexOf(n), 1); }
    deckel = netz("plasma", flaeche(kontur(f, 0.975)), deckelMat, scene);
    deckel.position.y = CUT + 0.001; deckel.renderOrder = 5;
    membranRand = netz("membrane", flaeche(kontur(f, 1.0), kontur(f, 0.972)), randMembran, scene);
    membranRand.position.y = CUT + 0.003;
    wandRand = netz("wall", flaeche(kontur(f, 1.08), kontur(f, 1.012)), randWand, scene);
    wandRand.position.y = CUT + 0.003;
    const sichtbar = wand > 0.02;
    for (const n of [wandAussen, wandInnen, wandRand]) n.visible = sichtbar;
    const sk = 0.94 + 0.06 * wand;
    for (const n of [wandAussen, wandInnen, wandRand]) n.scale.set(sk, n === wandRand ? 1 : sk, sk);
    wandAussen.material.opacity = 0.55 * wand; wandInnen.material.opacity = 0.5 * wand;
    wandAussen.material.userData.deckkraft = wandAussen.material.opacity;
    wandInnen.material.userData.deckkraft = wandInnen.material.opacity;
    randWand.opacity = wand; randWand.transparent = wand < 1;
    randWand.userData.deckkraft = wand;
  }

  // Weicher Schatten auf dem Objektträger
  const schatten = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d");
    const v = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    v.addColorStop(0, "rgba(90,40,70,0.32)"); v.addColorStop(1, "rgba(90,40,70,0)");
    g.fillStyle = v; g.fillRect(0, 0, 128, 128);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 5.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = -1.18;
    scene.add(m);
    return m;
  })();

  // ---------- Bestandteile ----------
  const gruppen = {}; // Schlüssel aus LAGE → Group
  function gruppe(schluessel, teil) {
    const g = new THREE.Group(); g.userData.teil = teil; g.userData.schluessel = schluessel;
    gruppen[schluessel] = g; scene.add(g);
    return g;
  }
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  // Zellkern mit doppelter Hülle, Poren, Chromatin und Kernkörperchen
  {
    const g = gruppe("nucleus", "nucleus");
    const r = 0.64, y0 = CUT - LAGE.nucleus.animal[1];
    netz("nucleus", new THREE.SphereGeometry(r, 64, 48), mat("nucleus", F.kern, { roughness: 0.42 }), g);
    netz("nucleus", new THREE.SphereGeometry(r * 0.985, 64, 48), mat("nucleus", F.kernInnen, { side: THREE.BackSide, roughness: 0.8, clearcoat: 0 }), g);
    netz("nucleus", new THREE.SphereGeometry(0.21, 32, 24), mat("nucleus", F.nucleolus, { roughness: 0.6 }), g).position.set(0.14, -0.12, 0.06);
    const rc = Math.sqrt(r * r - y0 * y0);
    ring("nucleus", rc, rc, 0.022, y0, F.kernRand, g);
    ring("nucleus", rc - 0.04, rc - 0.04, 0.016, y0, F.kernRand, g);
    // Chromatin als feine Körnchen
    const chrom = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.022, 0), mat("nucleus", F.chromatin, { roughness: 0.9, clearcoat: 0 }), 260);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < 260; i++) {
      let p; do { p = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); } while (p.length() > 1);
      p.multiplyScalar(r * 0.9); const s = 0.6 + rnd() * 1.4;
      m4.compose(p, new THREE.Quaternion(), new THREE.Vector3(s, s * 0.6, s)); chrom.setMatrixAt(i, m4);
    }
    chrom.userData.teil = "nucleus"; pickbar.push(chrom); g.add(chrom);
    // Kernporen
    const poren = new THREE.InstancedMesh(new THREE.TorusGeometry(0.03, 0.011, 8, 16), mat("nucleus", F.kernInnen, { roughness: 0.6 }), 70);
    const q = new THREE.Quaternion(), z = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i < 70; i++) {
      const yy = 1 - (i / 69) * 2, rr = Math.sqrt(1 - yy * yy), phi = i * 2.39996;
      const n = new THREE.Vector3(Math.cos(phi) * rr, yy, Math.sin(phi) * rr);
      q.setFromUnitVectors(z, n);
      m4.compose(n.clone().multiplyScalar(r * 1.002), q, new THREE.Vector3(1, 1, 1)); poren.setMatrixAt(i, m4);
    }
    poren.userData.teil = "nucleus"; pickbar.push(poren); g.add(poren);
  }

  // Raues ER: Bögen um den Kern, mit Ribosomen besetzt; glattes ER als Schlauchnetz
  const erRibosomen = [];
  {
    const g = gruppe("er", "er");
    const m = mat("er", F.er, { roughness: 0.4 });
    const bogen = (R, a0, a1, y, dick) => {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const a = lerp(a0, a1, i / 24);
        const rr = R * (1 + 0.04 * Math.sin(a * 5));
        pts.push(new THREE.Vector3(Math.cos(a) * rr, y + 0.025 * Math.sin(a * 3), Math.sin(a) * rr));
      }
      const kurve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(kurve, 80, dick, 10, false);
      const n = netz("er", geo, m, g);
      n.scale.y = 0.45;
      for (let i = 0; i < 26; i++) {
        const p = kurve.getPointAt(rnd()); const seite = rnd() * Math.PI * 2;
        p.x += Math.cos(seite) * dick * 1.15; p.z += Math.sin(seite) * dick * 1.15; p.y = (p.y + Math.sin(seite) * dick * 0.6) * 0.45;
        erRibosomen.push(p);
      }
    };
    [[0.8, 0.5, 3.6, -0.06], [0.92, 0.2, 3.3, -0.14], [1.04, 0.7, 3.9, -0.04], [1.15, 0.35, 3.0, -0.2], [0.86, 3.9, 5.4, -0.1], [1.0, 4.1, 5.8, -0.18]]
      .forEach(([R, a0, a1, y]) => bogen(R, a0, a1, y + 0.08, 0.05));
    // glattes ER
    const m2 = mat("er", 0x6f8fd0, { roughness: 0.4 });
    for (let k = 0; k < 4; k++) {
      const pts = []; let a = 5.9 + k * 0.25, R = 1.25 + k * 0.06;
      for (let i = 0; i < 7; i++) { pts.push(new THREE.Vector3(Math.cos(a) * R, -0.08 - 0.06 * Math.sin(i + k), Math.sin(a) * R)); a += 0.18; R += 0.07 * Math.sin(i * 1.7 + k); }
      netz("er", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.028, 8, false), m2, g);
    }
  }

  // Golgi-Apparat: gekrümmte, gestapelte Zisternen und Bläschen
  {
    const g = gruppe("golgi", "golgi");
    const m = mat("golgi", F.golgi, { roughness: 0.38 });
    for (let i = 0; i < 5; i++) {
      const R = 0.24 + i * 0.075;
      const t = new THREE.TorusGeometry(R, 0.03, 10, 48, 2.1 - i * 0.12);
      t.rotateX(-Math.PI / 2); t.rotateY(-(2.1 - i * 0.12) / 2);
      const n = netz("golgi", t, m, g); n.scale.y = 0.55; n.position.y = 0.01 * i;
    }
    const mb = mat("golgi", F.blaeschen, { roughness: 0.3 });
    const bl = new THREE.SphereGeometry(0.045, 16, 12);
    [[0.75, 0.9], [0.62, -0.95], [0.86, 0.15], [0.9, -0.4], [0.2, 1.25], [0.25, -1.2], [1.0, 0.6]].forEach(([R, a]) => {
      netz("golgi", bl, mb, g).position.set(Math.cos(a) * R, -0.02, Math.sin(a) * R);
    });
  }

  // Mitochondrien: Doppelmembran, Cristae im Inneren
  function mitochondrium(schluessel) {
    const g = gruppe(schluessel, "mitochondria");
    const [ax, ay, az] = [0.42, 0.17, 0.18];
    const y0 = CUT - LAGE[schluessel].animal[1];
    const s = new THREE.SphereGeometry(1, 48, 32);
    netz("mitochondria", s, mat("mitochondria", F.mito, { roughness: 0.4 }), g).scale.set(ax, ay, az);
    netz("mitochondria", s, mat("mitochondria", F.mitoInnen, { side: THREE.BackSide, roughness: 0.75, clearcoat: 0 }), g).scale.set(ax * 0.97, ay * 0.97, az * 0.97);
    const k = Math.sqrt(Math.max(0, 1 - (y0 / ay) ** 2));
    ring("mitochondria", ax * k, az * k, 0.016, y0, F.cristae, g);
    const mc = mat("mitochondria", F.cristae, { roughness: 0.55 });
    const crista = new THREE.SphereGeometry(1, 16, 12);
    for (let i = 0; i < 7; i++) {
      const x = -0.3 + i * 0.1; const prof = Math.sqrt(Math.max(0, 1 - (x / ax) ** 2));
      const breite = az * prof * 1.2, hoehe = ay * prof * 1.7;
      const n = netz("mitochondria", crista, mc, g);
      n.scale.set(0.014, hoehe / 2, breite / 2);
      n.position.set(x, 0, (i % 2 ? 1 : -1) * az * prof * 0.38);
    }
  }
  ["m1", "m2", "m3", "m4"].forEach(mitochondrium);

  // Chloroplasten: Hülle, Stroma, gestapelte Thylakoide (Grana)
  const granaGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.013, 20);
  function chloroplast(schluessel) {
    const g = gruppe(schluessel, "chloroplasts");
    const [ax, ay, az] = [0.4, 0.15, 0.25];
    const y0 = CUT - LAGE[schluessel].plant[1];
    const s = new THREE.SphereGeometry(1, 48, 32);
    netz("chloroplasts", s, mat("chloroplasts", F.chloro, { roughness: 0.42 }), g).scale.set(ax, ay, az);
    netz("chloroplasts", s, mat("chloroplasts", F.chloroInnen, { side: THREE.BackSide, roughness: 0.75, clearcoat: 0 }), g).scale.set(ax * 0.97, ay * 0.97, az * 0.97);
    const k = Math.sqrt(Math.max(0, 1 - (y0 / ay) ** 2));
    ring("chloroplasts", ax * k, az * k, 0.016, y0, F.grana, g);
    const anzahl = 7 * 6;
    const gr = new THREE.InstancedMesh(granaGeo, mat("chloroplasts", F.grana, { roughness: 0.5 }), anzahl);
    const m4 = new THREE.Matrix4(); let i = 0;
    for (let st = 0; st < 7; st++) {
      const x = -0.26 + st * 0.087, z = (st % 2 ? 0.07 : -0.06);
      for (let h = 0; h < 6; h++) {
        m4.makeTranslation(x, -0.06 + h * 0.019, z); gr.setMatrixAt(i++, m4);
      }
    }
    gr.userData.teil = "chloroplasts"; pickbar.push(gr); g.add(gr);
    const lam = mat("chloroplasts", 0x3f7f3c, { roughness: 0.5 });
    for (const yy of [-0.03, 0.0]) {
      const n = netz("chloroplasts", new THREE.BoxGeometry(0.62, 0.006, 0.025), lam, g); n.position.set(0, yy, 0.005);
    }
  }
  ["c1", "c2", "c3", "c4", "c5", "c6"].forEach(chloroplast);

  // Zentralvakuole
  {
    const g = gruppe("vacuole", "vacuole");
    const [ax, ay, az] = [1.2, 0.72, 0.86];
    const y0 = CUT - LAGE.vacuole.plant[1];
    const s = new THREE.SphereGeometry(1, 64, 40);
    const pos = s.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const w = 1 + 0.05 * Math.sin(4 * x + 1) * Math.cos(3 * z);
      pos.setXYZ(i, x * w, y, z * w);
    }
    s.computeVertexNormals();
    netz("vacuole", s, mat("vacuole", F.vakuole, { transparent: true, opacity: 0.55, roughness: 0.15, clearcoat: 1, depthWrite: false }), g).scale.set(ax, ay, az);
    netz("vacuole", s, mat("vacuole", F.vakuoleInnen, { side: THREE.BackSide, roughness: 0.3, clearcoat: 0.6 }), g).scale.set(ax * 0.985, ay * 0.985, az * 0.985);
    const k = Math.sqrt(Math.max(0, 1 - (y0 / ay) ** 2));
    ring("vacuole", ax * k, az * k, 0.02, y0, F.tonoplast, g);
  }

  // Lysosomen
  function lysosom(schluessel) {
    const g = gruppe(schluessel, "lysosomes");
    const r = 0.12;
    netz("lysosomes", new THREE.SphereGeometry(r, 32, 24), mat("lysosomes", F.lyso, { roughness: 0.4 }), g);
    netz("lysosomes", new THREE.SphereGeometry(r * 0.95, 32, 24), mat("lysosomes", F.lysoInnen, { side: THREE.BackSide, roughness: 0.8 }), g);
    const y0 = CUT - LAGE[schluessel].animal[1];
    const rc = Math.sqrt(Math.max(0, r * r - y0 * y0));
    ring("lysosomes", rc, rc, 0.014, y0, 0x7d3566, g);
  }
  ["l1", "l2", "l3", "l4"].forEach(lysosom);

  // Freie Ribosomen: in normierten Koordinaten, folgen der Zellform
  const RIBO = 420;
  const riboMat = mat("ribosomes", F.ribo, { roughness: 0.6, clearcoat: 0 });
  const ribosomen = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.024, 1), riboMat, RIBO + erRibosomen.length);
  ribosomen.userData.teil = "ribosomes"; pickbar.push(ribosomen); scene.add(ribosomen);
  const riboNorm = [];
  for (let i = 0; i < RIBO; i++) {
    let d; do { d = new THREE.Vector3(rnd() * 2 - 1, -rnd(), rnd() * 2 - 1); } while (d.length() > 1 || d.length() < 0.2);
    riboNorm.push(d);
  }
  const riboErMatrizen = [];

  // ---------- Zustand ----------
  let art = "plant", t = 1, tZiel = 1, formJetzt = FORM.plant;
  let ausgewaehlt = null, filterSet = null, uebung = false;

  function lageAnwenden() {
    const tt = glatt(t);
    const f = {};
    for (const k of Object.keys(FORM.animal)) f[k] = lerp(FORM.animal[k], FORM.plant[k], tt);
    formJetzt = f;
    setzeForm(f, tt);
    for (const [k, g] of Object.entries(gruppen)) {
      if (!LAGE[k]) continue;
      const a = LAGE[k].animal, p = LAGE[k].plant;
      g.position.set(lerp(a[0], p[0], tt), lerp(a[1], p[1], tt), lerp(a[2], p[2], tt));
      g.rotation.y = lerp(a[3], p[3], tt);
      const s = Math.max(0.0001, lerp(a[4], p[4], tt));
      g.scale.setScalar(s);
      g.visible = s > 0.01;
    }
    const kern = gruppen.nucleus, er = gruppen.er;
    er.position.copy(kern.position); er.scale.copy(kern.scale);
    // Ribosomen
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(1, 1, 1), null0 = new THREE.Vector3(0, 0, 0);
    const p = new THREE.Vector3();
    for (let i = 0; i < RIBO; i++) {
      const d = riboNorm[i], len = d.length();
      const r = radius(d.x / len, d.y / len, d.z / len, f) * 0.94 * len;
      p.set(d.x / len * r, Math.min(CUT - 0.01, d.y / len * r), d.z / len * r);
      // nicht in der Vakuole
      const v = gruppen.vacuole, vs = v.scale.x;
      const ix = (p.x - v.position.x) / (1.2 * vs), iy = (p.y - v.position.y) / (0.72 * vs), iz = (p.z - v.position.z) / (0.86 * vs);
      const drin = vs > 0.05 && ix * ix + iy * iy + iz * iz < 1.08;
      m4.compose(p, q, drin ? null0 : e); ribosomen.setMatrixAt(i, m4);
    }
    er.updateMatrixWorld(true);
    erRibosomen.forEach((lp, i) => {
      p.copy(lp).applyMatrix4(er.matrixWorld);
      m4.compose(p, q, e); ribosomen.setMatrixAt(RIBO + i, m4);
    });
    ribosomen.instanceMatrix.needsUpdate = true;
    ribosomen.computeBoundingSphere();
  }

  const blass = new THREE.Color(F.blass);
  function farbenAnwenden(zeit = 0) {
    const puls = reduziert.matches ? 0.5 : 0.5 + 0.5 * Math.sin(zeit * 0.004);
    for (const [teil, mats] of Object.entries(teilMats)) {
      const gewaehlt = teil === ausgewaehlt;
      const passend = !filterSet || filterSet.has(teil);
      const zurueck = !passend ? 0.78 : (ausgewaehlt && !gewaehlt ? 0.25 : 0);
      for (const m of mats) {
        m.color.copy(m.userData.basis).lerp(blass, zurueck);
        if (gewaehlt) { m.emissive.copy(m.userData.basis).lerp(new THREE.Color(0xffffff), 0.25); m.emissiveIntensity = 0.36 + 0.26 * puls; }
        else { m.emissive.setRGB(0, 0, 0); m.emissiveIntensity = 0; }
        if (m.transparent && m.userData.deckkraft !== undefined) m.opacity = m.userData.deckkraft * (passend ? 1 : 0.45);
      }
    }
  }

  // ---------- Kamera und Größe ----------
  let grundAbstand = 9;
  function groesse() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const neu = Math.max(7.6, lerp(2.7, 3.3, glatt(t)) / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect));
    const v = camera.position.clone().sub(controls.target);
    const faktor = v.length() ? v.length() / grundAbstand : 1;
    grundAbstand = neu;
    controls.minDistance = neu * 0.42;
    controls.maxDistance = neu * 1.25;
    if (!v.length()) return;
    v.setLength(neu * faktor);
    camera.position.copy(controls.target).add(v);
  }
  function startansicht() {
    const polar = 0.82, azimut = -0.18;
    camera.position.set(
      ziel.x + grundAbstand * Math.sin(polar) * Math.sin(azimut),
      ziel.y + grundAbstand * Math.cos(polar),
      ziel.z + grundAbstand * Math.sin(polar) * Math.cos(azimut));
    controls.target.copy(ziel);
    controls.update();
  }
  new ResizeObserver(groesse).observe(host);
  groesse();
  startansicht();

  // Am Handy: ein Finger waagerecht dreht, senkrecht rollt die Seite
  if (matchMedia("(pointer: coarse)").matches) renderer.domElement.style.touchAction = "pan-y";

  // ---------- Antippen ----------
  const ray = new THREE.Raycaster(), maus = new THREE.Vector2();
  function treffer(ev) {
    const r = renderer.domElement.getBoundingClientRect();
    maus.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(maus, camera);
    const hits = ray.intersectObjects(pickbar, false).filter((h) => {
      if (h.point.y > CUT + 0.01) return false;
      let o = h.object; while (o && o !== scene) { if (!o.visible) return false; o = o.parent; }
      return true;
    });
    if (!hits.length) return null;
    const huellen = new Set(["membrane", "wall", "plasma"]);
    const h = hits.find((x) => !huellen.has(x.object.userData.teil)) || hits[0];
    // Anker an der Schnittebene, damit die Linie auf die sichtbare Schnittfläche zeigt
    const p = h.point.clone(); p.y = Math.min(p.y, CUT);
    return { teil: h.object.userData.teil, anker: { objekt: h.object, punkt: h.object.worldToLocal(p) } };
  }

  // ---------- Etikett mit Führungslinie ----------
  const winkelVorn = 2.2;
  function randPunkt(s) {
    const dx = Math.cos(winkelVorn), dz = Math.sin(winkelVorn);
    const r = radius(dx, 0, dz, formJetzt) * s;
    return new THREE.Vector3(dx * r, CUT, dz * r);
  }
  function standardAnker(teil) {
    if (teil === "membrane") return { welt: () => randPunkt(0.986) };
    if (teil === "wall") return { welt: () => randPunkt(1.045) };
    if (teil === "plasma") return { welt: () => new THREE.Vector3(-0.2, CUT, 0.75) };
    if (teil === "ribosomes") {
      const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), ziel = art === "plant" ? new THREE.Vector3(0.05, CUT, 0.9) : new THREE.Vector3(1.75, CUT, 0.12);
      let best = 0, d = Infinity;
      for (let i = 0; i < RIBO; i++) {
        ribosomen.getMatrixAt(i, m4); p.setFromMatrixPosition(m4);
        const e = m4.elements[0] > 0.5 ? p.distanceTo(ziel) + Math.abs(p.y - CUT) * 2 : Infinity;
        if (e < d) { d = e; best = i; }
      }
      ribosomen.getMatrixAt(best, m4);
      return { objekt: ribosomen, punkt: new THREE.Vector3().setFromMatrixPosition(m4) };
    }
    const g = Object.values(gruppen).find((x) => x.userData.teil === teil && x.visible && x.scale.x > 0.5);
    if (!g) return null;
    const yl = (CUT - g.position.y) / g.scale.y;
    if (teil === "er") return { objekt: g, punkt: new THREE.Vector3(-0.21, yl, 0.89) };
    if (teil === "golgi") return { objekt: g, punkt: new THREE.Vector3(0.4, yl, 0) };
    return { objekt: g, punkt: new THREE.Vector3(0, yl, 0) };
  }
  let anker = null, vorschau = null, letzterTreffer = null;
  const ankerWelt = (a) => (a.welt ? a.welt() : a.objekt.localToWorld(a.punkt.clone()));
  const linie = fuehrung?.querySelector("line"), punkt = fuehrung?.querySelector("circle");
  function etikettZeichnen() {
    if (!etikett) return;
    const aktiv = (!uebung && vorschau) || (ausgewaehlt && anker ? { teil: ausgewaehlt, anker } : null);
    if (!aktiv || !aktiv.anker) { etikett.hidden = true; fuehrung.style.display = "none"; return; }
    const v = ankerWelt(aktiv.anker).project(camera);
    const W = host.clientWidth, H = host.clientHeight;
    const x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * H;
    if (etikett.textContent !== namen[aktiv.teil]) etikett.textContent = namen[aktiv.teil];
    etikett.hidden = false;
    etikett.classList.toggle("vorschau", !uebung && !!vorschau && vorschau.teil !== ausgewaehlt);
    // Etikett in den freien Rand oben oder unten, waagerecht nahe am Bestandteil
    const ew = etikett.offsetWidth, eh = etikett.offsetHeight, rand = 16;
    const oben = y < H * 0.55;
    const ex = Math.min(W - rand - ew, Math.max(rand, x - ew / 2));
    const ey = oben ? rand : H - rand - eh;
    etikett.style.transform = `translate(${Math.round(ex)}px, ${Math.round(ey)}px)`;
    fuehrung.style.display = "block";
    const lx = Math.min(ex + ew - 12, Math.max(ex + 12, x)), ly = oben ? ey + eh : ey;
    linie.setAttribute("x1", lx); linie.setAttribute("y1", ly);
    linie.setAttribute("x2", x); linie.setAttribute("y2", y);
    punkt.setAttribute("cx", x); punkt.setAttribute("cy", y);
  }

  let start = null;
  renderer.domElement.addEventListener("pointerdown", (e) => { start = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener("pointerup", (e) => {
    if (!start) return;
    const weg = Math.hypot(e.clientX - start[0], e.clientY - start[1]); start = null;
    if (weg > 8) return;
    const tr = treffer(e);
    if (tr) { letzterTreffer = tr; onPick(tr.teil); }
  });
  let letzteBewegung = 0;
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || e.buttons) return;
    const jetzt = performance.now(); if (jetzt - letzteBewegung < 60) return; letzteBewegung = jetzt;
    const tr = treffer(e);
    vorschau = !uebung && tr && tr.teil !== ausgewaehlt ? tr : null;
    renderer.domElement.style.cursor = tr ? "pointer" : "grab";
  });
  renderer.domElement.addEventListener("pointerleave", () => { vorschau = null; });

  // ---------- Schleife ----------
  let sichtbar = true, letzte = performance.now();
  new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; }).observe(host);
  lageAnwenden(); farbenAnwenden();
  function schleife(jetzt) {
    requestAnimationFrame(schleife);
    const dt = Math.min(250, jetzt - letzte); letzte = jetzt;
    if (!sichtbar) return;
    if (t !== tZiel) {
      t = reduziert.matches ? tZiel : (tZiel > t ? Math.min(tZiel, t + dt / 1100) : Math.max(tZiel, t - dt / 1100));
      lageAnwenden();
      groesse();
      if (ausgewaehlt && !(anker && anker.welt)) anker = standardAnker(ausgewaehlt);
    }
    controls.update();
    farbenAnwenden(jetzt);
    renderer.render(scene, camera);
    etikettZeichnen();
  }
  requestAnimationFrame(schleife);
  onReady?.();

  return {
    setArt(neu) { art = neu; tZiel = neu === "plant" ? 1 : 0; },
    setAuswahl(id) {
      if (id !== ausgewaehlt || (letzterTreffer && letzterTreffer.teil === id)) {
        anker = id ? (letzterTreffer && letzterTreffer.teil === id ? letzterTreffer.anker : standardAnker(id)) : null;
      }
      letzterTreffer = null; vorschau = null;
      ausgewaehlt = id;
    },
    setFilter(set) { filterSet = set; },
    // Kamera in der Kugelbahn um das Zellziel zu neuer Neigung und Drehung fahren (z. B. seitlich auf die Schnittfläche)
    ansicht(polar, azimut, ms = 1200) {
      const v = camera.position.clone().sub(controls.target), r = v.length();
      const p0 = Math.acos(v.y / r), a0 = Math.atan2(v.x, v.z), start = performance.now();
      const schritt = (n) => {
        const k = reduziert.matches ? 1 : Math.min(1, (n - start) / ms), e = glatt(k);
        const p = lerp(p0, polar, e), a = lerp(a0, azimut, e);
        camera.position.set(controls.target.x + r * Math.sin(p) * Math.sin(a), controls.target.y + r * Math.cos(p), controls.target.z + r * Math.sin(p) * Math.cos(a));
        controls.update();
        if (k < 1) requestAnimationFrame(schritt);
      };
      requestAnimationFrame(schritt);
    },
    setUebung(an) {
      uebung = !!an;
      if (uebung) vorschau = null;
    },
    get art() { return art; }
  };
}
