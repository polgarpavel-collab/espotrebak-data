/* Účel:  ilustrační obrázky pro produkty bez fotky – verze 3 (realističtější tvar výrobků)
   Web:   espotrebak.cz (Eshop-rychle, šablona New York)
   Datum: 11. 12. 2026
   Výstup: PNG 800×800 (+ náhledový list) do složky z argumentu
   Spuštění: node esp-ilustrace-v3.js <výstupní složka>                                     */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const D = __dirname;
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(path.join(D, f)).toString('base64');

// --- společné přechody a stíny (paleta webu + neutrální plasty) ---
const DEFS = `<defs>
<linearGradient id="blkTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4a4f"/><stop offset="1" stop-color="#2a2a2e"/></linearGradient>
<linearGradient id="blkFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2c30"/><stop offset=".55" stop-color="#1b1b1e"/><stop offset="1" stop-color="#0f0f11"/></linearGradient>
<linearGradient id="grey" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d9296"/><stop offset="1" stop-color="#5f6468"/></linearGradient>
<linearGradient id="greyV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ced2"/><stop offset="1" stop-color="#8a9096"/></linearGradient>
<linearGradient id="drum" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd0a0"/><stop offset=".35" stop-color="#2f9a5c"/><stop offset="1" stop-color="#145a33"/></linearGradient>
<linearGradient id="rubber" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a6a70"/><stop offset=".4" stop-color="#2a2a2e"/><stop offset="1" stop-color="#111"/></linearGradient>
<linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f4f5"/><stop offset=".5" stop-color="#b8bec3"/><stop offset="1" stop-color="#7e868c"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe7a0"/><stop offset="1" stop-color="#c79a2c"/></linearGradient>
<linearGradient id="orange" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB23A"/><stop offset="1" stop-color="#E07A00"/></linearGradient>
<linearGradient id="paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef0f2"/><stop offset="1" stop-color="#cfd4d8"/></linearGradient>
<linearGradient id="core" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9b384"/><stop offset="1" stop-color="#9b7246"/></linearGradient>
<linearGradient id="film" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a40"/><stop offset=".3" stop-color="#1c1c20"/><stop offset="1" stop-color="#08080a"/></linearGradient>
<linearGradient id="box" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2bb85"/><stop offset="1" stop-color="#c79a5c"/></linearGradient>
<linearGradient id="boxS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c99d62"/><stop offset="1" stop-color="#a97d44"/></linearGradient>
<radialGradient id="bg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#FFFCF5"/><stop offset=".65" stop-color="#FFF3DD"/><stop offset="1" stop-color="#FBE3B8"/></radialGradient>
<radialGradient id="floor" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#5A4636" stop-opacity=".30"/><stop offset="1" stop-color="#5A4636" stop-opacity="0"/></radialGradient>
<filter id="sh" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#2E1D0E" flood-opacity=".25"/></filter>
<pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="2.4" fill="#F99502" opacity=".13"/></pattern>
</defs>`;

// stín pod výrobkem
const floor = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#floor)"/>`;

// ozubené kolo (pro konce válců a toneru)
function gear(cx, cy, r, teeth, fill, hole) {
  let d = '';
  for (let i = 0; i < teeth * 2; i++) {
    const a = Math.PI * i / teeth, rr = i % 2 ? r * 0.82 : r;
    const a2 = Math.PI * (i + 1) / teeth;
    d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1) + ' L' + (cx + rr * Math.cos(a2)).toFixed(1) + ' ' + (cy + rr * Math.sin(a2)).toFixed(1);
  }
  return `<path d="${d}Z" fill="${fill}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.35}" fill="${hole}"/>`;
}

// --- piktogramy výrobků (prostor zhruba x 90–710, y 110–560) ---
const P = {
// Laserový toner: protáhlá černá kazeta v pohledu 3/4, šedé čelo s ozubením,
// zelený fotoválec u spodní hrany, madlo s žebrováním, oranžová ochranná páska.
toner: `${floor(410, 520, 300, 40)}
<g filter="url(#sh)">
  <!-- horní plocha -->
  <path d="M150 292 L560 236 Q575 234 588 240 L670 282 L262 344 Z" fill="url(#blkTop)"/>
  <!-- přední plocha se zaobleným spodkem -->
  <path d="M262 344 L670 282 L670 392 Q670 418 646 424 L290 478 Q262 482 262 452 Z" fill="url(#blkFront)"/>
  <!-- zkosení horní hrany (světlo) -->
  <path d="M262 344 L670 282 L670 292 L262 355 Z" fill="#55555b"/>
  <!-- žebrování madla na horní ploše -->
  <path d="M330 300 L500 276 L540 296 L370 321 Z" fill="#232327"/>
  ${[0,1,2,3,4,5,6,7].map(i => `<path d="M${352+i*20} ${304-i*2.8} L${384+i*20} ${318-i*2.8}" stroke="#4d4d53" stroke-width="5" stroke-linecap="round"/>`).join('')}
  <!-- štítek na přední ploše -->
  <path d="M430 330 L620 304 L620 352 L430 379 Z" fill="#fff"/>
  <path d="M430 330 L452 327 L452 376 L430 379 Z" fill="#F99502"/>
  <path d="M468 338 L560 325" stroke="#2E1D0E" stroke-width="7" stroke-linecap="round"/>
  <path d="M468 356 L600 337" stroke="#b9b0a4" stroke-width="5" stroke-linecap="round"/>
  <!-- zelený fotoválec pod spodní hranou -->
  <path d="M286 470 L650 416 Q664 420 652 430 L300 484 Q282 486 286 470 Z" fill="url(#drum)"/>
  <!-- šedé čelo (levý konec) -->
  <path d="M150 292 L262 344 L262 452 Q262 482 238 474 L168 430 Q150 420 150 398 Z" fill="url(#grey)"/>
  ${gear(206, 392, 30, 14, '#b9bec2', '#4d5357')}
  <!-- oranžová ochranná páska (vytahovací) -->
  <path d="M168 318 L120 300 Q108 296 110 310 L118 352 Q120 362 132 360 L176 352 Z" fill="url(#orange)"/>
  <path d="M126 316 L150 324" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
  <!-- odlesk -->
  <path d="M300 360 L640 312" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".12"/>
</g>`,

// Inkoustová cartridge: dvě kazety (černá vpředu, barevná vzadu), zlatý čip, tryska s ochrannou páskou.
inkoust: `${floor(400, 530, 230, 36)}
<g filter="url(#sh)">
  <!-- barevná kazeta vzadu -->
  <g transform="translate(400 150)">
    <path d="M0 40 Q0 20 20 20 L170 20 Q190 20 190 40 L190 300 Q190 318 172 318 L18 318 Q0 318 0 300 Z" fill="#3a3a40"/>
    <path d="M190 40 L222 56 L222 306 L190 318 Z" fill="#26262a"/>
    <rect x="20" y="0" width="150" height="34" rx="10" fill="#2a2a2e"/>
    <rect x="18" y="96" width="154" height="128" rx="10" fill="#fff"/>
    <circle cx="58" cy="140" r="18" fill="#00A4DC"/><circle cx="95" cy="140" r="18" fill="#E4007C"/><circle cx="132" cy="140" r="18" fill="#FFD100"/>
    <rect x="36" y="178" width="118" height="10" rx="5" fill="#cfc6b8"/><rect x="36" y="198" width="80" height="10" rx="5" fill="#cfc6b8"/>
  </g>
  <!-- černá kazeta vpředu -->
  <g transform="translate(200 196)">
    <path d="M0 40 Q0 20 20 20 L190 20 Q210 20 210 40 L210 296 Q210 314 192 314 L18 314 Q0 314 0 296 Z" fill="url(#blkFront)"/>
    <path d="M210 40 L244 58 L244 300 L210 314 Z" fill="#1a1a1d"/>
    <rect x="22" y="0" width="166" height="34" rx="10" fill="#26262a"/>
    ${[0,1,2,3,4,5].map(i => `<rect x="${40+i*24}" y="6" width="10" height="22" rx="4" fill="#3d3d43"/>`).join('')}
    <!-- štítek -->
    <rect x="20" y="92" width="170" height="136" rx="10" fill="#fff"/>
    <rect x="20" y="92" width="170" height="30" rx="10" fill="#F99502"/><rect x="20" y="110" width="170" height="12" fill="#F99502"/>
    <circle cx="62" cy="168" r="22" fill="#111"/>
    <rect x="98" y="152" width="74" height="12" rx="6" fill="#2E1D0E"/><rect x="98" y="176" width="54" height="10" rx="5" fill="#cfc6b8"/>
    <rect x="40" y="204" width="130" height="10" rx="5" fill="#e6ded2"/>
    <!-- zlatý čip na boku -->
    <path d="M218 150 L238 160 L238 236 L218 228 Z" fill="url(#gold)"/>
    ${[0,1,2,3].map(i => `<path d="M222 ${166+i*16} L234 ${172+i*16}" stroke="#a37d1f" stroke-width="3"/>`).join('')}
    <!-- tryska s oranžovou ochrannou páskou -->
    <rect x="62" y="306" width="86" height="22" rx="6" fill="#2a2a2e"/>
    <path d="M52 312 L170 312 L196 340 Q200 348 190 348 L58 348 Q48 348 50 338 Z" fill="url(#orange)" opacity=".95"/>
  </g>
</g>`,

// Lahvička s inkoustem do tankových tiskáren (nový typ – návrh)
lahvicka: `${floor(400, 535, 220, 34)}
<g filter="url(#sh)">
  ${[['#00A4DC',250,0.92],['#E4007C',330,0.96],['#FFD100',490,0.96],['#1b1b1e',400,1.0]].map(([c,x,s]) => `
  <g transform="translate(${x} 520) scale(${s}) translate(-60 -360)">
    <rect x="34" y="0" width="52" height="54" rx="8" fill="#2a2a2e"/>
    ${[0,1,2,3,4].map(i => `<rect x="${40+i*9}" y="6" width="4" height="42" rx="2" fill="#45454b"/>`).join('')}
    <path d="M44 54 L76 54 L80 84 L40 84 Z" fill="#e9edf0"/>
    <path d="M40 84 Q0 96 0 140 L0 340 Q0 360 20 360 L100 360 Q120 360 120 340 L120 140 Q120 96 80 84 Z" fill="#f4f7f9" opacity=".96"/>
    <path d="M6 190 L114 190 L114 340 Q114 354 100 354 L20 354 Q6 354 6 340 Z" fill="${c}"/>
    <rect x="14" y="214" width="92" height="96" rx="8" fill="#fff"/>
    <rect x="14" y="214" width="92" height="20" rx="8" fill="#F99502"/><rect x="14" y="226" width="92" height="8" fill="#F99502"/>
    <rect x="26" y="250" width="68" height="9" rx="4" fill="#2E1D0E"/><rect x="26" y="270" width="48" height="8" rx="4" fill="#cfc6b8"/>
    <path d="M16 110 Q12 160 14 300" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".7"/>
  </g>`).join('')}
</g>`,

// TTR páska: černá role na hnědé dutince, páska se odvíjí, vpředu vytištěná etiketa.
ttr: `${floor(400, 530, 280, 38)}
<g filter="url(#sh)">
  <!-- odvinutá páska -->
  <path d="M470 262 C560 262 610 300 640 360 L700 470 L600 486 L548 380 C530 344 500 330 470 330 Z" fill="url(#film)"/>
  <!-- tělo role (válec ležící, pohled zboku na čelo) -->
  <path d="M190 180 L470 180 L470 450 L190 450 Z" fill="url(#film)"/>
  <ellipse cx="470" cy="315" rx="70" ry="135" fill="#1e1e22"/>
  <!-- dutinka přesahuje na obou stranách -->
  <path d="M150 288 L190 288 L190 342 L150 342 Z" fill="url(#core)"/>
  <ellipse cx="150" cy="315" rx="14" ry="27" fill="#7a5530"/>
  <path d="M470 288 L540 288 L540 342 L470 342 Z" fill="url(#core)"/>
  <ellipse cx="540" cy="315" rx="14" ry="27" fill="#e3c69c"/><ellipse cx="540" cy="315" rx="8" ry="17" fill="#6b4a28"/>
  <ellipse cx="190" cy="315" rx="70" ry="135" fill="#2a2a30"/>
  <ellipse cx="190" cy="315" rx="62" ry="124" fill="none" stroke="#3a3a42" stroke-width="3"/>
  <ellipse cx="190" cy="315" rx="48" ry="98" fill="none" stroke="#33333a" stroke-width="3"/>
  <ellipse cx="190" cy="315" rx="22" ry="44" fill="url(#core)"/><ellipse cx="190" cy="315" rx="12" ry="26" fill="#5c3f22"/>
  <!-- odlesk na roli -->
  <path d="M200 205 L460 205" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".12"/>
  <!-- etiketa s čárovým kódem -->
  <g transform="translate(330 420) rotate(-4)">
    <rect x="0" y="0" width="250" height="110" rx="10" fill="#fff"/>
    ${[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14].map(i => `<rect x="${20+i*9 + (i%3)*2}" y="20" width="${i%4===0?6:3}" height="56" fill="#111"/>`).join('')}
    <rect x="178" y="24" width="56" height="9" rx="4" fill="#2E1D0E"/><rect x="178" y="44" width="44" height="8" rx="4" fill="#cfc6b8"/><rect x="178" y="62" width="50" height="8" rx="4" fill="#F99502"/>
    <rect x="20" y="86" width="140" height="8" rx="4" fill="#cfc6b8"/>
  </g>
</g>`,

// Servisní díl: fotoválec (zelený válec s ozubeným kolem), pryžový podávací váleček a ozubené kolo.
servis: `${floor(400, 530, 290, 38)}
<g filter="url(#sh)">
  <!-- fotoválec -->
  <rect x="150" y="214" width="470" height="76" rx="8" fill="url(#drum)"/>
  <ellipse cx="620" cy="252" rx="16" ry="38" fill="#1f6b40"/>
  <rect x="610" y="242" width="60" height="20" rx="6" fill="url(#metal)"/>
  ${gear(150, 252, 50, 18, '#e9ebed', '#9aa1a6')}
  <circle cx="150" cy="252" r="22" fill="#c4c9cd"/><rect x="138" y="246" width="24" height="12" rx="3" fill="#7d858b"/>
  <!-- pryžový váleček na hřídeli -->
  <rect x="190" y="372" width="460" height="16" rx="8" fill="url(#metal)"/>
  <rect x="300" y="346" width="240" height="68" rx="34" fill="url(#rubber)"/>
  <ellipse cx="540" cy="380" rx="12" ry="34" fill="#3a3a40"/>
  <path d="M320 358 L520 358" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".18"/>
  <!-- malé bílé ozubené kolo -->
  ${gear(610, 430, 46, 16, '#f4f1ea', '#c9c2b4')}
  ${gear(500, 470, 30, 12, '#F99502', '#b55f00')}
</g>`,

// Velkoformát: bílá role papíru na šedé dutince, odvinutý arch s tiskem.
role: `${floor(400, 540, 300, 36)}
<g filter="url(#sh)">
  <!-- odvinutý arch -->
  <path d="M170 268 L620 268 L640 520 L150 520 Z" fill="#fbfbfa"/>
  <rect x="200" y="300" width="400" height="190" rx="6" fill="#dfeef7"/>
  <path d="M200 490 L330 360 L420 440 L480 390 L600 490 Z" fill="#6fae6a"/>
  <circle cx="540" cy="340" r="22" fill="#FFC94D"/>
  <!-- role -->
  <rect x="140" y="190" width="520" height="104" rx="52" fill="url(#paper)"/>
  <ellipse cx="660" cy="242" rx="26" ry="52" fill="#e9ecef"/>
  <ellipse cx="660" cy="242" rx="14" ry="28" fill="url(#greyV)"/><ellipse cx="660" cy="242" rx="7" ry="15" fill="#5d646a"/>
  <path d="M180 212 L630 212" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>
</g>`,

// Barvicí páska: dlouhá černá kazeta pro jehličkové tiskárny, mezi rameny napnutá páska, kolečko na navíjení.
barvici: `${floor(400, 520, 300, 36)}
<g filter="url(#sh)">
  <path d="M120 250 Q120 222 148 222 L652 222 Q680 222 680 250 L680 330 Q680 352 658 352 L600 352 L560 410 L240 410 L200 352 L142 352 Q120 352 120 330 Z" fill="url(#blkFront)"/>
  <path d="M148 222 L652 222 Q680 222 680 250 L680 262 L120 262 L120 250 Q120 222 148 222 Z" fill="#3c3c42"/>
  <!-- ramena a napnutá páska -->
  <path d="M240 410 L560 410" stroke="#4b2a6b" stroke-width="12" stroke-linecap="round"/>
  <path d="M240 410 L270 470 L530 470 L560 410" fill="none" stroke="#1d1d20" stroke-width="16" stroke-linejoin="round"/>
  <path d="M276 470 L524 470" stroke="#5b3480" stroke-width="10" stroke-linecap="round"/>
  <!-- navíjecí kolečko -->
  <circle cx="610" cy="286" r="40" fill="#2a2a2e"/><circle cx="610" cy="286" r="28" fill="#3c3c42"/>
  ${[0,1,2,3,4,5].map(i => `<path d="M610 286 L${(610+30*Math.cos(i*Math.PI/3)).toFixed(1)} ${(286+30*Math.sin(i*Math.PI/3)).toFixed(1)}" stroke="#1a1a1d" stroke-width="6"/>`).join('')}
  <!-- štítek -->
  <rect x="190" y="272" width="250" height="58" rx="8" fill="#fff"/>
  <rect x="190" y="272" width="16" height="58" rx="6" fill="#F99502"/>
  <rect x="222" y="288" width="120" height="10" rx="5" fill="#2E1D0E"/><rect x="222" y="308" width="180" height="8" rx="4" fill="#cfc6b8"/>
  <!-- vytištěné znaky jehličkovou tiskárnou -->
  <g transform="translate(300 486)">${[0,1,2,3,4,5].map(i => `<rect x="${i*34}" y="0" width="22" height="30" rx="3" fill="none" stroke="#5b3480" stroke-width="4" stroke-dasharray="3 3"/>`).join('')}</g>
</g>`,

// Fotopapír / papír v listech: balík papíru, navrchu fotografie.
papir: `${floor(400, 530, 280, 36)}
<g filter="url(#sh)">
  <path d="M170 360 L470 300 L640 380 L340 444 Z" fill="#e9e6df"/>
  <path d="M170 360 L340 444 L340 500 L170 416 Z" fill="#d9d4ca"/>
  <path d="M340 444 L640 380 L640 436 L340 500 Z" fill="#c9c3b7"/>
  ${[0,1,2,3,4,5].map(i => `<path d="M340 ${452+i*8} L640 ${388+i*8}" stroke="#fff" stroke-width="2" opacity=".8"/>`).join('')}
  <path d="M190 300 L470 244 L620 318 L340 376 Z" fill="#fff"/>
  <path d="M222 304 L466 256 L586 316 L342 365 Z" fill="#cfe6f5"/>
  <path d="M260 322 L360 270 L420 310 L470 290 L560 318 L342 365 Z" fill="#6fae6a"/>
  <circle cx="470" cy="270" r="16" fill="#FFC94D"/>
  <path d="M190 300 L340 376 L340 386 L190 310 Z" fill="#e5e1d8"/>
  <path d="M500 190 L560 170 L620 260 L560 282 Z" fill="#F99502" opacity=".9"/>
</g>`,

// Baterie (články AA/AAA): tři válcové články, jeden ležící.
baterie: `${floor(400, 530, 280, 34)}
<defs>
<linearGradient id="cylBlk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0e0e10"/><stop offset=".28" stop-color="#4b4b52"/><stop offset=".45" stop-color="#2a2a2f"/><stop offset="1" stop-color="#0b0b0d"/></linearGradient>
<linearGradient id="cylOr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b85f00"/><stop offset=".28" stop-color="#ffc25a"/><stop offset=".45" stop-color="#F99502"/><stop offset="1" stop-color="#9c5200"/></linearGradient>
<linearGradient id="cylMet" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7e868c"/><stop offset=".3" stop-color="#f4f6f7"/><stop offset=".5" stop-color="#c3c9ce"/><stop offset="1" stop-color="#6c7378"/></linearGradient>
</defs>
<g filter="url(#sh)">
  ${[[210,'cylBlk','cylOr'],[320,'cylOr','cylBlk'],[430,'cylBlk','cylOr']].map(([x,body,band]) => `
  <!-- článek AA: tělo, barevný pruh, kovový spodek a kladný pól -->
  <rect x="${x}" y="200" width="92" height="290" rx="10" fill="url(#${body})"/>
  <rect x="${x}" y="200" width="92" height="96" rx="10" fill="url(#${band})"/>
  <rect x="${x}" y="470" width="92" height="22" rx="8" fill="url(#cylMet)"/>
  <ellipse cx="${x+46}" cy="200" rx="46" ry="11" fill="url(#cylMet)"/>
  <rect x="${x+30}" y="180" width="32" height="22" rx="4" fill="url(#cylMet)"/>
  <ellipse cx="${x+46}" cy="180" rx="16" ry="5" fill="#f4f6f7"/>
  <text x="${x+46}" y="262" text-anchor="middle" font-family="Nunito Sans" font-weight="900" font-size="30" fill="${band==='cylOr'?'#2E1D0E':'#fff'}">+</text>
  <text x="${x+46}" y="400" text-anchor="middle" font-family="Nunito Sans" font-weight="900" font-size="26" fill="${body==='cylOr'?'#2E1D0E':'#F99502'}" transform="rotate(-90 ${x+46} 392)">1.5V</text>`).join('')}
  <!-- 9V baterie -->
  <rect x="545" y="300" width="120" height="190" rx="12" fill="url(#cylBlk)"/>
  <rect x="545" y="300" width="120" height="60" rx="12" fill="url(#cylOr)"/>
  <rect x="565" y="280" width="30" height="24" rx="5" fill="url(#cylMet)"/>
  <path d="M620 304 L622 284 L648 284 L650 304 Z" fill="url(#cylMet)"/>
  <text x="605" y="440" text-anchor="middle" font-family="Nunito Sans" font-weight="900" font-size="40" fill="#fff">9V</text>
</g>`,

// Baterie do notebooku: plochý černý blok s konektorem a štítkem.
'baterie-nb': `${floor(400, 520, 290, 36)}
<g filter="url(#sh)">
  <path d="M140 300 L560 240 L670 290 L250 356 Z" fill="url(#blkTop)"/>
  <path d="M250 356 L670 290 L670 360 L250 430 Z" fill="url(#blkFront)"/>
  <path d="M140 300 L250 356 L250 430 L140 372 Z" fill="#3a3a40"/>
  <path d="M260 322 L520 284 L600 318 L340 358 Z" fill="#fff"/>
  <path d="M274 326 L314 320 L378 350 L338 356 Z" fill="#F99502"/>
  <path d="M390 312 L520 293" stroke="#2E1D0E" stroke-width="7" stroke-linecap="round"/>
  <path d="M400 328 L560 305" stroke="#cfc6b8" stroke-width="5" stroke-linecap="round"/>
  <!-- konektor -->
  <path d="M560 316 L640 304 L640 336 L560 348 Z" fill="#111"/>
  ${[0,1,2,3,4,5,6].map(i => `<rect x="${570+i*10}" y="${318-i*1.5}" width="5" height="16" fill="url(#gold)"/>`).join('')}
  <!-- ikona baterie -->
  <g transform="translate(330 380)"><rect x="0" y="0" width="70" height="34" rx="6" fill="none" stroke="#F99502" stroke-width="5"/><rect x="70" y="10" width="8" height="14" rx="2" fill="#F99502"/><rect x="7" y="7" width="40" height="20" rx="3" fill="#7bc47f"/></g>
</g>`,

// Baterie do UPS: olověný akumulátor (šedý blok, červený a černý pól).
'baterie-ups': `${floor(400, 530, 260, 36)}
<g filter="url(#sh)">
  <path d="M200 250 L470 210 L620 260 L350 302 Z" fill="#3b3f44"/>
  <path d="M200 250 L350 302 L350 510 L200 456 Z" fill="#2a2d31"/>
  <path d="M350 302 L620 260 L620 466 L350 510 Z" fill="#33373c"/>
  <rect x="270" y="222" width="40" height="24" rx="4" fill="#d33"/><rect x="480" y="214" width="40" height="24" rx="4" fill="#222"/>
  <path d="M276 232 L284 232 L284 226 L292 226 L292 232 L300 232" stroke="#fff" stroke-width="3" fill="none"/>
  <rect x="380" y="340" width="200" height="110" rx="8" fill="#fff" transform="skewY(-8.5)"/>
  <rect x="380" y="340" width="200" height="28" rx="8" fill="#F99502" transform="skewY(-8.5)"/>
  <rect x="400" y="390" width="120" height="10" rx="5" fill="#2E1D0E" transform="skewY(-8.5)"/>
  <rect x="400" y="412" width="150" height="8" rx="4" fill="#cfc6b8" transform="skewY(-8.5)"/>
  <text x="250" y="400" font-family="Nunito Sans" font-weight="900" font-size="40" fill="#8a9096">12V</text>
</g>`,

// Datová média: disky CD/DVD/Blu-ray v obalu „cake box“ a jeden disk vpředu.
media: `${floor(400, 530, 270, 36)}
<g filter="url(#sh)">
  <rect x="380" y="200" width="230" height="290" rx="20" fill="#dfe7ec" opacity=".9"/>
  ${[0,1,2,3,4,5,6,7,8,9,10,11].map(i => `<ellipse cx="495" cy="${460-i*20}" rx="110" ry="24" fill="${i%2?'#cfd6db':'#e9eef1'}" stroke="#aab3b9" stroke-width="1"/>`).join('')}
  <rect x="482" y="150" width="26" height="330" rx="8" fill="#9aa3a9"/>
  <path d="M380 210 Q495 150 610 210 L610 480 Q495 520 380 480 Z" fill="#fff" opacity=".25"/>
  <!-- disk -->
  <g transform="translate(300 360)">
    <circle r="150" fill="url(#metal)"/>
    <circle r="150" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>
    <path d="M0 -150 A150 150 0 0 1 130 -75 L35 -20 A40 40 0 0 0 0 -40 Z" fill="#9ad7ff" opacity=".45"/>
    <path d="M-130 75 A150 150 0 0 1 -150 0 L-40 0 A40 40 0 0 0 -35 20 Z" fill="#ffb3e6" opacity=".45"/>
    <circle r="44" fill="#eef1f3"/><circle r="20" fill="#FFF3DD"/>
  </g>
</g>`,

// Tiskárna (multifunkce): tělo, skener nahoře, zásobník papíru, ovládací panel.
tiskarna: `${floor(400, 535, 300, 36)}
<defs>
<linearGradient id="prTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e4e7ea"/></linearGradient>
<linearGradient id="prFront" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f3f5"/><stop offset="1" stop-color="#c9ced3"/></linearGradient>
<linearGradient id="prSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9bfc5"/><stop offset="1" stop-color="#9aa1a8"/></linearGradient>
</defs>
<g filter="url(#sh)">
  <!-- tělo v pohledu 3/4: horní plocha, čelo a pravý bok -->
  <path d="M170 300 L560 300 L640 250 L250 250 Z" fill="url(#prTop)"/>
  <path d="M560 300 L640 250 L640 440 L560 495 Z" fill="url(#prSide)"/>
  <rect x="170" y="300" width="390" height="195" rx="10" fill="url(#prFront)"/>
  <!-- víko skeneru (tmavé) -->
  <path d="M175 296 L555 296 L632 248 L252 248 Z" fill="#33363a"/>
  <path d="M175 296 L555 296 L555 312 L175 312 Z" fill="#26282b"/>
  <path d="M555 296 L632 248 L632 262 L555 312 Z" fill="#1d1f22"/>
  <!-- výstup papíru s vytištěným listem -->
  <rect x="215" y="345" width="300" height="16" rx="6" fill="#26282b"/>
  <path d="M232 356 L498 356 L520 430 L210 430 Z" fill="#fff"/>
  <rect x="250" y="374" width="170" height="9" rx="4" fill="#cfc6b8"/>
  <rect x="250" y="392" width="210" height="9" rx="4" fill="#cfc6b8"/>
  <rect x="250" y="410" width="120" height="9" rx="4" fill="#F99502"/>
  <!-- zásobník papíru dole -->
  <rect x="190" y="452" width="350" height="30" rx="8" fill="#d8dce0"/>
  <rect x="320" y="462" width="90" height="8" rx="4" fill="#9aa1a8"/>
  <!-- ovládací panel na boku čela -->
  <rect x="440" y="318" width="105" height="22" rx="6" fill="#26282b"/>
  <rect x="448" y="323" width="50" height="12" rx="3" fill="#7fc3ea"/>
  <circle cx="512" cy="329" r="5" fill="#4caf50"/><circle cx="530" cy="329" r="5" fill="#F99502"/>
</g>`,

// Tiskárna štítků: kompaktní tiskárna, vychází štítek s čárovým kódem.
'tiskarna-stitku': `${floor(400, 530, 260, 36)}
<g filter="url(#sh)">
  <path d="M200 270 Q200 230 240 230 L560 230 Q600 230 600 270 L600 470 Q600 500 570 500 L230 500 Q200 500 200 470 Z" fill="#2f3236"/>
  <path d="M200 270 Q200 230 240 230 L560 230 Q600 230 600 270 L600 300 L200 300 Z" fill="#45494e"/>
  <rect x="250" y="400" width="300" height="14" rx="7" fill="#111"/>
  <rect x="230" y="330" width="90" height="40" rx="10" fill="#1d1f22"/><circle cx="252" cy="350" r="8" fill="#4caf50"/><circle cx="292" cy="350" r="8" fill="#F99502"/>
  <text x="540" y="276" text-anchor="end" font-family="Nunito Sans" font-weight="800" font-size="22" fill="#9aa1a6">LABEL</text>
  <g transform="translate(270 404)"><rect x="0" y="0" width="260" height="130" rx="8" fill="#fff"/>
    ${[0,1,2,3,4,5,6,7,8,9,10,11].map(i => `<rect x="${20+i*10+(i%3)*2}" y="22" width="${i%4===0?6:3}" height="56" fill="#111"/>`).join('')}
    <rect x="170" y="26" width="70" height="9" rx="4" fill="#2E1D0E"/><rect x="170" y="46" width="56" height="8" rx="4" fill="#cfc6b8"/><rect x="170" y="64" width="62" height="8" rx="4" fill="#F99502"/>
    <rect x="20" y="96" width="160" height="8" rx="4" fill="#cfc6b8"/></g>
</g>`,

// Síťové prvky: Wi-Fi router s anténami a kontrolkami, vlny signálu.
sit: `${floor(400, 520, 270, 34)}
<g filter="url(#sh)">
  <rect x="236" y="170" width="18" height="190" rx="9" fill="#2f3236" transform="rotate(-12 245 360)"/>
  <rect x="546" y="170" width="18" height="190" rx="9" fill="#2f3236" transform="rotate(12 555 360)"/>
  <rect x="391" y="150" width="18" height="200" rx="9" fill="#2f3236"/>
  <path d="M170 360 Q170 330 200 330 L600 330 Q630 330 630 360 L640 440 Q640 470 610 470 L190 470 Q160 470 160 440 Z" fill="url(#blkFront)"/>
  <path d="M170 360 Q170 330 200 330 L600 330 Q630 330 630 360 L632 380 L168 380 Z" fill="#3a3a40"/>
  ${[0,1,2,3,4,5].map(i => `<circle cx="${250+i*60}" cy="425" r="8" fill="${i===0?'#F99502':'#7bd88f'}"/>`).join('')}
  <path d="M640 210 a60 60 0 0 1 0 84 M670 186 a96 96 0 0 1 0 132" stroke="#F99502" stroke-width="9" fill="none" stroke-linecap="round"/>
</g>`,

// Kotouček do pokladny: termo role a vytištěná účtenka.
kotoucek: `${floor(400, 530, 250, 34)}
<g filter="url(#sh)">
  <path d="M430 300 L560 300 L560 520 Q540 506 520 520 Q500 506 480 520 Q460 506 440 520 Q430 512 430 520 Z" fill="#fff"/>
  ${[0,1,2,3,4].map(i => `<rect x="450" y="${330+i*30}" width="${i%2?70:90}" height="8" rx="4" fill="#bdb5a8"/>`).join('')}
  <rect x="450" y="480" width="90" height="10" rx="4" fill="#2E1D0E"/>
  <rect x="220" y="230" width="260" height="140" rx="70" fill="url(#paper)"/>
  <ellipse cx="220" cy="300" rx="44" ry="70" fill="#f6f7f8"/>
  ${[60,48,36].map(r => `<ellipse cx="220" cy="300" rx="${r*0.63}" ry="${r}" fill="none" stroke="#dfe3e6" stroke-width="2"/>`).join('')}
  <ellipse cx="220" cy="300" rx="14" ry="22" fill="url(#core)"/><ellipse cx="220" cy="300" rx="8" ry="13" fill="#6b4a28"/>
  <path d="M440 300 L480 300" stroke="#e8eaec" stroke-width="2"/>
</g>`,

// Etikety v roli: role samolepicích štítků na dutince, štítky na pásu.
etikety: `${floor(400, 530, 270, 34)}
<g filter="url(#sh)">
  <path d="M420 330 L640 330 L640 500 L420 500 Z" fill="#F5E6C8"/>
  ${[0,1,2].map(i => `<rect x="436" y="${344+i*52}" width="188" height="40" rx="6" fill="#fff"/><rect x="450" y="${356+i*52}" width="80" height="7" rx="3" fill="#2E1D0E"/><rect x="450" y="${370+i*52}" width="120" height="6" rx="3" fill="#cfc6b8"/>`).join('')}
  <circle cx="320" cy="330" r="150" fill="#fff"/>
  <circle cx="320" cy="330" r="150" fill="none" stroke="#e4e0d8" stroke-width="3"/>
  ${[130,110,90].map(r => `<circle cx="320" cy="330" r="${r}" fill="none" stroke="#ece8e0" stroke-width="2"/>`).join('')}
  <circle cx="320" cy="330" r="62" fill="url(#core)"/><circle cx="320" cy="330" r="46" fill="#FFF3DD"/>
  <path d="M320 180 L420 180 L420 330 L470 330" fill="none"/>
</g>`,

// Kancelář: pořadač, stojánek s pery, bloček lepicích lístků.
kancelar: `${floor(400, 530, 290, 36)}
<g filter="url(#sh)">
  <!-- pořadač -->
  <rect x="150" y="160" width="150" height="350" rx="10" fill="url(#orange)"/>
  <rect x="150" y="160" width="20" height="350" fill="#c46a00"/>
  <rect x="186" y="200" width="96" height="120" rx="8" fill="#fff"/>
  <rect x="200" y="222" width="68" height="10" rx="5" fill="#2E1D0E"/><rect x="200" y="244" width="50" height="8" rx="4" fill="#cfc6b8"/>
  <circle cx="234" cy="430" r="26" fill="#fff"/><circle cx="234" cy="430" r="16" fill="#E07A00"/>
  <!-- stojánek s pery -->
  <path d="M350 300 L470 300 L460 510 L360 510 Z" fill="#5A4636"/>
  <path d="M350 300 L470 300 L468 330 L352 330 Z" fill="#6d5744"/>
  <rect x="368" y="170" width="16" height="150" rx="6" fill="#1F7FC4" transform="rotate(-8 376 320)"/>
  <rect x="404" y="150" width="16" height="170" rx="6" fill="#2E1D0E"/>
  <rect x="438" y="180" width="16" height="140" rx="6" fill="#E04B3A" transform="rotate(9 446 320)"/>
  <!-- lepicí lístky -->
  <g transform="rotate(-6 580 420)">
    <rect x="500" y="360" width="160" height="150" rx="6" fill="#F9C74F"/>
    <rect x="500" y="352" width="160" height="16" rx="4" fill="#e9b23a"/>
    <rect x="522" y="396" width="110" height="9" rx="4" fill="#a88220" opacity=".6"/><rect x="522" y="418" width="80" height="9" rx="4" fill="#a88220" opacity=".6"/>
  </g>
</g>`,

// Obecné zboží: kartonová krabice s páskou a štítkem.
obecny: `${floor(400, 530, 260, 36)}
<g filter="url(#sh)">
  <path d="M190 250 L400 190 L610 250 L400 310 Z" fill="#ecc893"/>
  <path d="M190 250 L400 310 L400 520 L190 456 Z" fill="url(#box)"/>
  <path d="M400 310 L610 250 L610 456 L400 520 Z" fill="url(#boxS)"/>
  <path d="M290 222 L500 282 L500 300 L290 240 Z" fill="#F99502"/>
  <path d="M400 310 L400 520" stroke="#a97d44" stroke-width="2"/>
  <path d="M500 282 L520 276 L520 340 L500 346 Z" fill="#E07A00"/>
  <g transform="translate(232 360) skewY(16)"><rect x="0" y="0" width="120" height="70" rx="6" fill="#fff"/><rect x="14" y="16" width="70" height="8" rx="4" fill="#2E1D0E"/><rect x="14" y="34" width="90" height="7" rx="3" fill="#cfc6b8"/><rect x="14" y="50" width="50" height="7" rx="3" fill="#F99502"/></g>
</g>`,
};

// typ → [soubor, nadpis na štítku]
const TYPY = {
  toner:    ['esp-ilustrace-toner', 'Toner'],
  inkoust:  ['esp-ilustrace-inkoust', 'Inkoustová cartridge'],
  lahvicka: ['esp-ilustrace-lahvicka', 'Inkoust v lahvičce'],
  ttr:      ['esp-ilustrace-ttr', 'TTR páska'],
  servis:   ['esp-ilustrace-servis', 'Náhradní díl tiskárny'],
  role:     ['esp-ilustrace-role', 'Papír v roli'],
  barvici:  ['esp-ilustrace-barvici', 'Barvicí páska'],
  kancelar: ['esp-ilustrace-kancelar', 'Kancelářské potřeby'],
  obecny:   ['esp-ilustrace-obecny', 'Zboží eSpotřebák'],
  papir:    ['esp-ilustrace-papir', 'Papír a fotopapír'],
  baterie:  ['esp-ilustrace-baterie', 'Baterie'],
  'baterie-nb': ['esp-ilustrace-baterie-nb', 'Baterie do notebooku'],
  'baterie-ups': ['esp-ilustrace-baterie-ups', 'Baterie pro UPS'],
  media:    ['esp-ilustrace-media', 'CD, DVD a Blu-ray'],
  tiskarna: ['esp-ilustrace-tiskarna', 'Tiskárna'],
  'tiskarna-stitku': ['esp-ilustrace-tiskarna-stitku', 'Tiskárna štítků'],
  sit:      ['esp-ilustrace-sit', 'Síťové prvky'],
  kotoucek: ['esp-ilustrace-kotoucek', 'Pokladní kotouček'],
  etikety:  ['esp-ilustrace-etikety', 'Etikety v roli'],
};

// celý obrázek 800×800: pozadí, logo, výrobek, štítek „Ilustrační obrázek“
const svg = (k) => `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">${DEFS}
<rect width="800" height="800" fill="url(#bg)"/><rect width="800" height="800" fill="url(#dots)"/>
<circle cx="720" cy="80" r="150" fill="#F99502" opacity=".06"/><circle cx="60" cy="640" r="120" fill="#F99502" opacity=".05"/>
${P[k]}
<g filter="url(#sh)"><rect x="120" y="610" width="560" height="120" rx="20" fill="#fff"/></g>
<rect x="120" y="610" width="10" height="120" rx="5" fill="#F99502"/>
<text x="400" y="664" text-anchor="middle" font-family="Nunito Sans" font-weight="800" font-size="${TYPY[k][1].length > 16 ? 42 : 48}" fill="#2E1D0E">${TYPY[k][1]}</text>
<text x="400" y="704" text-anchor="middle" font-family="Nunito Sans" font-weight="600" font-size="21" fill="#8A4B08">Ilustrační obrázek · skutečný vzhled se může lišit</text>
<g filter="url(#sh)"><rect x="28" y="28" width="196" height="48" rx="24" fill="#fff"/></g>
<text x="126" y="60" text-anchor="middle" font-family="Nunito Sans" font-weight="900" font-size="24" fill="#F99502">eSpotřebák<tspan font-size="15" fill="#5A4636">.cz</tspan></text>
</svg>`;

const html = (k) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Nunito Sans';src:url(${font('nunito-latin-ext.woff2')}) format('woff2');font-weight:200 1000;unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1E00-1EFF}
@font-face{font-family:'Nunito Sans';src:url(${font('nunito-latin.woff2')}) format('woff2');font-weight:200 1000}
html,body{margin:0}</style></head><body>${svg(k)}</body></html>`;

(async () => {
  const out = process.argv[2] || '.';
  const br = await chromium.launch();
  const pg = await br.newPage({ viewport: { width: 800, height: 800 }, deviceScaleFactor: 1 });
  for (const k of Object.keys(TYPY)) {
    await pg.setContent(html(k));
    await pg.evaluate(() => document.fonts.ready);
    await pg.screenshot({ path: path.join(out, TYPY[k][0] + '.png'), clip: { x: 0, y: 0, width: 800, height: 800 } });
    console.log('ok', k);
  }
  await br.close();
})();
