const fs = require('fs');
const path = require('path');
const { Resvg } = require('@resvg/resvg-js');

const outPath = path.join(__dirname, '..', 'usuniban.png');

const svg = `
<svg width="1200" height="675" viewBox="0 0 1200 675" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <!-- Tło jak na zrzucie -->
    <radialGradient id="bgGlow" cx="22%" cy="25%" r="85%">
      <stop offset="0%" stop-color="#0a5c8a"/>
      <stop offset="55%" stop-color="#062842"/>
      <stop offset="100%" stop-color="#041322"/>
    </radialGradient>

    <!-- Neonowy gradient paska -->
    <linearGradient id="neonBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#00f0ff"/>
      <stop offset="60%" stop-color="#1cb5e0"/>
      <stop offset="100%" stop-color="#0072ff"/>
    </linearGradient>

    <!-- Poświata karty -->
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="10" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- Tło -->
  <rect width="1200" height="675" fill="url(#bgGlow)"/>

  <!-- Lewy neonowy akcent jak w embedzie -->
  <rect x="70" y="175" width="7" height="365" rx="3.5" fill="url(#neonBar)" filter="url(#glow)"/>

  <!-- Główny panel -->
  <rect x="92" y="175" width="1038" height="365" rx="18" fill="#071929" fill-opacity="0.72" stroke="#184e73" stroke-width="1.5"/>

  <!-- Górny nagłówek (styl hero jak WELCOME) -->
  <g transform="translate(70, 52)">
    <rect x="0" y="8" width="96" height="96" rx="48" fill="#0e3a5c" stroke="#29d3ff" stroke-width="3"/>
    <polygon points="48,26 74,56 48,86 22,56" fill="none" stroke="#6be8ff" stroke-width="5"/>
    <text x="122" y="54" fill="#7beeff" font-family="Segoe UI, Arial, sans-serif" font-size="30" font-weight="800" letter-spacing="4">VINTED PAYOUTS</text>
    <text x="120" y="106" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="56" font-weight="900" letter-spacing="2">USUN BAN / KARTĘ</text>
  </g>

  <!-- Treść wewnątrz karty -->
  <g transform="translate(132, 228)" font-family="Segoe UI, Arial, sans-serif">
    <text x="0" y="0" fill="#ffffff" font-size="30" font-weight="700">Usuwanie karty kredytowej do wypłat</text>
    <text x="0" y="42" fill="#9ec5dc" font-size="22">Odpięcie metody wypłaty z zbanowanego konta — szybka ścieżka:</text>

    <!-- Ciemny pasek / podsumowanie -->
    <rect x="0" y="68" width="958" height="46" rx="10" fill="#131820" stroke="#263445"/>
    <text x="20" y="99" fill="#5ce1ff" font-size="20" font-weight="600">vinted.pl/settings/payments</text>

    <!-- Neonowa linia -->
    <rect x="0" y="136" width="958" height="5" rx="2.5" fill="url(#neonBar)" filter="url(#glow)"/>

    <!-- Kroki -->
    <text x="0" y="182" fill="#38e8ff" font-size="22" font-weight="700">1. Wejdź w ustawienia płatności</text>
    <text x="28" y="212" fill="#d9edf7" font-size="20">Otwórz link w przeglądarce na aktywnej sesji konta.</text>

    <text x="0" y="254" fill="#38e8ff" font-size="22" font-weight="700">2. Usuń kartę z wypłat</text>
    <text x="28" y="284" fill="#d9edf7" font-size="20">Sprawdź sekcję wypłat i odepnij przypisaną kartę (jeśli zablokowane — support).</text>
  </g>

  <!-- Stopka -->
  <text x="92" y="592" fill="#6ca4c4" font-family="Segoe UI, Arial, sans-serif" font-size="20">Osk4rC0re • User Install App</text>
</svg>
`;

const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } });
const pngData = resvg.render().asPng();
fs.writeFileSync(outPath, pngData);
console.log('Wygenerowano:', outPath);