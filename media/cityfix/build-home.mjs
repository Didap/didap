// Scrive home/index.html (1920x1152) e home-mobile/index.html (1080x2340): lo sfondo della
// home del sito per CityFix. Solo la mappa di Brindisi dell'hero, ferma, e tre segnaposto
// che cadono uno dopo l'altro con un rimbalzo e un'onda attorno: rosso (segnalata), giallo
// (in lavorazione), verde (riparata). Poi il giallo e il rosso diventano verdi, i segnaposto
// spariscono e torna la mappa vuota del primo fotogramma, così il loop non si vede. Senza
// parole: lo stesso video serve la home italiana e inglese.
// Il logo non c'è: il sito mette sopra cityfix-wordmark.svg. Colori della landing. Legge solo
// file del repo: le icone da pixel-icons.json e le strade da osm/roads.json (OpenStreetMap,
// ODbL).
// Esegui: node media/cityfix/build-home.mjs
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const ICONS = JSON.parse(fs.readFileSync(path.join(here, 'pixel-icons.json'), 'utf8'));
const roads = JSON.parse(fs.readFileSync(path.join(here, 'osm/roads.json'), 'utf8'));

// Stessa proiezione di build-hero.mjs (e di osm2svg.js)
const MW = 2112, MH = 1268, LAT0 = 40.6365, LON0 = 17.9445, SPAN = 0.044;
const kx = MW / SPAN;
const ky = (kx * 111.0) / (111.32 * Math.cos((LAT0 * Math.PI) / 180));
const proj = (lat, lon) => [(lon - LON0) * kx + MW / 2, (LAT0 - lat) * ky + MH / 2];
const nodes = [];
for (const e of roads.elements) {
  if (!e.geometry || !/residential|tertiary|secondary|primary|pedestrian|unclassified/.test(e.tags.highway)) continue;
  for (const p of e.geometry) nodes.push(proj(p.lat, p.lon));
}
const snap = ([x, y]) => {
  let best = [x, y], bd = Infinity;
  for (const n of nodes) {
    const dd = (n[0] - x) ** 2 + (n[1] - y) ** 2;
    if (dd < bd) { bd = dd; best = n; }
  }
  return best;
};

// Palette della landing
const C = {
  red: '#F44747', amber: '#F5A524', green: '#479B3E',
};

// La mappa può respirare (si avvicina fino a 1 + ZOOM a metà video e torna indietro), ma
// muovere tutta la mappa costa: con 0,06 il video da telefono pesa 1,1 MB invece di 0,3 e le
// strade escono sfocate. Per questo è ferma; il movimento lo fanno i segnaposto.
const ZOOM = 0;

const pinOutline = 'M12 1C6.2 1 1.5 5.7 1.5 11.5 1.5 19 12 33 12 33s10.5-14 10.5-21.5C22.5 5.7 17.8 1 12 1z';

// I tre segnaposto: dove cadono (punta, in coordinate del fotogramma, poi agganciata alla
// strada più vicina), colore e icona, quando cadono e quando diventano verdi.
const PINS = [
  { id: 'a', color: 'red', icon: 'road', drop: 0.7, fix: 7.6 },
  { id: 'b', color: 'amber', icon: 'wrench', drop: 1.45, fix: 6.7 },
  { id: 'c', color: 'green', icon: 'check', drop: 2.2 },
];

const VERSIONS = [
  {
    // Zone della home desktop: barra in alto (12%), velo in basso (ultimo 40%), menu a
    // capsula (x 90-100%, y 30-70%, contenuti entro x 76%), logo a 50% x e 38% y largo il
    // 30%. I segnaposto stanno ai lati del logo.
    dir: 'home', id: 'home', W: 1920, H: 1152, portrait: false, mapScale: 1,
    pinScale: 1.7, origin: [960, 438],
    at: { a: [380, 600], b: [600, 310], c: [1380, 640] },
  },
  {
    // Telefono verticale a tutto schermo (riferimento 390x844): logo a 50% x e 30% y in un
    // riquadro x 20-80%, y 22-38%; da y 55% in giù la nuvoletta di Didi, solo fondo calmo.
    // Un segnaposto sopra il logo (y 8-22%), due sotto (y 38-55%), a zig zag.
    dir: 'home-mobile', id: 'home-mobile', W: 1080, H: 2340, portrait: true, mapScale: 1.13,
    pinScale: 2.7, origin: [540, 702],
    at: { a: [330, 470], b: [790, 1095], c: [380, 1185] },
    fadeFrom: 0.53,
  },
];

function page(v) {
  const { id, W, H, portrait, mapScale, pinScale } = v;
  const mx = (W - MW) / 2, my = (H - MH) / 2;
  // Orizzontale: mappa al centro, misura vera. Verticale: girata di 90 gradi in senso orario
  // e ingrandita, così copre lo schermo alto.
  const toMap = portrait
    ? ([fx, fy]) => [MW / 2 + (fy - H / 2) / mapScale, MH / 2 - (fx - W / 2) / mapScale]
    : ([fx, fy]) => [MW / 2 + (fx - W / 2) / mapScale, MH / 2 + (fy - H / 2) / mapScale];
  const toFrame = portrait
    ? ([x, y]) => [W / 2 - (y - MH / 2) * mapScale, H / 2 + (x - MW / 2) * mapScale]
    : ([x, y]) => [W / 2 + (x - MW / 2) * mapScale, H / 2 + (y - MH / 2) * mapScale];
  const pw = 54 * pinScale, ph = 76.5 * pinScale;
  const tipY = (ph * 33.6) / 34; // la punta del segnaposto, col bordo bianco
  const ringW = 150 * pinScale, ringH = 50 * pinScale;
  const shW = 34 * pinScale, shH = 10 * pinScale;
  const pins = PINS.map((p) => ({ ...p, P: toFrame(snap(toMap(v.at[p.id]))).map((n) => Math.round(n)) }));
  const [ox, oy] = v.origin;

  const css = `
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: ${W}px; height: ${H}px; overflow: hidden; background: #FFFFFF; }
      #root { position: relative; width: 100%; height: 100%; overflow: hidden; }
      /* la camera: mappa e segnaposto si muovono insieme, attorno al logo */
      .cam { position: absolute; left: 0; top: 0; width: ${W}px; height: ${H}px; transform-origin: ${ox}px ${oy}px; }
      #map { position: absolute; left: ${mx.toFixed(1)}px; top: ${my.toFixed(1)}px; width: ${MW}px; height: ${MH}px;${portrait ? ` transform: rotate(90deg) scale(${mapScale});` : ''} }
      ${portrait ? `/* l'ultimo tratto in basso sta sotto la nuvoletta di Didi: la mappa si schiarisce */
      #fade { position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(255,255,255,0) ${Math.round(v.fadeFrom * 100)}%, rgba(255,255,255,0.62) ${Math.round(v.fadeFrom * 100) + 7}%, rgba(255,255,255,0.72) 100%); }` : ''}
      /* l'onda attorno alla punta, schiacciata come se stesse sulla mappa */
      .ring { position: absolute; width: ${ringW}px; height: ${ringH}px; margin: -${ringH / 2}px 0 0 -${ringW / 2}px; border-radius: 50%; border: ${(2.4 * pinScale).toFixed(1)}px solid; opacity: 0; }
      .ring.red { border-color: ${C.red}; background: rgba(244, 71, 71, 0.10); }
      .ring.amber { border-color: ${C.amber}; background: rgba(245, 165, 36, 0.12); }
      .ring.green { border-color: ${C.green}; background: rgba(71, 155, 62, 0.10); }
      /* l'ombra a terra: cresce mentre il segnaposto cade */
      .shadow { position: absolute; width: ${shW}px; height: ${shH}px; margin: -${shH / 2}px 0 0 -${shW / 2}px; border-radius: 50%; background: radial-gradient(closest-side, rgba(26, 5, 162, 0.42), rgba(26, 5, 162, 0)); opacity: 0; }
      .pin { position: absolute; width: ${pw.toFixed(1)}px; height: ${ph.toFixed(1)}px; }
      .pin-drop { position: absolute; inset: 0; opacity: 0; }
      .pin-body { position: absolute; inset: 0; transform-origin: 50% ${((tipY / ph) * 100).toFixed(1)}%; filter: drop-shadow(0 ${(3 * pinScale).toFixed(1)}px ${(4 * pinScale).toFixed(1)}px rgba(26, 5, 162, 0.28)); }
      .pin-body svg { position: absolute; left: 0; top: 0; overflow: visible; }`;

  const iconPath = (name, cls, extra = '') =>
    `<path class="${cls}" d="${ICONS[name]}" transform="translate(5.5 5) scale(0.54)" fill="#FFFFFF" shape-rendering="crispEdges"${extra}/>`;
  const pinHtml = (p) => `
          <div id="ring-${p.id}" class="ring ${p.color}" style="left:${p.P[0]}px;top:${p.P[1]}px"></div>
          <div id="ring-${p.id}2" class="ring ${p.color}" style="left:${p.P[0]}px;top:${p.P[1]}px"></div>${p.fix ? `
          <div id="ring-${p.id}-ok" class="ring green" style="left:${p.P[0]}px;top:${p.P[1]}px"></div>` : ''}
          <div id="shadow-${p.id}" class="shadow" style="left:${p.P[0]}px;top:${p.P[1]}px"></div>
          <div id="pin-${p.id}" class="pin" style="left:${(p.P[0] - pw / 2).toFixed(1)}px;top:${(p.P[1] - tipY).toFixed(1)}px">
            <div id="pin-${p.id}-drop" class="pin-drop">
              <div id="pin-${p.id}-body" class="pin-body">
                <svg width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" viewBox="0 0 24 34"><path id="pin-${p.id}-fill" d="${pinOutline}" style="fill:${C[p.color]}" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/>
                  ${iconPath(p.icon, 'icon', ` id="pin-${p.id}-icon"`)}${p.fix ? `
                  ${iconPath('check', 'icon', ` id="pin-${p.id}-check" opacity="0"`)}` : ''}</svg>
              </div>
            </div>
          </div>`;

  // Il tempo di ogni tween, in secondi
  const DROP = 0.5, H0 = Math.round(H * 0.16), EXIT = [10.2, 10.35, 10.5];
  const js = [];
  const ring = (sel, at, dur = 1.5) =>
    js.push(`tl.fromTo('${sel}', { opacity: 0.9, scale: 0.15 }, { opacity: 0, scale: 1.5, duration: ${dur}, ease: 'power2.out', immediateRender: false }, ${at.toFixed(2)});`);
  pins.forEach((p, i) => {
    const land = p.drop + DROP;
    js.push(`// segnaposto ${p.id} (${p.color}): cade a ${p.drop} s`);
    js.push(`tl.fromTo('#pin-${p.id}-drop', { opacity: 0, y: -${H0} }, { opacity: 1, y: 0, duration: ${DROP}, ease: 'power3.in' }, ${p.drop});`);
    js.push(`tl.fromTo('#shadow-${p.id}', { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: ${DROP}, ease: 'power3.in' }, ${p.drop});`);
    // all'impatto si schiaccia e torna su con una molla
    js.push(`tl.fromTo('#pin-${p.id}-body', { scaleX: 1, scaleY: 1 }, { scaleX: 1.2, scaleY: 0.76, duration: 0.08, ease: 'power1.out', immediateRender: false }, ${land.toFixed(2)});`);
    js.push(`tl.to('#pin-${p.id}-body', { scaleX: 1, scaleY: 1, duration: 0.85, ease: 'elastic.out(1.2, 0.38)' }, ${(land + 0.08).toFixed(2)});`);
    ring(`#ring-${p.id}`, land);
    ring(`#ring-${p.id}2`, land + 0.28);
    // un'onda leggera ogni 2,6 s finché resta del suo colore, poi verde
    const end = EXIT[i] - 1.2;
    for (let t = land + 2.6; t < (p.fix ?? end); t += 2.6) if (t < end) ring(`#ring-${p.id}`, t, 1.4);
    if (p.fix) {
      js.push(`// ${p.id} riparato: salta, diventa verde con la spunta`);
      js.push(`tl.to('#pin-${p.id}-body', { y: -${(12 * pinScale).toFixed(0)}, duration: 0.22, ease: 'power2.out' }, ${p.fix});`);
      js.push(`tl.to('#pin-${p.id}-body', { y: 0, duration: 0.5, ease: 'bounce.out' }, ${(p.fix + 0.22).toFixed(2)});`);
      // il colore cambia di colpo in cima al salto (una dissolvenza passerebbe dal marrone)
      const top = (p.fix + 0.2).toFixed(2);
      js.push(`tl.set('#pin-${p.id}-fill', { fill: '${C.green}' }, ${top});`);
      js.push(`tl.set('#pin-${p.id}-icon', { opacity: 0 }, ${top});`);
      js.push(`tl.set('#pin-${p.id}-check', { opacity: 1 }, ${top});`);
      js.push(`tl.fromTo('#pin-${p.id}-body', { scaleX: 1.14, scaleY: 1.14 }, { scaleX: 1, scaleY: 1, duration: 0.6, ease: 'elastic.out(1.2, 0.4)', immediateRender: false }, ${top});`);
      ring(`#ring-${p.id}-ok`, p.fix + 0.45);
      for (let t = p.fix + 0.45 + 2.6; t < end; t += 2.6) ring(`#ring-${p.id}-ok`, t, 1.4);
    }
    // alla fine si alza un poco e sparisce, nell'ordine in cui è caduto
    js.push(`tl.to('#pin-${p.id}-drop', { opacity: 0, y: -${(24 * pinScale).toFixed(0)}, scale: 0.4, transformOrigin: '50% ${((tipY / ph) * 100).toFixed(0)}%', duration: 0.4, ease: 'back.in(1.6)' }, ${EXIT[i]});`);
    js.push(`tl.to('#shadow-${p.id}', { opacity: 0, scale: 0.3, duration: 0.4, ease: 'power2.in' }, ${EXIT[i]});`);
  });

  const html = `<!doctype html>
<html lang="it">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${W}, height=${H}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
    <style>
      /* CityFix, sfondo della home: tre segnaposto che cadono sulla mappa di Brindisi. Generato da build-home.mjs */${css}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="${id}" data-start="0" data-duration="12" data-width="${W}" data-height="${H}">
      <div id="stage" class="clip" data-start="0" data-duration="12" data-track-index="0" data-layout-allow-overflow data-layout-allow-overlap>
        <div id="cam-map" class="cam">
          <img id="map" src="assets/brindisi.svg" alt="" />
        </div>${portrait ? `
        <div id="fade"></div>` : ''}
        <div id="cam-pins" class="cam">${pins.map(pinHtml).join('')}
        </div>
      </div>
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });

${ZOOM ? `
      // la mappa respira: si avvicina fino a metà e torna alla misura del primo fotogramma
      tl.fromTo('.cam', { scale: 1 }, { scale: ${1 + ZOOM}, duration: 6, ease: 'sine.inOut' }, 0);
      tl.to('.cam', { scale: 1, duration: 6, ease: 'sine.inOut' }, 6);
` : ''}
      ${js.join('\n      ')}

      tl.set({}, {}, 12);
      window.__timelines['${id}'] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
`;
  return { html, pins };
}

for (const v of VERSIONS) {
  const d = path.join(here, v.dir);
  fs.mkdirSync(path.join(d, 'assets'), { recursive: true });
  const { html, pins } = page(v);
  fs.writeFileSync(path.join(d, 'index.html'), html);
  console.log(v.dir, pins.map((p) => `${p.id} ${p.P.join(',')}`).join('  '));
}
