// ardayesilbas.com.tr: kaydırmaya bağlı üç boyutlu sahneler (three.js)
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Object3D, Color, Vector3, Points, PointsMaterial, BufferGeometry, BufferAttribute, AdditiveBlending, Raycaster, TextureLoader,
  BoxGeometry, CylinderGeometry, LatheGeometry, PlaneGeometry, Vector2,
  MeshStandardMaterial, MeshBasicMaterial, DirectionalLight, PointLight, HemisphereLight,
  PMREMGenerator, CanvasTexture, SRGBColorSpace, ACESFilmicToneMapping, PCFShadowMap, DoubleSide, DynamicDrawUsage
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const kis = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ara = (a, b, t) => a + (b - a) * t;
const yum = t => t * t * (3 - 2 * t);
const dilim = (p, a, b) => kis((p - a) / (b - a));
let tohum = 7;
const rast = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647;

const mat = (renk, r = .7, m = 0, ek = {}) => new MeshStandardMaterial({ color: renk, roughness: r, metalness: m, ...ek });

/* ---------- Yurt odası ---------- */
function yurtOdasi() {
  const g = new Group(), parcalar = [];
  const M = {
    krem: mat('#A7D0BE', .9), nane: mat('#2F8169', .85), serit: mat('#E8992C', .8), zemin: mat('#D8CDB4', .6),
    celik: mat('#0F4A3A', .35, .3), yatak: mat('#F7EFDC', .95), battaniye: mat('#E8952A', .95), battaniye2: mat('#1F7A60', .95),
    ahsap: mat('#D09A55', .6), dolap: mat('#7FB3A0', .4, .25), koyu: mat('#0C2C23', .5), bavul: mat('#EA9A2E', .5),
    cam: mat('#FFE3A6', .15, 0, { emissive: '#F3B24C', emissiveIntensity: .7 }), kagit: mat('#F7EFDC', .9), kirmizi: mat('#D98A2B', .6)
  };
  const kutu = (w, h, d, m, x, y, z, r = .02) => {
    const e = new Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m);
    e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; return e;
  };
  const boru = (r, h, m, x, y, z, r2 = r) => { const e = new Mesh(new CylinderGeometry(r, r2, h, 20), m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; return e; };
  // Her parça: ağ(lar), patlama yönü
  const parca = (aglar, yon, don = .5) => {
    const p = new Group(); aglar.forEach(a => p.add(a)); g.add(p);
    p.userData.no = parcalar.length; parcalar.push({ p, yon: new Vector3(...yon), don: new Vector3((rast() - .5) * don, (rast() - .5) * don, (rast() - .5) * don), gec: rast() * .3 }); return p;
  };
  const S = 1.65, k = .1;
  parca([kutu(S * 2 + k, .14, S * 2 + k, M.zemin, -k / 2, -.07, -k / 2)], [0, -1.1, 0], .1);
  // Arka duvar: boya, şerit, badana ayrı ayrı dağılır
  parca([kutu(S * 2 + k, 1, k, M.nane, -k / 2, .5, -S - k / 2, .005)], [0, -.2, -1.0], .15);
  parca([kutu(S * 2 + k, .06, k + .01, M.serit, -k / 2, 1.03, -S - k / 2, .005)], [.9, .3, -1.0], .1);
  parca([kutu(S * 2 + k, 1.3, k, M.krem, -k / 2, 1.71, -S - k / 2, .005)], [0, 1.0, -1.0], .15);
  parca([kutu(k, 1, S * 2, M.nane, -S - k / 2, .5, 0, .005)], [-1.0, -.2, 0], .15);
  parca([kutu(k + .01, .06, S * 2, M.serit, -S - k / 2, 1.03, 0, .005)], [-1.0, .3, .9], .1);
  parca([kutu(k, 1.3, S * 2, M.krem, -S - k / 2, 1.71, 0, .005)], [-1.0, 1.0, 0], .15);
  // Pencere
  parca([kutu(1.0, .84, .05, M.kagit, .92, 1.62, -S + .02), kutu(.42, .72, .06, M.cam, .69, 1.62, -S + .03, .005), kutu(.42, .72, .06, M.cam, 1.15, 1.62, -S + .03, .005)], [.6, 1.2, .3]);
  // Ranza
  const bx = -1.14, bz = -.55, bw = .86, bl = 2.0;
  const direk = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) direk.push(boru(.032, 1.86, M.celik, bx + sx * bw / 2, .93, bz + sz * bl / 2));
  for (const sz of [-1, 1]) for (const y of [.62, 1.62, 1.82]) { const b = boru(.02, bw, M.celik, bx, y, bz + sz * bl / 2); b.rotation.z = Math.PI / 2; direk.push(b); }
  { const b = boru(.02, bl, M.celik, bx + bw / 2, 1.62, bz); b.rotation.x = Math.PI / 2; direk.push(b); }
  parca(direk, [-.5, .5, .5], .2);
  const kat = (y, bat, yon) => {
    parca([kutu(bw - .02, .06, bl - .04, M.celik, bx, y - .1, bz), kutu(bw - .06, .16, bl - .08, M.yatak, bx, y, bz, .06)], [yon[0], yon[1] - .25, yon[2]], .3);
    parca([kutu(bw - .02, .1, bl * .6, bat, bx, y + .065, bz + bl * .18, .045)], [yon[0] + .3, yon[1] + .35, yon[2] + .4]);
    parca([kutu(bw * .62, .12, .32, M.yatak, bx, y + .13, bz - bl * .37, .055)], [yon[0], yon[1] + .5, yon[2] - .3], 1.4);
  };
  kat(.42, M.battaniye, [.35, .1, .5]); kat(1.36, M.battaniye2, [-.1, .9, .3]);
  const mrd = []; for (const s of [-1, 1]) mrd.push(boru(.018, 1.4, M.celik, bx + bw / 2 + .04, .7, bz + .72 + s * .15));
  for (let i = 0; i < 5; i++) { const b = boru(.015, .3, M.celik, bx + bw / 2 + .04, .22 + i * .25, bz + .72); b.rotation.x = Math.PI / 2; mrd.push(b); }
  parca(mrd, [.9, .4, .9]);
  // Dolap ve kapı numarası
  const pl = document.createElement('canvas'); pl.width = 256; pl.height = 128; const c = pl.getContext('2d');
  c.fillStyle = '#f3f5f1'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#1e2a2a'; c.font = '800 96px Archivo,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('135', 128, 70);
  const pt = new CanvasTexture(pl); pt.colorSpace = SRGBColorSpace;
  const plaka = new Mesh(new PlaneGeometry(.26, .13), new MeshStandardMaterial({ map: pt, roughness: .5 })); plaka.position.set(-.24, 1.5, -.985);
  const govde = parca([kutu(.62, 1.78, .03, M.dolap, -.24, .9, -1.605), kutu(.03, 1.78, .6, M.dolap, -.535, .9, -1.32), kutu(.03, 1.78, .6, M.dolap, .055, .9, -1.32), kutu(.62, .03, .6, M.dolap, -.24, 1.775, -1.32), kutu(.62, .06, .6, M.dolap, -.24, .04, -1.32), kutu(.56, .025, .5, M.dolap, -.24, 1.45, -1.34),
    kutu(.09, .7, .34, M.bavul, -.42, 1.02, -1.34, .03), kutu(.09, .62, .34, M.yatak, -.3, 1.06, -1.34, .03), kutu(.09, .74, .34, M.battaniye2, -.18, 1.0, -1.34, .03), kutu(.09, .6, .34, M.ahsap, -.06, 1.07, -1.34, .03), kutu(.36, .12, .3, M.battaniye, -.26, 1.53, -1.34, .03), kutu(.2, .1, .34, M.koyu, -.34, .12, -1.3, .03)], [-.1, .7, -.2], .3);
  const kapak = parca([kutu(.61, 1.78, .03, M.dolap, -.24, .9, -1.005), kutu(.03, .16, .04, M.koyu, -.02, .95, -.975), plaka], [.1, .5, .8], .5);
  // Masa, sandalye, lamba, dizüstü, çay
  const mx = .92, mz = -1.28;
  parca([kutu(1.32, .06, .68, M.ahsap, mx, .76, mz), ...[-1, 1].flatMap(a => [-1, 1].map(b => kutu(.05, .73, .05, M.celik, mx + a * .6, .37, mz + b * .28)))], [.8, .1, -.1], .3);
  const ekran = kutu(.42, .28, .015, M.koyu, .78, .95, -1.42); ekran.rotation.x = -.22;
  const ekranIc = kutu(.38, .24, .01, new MeshStandardMaterial({ color: '#0E4B3B', emissive: '#2A8A6D', emissiveIntensity: .7 }), .78, .953, -1.408); ekranIc.rotation.x = -.22;
  const yuz = new Mesh(new PlaneGeometry(.38, .21375), new MeshBasicMaterial({ toneMapped: false })); yuz.position.set(.78, .9545, -1.4015); yuz.rotation.x = -.22; yuz.visible = false;
  parca([kutu(.42, .02, .28, M.koyu, .78, .8, -1.25), ekran, ekranIc, yuz], [.7, 1.0, .4], 1).userData.is = 'ekran';
  const abajur = new Mesh(new CylinderGeometry(.045, .13, .15, 28, 1, true), mat('#EA9A2E', .5, 0, { side: DoubleSide })); abajur.position.set(1.36, 1.17, -1.32); abajur.castShadow = true;
  const ampul = boru(.035, .05, new MeshBasicMaterial({ color: '#FFE2A8' }), 1.36, 1.12, -1.32); ampul.castShadow = false;
  const lambaP = parca([boru(.08, .025, M.koyu, 1.36, .803, -1.42), boru(.012, .38, M.koyu, 1.36, .98, -1.42), abajur, ampul], [1.2, .9, .1], 1);
  const bardak = new Mesh(new LatheGeometry([[0, 0], [.034, 0], [.038, .02], [.027, .055], [.04, .1]].map(a => new Vector2(...a)), 24), mat('#A33A12', .1, 0, { transparent: true, opacity: .9, side: DoubleSide })); bardak.position.set(1.09, .805, -1.1); bardak.castShadow = true;
  parca([boru(.06, .012, M.kagit, 1.09, .796, -1.1, .045), bardak], [.8, 1.3, .9], 1.6);
  parca([kutu(.24, .05, .17, M.kirmizi, .44, .815, -1.2), kutu(.22, .04, .16, M.nane, .45, .86, -1.2), kutu(.2, .04, .15, M.bavul, .44, .9, -1.2)], [.2, 1.4, .8], 1.2);
  const sandalye = parca([kutu(.44, .045, .42, M.ahsap, .85, .46, -.62), kutu(.44, .3, .035, M.ahsap, .85, .82, -.42), ...[-1, 1].flatMap(a => [-1, 1].map(b => kutu(.03, b > 0 ? .96 : .45, .03, M.celik, .85 + a * .19, b > 0 ? .48 : .225, -.62 + b * .19)))], [.9, .3, .9], .8);
  // Bavul ve terlikler
  const bavulP = parca([kutu(.52, .66, .26, M.bavul, 1.05, .39, .55, .06), kutu(.54, .035, .27, M.koyu, 1.05, .3, .55), kutu(.54, .035, .27, M.koyu, 1.05, .5, .55), kutu(.2, .05, .04, M.koyu, 1.05, .76, .55), boru(.04, .05, M.koyu, .87, .03, .55), boru(.04, .05, M.koyu, 1.23, .03, .55)], [1.0, .3, .9], .9);
  const terlik = (x, z, r) => { const a = new Group(); a.add(kutu(.1, .03, .26, M.koyu, 0, .015, 0, .014), kutu(.11, .05, .09, M.kirmizi, 0, .045, .05, .02)); a.position.set(x, 0, z); a.rotation.y = r; return a; };
  parca([terlik(-.35, .35, .3)], [.1, .4, 1.3], 2); parca([terlik(-.2, .52, .9)], [.4, .7, 1.3], 2);
  parca([kutu(1.05, .015, .8, mat('#2F8169', 1), .1, .008, .25, .007)], [.1, -.5, .9], .4);
  parcalar.forEach(q => { q.p.children.forEach(ch => { ch.position.y -= 1; }); });
  // Kapak menteşesi
  const mentese = new Group(); mentese.position.set(-.53, 0, -1.005); [...kapak.children].forEach(c => { c.position.sub(mentese.position); mentese.add(c); }); kapak.add(mentese);
  // Bavul kendi ortası etrafında dönsün
  const donme = new Group(); donme.position.set(1.05, 0, .55); [...bavulP.children].forEach(c => { c.position.sub(donme.position); donme.add(c); }); bavulP.add(donme);
  lambaP.userData.is = 'lamba'; kapak.userData.is = govde.userData.is = 'dolap'; bavulP.userData.is = 'bavul';
  const lamba = new PointLight('#FFC67A', 0, 0, 2); lamba.position.set(1.36, .05, -1.2); g.add(lamba);
  return {
    g, boy: 3.7, yuz, sandalye, bavulP, mentese, donme, cam: M.cam, ampul, ekran: ekranIc.material,
    guncelle(d, t, olcek) {
      parcalar.forEach((q, i) => {
        const e = yum(kis(d * 1.3 - q.gec)); const s = Math.sin(t * .7 + i) * .03 * e;
        q.p.position.copy(q.yon).multiplyScalar(e * .95); q.p.position.y += s;
        q.p.rotation.set(q.don.x * e, q.don.y * e, q.don.z * e);
      });
      lamba.intensity = (1 - d) * (1.1 + 9 * (this.gece || 0)) * olcek * olcek;
    }
  };
}

/* ---------- Mum: oyundaki 32x48 piksellik çizim, küp küp ---------- */
function mum() {
  const g = new Group(), ic = new Group(); g.add(ic);
  const yari = y => { if (y < 1) return 0; if (y <= 10) return [0, .8, 1.2, 1.4, 1.9, 2.2, 2.6, 2.7, 2.7, 3.1, 2.9][y]; if (y === 11) return 5.6; if (y === 12) return 7; if (y < 40) return 7.6; if (y === 40) return 8.4; if (y === 41) return 10.2; if (y < 46) return 11.4; if (y === 46) return 10.4; return 9.6; };
  const govde = [], alev = [];
  const kirmizi = ['#FFCB66', '#FBC057', '#F0A033', '#EA972B', '#E38E24'], demir = ['#3E8F76', '#23694F', '#185440', '#0F3D2F'];
  for (let y = 1; y < 48; y++) {
    const r = yari(y), ru = y === 11 ? 0 : yari(y - 1), ra = y === 10 || y === 47 ? 0 : yari(y + 1);
    for (let x = -12; x <= 12; x++) for (let z = -12; z <= 12; z++) {
      const d = Math.hypot(x, z); if (d > r) continue;
      if (y <= 10) { alev.push([x, y, z, d / r]); continue; }
      if (!(d > r - 1.35 || d > ru || d > ra || (y === 11))) continue;
      if (y >= 46 && !(Math.min(Math.abs(x), Math.abs(z)) > 3.6 || y === 46 && d > r - 1.2 && (x + z) % 3)) continue;
      const a = Math.atan2(z, x); let renk;
      if (y >= 41) renk = demir[y === 41 ? (rast() < .3 ? 0 : 1) : y === 42 ? 1 : y < 46 ? 2 : 3];
      else {
        // Akan mum: açıya göre değişen uzunlukta açık renkli damlalar
        const ak = 15 + 9 * Math.abs(Math.sin(a * 2.5 + 1)) + 7 * Math.abs(Math.sin(a * 4 + .4));
        renk = y <= 12 && d < r - 1.6 ? (d < 1.5 ? '#1e1414' : '#FFE9B0') : kirmizi[y < ak ? (rast() < .5 ? 0 : 1) : 2 + Math.floor(rast() * 2.4)];
      }
      govde.push([x, y, z, renk]);
    }
  }
  // Fitil
  govde.push([0, 10, 0, '#1e1414']);
  const kup = new BoxGeometry(.97, .97, .97);
  const gm = new InstancedMesh(kup, mat('#fff', .55), govde.length); gm.castShadow = gm.receiveShadow = true; gm.frustumCulled = false; gm.instanceMatrix.setUsage(DynamicDrawUsage);
  const am = new InstancedMesh(kup, new MeshBasicMaterial({ toneMapped: false }), alev.length); am.frustumCulled = false; am.instanceMatrix.setUsage(DynamicDrawUsage);
  const rk = new Color();
  const bilgi = govde.map((v, i) => { gm.setColorAt(i, rk.set(v[3])); const a = rast() * 6.283, R = 16 + rast() * 34; return { x: v[0], y: 24 - v[1], z: v[2], sx: Math.cos(a) * R, sy: (rast() - .5) * 62, sz: Math.sin(a) * R * .7, gec: (v[1] / 48) * -.45 + .45 + rast() * .12, d: rast() * 6 }; });
  alev.forEach((v, i) => am.setColorAt(i, rk.set(v[3] > .78 ? '#EC5C22' : v[3] > .5 ? '#FFA030' : v[1] > 5 ? '#FFFAD2' : '#FFDE60')));
  // Işıma küpün kendi rengiyle çarpılır: balmumu parlar, yeşil tabak parlamaz
  gm.material.onBeforeCompile = g => { g.fragmentShader = g.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor.rgb * vColor.r;'); };
  ic.add(gm, am);
  const isik = new PointLight('#FF9A3C', 0, 0, 1.6); isik.position.set(0, 21, 5); ic.add(isik);
  const o = new Object3D(); let son = -1;
  return {
    g, boy: 48, isikta(k, e) { gm.material.color.setScalar(k); gm.material.emissive.set('#FFA040'); gm.material.emissiveIntensity = e; },
    // b: birleşme 0-1, y: alev 0-1
    guncelle(b, y, t, olcek) {
      if (b !== son || b < 1) {
        son = b;
        bilgi.forEach((q, i) => {
          const e = yum(kis((b * 1.6 - q.gec) / .6)), w = 1 - e, don = w * 1.8, c = Math.cos(don), s = Math.sin(don);
          const X = q.sx * c - q.sz * s, Z = q.sx * s + q.sz * c;
          o.position.set(ara(X, q.x, e), ara(q.sy + Math.sin(t * .6 + q.d) * 1.2, q.y, e), ara(Z, q.z, e));
          o.rotation.set(w * q.d, w * q.d * .7, 0); o.scale.setScalar(ara(.72, 1, e)); o.updateMatrix(); gm.setMatrixAt(i, o.matrix);
        });
        gm.instanceMatrix.needsUpdate = true;
      }
      am.visible = y > .01; const kare = Math.floor(t * 9);
      if (am.visible) {
        alev.forEach((v, i) => {
          const h = 10 - v[1], sal = Math.round(Math.sin(kare * .9 + h * .5) * h * .13 * 2) / 2;
          o.position.set(v[0] + sal, 24 - 10 + h * y * (1 + .06 * Math.sin(kare * 1.7)), v[2]); o.rotation.set(0, 0, 0); o.scale.setScalar(Math.max(.001, y)); o.updateMatrix(); am.setMatrixAt(i, o.matrix);
        });
        am.instanceMatrix.needsUpdate = true;
      }
      isik.intensity = y * (26 + 3 * Math.sin(kare * 1.3)) * Math.pow(olcek * 48 / 4, 1.6) * .5;
    }
  };
}

/* ---------- Market fişi: kaydırdıkça açılan rulo ---------- */
function fis() {
  const W = 1.5, L = 3.12, N = 170, g = new Group();
  const c = document.createElement('canvas'); c.width = 768; c.height = Math.round(768 * L / W); const x = c.getContext('2d');
  const ciz = () => {
    x.clearRect(0, 0, c.width, c.height); x.fillStyle = '#FBF5E6'; x.beginPath(); x.moveTo(0, 0); x.lineTo(768, 0); x.lineTo(768, c.height - 22);
    for (let i = 24; i >= 0; i--) { x.lineTo(i * 32 - 0, c.height - 22); if (i) x.lineTo(i * 32 - 16, c.height); } x.fill();
    x.fillStyle = '#10130f'; const F = '"Plex Mono",monospace'; let y = 120;
    const orta = (s, f) => { x.font = f; x.textAlign = 'center'; x.fillText(s, 384, y); };
    const satir = (a, b, k) => { x.font = '600 ' + (k ? '44px ' : '40px ') + F; x.textAlign = 'left'; x.fillText(a, 58, y); if (b) { x.textAlign = 'right'; x.fillText(b, 710, y); } y += 66; };
    const cizgi = () => { x.fillRect(58, y - 34, 0, 0); for (let i = 58; i < 706; i += 20) x.fillRect(i, y - 36, 11, 3); y += 30; };
    orta('DİYETBÜTÇEM', '600 68px ' + F); y += 62; orta('Bütçeye göre değişim', '600 36px ' + F); y += 92; cizgi();
    satir('Listede', '', 1); satir('60 g kinoa', '35,15'); satir('150 g hindi göğsü', '79,19'); satir('150 g somon', '149,70'); satir('Toplam', '264,04', 1); y += 12; cizgi();
    satir('Yerine', '', 1); satir('60 g bulgur', '3,00'); satir('150 g tavuk göğsü', '49,35'); satir('150 g hamsi', '59,70'); satir('Toplam', '112,05', 1); y += 12; cizgi();
    y += 44; x.font = '600 76px ' + F; x.textAlign = 'left'; x.fillText('Fark', 58, y); x.textAlign = 'right'; x.fillText('151,99 ₺', 710, y); y += 100;
    x.fillStyle = '#0E4B3B'; x.fillRect(58, y - 30, 652, 118); x.fillStyle = '#fff'; orta2();
    function orta2() { x.font = '600 38px ' + F; x.textAlign = 'center'; x.fillText('Miktar aynı, grup aynı', 384, y + 42); }
    x.fillStyle = '#22251f'; y += 150; let i = 90; tohum = 99; while (i < 676) { const w = 3 + Math.floor(rast() * 4) * 3; x.fillRect(i, y, w, 120); i += w + 4 + Math.floor(rast() * 3) * 3; }
  };
  // Fişi sen değiştir: her satır listedeki besin ya da ucuz karşılığı
  const URUN = [['60 g kinoa', 35.15, '60 g bulgur', 3.00], ['150 g hindi göğsü', 79.19, '150 g tavuk göğsü', 49.35], ['150 g somon', 149.70, '150 g hamsi', 59.70]], SAT = [];
  const tl = v => v.toFixed(2).replace('.', ',');
  const cizSecim = sec => {
    x.clearRect(0, 0, c.width, c.height); x.fillStyle = '#FBF5E6'; x.beginPath(); x.moveTo(0, 0); x.lineTo(768, 0); x.lineTo(768, c.height - 22);
    for (let i = 24; i >= 0; i--) { x.lineTo(i * 32, c.height - 22); if (i) x.lineTo(i * 32 - 16, c.height); } x.fill();
    const F = '"Plex Mono",monospace', cizgi = y => { x.fillStyle = '#10130f'; for (let i = 58; i < 706; i += 20) x.fillRect(i, y, 11, 3); }, yaz = (a, X, Y, b, h, k = '#10130f') => { x.fillStyle = k; x.font = '600 ' + b + 'px ' + F; x.textAlign = h; x.fillText(a, X, Y); };
    yaz('DİYETBÜTÇEM', 384, 120, 68, 'center'); yaz('Satıra dokun, ucuzuyla değiştir', 384, 182, 34, 'center'); cizgi(222); let y = 250, top = 0;
    URUN.forEach((u, i) => { const d = sec[i]; SAT[i] = [y, y + 250]; if (d) { x.fillStyle = '#F6D99B'; x.fillRect(36, y + 8, 696, 232); }
      yaz(d ? u[2] : u[0], 58, y + 78, 46, 'left'); yaz(tl(d ? u[3] : u[1]), 710, y + 150, 64, 'right'); top += d ? u[3] : u[1];
      if (d) { yaz(u[0] + ' ' + tl(u[1]), 58, y + 206, 32, 'left', '#6d6a5c'); x.fillStyle = '#6d6a5c'; x.fillRect(58, y + 194, x.measureText(u[0] + ' ' + tl(u[1])).width, 4); } else yaz('dokun: ' + u[2], 58, y + 206, 32, 'left', '#6d6a5c');
      y += 250; cizgi(y); });
    yaz('Toplam', 58, y + 96, 56, 'left'); yaz(tl(top) + ' ₺', 710, y + 96, 64, 'right'); const fark = 264.04 - top;
    x.fillStyle = fark > .01 ? '#0E4B3B' : '#d9d2bf'; x.fillRect(58, y + 140, 652, 124); yaz(fark > .01 ? tl(fark) + ' ₺ daha ucuz' : 'Henüz değişim yok', 384, y + 216, 42, 'center', fark > .01 ? '#fff' : '#5a574b');
    x.fillStyle = '#22251f'; tohum = 99; for (let i = 90; i < 676;) { const w = 3 + Math.floor(rast() * 4) * 3; x.fillRect(i, y + 310, w, c.height - y - 370); i += w + 4 + Math.floor(rast() * 3) * 3; }
    return top;
  };
  ciz(); const doku = new CanvasTexture(c); doku.colorSpace = SRGBColorSpace; doku.anisotropy = 8;
  const geo = new PlaneGeometry(W, L, 1, N);
  const m = new Mesh(geo, new MeshStandardMaterial({ map: doku, roughness: .8, side: DoubleSide, alphaTest: .5 })); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; g.add(m);
  let son = -1;
  return {
    g, boy: L, sec: null, URUN, m, yenile() { const t = this.sec ? cizSecim(this.sec) : ciz(); doku.needsUpdate = true; return t; }, satir(v) { const y = (1 - v) * c.height; return SAT.findIndex(q => y >= q[0] && y < q[1]); },
    guncelle(a, t) {
      const acik = ara(.62, L, a), p = geo.attributes.position;
      const kalan = L - acik, D = .035, R0 = Math.sqrt(.012 + kalan * D / Math.PI);
      let y = 0, z = 0, aci = 0; const ds = L / N;
      for (let i = 0; i <= N; i++) {
        const s = i * ds;
        const dalga = Math.sin(s * 1.7 - t * .9) * .05 * Math.min(1, s) * (.4 + .6 * a);
        for (let j = 0; j < 2; j++) p.setXYZ(i * 2 + j, (j - .5) * W, L / 2 + y, z + dalga * (s < acik ? 1 : 0) + (s >= acik ? Math.sin(acik * 1.7 - t * .9) * .05 * Math.min(1, acik) * (.4 + .6 * a) : 0));
        if (s >= acik) { const R = Math.sqrt(Math.max(.012, R0 * R0 - (s - acik) * D / Math.PI)); aci += ds / R; } else aci = kis((s - acik + .25) / .25) * .0;
        y -= Math.cos(aci) * ds; z += Math.sin(aci) * ds;
      }
      p.needsUpdate = true; geo.computeVertexNormals(); son = a;
    }
  };
}

/* ---------- Sahne ---------- */
export function baslat(tuval, azHareket) {
  const cizici = new WebGLRenderer({ canvas: tuval, alpha: true, antialias: true, powerPreference: 'high-performance' });
  cizici.toneMapping = ACESFilmicToneMapping; cizici.toneMappingExposure = 1.05;
  cizici.shadowMap.enabled = true; cizici.shadowMap.type = PCFShadowMap;
  const sahne = new Scene(), kam = new PerspectiveCamera(24, 1, .1, 60), UZ = 14; kam.position.z = UZ;
  const pm = new PMREMGenerator(cizici); sahne.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const gok = new HemisphereLight('#ffffff', '#8aa79c', .5), anahtar = new DirectionalLight('#fff3e0', 2.4), kenar = new DirectionalLight('#8FE0BE', .6);
  anahtar.position.set(5, 7, 8); anahtar.castShadow = true; anahtar.shadow.mapSize.set(2048, 2048); anahtar.shadow.bias = -.0004; anahtar.shadow.normalBias = .02;
  Object.assign(anahtar.shadow.camera, { left: -6, right: 6, top: 4, bottom: -4, near: 1, far: 26 });
  kenar.position.set(-6, 3, -5); sahne.add(gok, anahtar, kenar);
  const oda = yurtOdasi(), m = mum(), f = fis(); sahne.add(oda.g, m.g, f.g);
  document.fonts.load('600 20px "Plex Mono"', 'DİÜ₺').then(() => f.yenile()).catch(() => {});
  document.fonts.load('400 20px "Plex Mono"', 'ğş').then(() => f.yenile()).catch(() => {});

  // Işık tozları: her sahnede aynı bal rengi, kaydırdıkça nesnelerden daha yavaş akar
  const TN = 90, tz = [...Array(TN)].map(() => ({ x: rast() - .5, y: rast(), z: (rast() - .5) * 6, h: .25 + rast() * .75, f: rast() * 6.28 }));
  const tc = document.createElement('canvas'); tc.width = tc.height = 32; { const q = tc.getContext('2d'), gr = q.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 32, 32); }
  const tg = new BufferGeometry(); tg.setAttribute('position', new BufferAttribute(new Float32Array(TN * 3), 3));
  const toz = new Points(tg, new PointsMaterial({ map: new CanvasTexture(tc), color: '#F3B24C', size: .12, transparent: true, opacity: .85, depthWrite: false, blending: AdditiveBlending })); toz.frustumCulled = false; sahne.add(toz);

  const el = id => document.getElementById(id), B = { yurt: el('yurt-yasantisi'), tlc: el('the-last-candle'), db: el('diyetbutcem') };
  const vuruslar = [...document.querySelectorAll('.vurus')].map(e => ({ k: e.dataset.sahne, ps: [...e.children], es: [...e.children].map(q => +q.dataset.p), n: 0 }));
  const sayac = el('sayac'), kok = document.documentElement;
  let G, Y, Yc, wp, dar, yer = {};
  function olc() {
    const g = kok.clientWidth, yc = tuval.clientHeight, y = document.querySelector('.arka').clientHeight;
    for (const k in B) { const r = B[k].getBoundingClientRect(); yer[k] = { ust: r.top + scrollY, boy: r.height }; }
    if (g === G && yc === Yc && y === Y) return;
    G = g; Yc = yc; Y = y; dar = G < 760 || G / Y < .95;
    const golge = dar ? 1024 : 2048; if (anahtar.shadow.mapSize.x !== golge) { anahtar.shadow.mapSize.set(golge, golge); if (anahtar.shadow.map) { anahtar.shadow.map.dispose(); anahtar.shadow.map = null; } }
    cizici.setPixelRatio(Math.min(devicePixelRatio || 1, dar ? 1.75 : 2)); cizici.setSize(G, Yc, false);
    kam.aspect = G / Yc; kam.updateProjectionMatrix(); wp = 2 * UZ * Math.tan(kam.fov * Math.PI / 360) / Yc;
    kirli = true; ekranResmi();
  }
  const koy = (n, cx, cy, h) => { n.g.position.set((cx - G / 2) * wp, (Yc / 2 - cy) * wp, 0); n.g.scale.setScalar(h * wp / n.boy); return h * wp / n.boy; };
  const fare = { x: 0, y: 0, hx: 0, hy: 0 };
  if (!azHareket && matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { fare.hx = e.clientX / innerWidth - .5; fare.hy = e.clientY / innerHeight - .5; }, { passive: true });
  // Odayla oynama: sürükleyince döner; lamba, dolap ve bavul dokununca tepki verir
  const oyun = { acik: false, cevir: 0, hiz: 0, tut: null, gece: 0, geceH: 0, kapak: 0, kapakH: 0, zip: 9 };
  const isin = new Raycaster(), nokta = new Vector2();
  const neVar = e => { const k = tuval.getBoundingClientRect(); nokta.set((e.clientX - k.left) / k.width * 2 - 1, -(e.clientY - k.top) / k.height * 2 + 1); isin.setFromCamera(nokta, kam); const v = isin.intersectObject(oda.g, true).find(q => q.object !== oda.yuz); if (!v || ek.gz > .02) return null; let o = v.object; while (o && !o.userData.is) o = o.parent; return o ? o.userData.is : 'oda'; };
  B.yurt.addEventListener('pointerdown', e => { if (!oyun.acik || e.target.closest('a,button')) return; oyun.tut = { x: e.clientX, y: e.clientY, son: e.clientX, yol: 0 }; });
  addEventListener('pointermove', e => {
    if (!oyun.acik) return; const h = oyun.tut;
    if (h) { const dx = e.clientX - h.son; h.son = e.clientX; h.yol += Math.abs(dx); oyun.hiz = dx * .006; oyun.cevir += oyun.hiz; }
    else if (e.pointerType === 'mouse' && Math.abs(durum('yurt').o) < Y * .5) { const n = neVar(e); B.yurt.style.cursor = !n ? '' : n === 'oda' ? 'grab' : 'pointer'; }
  }, { passive: true });
  const birak = e => { const h = oyun.tut; oyun.tut = null; if (!h || e.type === 'pointercancel' || h.yol > 7 || Math.abs(e.clientY - h.y) > 9) return; oyun.dokun(neVar(e)); };
  oyun.dokun = n => { if (n === 'lamba') oyun.geceH = 1 - oyun.geceH; else if (n === 'dolap') oyun.kapakH = 1 - oyun.kapakH; else if (n === 'bavul') oyun.zip = 0; };
  addEventListener('pointerup', birak); addEventListener('pointercancel', birak);
  let kirli = true, bas0 = 0, acilis = azHareket || scrollY > innerHeight ? 1 : 0; const yv = { yurt: 0, tlc: 0, db: 0 };
  // Ekrana girme, gerçek saat, fiş
  const ek = { gir: false, saat: null, fisZip: 0, toplam: 264.04, gz: 0, resim: '' };
  // Yaklaşma bitince dizüstünün ekranının sayfadaki eni (px): geniş ekranda çerçevesi de görünür, dar ekranda tam en
  const ekranEni = () => G / Y > 1.05 ? Math.min(G * .9, (Y - 112) / .5625) : G;
  // Ekrandaki görüntü, sayfadaki .baslat bölümünün resmidir; dar ekranda yazıları büyük olanı kullanılır
  const ekranResmi = () => {
    const ad = ekranEni() < 760 ? 'ekran-dar' : 'ekran'; if (!ek.gir || ad === ek.resim) return; ek.resim = ad;
    new TextureLoader().load(`assets/yurt/${ad}.webp?v=1`, q => { if (ek.resim !== ad) return; q.colorSpace = SRGBColorSpace; q.anisotropy = 8; const m = oda.yuz.material, eski = m.map; m.map = q; m.needsUpdate = true; if (eski) eski.dispose(); });
  };
  function durum(k) { // o: sahnenin ekrandaki dikey kayması (px), p: sabitken ilerleme
    const s = yer[k], gir = scrollY - s.ust, tam = s.boy - Y, pay = tam - (k === 'yurt' && ek.gir ? 1.5 * Y : 0);
    return { o: gir < 0 ? -gir : gir > tam ? tam - gir : 0, p: pay > 4 ? kis(gir / pay) : 1, z: tam > pay ? kis((gir - pay) / (.92 * Y)) : 0, gir };
  }
  function kare(ms) {
    requestAnimationFrame(kare); if (document.hidden) return;
    if (!bas0) { bas0 = ms; tuval.style.opacity = 1; }
    if (acilis < 1) acilis = kis((ms - bas0) / 2000);
    const ac = 1 - Math.pow(1 - acilis, 3), t = azHareket ? 0 : ms / 1000, D = { yurt: durum('yurt'), tlc: durum('tlc'), db: durum('db') };
    for (const k in D) { const h = azHareket ? 1 : D[k].p; yv[k] = Math.abs(h - yv[k]) < .0005 ? h : yv[k] + (h - yv[k]) * .14; }
    vuruslar.forEach(v => { const p = yv[v.k]; let n = 0; v.es.forEach((e, i) => { if (p >= e) n = i; }); if (azHareket) n = v.ps.length - 1; if (n !== v.n) { v.n = n; v.ps.forEach((q, i) => q.classList.toggle('acik', i === n)); } });
    fare.x += (fare.hx - fare.x) * .06; fare.y += (fare.hy - fare.y) * .06;
    const basta = scrollY < Y * 1.05, gor = k => Math.abs(D[k].o) < Y * 1.05;
    oda.g.visible = basta || gor('yurt'); m.g.visible = basta || gor('tlc'); f.g.visible = basta || gor('db');
    if (!oda.g.visible && !m.g.visible && !f.g.visible) { if (kirli) { cizici.clear(); kirli = false; } return; }
    kirli = true;
    const s = scrollY;
    let gece = 0;
    if (oda.g.visible) {
      const gt = yum(kis(s / yer.yurt.ust)), p = yv.yurt;
      const bas = dar ? [G * .5, Y * .475, Math.min(G * .62, Y * .25)] : [G * .655, Y * .295, Math.min(Y * .4, G * .225)];
      const son = dar ? [G * .5, Y * .475, Math.min(G * .76, Y * .36)] : [G * .5, Y * .60, Math.min(Y * .62, G * .4)];
      const dag = azHareket ? 0 : acilis < 1 ? (1 - ac) * .9 : yum(dilim(p, .02, .34)) * (1 - yum(dilim(p, .5, .88)));
      const h = ara(bas[2], son[2], gt) * (1 - dag * (dar ? .3 : .06));
      const cy = ara(bas[1], son[1], gt) + (D.yurt.o < 0 ? D.yurt.o : 0);
      let ol = koy(oda, ara(bas[0], son[0], gt), cy, h);
      oda.g.rotation.set(.5 + fare.y * .12, -Math.PI / 4 + (gt * .3 - p * .6) + fare.x * .3 + Math.sin(t * .4) * .04, 0);
      if (!oyun.acik) { oyun.geceH = 0; oyun.kapakH = 0; }
      if (!oyun.tut) { oyun.cevir += oyun.hiz; oyun.hiz *= .93; oyun.cevir += (kis(oyun.cevir, -.7, .7) - oyun.cevir) * .12; if (!oyun.acik || gt < 1 || D.yurt.o) oyun.cevir *= .92; }
      oda.g.rotation.y += oyun.cevir;
      oyun.gece += (oyun.geceH * gt - oyun.gece) * .1; oyun.kapak += (oyun.kapakH - oyun.kapak) * .12; oyun.zip = Math.min(9, oyun.zip + .016);
      oda.gece = oyun.gece; oda.mentese.rotation.y = -1.95 * oyun.kapak;
      const zp = oyun.zip < 1.1 ? oyun.zip / 1.1 : 0; oda.donme.position.y = Math.abs(Math.sin(zp * Math.PI * 2)) * .42 * (1 - zp); oda.donme.rotation.y = yum(zp) * Math.PI * 2;
      oda.cam.emissiveIntensity = ara(.7, .05, oyun.gece); oda.cam.color.set('#FFE3A6').lerp(new Color('#16324A'), oyun.gece); oda.ekran.emissiveIntensity = ara(.7, 2.2, oyun.gece);
      B.yurt.style.setProperty('--gece-oda', oyun.gece.toFixed(3));
      oda.guncelle(dag, t, ol);
      // Dizüstüne yaklaş: oda, ekranla karşı karşıya gelene kadar döner
      ek.gz += (D.yurt.z - ek.gz) * .16; if (Math.abs(ek.gz - D.yurt.z) < .0006) ek.gz = D.yurt.z;
      const z = ek.gir ? ek.gz : 0; oda.yuz.visible = ek.gir && !!oda.yuz.material.map; if (oda.yuz.visible) oda.ekran.emissiveIntensity = 0;
      if (z > 0) {
        const u = yum(z), rot = yum(kis(z * 1.5)), g = oda.g, C = new Vector3(.78, -.0455, -1.4015), eski = C.clone().applyEuler(g.rotation).multiplyScalar(ol).add(g.position);
        g.rotation.set(ara(g.rotation.x, .22, rot), ara(g.rotation.y, 0, rot), 0);
        const hedef = wp * ekranEni() / .38; ol = ol * Math.pow(hedef / ol, u); g.scale.setScalar(ol);
        eski.x = ara(eski.x, 0, yum(kis(z * 1.7))); eski.y = ara(eski.y, (Yc - Y) / 2 * wp + D.yurt.o * -wp, yum(kis(z * 1.7))); eski.z = ara(eski.z, 0, rot);
        g.position.copy(eski).sub(C.applyEuler(g.rotation).multiplyScalar(ol));
        oda.sandalye.position.x += 1.5 * yum(kis(z * 2.2)); oda.bavulP.position.x += 1.2 * yum(kis(z * 2.2));
      }
      B.yurt.style.setProperty('--gir', z.toFixed(3));
      { const w = .38 * ol / wp; B.yurt.style.setProperty('--ew', w.toFixed(0) + 'px'); B.yurt.style.setProperty('--eh', (w * .5625).toFixed(0) + 'px'); }
      B.yurt.classList.toggle('ekranda', z > .985);
    }
    if (m.g.visible) {
      let ol, b = 1, y = 1;
      if (basta && D.tlc.gir < -Y) {
        b = dilim(acilis, 0, .8); y = yum(dilim(acilis, .78, 1));
        ol = dar ? koy(m, G * .2, Y * .665 - s * 1.15, Y * .225) : koy(m, G * .925, Y * .73 - s * 1.15, Math.min(Y * .42, G * .24));
        m.g.rotation.set(.12 + fare.y * .15, t * .25 + fare.x * .6 - (1 - ac) * 3, dar ? .1 : .08);
      } else {
        const p = yv.tlc; b = azHareket ? 1 : dilim(p, 0, .62); y = azHareket ? 1 : yum(dilim(p, .64, .78)); gece = 1;
        ol = koy(m, G * .5, Y * (dar ? .51 : .49) + D.tlc.o, dar ? Math.min(Y * .42, G * 1.1) : Y * .8);
        m.g.rotation.set(.16 + fare.y * .12, p * 2.6 + t * .08 + fare.x * .5, 0);
        B.tlc.style.setProperty('--isik', y.toFixed(3));
      }
      m.isikta(gece ? 1 : .8, gece ? .62 * y : .3); m.guncelle(b, y, t, ol);
    }
    if (f.g.visible) {
      let a;
      if (basta && D.db.gir < -Y) {
        a = (.42 + Math.sin(t * .5) * .03) * ac; dar ? koy(f, G * .79, Y * .685 - s * .9, Y * .22) : koy(f, G * .89, Y * .40 - s * .9, Math.min(Y * .6, G * .34));
        f.g.rotation.set(-.06 + fare.y * .15, -.42 + fare.x * .5, -.05);
      } else {
        const p = yv.db; a = azHareket ? 1 : yum(dilim(p, 0, .72));
        dar ? koy(f, G * .5, (f.sec ? (Y * 1.275 - 265) / 2 : Y * .48) + D.db.o, f.sec ? Math.min(G * 1.5, (Y * .725 - 265) * .94) : Y * .36) : koy(f, G * .85, Y * .52 + D.db.o, Math.min(Y * .84, G * .5));
        f.g.rotation.set(-.04 + fare.y * .12, ara(-.75, -.2, a) + fare.x * .4, ara(.1, .035, a));
        if (f.sec) { ek.gosterge = (ek.gosterge ?? 264.04) + (ek.toplam - (ek.gosterge ?? 264.04)) * .14; ek.fisZip *= .9; f.g.rotation.z += Math.sin(ek.fisZip * 9) * ek.fisZip * .12; f.g.scale.multiplyScalar(1 + ek.fisZip * .05); }
        if (sayac) { const v = (f.sec ? ek.gosterge : ara(264.04, 112.05, yum(dilim(p, .3, .74)))).toFixed(2).replace('.', ','); if (sayac.textContent !== v) sayac.textContent = v; }
      }
      f.guncelle(a, t);
    }
    { const p = tg.attributes.position, gh = G * wp * 1.25, yh = Yc * wp * 1.25;
      tz.forEach((q, i) => { let y = (q.y + t * .012 * q.h + s * wp * .35 * q.h / yh) % 1; p.setXYZ(i, q.x * gh + Math.sin(t * .3 * q.h + q.f) * .15, (y - .5) * yh, q.z); }); p.needsUpdate = true; }
    sahne.environmentIntensity = gece ? .13 : .55; gok.intensity = gece ? .12 : .5; anahtar.intensity = gece ? .35 : 2.4; kenar.intensity = gece ? 1.1 : .5; kenar.color.set(gece ? '#FFD9A0' : '#8FE0BE');
    if (ek.saat !== null) {
      const h = ek.saat, gun = yum(kis((h - 5.6) / 2)) * (1 - yum(kis((h - 16.6) / 2.2))), alt = Math.max(0, 1 - Math.abs(h - 6.8) / 1.5, 1 - Math.abs(h - 17.2) / 1.6);
      oda.cam.color.set('#132B45').lerp(new Color('#CFE9F2'), gun).lerp(new Color('#FF9A4D'), alt * .85); oda.cam.emissive.copy(oda.cam.color); oda.cam.emissiveIntensity = ara(.35, .75, Math.max(gun, alt));
      if (!gece) { const n = 1 - gun; anahtar.color.set('#fff3e0').lerp(new Color('#FF9550'), alt * .8); if (basta && s < Y * .6) { const k = 1 - .62 * n * (1 - oyun.gece); anahtar.intensity *= k; gok.intensity *= k; sahne.environmentIntensity *= k; } }
      kok.style.setProperty('--gun', gun.toFixed(3)); kok.style.setProperty('--alt', alt.toFixed(3));
    } else { anahtar.color.set('#fff3e0'); oda.cam.emissive.set('#F3B24C'); }
    // Gece yalnızca odaya vurur; giriş ekranında ışıklar açıktır
    if (oyun.gece > .002 && !gece && oda.g.visible) { const k = 1 - .86 * oyun.gece; anahtar.intensity *= k; gok.intensity *= k; kenar.intensity *= k; sahne.environmentIntensity *= 1 - .8 * oyun.gece; }
    cizici.render(sahne, kam);
  }
  olc();
  addEventListener('resize', () => { olc(); }); new ResizeObserver(olc).observe(document.body);
  if (azHareket) for (const k in yv) yv[k] = 1;
  requestAnimationFrame(kare);
  // Fişe dokunma
  B.db.addEventListener('click', e => { if (!f.sec || e.target.closest('button,a')) return; const k = tuval.getBoundingClientRect(); nokta.set((e.clientX - k.left) / k.width * 2 - 1, -(e.clientY - k.top) / k.height * 2 + 1); isin.setFromCamera(nokta, kam); f.m.geometry.computeBoundingSphere(); const v = isin.intersectObject(f.m)[0]; if (v && v.uv) { const n = f.satir(v.uv.y); if (n >= 0) fisSec(n); } });
  const fisSec = n => { f.sec[n] = !f.sec[n]; ek.toplam = f.yenile(); ek.fisZip = 1; if (ek.fisDegisti) ek.fisDegisti(f.sec, ek.toplam); };
  return { oyun, yv, durum, olc, ek, fisSec,
    fisAc(v) { f.sec = v ? [false, false, false] : null; const t = f.yenile(); ek.toplam = v ? t : 264.04; ek.gosterge = 264.04; if (ek.fisDegisti) ek.fisDegisti(f.sec, ek.toplam); },
    girAc(v) { ek.gir = v; ekranResmi(); olc(); } };
}
